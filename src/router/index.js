import { createRouter, createWebHistory } from 'vue-router'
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
  {
    path: '/main',
    name: 'main',
    component: () => import('@/views/main/index.vue'),
    meta: {
      title: '首页',
      hidden: false,
      icon: 'Histogram',
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoute,
})
export default router
