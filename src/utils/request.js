import axios from 'axios'
import { ElNotification } from 'element-plus'
import { sessionCache } from '@/plugins/cache'
import { tansParams } from '@/utils/ruoyi'
import cache from '@/plugins/cache'
import router from '@/router'
import { useUserStore } from '@/pinia/user'
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'

// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: import.meta.env.VITE_APP_BASE_API,
  // 超时
  timeout: 20000,
})

// request拦截器
service.interceptors.request.use(
  (config) => {
    // 是否需要设置 token
    const isToken = (config.headers || {}).isToken === false
    if (!JSON.parse(sessionCache.get('userInfo') || '{}')?.token) {
      router.replace('/login')
    }
    if (JSON.parse(sessionCache.get('userInfo') || '{}')?.token && !isToken) {
      config.headers['token'] = JSON.parse(sessionCache.get('userInfo') || '{}')?.token || '' // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.method === 'get' && config.params) {
      let url = config.url + '?' + tansParams(config.params)
      url = url.slice(0, -1)
      config.params = {}
      config.url = url
    }
    // post请求映射params参数
    if (config.method === 'post' && config.needtoken) {
      let url =
        config.url + '?token=' + JSON.parse(sessionCache.get('userInfo') || '{}')?.token || ''
      config.url = url
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 响应拦截器
service.interceptors.response.use(
  (res) => {
    // 未设置状态码则默认成功状态
    const code = res.data.Code || 200
    // 获取错误信息
    const msg = res?.data?.Message
    // 二进制数据则直接返回
    if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
      return res.data
    }
    if (code === 2) {
      //避免非token过期接口进入后续重新请求流程
      if (msg != 'token过期') {
        ElNotification.error({ title: msg })
        return Promise.reject('error')
      }
      if (window.location.hash.toLowerCase().includes('login')) {
        //避免登录页重复提示
        return
      }
      const cxToken = JSON.parse(sessionCache.get('userInfo') || '{}')?.token || '' //获取当前存储的token
      const userStore = useUserStore()
      const isRelogin = JSON.parse(JSON.stringify(userStore.isRelogin)) //变量控制如果有多个接口报错要返回登录页，只执行一次
      const config = res.config
      const configUrl = res.config?.url ?? ''
      const requestToken = extractTokenFromUrl(configUrl)
      //判断目前local的token是否和请求的token一致，避免更新token前的请求失效。如果不一致则重新请求，一致则先判断是否登录请求在进行，是则return，不是则跳转到登录页
      if (requestToken == cxToken) {
        //一致的时候判断登录接口是否在进行，如果在进行则return
        if (userStore.isRequestToken) {
          //token一致，但是login在请求中
          return
        } else {
          //token一致，但是login没有在请求中
          if (!isRelogin) {
            userStore.changeIsRelogin(true)
            sessionCache.remove('userInfo')
            // sessionCache.remove('token')
            router.push({ path: '/login' })
          }
        }
      } else {
        const cxUserInfo = JSON.parse(sessionCache.get('userInfo')) //获取当前存储的用户信息
        if (cxUserInfo?.userID && cxUserInfo?.pwd) {
          // 更新当前请求的token并重试
          config.headers.token = cxToken
          // 处理URL中的token参数
          if (config.url) {
            const urlObj = new URL(config.url, window.location.origin) // 构造完整 URL
            config.url = urlObj.pathname // 只保留路径部分
          }
          service(config) // 重试当前请求
        } else {
          if (!isRelogin) {
            userStore.changeIsRelogin(true)
            sessionCache.remove('userInfo')
            // sessionCache.remove('token')
            router.push({ path: '/login' })
          }
        }
      }
    } else if (code !== 1) {
      ElNotification.error({ title: msg })
      return Promise.reject('error')
    } else if (code == 1) {
      return Promise.resolve(res.data)
    }
  },
  (error) => {
    ElNotification.error({ title: '请求超时，请检查网络连接' })
    return Promise.reject(error)
  },
)
//获取当前路径的token
function extractTokenFromUrl(url) {
  if (!url) return null
  try {
    const urlObj = new URL(url, window.location.origin)
    return urlObj.searchParams.get('token')
  } catch (e) {
    // 兼容处理不完整的URL
    const tokenMatch = url.match(/[?&]token=([^&]*)/)
    return tokenMatch ? tokenMatch[1] : null
  }
}
export default service
