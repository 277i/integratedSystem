<template>
  <div class="layout_container">
    <!-- 左侧菜单 -->
    <div class="layout_slider" :class="{ fold: LayOutSettingStore.fold }">
      <Logo></Logo>
      <!-- 菜单滚动组件 -->
      <el-scrollbar class="scrollbar">
        <el-menu :collapse="LayOutSettingStore.fold ? true : false" :default-active="$route.path">
          <!--根据路由动态生成菜单-->
          <Menu :menuList="readyroute"></Menu>
        </el-menu>
      </el-scrollbar>
    </div>
    <!-- 顶部导航 -->
    <div class="layout_tabbar" :class="{ fold: LayOutSettingStore.fold }">
      <Tabbar></Tabbar>
    </div>
    <!-- 内容展示区域 -->
    <div class="layout_main" :class="{ fold: LayOutSettingStore.fold }">
      <Main></Main>
    </div>
  </div>
</template>
<script setup lang="ts" name="LayoutContainer">
//获取路由对象
import { useRoute } from 'vue-router'
//图标组件
import Logo from './logo/index.vue'
//菜单组件
import Menu from './menu/index.vue'
//菜单组件
import Main from './main/index.vue'
//顶部导航组件
import Tabbar from './tabbar/index.vue'
import { constantRoute } from '@/router/index'
//获取用户相关的小仓库
import { useUserStore } from '@/pinia/user'
import { useLayOutSettingStore } from '@/pinia/setting'
const readyroute = []
constantRoute.forEach((v) => {
  if (v.path == '/') {
    v.children.forEach((s) => {
      readyroute.push(s)
    })
  }
})
const userStore = useUserStore()
//获取layout配置仓库
let LayOutSettingStore = useLayOutSettingStore()
//获取路由对象
let $route = useRoute()
</script>
<script lang="ts">
export default {
  name: 'Layout',
}
</script>
<style lang="scss" scoped>
.layout_container {
  width: 100%;
  height: 100vh;
  background: url(/public/layout/layout-backup.png);
  .layout_slider {
    width: $base-menu-width;
    height: 100vh;
    // background: $base-menu-background;
    background: url(/public/layout//left/left-backup.png);
    background-size: 100% 100%;
    transition: all 0.3s;
    // background: #229,85,29;
    // border: 2px solid #4051b3;
    animation: glowing 1.5s ease-in-out infinite;
    // box-shadow: inset 0 0 10px rgba(109, 91, 91, 0.5);
    position: fixed;
    transition: width 0.3s;
    left: 0;
    top: 0;
    .layout_slider.is-folded {
      width: 0;
    }
    // z-index: 1000;
    .scrollbar {
      width: 100%;
      height: calc(100vh - $base-menu-logo-height);
      background: #ffffff;
      .el-menu {
        border-right: none;
      }
    }
  }

  .layout_tabbar {
    //定位顶部
    position: fixed;
    top: 0px;
    //calc() 函数计算元素的宽度。
    width: calc(100% - $base-menu-width);
    // width: 100%;
    height: $base-tabbar-height;
    color: #0b174a;
    background: #ffffff;
    left: $base-menu-width;
    transition: all 0.3s;
    &.fold {
      width: calc(100vw - $base-menu-min-width);
      left: $base-menu-min-width;
    }
  }
  .layout_main {
    position: absolute;
    width: calc(100% - $base-menu-width);
    height: calc(100vh - $base-tabbar-height);
    left: $base-menu-width;
    top: $base-tabbar-height;
    background: #ffffff;
    box-shadow: inset 0 0 10px rgba(109, 91, 91, 0.5);

    //间隔
    padding: 10px 10px 0 10px;
    //滚动条
    overflow: auto;
    // transition: all 0.3s;
    transition: left 0.3s;
    .layout_main.is-folded {
      left: 0;
    }
    &.fold {
      width: calc(100vw - $base-menu-min-width);
      left: $base-menu-min-width;
    }
  }
}

@media screen and (max-width: 768px) {
  .layout_container {
    .layout_slider {
      // height: 100vh;
      // top: $base-tabbar-height; // 在tabbar下方开始
      // left: -$base-menu-width; // 隐藏菜单
      width: 0px;
    }
    .fold {
      width: 50px;
    }
    .layout_tabbar {
      width: 100%; // Full width
      left: 0;
    }

    .layout_main {
      width: 100%; // 占满整个宽度
      // height: calc(100vh - #{$base-tabbar-height}); // 减去tabbar的高度
      // top: $base-tabbar-height; // 在tabbar下方开始
      // // z-index: 1024;
      left: 0;
      padding: 0px;
    }
  }
}
</style>
