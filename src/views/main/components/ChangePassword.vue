<template>
  <el-dialog
    class="change-password-dialog"
    v-model="visible"
    :title="t('changePassword')"
    :fullscreen="false"
    @open="handleDialogOpen"
  >
    <el-form
      ref="passwordFormRef"
      :rules="rules"
      :model="passwordForm"
      :label-width="isMobile ? '100px' : '150px'"
      class="change-password-form"
    >
      <!-- 旧密码 -->
      <el-form-item :label="t('OldPassword')" prop="oldPassword">
        <el-input
          v-model="passwordForm.oldPassword"
          type="password"
          show-password
          clearable
          :placeholder="t('OldPasswordTip')"
        />
      </el-form-item>
      <!-- 新密码 -->
      <el-form-item :label="t('NewPassword')" prop="newPassword">
        <el-input
          v-model="passwordForm.newPassword"
          type="password"
          show-password
          clearable
          :placeholder="t('NewPasswordTip')"
        />
      </el-form-item>
      <!-- 确认新密码 -->
      <el-form-item :label="t('ConfirmPassword')" prop="confirmPassword">
        <el-input
          v-model="passwordForm.confirmPassword"
          type="password"
          show-password
          clearable
          :placeholder="t('ConfirmPasswordTip')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">{{ t('Cancel') }}</el-button>
      <el-button type="primary" @click="submitForm">
        {{ t('Confirm2') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ChangePASSWORD, VerifyOldPassword } from '@/api/main'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { useUserStore } from '@/pinia/user'
import { useRouter } from 'vue-router'
import { debounce } from 'lodash'
import md5 from 'js-md5'

// 弹窗可见性
const visible = ref(false)
const isMobile = ref(false)
// 表单数据
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})
// 表单引用
const passwordFormRef = ref()
// 用户 store 和路由
const userStore = useUserStore()
const router = useRouter()
const validateOldPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('PasswordEmpty')))
  } else {
    callback()
  }
}
const validateNewPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('PasswordEmpty')))
  } else if (value.length < 6) {
    callback(new Error(t('PasswordLength')))
  } else if (value.includes(' ')) {
    callback(new Error(t('PasswordSpace')))
  } else {
    callback()
  }
}
const validateConfirmPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error(t('PasswordEmpty')))
  } else if (value !== passwordForm.value.newPassword) {
    callback(new Error(t('ConfirmPasswordNotSame')))
  } else {
    callback()
  }
}
const rules = {
  oldPassword: [{ validator: validateOldPassword, trigger: ['change'] }],
  newPassword: [{ validator: validateNewPassword, trigger: ['change'] }],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: ['change'] }],
}
watch(
  () => passwordForm.value.newPassword,
  () => {
    if (passwordForm.value.confirmPassword) {
      passwordFormRef.value?.validateField('confirmPassword')
    }
  },
)
// 打开弹窗方法
const openDialog = () => {
  visible.value = true
  passwordForm.value = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
}
const handleDialogOpen = () => {
  nextTick(() => {
    passwordFormRef.value?.clearValidate()
  })
}
// 提交修改密码（防抖处理）
const submitForm = debounce(async () => {
  if (!passwordFormRef.value) {
    return
  }
  // 校验不通过时静默返回，错误提示由各表单项自己展示
  const valid = await passwordFormRef.value.validate().catch(() => false)
  if (!valid) {
    return
  }
  try {
    const pwd = md5(passwordForm.value.oldPassword).toUpperCase()
    // 验证旧密码
    const userObj = JSON.parse(sessionStorage.getItem('userInfo') || '{}')
    const bodyData = {
      USERID: '',
      USERNAME: '',
      USERPSD: pwd,
      REMARK: '',
      CGUID: '',
      ISUSEREDIT: 100,
      ISLIMITSEDIT: 100,
      ISBASEEDIT: 100,
      STATE: 0,
      token: userObj.token,
    }
    const verifyRes = await VerifyOldPassword('', bodyData)
    if (verifyRes?.Code != 1) {
      return
    }
    // 修改密码
    const changePasswordData = {
      ...bodyData,
      newPassword: md5(passwordForm.value.newPassword).toUpperCase(),
      confirmPassword: md5(passwordForm.value.confirmPassword).toUpperCase(),
    }
    const res = await ChangePASSWORD('', changePasswordData)
    if (res?.Code != 1) {
      return
    }
    ElMessage.success(t('PasswordChangeSuccess'))
    visible.value = false
    // 退出登录并跳转到登录页
    userStore.userLogout()
    router.push({ path: '/login' })
  } catch (error) {}
}, 300) // 防抖 300ms

// 暴露方法，供外部调用
defineExpose({ openDialog })

// ResizeObserver 优化
let resizeObserver = null

onMounted(() => {
  isMobile.value = window.innerWidth < 768
  window.addEventListener('resize', handleResize)
  // 监听弹窗的尺寸变化
  resizeObserver = new ResizeObserver((entries) => {
    requestAnimationFrame(() => {
      // 处理尺寸变化（如果需要）
    })
  })

  // 监听弹窗元素
  const dialogElement = document.querySelector('.el-dialog')
  if (dialogElement) {
    resizeObserver.observe(dialogElement)
  }
})
const handleResize = () => {
  isMobile.value = window.innerWidth < 768
}
onUnmounted(() => {
  // 清理 ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect()
  }
  window.removeEventListener('resize', handleResize)
})
</script>
<style lang="scss">
.change-password-dialog {
  margin-top: 10vh !important;
  background: rgba(10, 36, 52, 0.9);
  border: 0.1rem solid #38aaf2;
  box-shadow:
    0 0 6px #38aaf2,
    0 0 12px rgba(56, 170, 242, 0.35);
  padding: 30px !important;
  box-sizing: border-box !important;
  border-radius: 10px !important;
  display: flex !important;
  flex-direction: column !important;
  width: 35% !important;
  height: auto !important;
  color: #fff !important;
  .el-form .el-input .el-input__wrapper {
    box-shadow: none !important;
    background: #fff !important;
    border: none !important;
    border-radius: 12px !important;
  }
  .el-input__wrapper .el-input__inner {
    color: #606266 !important;
  }
  .el-button {
    border-radius: 20px !important;
    background-color: #38aaf2 !important;
    color: #fff !important;
    border-color: #38aaf2 !important;
  }
}
.change-password-dialog .el-dialog__title {
  color: #fff !important;
}
.change-password-form .el-form-item {
  margin-bottom: 2rem !important;
  .el-form-item__label {
    color: #fff !important;
  }
}

@media screen and (max-width: 768px) {
  .change-password-dialog {
    width: 95% !important;
  }
}
</style>
