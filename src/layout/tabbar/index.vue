<template>
  <div class="tabbar">
    <div class="tabbar_left">
      <Breadcrumb />
    </div>
    <div class="tabbar_right">
      <Setting />
    </div>
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from './breadcroumb/index.vue'
import Setting from './setting/index.vue'
import { defineComponent } from 'vue'
</script>
<script lang="ts">
const component = defineComponent({
  name: 'Tabbar',
})
</script>
<style scoped lang="scss">
.tabbar {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
  // background-image: linear-gradient(to right, rgb(232, 223, 223), rgb(201, 178, 178), rgb(197, 165, 165));

  .tabbar_left {
    display: flex;
    align-items: center;
    margin-left: 5px;
  }

  .tabbar_right {
    display: flex;
    align-items: center;
    margin-right: 5px;
  }
}

@media screen and (max-width: 768px) {
  .tabbar {
    left: 0%;
    .tabbar_right {
      margin-right: 0%;
    }
  }
}
</style>
