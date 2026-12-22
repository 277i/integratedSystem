<template>
  <div class="main-container">
    <div class="titlebg">
      <div class="title">{{ t('titleJX') }}</div>
      <div class="right">
        <div class="timeBox">
          <div class="timeImg">
            <template v-for="(v, index) in time" :key="index">
              <div>{{ v }}</div>
            </template>
          </div>
          <el-dropdown>
            <div class="dropBox">
              <div class="userImg">
                <img src="@/assets/allScreen/user.png" />
              </div>
              <span class="el-dropdown-link">
                {{ userInfo.USERNAME }}
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="changePassword">
                  {{ t('changePassword') }}
                </el-dropdown-item>
                <el-dropdown-item @click="logout">
                  {{ t('loginOut') }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <div class="lang-switch right-top">
            <div class="lang-item" @click="changeZh" :class="{ active: locale === 'zh-cn' }">
              中文
            </div>
            <div class="split"></div>
            <div class="lang-item" @click="changeEn" :class="{ active: locale === 'en' }">
              English
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- <div>标签是否后台：{{ isHidden }}｜窗口是否失焦：{{ isBlur }}</div> -->
    <div class="content" :style="gridStyle">
      <div
        class="content-item"
        v-for="(item, index) in contentItems"
        :key="item.title"
        :style="{ '--item-index': index }"
        @click="handleClick(item)"
      >
        <div class="content-item-img">
          <img class="content-item-img" :src="item.img" :alt="item.title" />
        </div>
        <div class="content-item-title">
          {{ locale == 'en' ? item.enTitle : item.title }}
        </div>
        <!-- 配置指导 -->
        <el-tooltip class="box-item" effect="dark" :content="t('FirstUseGuide')" placement="top">
          <div
            v-if="item.title == '手动诊断程序' || item.title == '运维程序'"
            class="downImg"
            @click.stop="toSetting(item)"
          ></div>
        </el-tooltip>
      </div>
    </div>
  </div>
  <!-- 配置弹窗 -->
  <Setting ref="settingRef" :currentSystem="currentSystem" />
  <!-- 修改密码弹窗 -->
  <ChangePassword ref="changePasswordRef" />
</template>

<script setup>
import { onMounted, ref, computed, onUnmounted, onBeforeUnmount } from 'vue'
import { listUserPlatform } from '@/api/main'
import { sessionCache } from '@/plugins/cache'
import Setting from './components/setting.vue'
import ChangePassword from '@/views/main/components/ChangePassword.vue'
import moment from 'moment'
import { useUserStore } from '@/pinia/user'
const userStore = useUserStore()
import router from '@/router/index'
import 'moment/dist/locale/zh-cn'
import { useI18n } from 'vue-i18n'
// i18n
const { locale, t } = useI18n()
const userInfo = JSON.parse(sessionCache.get('userInfo') || '{}')
let time = ref()
let timer = ref(0)
const changePasswordRef = ref()
const settingRef = ref()
const currentSystem = ref('')
const isMobile = ref(false)
const allItems = ref([
  {
    title: '数据展示平台',
    enTitle: 'Data Display',
    isShow: false,
    //url: 'http://59.173.19.60:8888/#/login',
    url: 'http://192.168.5.73:8888/#/login?userID=' + userInfo.userID + '&pwd=' + userInfo.pwd,
    img: new URL('@/assets/allScreen/sjdp.png', import.meta.url).href,
  },
  {
    title: '设备监测维护系统',
    enTitle: 'Device Monitoring & Maintenance',
    isShow: false,
    //url: 'http://59.173.19.60:8910/login',
    url: 'http://192.168.5.73:8910/#/login?userID=' + userInfo.userID + '&pwd=' + userInfo.pwd,
    img: new URL('@/assets/allScreen/sbjc.png', import.meta.url).href,
  },
  {
    title: '权限管理平台',
    enTitle: 'Permission Management',
    isShow: false,
    // url: 'http://59.173.19.60:8890/#/login',
    url: 'http://192.168.5.73:8890/#/login?userID=' + userInfo.userID + '&pwd=' + userInfo.pwd,

    img: new URL('@/assets/allScreen/qxgl.png', import.meta.url).href,
  },
  {
    title: '知识库',
    enTitle: 'Knowledge Base',
    isShow: false,
    // url: 'http://zhixingxin.org.cn:8801/login',
    url: 'http://192.168.5.73:8801/#/login?userID=' + userInfo.userID + '&pwd=' + userInfo.pwd,
    img: new URL('@/assets/allScreen/zsk.png', import.meta.url).href,
  },
  {
    title: '运维程序-现场库',
    //-现场库
    enTitle: 'Operation & Maintenance',
    isShow: false,
    protocol: 'ywcx://',
    img: new URL('@/assets/allScreen/ywcx.png', import.meta.url).href,
    package: '/20250118.zip',
  },
  {
    title: '运维程序-生产库',
    enTitle: 'Operation & Maintenance',
    isShow: false,
    protocol: 'ywcx://',
    img: new URL('@/assets/allScreen/ywcx2.png', import.meta.url).href,
    package: '/20250118.zip',
  },
  {
    title: '手动诊断程序',
    enTitle: 'Diagnostic',
    isShow: false,
    protocol: 'test://',
    img: new URL('@/assets/allScreen/zdcx.png', import.meta.url).href,
    package: '/test.zip',
  },
])
const contentItems = computed(() => {
  return allItems.value.filter((item) => item.isShow)
})
const toSetting = (item) => {
  currentSystem.value = item
  settingRef.value?.openDialog()
}
const handleClick = (item) => {
  if (item.protocol) {
    window.location.href = item.protocol
  } else if (item.url) {
    window.open(item.url, '_blank')
  }
}
// const handleClick = (item) => {
//   if (item.protocol) {
//     const scheme = item.protocol
//     let hasFocusSignal = false
//     let pollTimer = null
//     let timeoutTimer = null
//     let isCleaned = false

//     function clean() {
//       if (isCleaned) return
//       isCleaned = true
//       clearTimeout(timeoutTimer)
//       clearInterval(pollTimer)
//       window.removeEventListener('blur', onBlur)
//       document.removeEventListener('visibilitychange', onVisibilityChange)
//       iframe?.parentNode?.removeChild(iframe)
//     }

//     function onBlur() {
//       hasFocusSignal = true
//       console.log('onBlur执行')
//       clean()
//     }
//     function onVisibilityChange() {
//       console.log('onVisibilityChange执行')
//       if (document.hidden) {
//         hasFocusSignal = true
//         clean()
//       }
//     }

//     window.addEventListener('blur', onBlur)
//     document.addEventListener('visibilitychange', onVisibilityChange)

//     const iframe = document.createElement('iframe')
//     iframe.style.cssText = 'position:absolute;width:0;height:0;border:none;display:none;'
//     iframe.src = scheme
//     document.body.appendChild(iframe)

//     // 新增轮询：捕获【标题栏灰了但是不触发blur】的场景
//     pollTimer = setInterval(() => {
//       if (!document.hasFocus()) {
//         hasFocusSignal = true
//         console.log('轮询检测到页面失去焦点')
//         clean()
//       }
//     }, 80)

//     timeoutTimer = setTimeout(() => {
//       clean()
//       if (!hasFocusSignal) {
//         alert('未检测到【ywcx】客户端，请先安装客户端！')
//       }
//     }, 2500)
//   }
// }

// 按展示数量动态调整每行列数：
// 1~3 个排成一排；4 个两两一排；5 个第一排 3 个第二排 2 个；6 个三个一排；7 个第一排 4 个第二排 3 个
// 即：少于等于 3 个时单排；超过 3 个时单数上排多一个、双数对半分
const layoutCols = computed(() => {
  const n = contentItems.value.length
  if (n <= 0) return 1
  if (isMobile.value) return n <= 1 ? 1 : 2
  if (n <= 3) return n
  return Math.ceil(n / 2)
})
const gridStyle = computed(() => ({
  '--cols': layoutCols.value,
  '--item-max-width': isMobile.value ? '11rem' : '18rem',
}))
onMounted(() => {
  //系统菜单权限
  toGetMenu()
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
  time.value =
    locale.value === 'zh-cn'
      ? moment().locale('zh-cn').format('HH:mm:ss YYYY.MM.DD dddd').split(' ')
      : moment().locale('en').format('HH:mm:ss YYYY.MM.DD dddd').split(' ')
  timer.value = setInterval(() => {
    time.value = moment().locale(locale.value).format('HH:mm:ss YYYY.MM.DD dddd').split(' ')
  }, 1000)
})
onBeforeUnmount(() => {
  clearInterval(timer.value)
})
onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})
const toGetMenu = async () => {
  const userMapObj = JSON.parse(sessionCache.get('userInfo'))
  const params = {
    userID: userMapObj.userID,
  }
  try {
    const res = await listUserPlatform(params, '')
    if (res.Code == 1) {
      const granted = JSON.parse(res.Message).map((item) => item.ProName)
      allItems.value.forEach((item) => {
        // 先精确匹配；若精确不命中，再用前缀匹配覆盖子库场景

        item.isShow = granted.includes(item.title.split('-')[0])
      })
    } else {
      logout()
    }
  } catch {
    logout()
  }
}
const logout = async () => {
  await userStore.userLogout()
  //跳转到登录页面,携带当前退出的页面路由
  await router.push({ path: '/login' })
}
// 修改密码
const changePassword = () => {
  changePasswordRef.value.openDialog()
}
// 切换语言
const changeZh = () => {
  locale.value = 'zh-cn'
  sessionStorage.setItem('lang', 'zh-cn')
}
const changeEn = () => {
  locale.value = 'en'
  sessionStorage.setItem('lang', 'en')
}
const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 768
}
</script>

<style lang="scss" scoped>
.main-container {
  height: 100vh;
  width: 100vw;
  // background: url('@/assets/allScreen/allbg.png') no-repeat top left / 100% 100%;
  background: #051d26;
  display: flex;
  flex-direction: column;
  overflow: auto;
  .titlebg {
    position: relative;
    background: url('@/assets/allScreen/head-title.png') no-repeat top left / 100% 100%;
    @media screen and (max-width: 768px) {
      background: none;
    }
    .title {
      letter-spacing: 0.3rem;
      // font-family: nowFontFamily;
      background: linear-gradient(to bottom, #fff, #3eabef);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      text-align: center;
      font-size: 1.8rem;
      font-weight: bold;
      padding: 1rem 0;
      box-sizing: border-box;
      @media screen and (max-width: 768px) {
        font-size: 1.2rem;
        padding: 0.5rem 0;
        border-bottom: 0.1rem solid #38aaf2;
        box-shadow:
          0 0 6px #38aaf2,
          0 0 12px rgba(56, 170, 242, 0.35);
      }
    }
  }
  .right {
    position: absolute;
    right: 0.5rem;
    bottom: 0;
    height: 1.2rem;
    line-height: 1.2rem;
    width: 100%;
    font-size: 1rem;

    @media screen and (max-width: 768px) {
      position: inherit;
      height: 1.2rem;
      line-height: 1.2rem;
      font-size: 0.8rem;
      padding: 1rem 0;
    }
    .timeBox {
      // right: 1rem;
      height: 100%;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      .timeImg {
        color: #ffffff;
        display: flex;
        justify-content: space-evenly;
        align-items: center;
        div {
          padding: 0 1rem;
          box-sizing: border-box;
          border-right: 0.1rem dashed #38aaf2;
          @media screen and (max-width: 768px) {
            padding: 0 0.5rem;
          }
        }
        div:last-child {
          border: none !important;
        }
      }
      .dropBox {
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
        .userImg {
          height: 1rem;
          width: 1rem;
          @media screen and (max-width: 768px) {
            height: 0.8rem;
            width: 0.8rem;
          }
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
        span {
          border-radius: 50%;
          color: #38aaf2;
          margin-left: 0.3rem;
          font-size: 1rem;
          display: flex;
          justify-content: center;
          align-items: center;
          @media screen and (max-width: 768px) {
            font-size: 0.8rem;
          }
        }
      }
      .right-top {
        top: 1rem;
        right: 1rem;
        display: flex;
        justify-content: center;
      }
      .split {
        border: 0.1rem solid #ffffff;
      }
      .lang-switch .lang-item {
        cursor: pointer;
        color: #a6a6a6;
        padding: 0 0.5rem;
        box-sizing: border-box;
        font-size: 1rem;
        @media screen and (max-width: 768px) {
          font-size: 0.8rem;
          line-height: 0.8rem;
        }
      }
      .lang-switch .lang-item.active {
        color: #fff;
      }
    }
  }
}
.content {
  min-height: 0;
  flex: 1;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  gap: 8%;
  box-sizing: border-box;
  justify-content: center;
  align-content: center;
  overflow: auto;
  @media screen and (max-width: 768px) {
    --gap: 5%;
  }
  .content-item {
    flex: 0 0 calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols) - 0.01px);
    max-width: var(--item-max-width);
    height: 16rem;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background: url('@/assets/allScreen/bg.png') no-repeat top left / 100% 100%;
    cursor: pointer;

    position: relative;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
    animation: portal-card-enter 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards;
    animation-delay: calc(var(--item-index, 0) * 50ms + 80ms);
    transition:
      transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 0.22s ease;
    @media screen and (max-width: 768px) {
      height: 11rem;
    }
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
    }
    .content-item-title {
      width: 100%;
      min-width: 0;
      padding: 0 0.5rem;
      box-sizing: border-box;
      font-size: 1.2rem;
      font-weight: bold;
      color: #fff;
      height: 25%;
      overflow-wrap: anywhere;
      word-break: break-all;
      text-align: center;
      @media screen and (max-width: 768px) {
        font-size: 1rem;
      }
    }
    .content-item-img {
      flex: 1;
      min-height: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      img {
        width: auto;
        height: 55%;
        object-fit: cover;
      }
    }
    .downImg {
      position: absolute;
      top: 2rem;
      right: 2rem;
      height: 2rem;
      width: 2rem;
      cursor: pointer;
      background: url('@/assets/allScreen/setting.png') no-repeat center / 100% 100%;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
      transition:
        transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
        filter 0.25s ease;
      @media screen and (max-width: 768px) {
        height: 0.8rem;
        width: 0.8rem;
      }
      &:hover {
        background-image: url('@/assets/allScreen/settingHover.png');
        filter: drop-shadow(0 4px 10px rgba(56, 170, 242, 0.45));
        transform: translateY(-2px) scale(1.06);
      }
      &:active {
        filter: drop-shadow(0 1px 3px rgba(56, 170, 242, 0.35));
        transform: translateY(0) scale(0.96);
        transition-duration: 0.1s;
      }
    }
  }
}
@keyframes portal-card-enter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .main-container .titlebg .title,
  .content .content-item {
    animation: none;
  }
  .content .content-item,
  .content .content-item-title,
  .content .content-item-img img,
  .content .downImg {
    transition: none;
  }
}
</style>
