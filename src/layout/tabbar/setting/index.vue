<template>
  <el-button size="small" icon="Refresh" circle @click="updateRefsh"></el-button>
  <!-- <el-button
    class="fullscreen-button"
    size="small"
    icon="FullScreen"
    circle
    @click="fullScreen"
  ></el-button> -->
  <!-- 下拉菜单 -->
  <el-dropdown>
    <div class="namestyle">
      {{ userInfo.USERNAME }}
      <el-icon class="el-icon--right">
        <arrow-down />
      </el-icon>
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item @click="logout">{{ t('loginOut') }}</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
  <div class="lang-switch right-top">
    <button @click="changeZh" :class="{ active: locale === 'zh-cn' }">中文</button>
    <div class="split"></div>
    <button @click="changeEn" :class="{ active: locale === 'en' }">English</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
//获取骨架的小仓库
import { useLayOutSettingStore } from '@/pinia/setting'
import { sessionCache } from '@/plugins/cache'
import { useUserStore } from '@/pinia/user'
import { useI18n } from 'vue-i18n'
const { locale, t } = useI18n()
const userStore = useUserStore()
const userInfo = JSON.parse(sessionCache.get('userInfo'))
let layoutSettingStore = useLayOutSettingStore()
//获取路由器对象
let $router = useRouter()
//获取路由对向
let $route = useRoute()
// 切换语言
const changeZh = () => {
  locale.value = 'zh-cn'
  sessionStorage.setItem('lang', 'zh-cn')
}
const changeEn = () => {
  locale.value = 'en'
  sessionStorage.setItem('lang', 'en')
}

//刷新按钮点击回调
const updateRefsh = () => {
  layoutSettingStore.refresh = !layoutSettingStore.refresh
}
//全屏按钮点击的回调
const fullScreen = () => {
  //DOM对象的一个属性:可以用来判断当前是不是全屏模式[全屏:true,不是全屏:false]
  let full = document.fullscreenElement
  //切换为全屏模式
  if (!full) {
    //文档根节点的方法requestFullscreen,实现全屏模式
    document.documentElement.requestFullscreen()
  } else {
    //变为不是全屏模式->退出全屏模式
    document.exitFullscreen()
  }
}
//退出登录点击回调
const logout = async () => {
  // sessionCache.remove('token')
  sessionCache.remove('userInfo')
  sessionCache.remove('lastPoll')
  userStore.resetMenuState()
  //跳转到登录页面,携带当前退出的页面路由
  $router.push({ path: '/login' })
}
</script>

<script lang="ts">
export default {
  name: 'Setting',
}
</script>
<style scoped lang="scss">
.el-dropdown {
  border: none;
}
.namestyle {
  margin: 0 7px;
  color: #0b174a;
  margin-left: 10px;
  cursor: pointer;
}
.right-top {
  display: flex;
}
.lang-switch button {
  border: none;
  background: none;
  cursor: pointer;
  color: #a6a6a6;
  padding: 0 6px;
}

.lang-switch button.active {
  color: #0b174a;
}
.split {
  border: 0.1rem solid #0b174a;
}
@media screen and (max-width: 768px) {
  .fullscreen-button {
    display: none;
  }
}
</style>
