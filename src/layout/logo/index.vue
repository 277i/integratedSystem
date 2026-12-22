<template>
  <div class="logo" v-if="setting.logoHidden">
    <!-- <img src="/public/logo.svg" alt="" /> -->
    <h1>{{ t('loginTitle') }}</h1>
  </div>
</template>
<script setup lang="ts">
//引入标题配置文件
import setting from '@/setting'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
</script>

<style lang="scss" scoped>
.logo {
  width: 100%;
  height: $base-menu-logo-height;
  background-color: #ffffff;
  color: #0b174a;
  //弹性框
  display: flex;
  align-items: center;
  //右侧移动20px
  padding: 20px;
  img {
    width: 30px;
    height: 30px;
  }
  // 定义字体标签
  h1 {
    font-size: $base-logo-title-fontSize;
    margin-left: 10px;
  }
}

@media screen and (max-width: 768px) {
  .logo {
    display: none;
  }
}
</style>
