import { defineStore } from 'pinia'
import { login, getMenuList } from '@/api/index'
// import { getToken, setToken, removeToken } from '@/utils/auth'
import { sessionCache } from '@/plugins/cache'
import router, { asnycRoute, addRoutesToConstant } from '@/router'
//引入深拷贝方法
import cloneDeep from 'lodash/cloneDeep'
export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    intervalId: null,
    timeoutId: undefined,
    counter: 0,
    isRelogin: false,
    isRequestToken: false, //是否正在进行token请求
    isCheckingPermission: false, //是否正在检查权限
    menuRoutesFetched: false, // 菜单是否已获取
    isFetchingMenu: false, // 是否正在获取菜单
  }),
  actions: {
    // 登录
    async logins(userInfo) {
      this.isRequestToken = true
      const params = {
        userID: userInfo.userID?.trim(),
        pwd: userInfo.pwd,
        proID: 5,
      }
      try {
        const result = await login(params)
        if (result?.Code === 1) {
          const newRes = JSON.parse(result.Message)
          let userInfoObj = { USERNAME: newRes.USERNAME, ...userInfo }
          sessionCache.set('token', newRes.Token)
          sessionCache.set('userInfo', JSON.stringify(userInfoObj))
          sessionCache.set('lastPoll', String(Date.now()))
          this.token = newRes.Token
          this.isRequestToken = false
          // 重置菜单获取状态
          this.menuRoutesFetched = false
          this.resetMenuState()
          return {
            success: true,
          }
        } else {
          return {
            success: false,
          }
        }
      } catch (error) {
        this.isRequestToken = false
        return {
          success: false,
        }
      }
    },
    async fetchUserMenu() {
      if (this.isFetchingMenu || this.menuRoutesFetched) {
        return { status: 'skipped' }
      }
      this.isFetchingMenu = true
      try {
        const res = await getMenuList({
          proType: '3',
        })
        if (res.Code === 1) {
          const MenuList = JSON.parse(res.Message) || []
          // 2. 无菜单：返回 "noMenu" 状态
          if (MenuList.length === 0) {
            this.menuRoutesFetched = true
            return { status: 'noMenu' }
          }
          // 3. 有菜单：处理菜单逻辑后返回 "hasMenu" 状态
          const newMenu = this.convertMenu(MenuList)
          sessionStorage.setItem('MenuList', JSON.stringify(newMenu))
          const transferResult = this.toTranferMenu()
          // 若菜单处理后仍无效（如 toTranferMenu 返回 "noMenu"）
          if (transferResult === 'noMenu') {
            this.menuRoutesFetched = true
            return { status: 'noMenu' }
          }
          this.menuRoutesFetched = true
          return { status: 'hasMenu' }
        } else {
          this.menuRoutesFetched = true
          return {
            status: 'failed',
          }
        }
      } catch (error) {
        this.menuRoutesFetched = true
        return {
          status: 'failed',
        }
      } finally {
        this.isFetchingMenu = false
      }
    },
    //重置菜单状态
    resetMenuState() {
      this.menuRoutesFetched = false
      window.sessionStorage.removeItem('MenuList')
    },
    // 设置权限检查状态
    setCheckingPermission(value) {
      this.isCheckingPermission = value
    },
    // 扁平化菜单数据
    flattenMenu(arr) {
      return arr.flatMap((item) => {
        const { Children, ...rest } = item
        return [rest, ...this.flattenMenu(Children || [])]
      })
    },
    toTranferMenu() {
      const originalAsyncRoute = cloneDeep(asnycRoute)
      const filteredRoutes = this.filterRoutesByPermission(originalAsyncRoute)
      if (filteredRoutes.length == 0) {
        return 'noMenu'
      }
      //layout里面最外面一层path集合
      // const topLevelPaths = filteredRoutes[0].children.map((route) => route.path)
      // console.log(topLevelPaths, 'topLevelPaths')
      //第二步处理：2.有redirect的判断children中是否存在该redirct,如果不存在修改redirct
      this.processRedirects(filteredRoutes)
      // 清空原数组，再添加新内容（保持数组引用不变）
      originalAsyncRoute.splice(0, originalAsyncRoute.length, ...filteredRoutes)
      //添加路由
      addRoutesToConstant(originalAsyncRoute)
    },
    processRedirects(items) {
      // 递归处理每个节点
      const processItem = (item) => {
        // 如果当前节点有redirect和children，检查是否匹配
        if (item.redirect && item.children && item.children.length > 0) {
          // 检查children中是否存在与redirect匹配的path
          const hasMatchingChild = item.children.some((child) => child.path === item.redirect)
          // 如果不存在匹配的子节点，修改redirect
          if (!hasMatchingChild) {
            // 这里选择第一个子节点的path作为新的redirect
            if (item.children[0] && item.children[0].path) {
              item.redirect = item.children[0].path
            } else {
              delete item.redirect
            }
          }
        }
        // 递归处理子节点
        if (item.children && item.children.length > 0) {
          item.children.forEach((child) => processItem(child))
        }
      }
      // 处理数组中的每个项目
      if (Array.isArray(items)) {
        items.forEach((item) => processItem(item))
      }
      return items
    },
    filterRoutesByPermission(routes) {
      // 获取权限菜单列表（只获取一次，避免重复解析）
      const menuListStr = sessionStorage.getItem('MenuList')
      const allowedPaths = menuListStr ? JSON.parse(menuListStr).map((item) => item.JURL) : []
      return routes.filter((route) => {
        // 1. 跳过隐藏的路由
        if (route.meta?.hidden) return false
        // 2. 检查当前路由或其任意子路由是否在允许列表中
        const hasPermission = this.checkRoutePermission(route, allowedPaths)
        return hasPermission
      })
    },
    checkRoutePermission(route, allowedPaths) {
      // 当前路由路径或其父路由路径在允许列表中
      const isPathAllowed = allowedPaths.includes(route.path) || route.name == 'layout'
      if (isPathAllowed && route.children && route.children.length > 0) {
        // 过滤子路由时保留有权限的
        route.children = route.children.filter((child) =>
          this.checkRoutePermission(child, allowedPaths),
        )
      }
      // 如果有redirect且没有子路由，则不保留该路由
      if (route.redirect && (!route.children || route.children.length === 0)) {
        return false
      }
      return isPathAllowed
    },
    startInterval() {
      // 先清除已有的interval
      // this.clearInterval()
      // // 设置新的interval (每10分钟 = 600000毫秒)
      // this.intervalId = setInterval(() => {
      //   if (window.location.hash.toLowerCase().includes('login')) {
      //     return
      //   }
      //   this.counter++
      //   // 这里可以调用你的登录接口
      //   const userInfo = JSON.parse(sessionCache.get('userInfo'))
      //   if (userInfo.userID && userInfo.pwd) {
      //     this.logins(userInfo)
      //   } else {
      //     this.clearInterval()
      //     router.replace('/login')
      //   }
      // }, 600 * 1000)
      this.clearInterval()
      const DURATION = 10 * 60 * 1000
      //获取用户信息
      const getStoredUser = () => {
        const userMapObj = sessionCache.get('userInfo')
        const userObj = userMapObj ? JSON.parse(userMapObj) : {}
        return {
          userID: userObj?.userID,
          pwd: userObj?.pwd,
        }
      }
      const reloginByStoredUser = async () => {
        if (window.location.hash.toLowerCase().includes('login')) {
          return
        }
        if (this.isRequestToken) {
          return
        }
        const { userID, pwd } = getStoredUser()
        if (!userID || !pwd) {
          router.replace('/login')
          return
        }
        try {
          this.logins(getStoredUser())
        } catch (error) {
          router.replace('/login')
        }
      }
      const startPolling = () => {
        this.intervalId = window.setInterval(() => {
          void reloginByStoredUser()
        }, DURATION)
      }
      const last = Number(sessionCache.get('lastPoll')) || 0
      const now = Date.now()
      const gap = now - last
      if (gap >= DURATION) {
        //超过了十分钟
        void reloginByStoredUser()
        startPolling()
        return
      }
      const wait = DURATION - gap //还差几分钟
      this.timeoutId = window.setTimeout(() => {
        void reloginByStoredUser()
        startPolling()
        this.timeoutId = undefined
      }, wait)
    },
    clearInterval() {
      if (this.intervalId !== undefined) {
        clearInterval(this.intervalId)
        this.intervalId = undefined
      }
      if (this.timeoutId !== undefined) {
        clearTimeout(this.timeoutId)
        this.timeoutId = undefined
      }
    },
    changeIsRelogin(value) {
      this.isRelogin = value
    },
    //将角色添加到roles中
    convertMenu(menu) {
      const result = []
      // 递归处理节点
      function processNode(node) {
        // 创建基础节点，包含必要的核心属性
        const baseNode = {
          JURL: node.JURL,
          roles: '',
        }
        // 检查当前节点的Functions数组，提取role的JURL
        if (node.Functions && node.Functions.length > 0) {
          const roles = node.Functions.filter((item) => item.JNAME.startsWith('role')).map(
            (roleItem) => roleItem.JURL,
          )
          // 如果有role信息，添加到当前节点
          if (roles.length > 0) {
            baseNode.roles = roles[0]
          }
        }
        // 将当前节点添加到结果数组（保持扁平结构）
        result.push(baseNode)
        // 递归处理子节点
        if (node.Children && node.Children.length > 0) {
          node.Children.forEach((child) => processNode(child))
        }
      }
      // 处理顶层菜单
      menu.forEach((item) => processNode(item))
      return result
    },
  },
})
