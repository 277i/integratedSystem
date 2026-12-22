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
          <div class="userInfo">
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
    </div>
    <div class="content" :style="gridStyle">
      <div v-for="(row, rowIndex) in contentRows" :key="rowIndex" class="content-row">
        <div
          class="content-item"
          v-for="(item, index) in row"
          :key="item.title"
          :style="{ '--item-index': rowIndex * maxCols + index }"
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
              v-if="item.title == '手动诊断程序' || item.title.includes('运维程序')"
              class="downImg"
              @click.stop="toSetting(item)"
            ></div>
          </el-tooltip>
        </div>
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

// 按展示数量分行：
// ≤3 个排一排；4 个 2+2；5 个 3+2；6 个 3+3；7 个 4+3（多的一行在上）
const contentRows = computed(() => {
  const items = contentItems.value
  const n = items.length
  if (!n) return []
  if (n <= 3) return [items]
  // 超过3个：分成两行，第一行多一点
  const firstRowCount = Math.ceil(n / 2)
  return [items.slice(0, firstRowCount), items.slice(firstRowCount)]
})
const maxCols = computed(() => Math.max(...contentRows.value.map((row) => row.length), 1))
const gridStyle = computed(() => ({
  '--cols': maxCols.value,
  '--item-max-width': isMobile.value ? '10rem' : '18rem',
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
      right: 0;
    }
    .timeBox {
      // right: 1rem;
      height: 100%;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      @media screen and (max-width: 768px) {
        justify-content: space-between;
      }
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
            padding: 0 0.1rem;
          }
        }
        div:last-child {
          border: none !important;
        }
      }
      .userInfo {
        display: flex;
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
          padding: 0 0.2rem;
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
}
.content {
  --gap: 8%;
  --row-gap: 3rem;
  min-height: 0;
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--row-gap);
  box-sizing: border-box;
  overflow: auto;
  @media screen and (max-width: 768px) {
    --gap: 3%;
    --row-gap: 1.5rem;
  }
  .content-row {
    flex: 0 0 auto;
    width: 100%;
    display: flex;
    justify-content: center;
    gap: var(--gap);
  }
  // 有富余空间时整体垂直居中；内容超出时 auto 为 0，从顶部开始滚动，避免首行被裁切
  .content-row:first-child {
    margin-top: auto;
  }
  .content-row:last-child {
    margin-bottom: auto;
  }
  .content-item {
    flex: 0 0 calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols) - 0.01px);
    min-width: 0;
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
      height: 9rem;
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
      line-height: 1.2;
      overflow-wrap: anywhere;
      word-break: break-all;
      text-align: center;
      display: flex;
      justify-content: center;
      align-items: end;
      @media screen and (max-width: 768px) {
        padding: 0 0.25rem;
        font-size: 0.85rem;
      }
    }
    .content-item-img {
      // flex: 1;
      // min-height: 0;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      img {
        width: 50%;
        height: auto;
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
        top: 0.6rem;
        right: 0.6rem;
        height: 0.9rem;
        width: 0.9rem;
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
