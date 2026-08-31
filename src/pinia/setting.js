import { defineStore } from 'pinia'
export const useLayOutSettingStore = defineStore('SettingStore', {
  state: () => {
    return {
      fold: false, // 用户控制菜单折叠还是收起
      refresh: false, // 控制刷新效果，原代码中的 `refsh` 可能是拼写错误
    }
  },
  actions: {
    toggleFold() {
      this.fold = !this.fold
    },
    setRefresh(value) {
      this.refresh = value
    },
  },
})

export default useLayOutSettingStore
