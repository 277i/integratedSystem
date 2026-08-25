<template>
  <template v-for="(item, index) in menuList" :key="item.path">
    <!-- 没有子路由 -->
    <template v-if="!item.children">
      <el-menu-item
        :index="item.path"
        :class="{ active: item.path === activePath }"
        v-if="item.meta && !item.meta.hidden"
        @click="goRoute"
      >
        <el-icon>
          <component :is="item.meta.icon"></component>
        </el-icon>
        <template #title>
          <span>{{ t(item.meta.langTitle) }}</span>
        </template>
      </el-menu-item>
    </template>
    <!-- 有子路由但是只有一个子路由 -->
    <template v-if="item.children && item.children.length == 1">
      <el-menu-item
        :index="item.children[0].path"
        v-if="!item.children[0].meta.hidden"
        @click="goRoute"
      >
        <el-icon>
          <component :is="item.children[0].meta.icon"></component>
        </el-icon>
        <template #title>
          <span>{{ t(item.children[0].meta.langTitle) }}</span>
        </template>
      </el-menu-item>
    </template>
    <!-- 有子路由且个数大于一个1 -->
    <el-sub-menu
      :index="item.path"
      v-if="item.children && item.children.length > 1"
      class="submenu"
    >
      <template #title>
        <el-icon>
          <component :is="item.meta.icon"></component>
        </el-icon>
        <span>{{ t(item.meta.langTitle) }}</span>
      </template>
      <Menu :menuList="item.children"></Menu>
    </el-sub-menu>
  </template>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { defineProps, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

// //获取路由器对象
let $router = useRouter()

// 定义props，接收父组件传递的路由数组
defineProps(['menuList'])

// 用于存储当前激活的菜单项路径
const activePath = ref('')

// 点击菜单项的回调函数
const goRoute = (vc: any) => {
  // 获取当前路径
  const currentPath = $router.currentRoute.value.path

  // 目标路径
  const targetPath = vc.index

  // 判断是否在大屏模式
  if (currentPath.startsWith('/creen')) {
    // 只更改主应用的嵌套路由
    $router.push(targetPath)
  } else {
    // 默认跳转逻辑
    $router.push(targetPath)
  }
}
</script>
<script lang="ts">
export default {
  // eslint-disable-next-line vue/no-reserved-component-names
  name: 'Menu',
}
</script>
<style lang="scss" scoped>
/* 设置菜单的背景颜色 */
.el-menu-item {
  background: #ffffff;
}
.el-menu-item:hover {
  background: #ecf5ff;
}

/* 设置菜单的背景颜色 */
.el-menu-item.is-active {
  color: #ffffff !important;
  background: #2e95fb;
}
@media screen and (max-width: 768px) {
}
</style>
