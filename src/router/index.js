import { createRouter, createWebHistory } from 'vue-router'
import cloneDeep from 'lodash/cloneDeep'
export const constantRoute = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录', //菜单标题
      hidden: true, //代表路由标题在菜单中是否隐藏  true:隐藏 false:不隐藏
      icon: 'Promotion', //菜单文字左侧的图标,支持element-plus全部图标
      langTitle: 'logins',
    },
  },
]
export const originConstantRoute = cloneDeep(constantRoute)
export const asnycRoute = [
  {
    path: '/',
    name: 'layout',
    component: () => import('@/layout/index.vue'),
    meta: {
      title: '',
      hidden: false,
      icon: '',
    },
    children: [],
  },
]
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoute,
})
// 合并路由并添加到路由实例的方法
export function addRoutesToConstant(newRoutes) {
  // 1. 先将constantRoute恢复为初始状态
  constantRoute.length = 0
  constantRoute.push(...cloneDeep(originConstantRoute))
  // 2. 清除之前动态添加的路由
  const routeNames = router.getRoutes().map((route) => route.name)
  routeNames.forEach((name) => {
    if (name && !originConstantRoute.some((r) => r.name === name)) {
      router.removeRoute(name)
    }
  })
  // 3. 添加新的路由
  newRoutes.forEach((route) => {
    const isRouteExist = router.hasRoute(route.name)
    if (!isRouteExist) {
      constantRoute.push(route)
      router.addRoute(route)
    }
  })
}
export default router
