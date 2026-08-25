<template>
  <div id="app">
    <el-config-provider :locale="localeObj">
      <router-view />
    </el-config-provider>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, computed } from 'vue'
import { useUserStore } from '@/pinia/user'
import { useI18n } from 'vue-i18n'
import en from 'element-plus/es/locale/lang/en'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
const userStore = useUserStore()
const { locale } = useI18n()
const localeObj = computed(() => {
  return locale.value === 'zh-cn' ? zhCn : en
})
onMounted(() => {
  userStore.startInterval()
})
onUnmounted(() => {
  userStore.clearInterval()
})
</script>
<style lang="scss"></style>
