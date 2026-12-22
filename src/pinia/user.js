import { defineStore } from 'pinia'
import { login } from '@/api/index'
import { sessionCache } from '@/plugins/cache'
import router from '@/router'
export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    intervalId: null,
    timeoutId: undefined,
    counter: 0,
    isRelogin: false,
    isRequestToken: false, //是否正在进行token请求
    isCheckingPermission: false, //是否正在检查权限
  }),
  actions: {
    // 登录
    async logins(userInfo) {
      this.isRequestToken = true
      const params = {
        userID: userInfo.userID?.trim(),
        pwd: userInfo.pwd,
        proID: 9, //需要改
      }
      try {
        const result = await login(params)
        if (result?.Code === 1) {
          const newRes = JSON.parse(result.Message)
          let userInfoObj = { USERNAME: newRes.USERNAME, token: newRes.Token, ...userInfo }
          // sessionCache.set('token', newRes.Token)
          sessionCache.set('userInfo', JSON.stringify(userInfoObj))
          sessionCache.set('lastPoll', String(Date.now()))
          this.token = newRes.Token
          this.isRequestToken = false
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
    startInterval() {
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
    userLogout() {
      this.token = ''
      sessionCache.remove('userInfo')
      sessionCache.remove('lastPoll')
      sessionCache.remove('MenuList')
    },
  },
})
