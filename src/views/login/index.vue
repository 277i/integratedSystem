<template>
  <div class="indexBox">
    <div @click="toAccessLocalqq">访问本地qq</div>
    <div @click="toAccessLocalWeiChat">访问本地WeiChat</div>
    <div @click="toAccessLocalWeiChat2">访问本地WeiChat2</div>
  </div>
</template>

<script setup>
const toAccessLocalqq = () => {
  window.location.href = 'qq://'
}
const toAccessLocalWeiChat = () => {
  window.location.href = 'wechat://'
}
const toAccessLocalWeiChat2 = () => {
  window.location.href = 'Weixin2://'
}
</script>

<style lang="scss" scoped>
.indexBox {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.indexBox div {
  margin-bottom: 20px;
}
</style>
