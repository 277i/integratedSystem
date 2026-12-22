<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <div class="card-header">
          <div>{{ t('loginTitle') }}</div>
        </div>
      </template>
      <el-form
        ref="loginFormRef"
        :rules="rules"
        :model="loginForm"
        label-position="top"
        class="login-form"
      >
        <el-form-item prop="userID" :label="t('account')" class="form-item">
          <el-input
            v-model="loginForm.userID"
            :placeholder="t('placeholderAccount')"
            prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="pwd" :label="t('password')" class="form-item">
          <el-input
            v-model="loginForm.pwd"
            type="password"
            :placeholder="t('placeholderPwd')"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            class="login-button"
            @click="handleLogin"
            @keydown.enter="keyDown"
          >
            {{ loading ? t('loginBtn') + '...' : t('loginBtn') }}
          </el-button>
        </el-form-item>
        <el-form-item>
          <div class="lang-switch">
            <button type="button" @click="changeZh" :class="{ active: locale === 'zh-cn' }">
              中文
            </button>
            <div class="split"></div>
            <button type="button" @click="changeEn" :class="{ active: locale === 'en' }">
              English
            </button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import md5 from 'js-md5'
import router from '@/router/index'
import { useUserStore } from '@/pinia/user'
import { useI18n } from 'vue-i18n'
const { locale, t } = useI18n()
const userStore = useUserStore()
// 表单引用
const loginFormRef = ref(null)
// 登录表单数据
const loginForm = reactive({
  userID: '',
  pwd: '',
  proID: 9,
})
const validateUserID = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('placeholderAccountEmpty')))
  } else {
    callback()
  }
}
const validatePass = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('placeholderPwdEmpty')))
  } else {
    callback()
  }
}
const rules = {
  userID: [{ validator: validateUserID, trigger: ['change'] }],
  pwd: [{ validator: validatePass, trigger: ['change'] }],
}
// 加载状态
const loading = ref(false)
watch(locale, () => {
  loginFormRef.value?.clearValidate()
})
// 登录处理函数
const handleLogin = async () => {
  if (!loginFormRef.value) return
  try {
    // 表单验证
    await loginFormRef.value.validate()
    // 设置加载状态
    loading.value = true
    let newLoginForm = JSON.parse(JSON.stringify(loginForm))
    newLoginForm.pwd = md5(newLoginForm.pwd).toString().toUpperCase()
    const loginResult = await userStore.logins(newLoginForm)
    if (!loginResult.success) {
      loading.value = false
      return
    }
    //  登录成功
    loading.value = false
    // 有菜单：登录成功，跳转首页
    ElMessage.success(t('loginSuccess'))
    await router.push({ name: 'main' })
  } catch (error) {
    // 处理验证错误或登录失败
    if (error === 'validate error') {
      // 表单验证失败
      ElMessage.error(t('loginError'))
    }
  } finally {
    // 重置加载状态
    loading.value = false
  }
}
const keyDown = (e) => {
  if (e.keyCode === 13) {
    handleLogin()
  }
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
onMounted(() => {
  window.addEventListener('keydown', keyDown)
  userStore.changeIsRelogin(false)
  // 页面加载时读取语言
  const lang = sessionStorage.getItem('lang')
  if (lang) {
    locale.value = lang
  } else {
    // 默认设置为中文
    locale.value = 'zh-cn'
    sessionStorage.setItem('lang', 'zh-cn')
  }
})
onUnmounted(() => {
  window.removeEventListener('keydown', keyDown, false)
})
</script>

<style scoped lang="scss">
.login-container {
  display: flex;
  justify-content: end;
  align-items: center;
  width: 100vw;
  min-height: 100vh;
  background: url('@/assets/allScreen/bg-login.png') no-repeat top left / 100% 100%;
  @media screen and (max-width: 768px) {
    justify-content: center;
    background: #051d26;
  }
}
.lang-switch {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  margin-top: 1rem;
}
.lang-switch button {
  border: none;
  background: none;
  cursor: pointer;
  color: #909399;
  padding: 0.2rem 0.6rem;
  border-radius: 0.1rem;
  transition: all 0.25s;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1;
}
.lang-switch button:hover {
  color: #fff;
  background: rgba(47, 255, 238, 0.6);
}
.lang-switch button.active {
  color: #fff;
  font-weight: 600;
  background: rgba(47, 255, 238, 0.6);
}
.split {
  width: 1px;
  height: 16px;
  background: #dcdfe6;
  margin: 0 0.2rem;
}

.login-card {
  width: 100%;
  max-width: 25vw;
  margin-right: 6rem;
  padding: 1rem 3rem;
  border: none;
  background: url('@/assets/allScreen/form_login.png') no-repeat top left / 100% 100%;
  @media screen and (max-width: 768px) {
    margin-right: 0;
  }
  :deep(.el-card__header) {
    border-bottom: none;
    @media screen and (max-width: 768px) {
      padding: 0;
    }
  }
  :deep(.el-form-item__label) {
    color: #fefefe;
  }
  :deep(.el-form-item__content) {
    color: #fefefe;
  }
}

.login-form {
  .form-item {
    .el-input {
      :deep(.el-input__wrapper) {
        border-radius: 0;
        box-shadow: none;
        background: transparent;
        border: 0.1rem solid #85a9b1;
      }
    }
  }
  :deep(.el-input__inner),
  :deep(.el-input__inner:-webkit-autofill),
  :deep(.el-input__inner:-webkit-autofill:hover),
  :deep(.el-input__inner:-webkit-autofill:focus) {
    /* 用 inset box-shadow 伪装背景色（chrome 不允许直接改 background） */
    -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
    box-shadow: 0 0 0 1000px transparent inset !important;
    -webkit-text-fill-color: #fff !important;
    caret-color: #fff;
    transition: background-color 9999s ease-out 0s;
  }
}

.card-header {
  text-align: center;
  border: none;
}

.card-header div {
  margin: 0;
  font-size: 1.5rem;
  font-weight: bold;
  color: #fefefe;
  letter-spacing: 0.2rem;
}

.remember-forgot {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.login-button {
  width: 100%;
  padding: 1.2rem 0;
  border: none;
  background: linear-gradient(to right, #1691ca, #43c0bc);
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .login-card {
    max-width: 90%;
  }
}
</style>
