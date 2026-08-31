import { createI18n } from 'vue-i18n'
import zhCN from './zh.json'
import en from './en.json'

const DEFAULT_LOCALE = 'zh-cn'
const SUPPORTED_LOCALES = ['zh-cn', 'en']

// 从本地存储获取语言
const getLanguage = () => {
  // 先从 sessionStorage 读取（与登录页面保持一致）
  const langFromSession = sessionStorage.getItem('lang')
  if (SUPPORTED_LOCALES.includes(langFromSession)) return langFromSession
  // 默认返回中文
  return DEFAULT_LOCALE
}

// 创建 i18n 实例
const i18n = createI18n({
  legacy: false,
  locale: getLanguage(),
  fallbackLocale: DEFAULT_LOCALE, // 兜底语言
  messages: {
    'zh-cn': zhCN,
    en,
  },
})

export default i18n
