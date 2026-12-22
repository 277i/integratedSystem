import './assets/main.css'

import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import locale from 'element-plus/es/locale/lang/zh-cn' // 导入中文语言包
// element-plus图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import './permission'
//字体
import '../src/assets/css/nowFontFamily.css'
import i18n from './lang'
const app = createApp(App)
//注册element所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.use(ElementPlus, { locale }).use(createPinia()).use(router).use(i18n).mount('#app')
