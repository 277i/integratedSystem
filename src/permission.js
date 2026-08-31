import router, { constantRoute } from './router/index'
import { useUserStore } from '@/pinia/user'
// 添加全局前置守卫
router.beforeEach(async (to, from, next) => {
  //1.登录页，直接放行
  if (to.fullPath == '/login') {
    next()
    return
  }
  const isAuthenticated = sessionStorage.getItem('token')
  // 2. 没有token，跳转到登录页
  if (!isAuthenticated) {
    // 未登录则重定向到登录页面
    next({
      path: '/login',
    })
    return
  }
  // 3. 有token的情况
  const userStore = useUserStore()
  // // 添加标志位防止循环
  if (userStore.isCheckingPermission) {
    next()
    return
  }
  try {
    userStore.setCheckingPermission(true) // 设置检查标志
    // 如果菜单尚未获取，先获取菜单权限   注：刷新页面时会重置state变量，如果如果刷新了页面会重新请求
    if (!userStore.menuRoutesFetched && !userStore.isFetchingMenu) {
      // 等待菜单和路由加载完成（关键：确保路由已添加到实例）
      let result = await userStore.fetchUserMenu()
      //报错的情况下
      if (result.status != 'hasMenu') {
        next('/login')
      }

      // 路由加载完成后，必须重新匹配当前路径
      const matchedRoute = router.resolve(to).matched.length > 0
      if (matchedRoute) {
        // 路由已匹配，正常跳转
        next({ ...to, replace: true })
      } else {
        // 路由未匹配（如无权限），跳转到默认页面
        next('/')
      }
    }
    //有菜单的情况下，调整到无权限的菜单页面
    const localMenu = sessionStorage.getItem('MenuList')
    const menuListStr = localMenu ? JSON.parse(localMenu).map((item) => item.JURL) : []
    //MenuList为空时，跳转到登录页
    if (menuListStr.length == 0) {
      next('/login')
    }
    //直接修改页面路径 判断跳转的页面在constantRoute中是否存在，不存在则跳转到默认页
    if (!checkPathExists(constantRoute, to.fullPath)) {
      next('/')
    }
    next()
  } catch (error) {
    console.error('路由守卫错误:', error)
    next('/login') // 出错时跳转到登录页
  } finally {
    userStore.setCheckingPermission(false) // 清除检查标志
  }
})
//判断要跳转的路径是否在constantRoute中存在
function checkPathExists(routes, target) {
  for (const route of routes) {
    if (route.path && route.path.includes(target)) {
      return true
    }
    if (route.children && route.children.length > 0) {
      const hasChildPath = checkPathExists(route.children, target)
      if (hasChildPath) {
        return true
      }
    }
  }
  return false
}
