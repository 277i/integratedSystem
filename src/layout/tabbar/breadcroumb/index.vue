<template>
  <!-- 顶部左侧静态 -->
  <el-icon style="margin-right: 10px; cursor: pointer" @click="changeIcon">
    <component :is="LayOutSettingStore.fold ? 'Fold' : 'Expand'"></component>
  </el-icon>
  <!-- 左侧面包屑 -->
  <el-breadcrumb separator-icon="ArrowRight">
    <!-- 面包动态展示路由名字与标题 -->
    <el-breadcrumb-item
      v-for="(item, index) in $route.matched"
      :key="index"
      v-show="item.meta.langTitle"
      :to="item.path"
    >
      <!-- 图标 -->
      <el-icon style="color: #0b174a">
        <component :is="item.meta.icon"></component>
      </el-icon>
      <!-- 面包屑展示匹配路由的标题 -->
      <span style="color: #0b174a">{{ t(String(item.meta.langTitle)) }}</span>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref } from 'vue'
import { useLayOutSettingStore } from '@/pinia/setting'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
//获取layout配置相关的仓库
let LayOutSettingStore = useLayOutSettingStore()
let fold = ref(false)
//获取路由对象
let $route = useRoute()
//点击图标的方法
const changeIcon = () => {
  //图标进行切换
  // LayOutSettingStore.fold = !LayOutSettingStore.fold
  LayOutSettingStore.toggleFold()
}
</script>
<script lang="ts">
export default {
  name: 'Breadcrumb',
}
</script>

<style scoped lang="scss">
.el-breadcrumb {
  display: flex;
  align-items: center;

  .el-breadcrumb__item {
    display: flex;
    align-items: center;

    .el-icon {
      // margin-right: 5px; // 图标和文本之间的间距
      color: #e1eff8;
    }

    span {
      color: #e1eff8;
      margin: 0 5px; // 文本前后都增加间隔
    }
    &:not(:last-child)::after {
      content: ' '; // 定义间隔为空格
      color: #e1eff8;
      margin-left: 5px; // 间隔之后的间距
    }
  }
}
@media screen and (max-width: 768px) {
  .el-breadcrumb {
    .el-breadcrumb__item {
      // 在小屏幕上隐藏面包屑项，只显示当前页面的标题
      &:not(:last-child) {
        display: none;
      }
    }
  }
}
</style>
