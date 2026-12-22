import router from './router/index'
// 添加全局前置守卫
router.beforeEach(async (to, from, next) => {
  //1.登录页，直接放行
  if (to.fullPath == '/login') {
    next()
    return
  }

  const isAuthenticated = sessionStorage.getItem('userInfo')
    ? JSON.parse(sessionStorage.getItem('userInfo'))?.token
    : ''
  // 2. 没有token，跳转到登录页
  if (!isAuthenticated) {
    // 未登录则重定向到登录页面
    next({
      path: '/login',
    })
    return
  }
  // 3. 有token，正常放行
  next()
})
