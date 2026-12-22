<template>
  <el-dialog v-model="visible" class="setting-dialog" width="720px" align-center>
    <template #header>
      <div class="setting-dialog__header">
        <div class="setting-dialog__title">
          {{ locale == 'en' ? currentSystem.enTitle : currentSystem.title }}-{{
            t('FirstUseGuide')
          }}
        </div>
      </div>
    </template>
    <div class="flow">
      <!-- 节点一：下载 -->
      <div class="flow-step">
        <div class="step-icon">
          <img src="@/assets/allScreen/upload.png" alt="下载安装包" />
        </div>
        <div class="step-title">{{ t('Download') }}</div>
        <div class="step-desc">{{ t('DownloadDesc') }}</div>
        <div class="step-download" @click="handleDownload">{{ t('DownloadClick') }}</div>
        <div v-if="currentSystem.protocol == 'ywcx://'">
          <div class="step-desc">{{ t('DownloadDesc2') }}</div>
        </div>
      </div>

      <div class="flow-arrow">
        <img src="@/assets/allScreen/jt.png" alt="箭头" />
      </div>

      <!-- 节点二：安装 -->
      <div class="flow-step">
        <div class="step-icon">
          <img src="@/assets/allScreen/sj.png" alt="安装" />
        </div>
        <div class="step-title">{{ t('installDesc') }}</div>
        <div class="step-desc">{{ t('installDesc2') }}</div>
      </div>

      <div class="flow-arrow">
        <img src="@/assets/allScreen/jt.png" alt="箭头" />
      </div>

      <div class="flow-step">
        <div class="step-icon">
          <img src="@/assets/allScreen/return.png" alt="返回页面" />
        </div>
        <div class="step-title">{{ t('returnPage') }}</div>
        <div class="step-desc">{{ t('returnPageDesc') }}</div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
// i18n
const { locale, t } = useI18n()
const props = defineProps({
  // 安装包地址，默认放在 public 目录下
  currentSystem: {
    type: Object,
  },
})
const visible = ref(false)
const openDialog = () => {
  visible.value = true
}
const handleDownload = () => {
  const link = document.createElement('a')
  link.href = props.currentSystem.package
  link.download = props.currentSystem.package.split('/').pop()
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
}
defineExpose({ openDialog })
</script>
<style lang="scss">
.setting-dialog {
  background: rgba(10, 36, 52, 0.94) !important;
  border: 0.1rem solid #38aaf2 !important;
  box-shadow:
    0 0 6px #38aaf2,
    0 0 12px rgba(56, 170, 242, 0.35) !important;
  border-radius: 10px !important;
  padding: 4rem 6rem !important;
  box-sizing: border-box;
  color: #fff;

  .el-dialog__header {
    padding: 0 0 18px !important;
    margin: 0;
  }
  .el-dialog__body {
    padding: 0 !important;
  }
  .el-dialog__headerbtn {
    top: 10px;
    right: 10px;
    .el-dialog__close {
      color: #8fc7ea;
    }
    &:hover .el-dialog__close {
      color: #fff;
    }
  }
}

.setting-dialog__header {
  text-align: center;
}

.setting-dialog__title {
  font-size: 1.4rem;
  font-weight: bold;
  letter-spacing: 0.12rem;
  color: #eaf6ff;
}

.setting-dialog .flow {
  display: flex;
  align-items: baseline;
  justify-content: center;
  padding: 6px 0 2px;
}

.setting-dialog .flow-step {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.setting-dialog .step-icon {
  width: 4rem;
  height: 4rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #38aaf2;
  border: 1px solid rgba(56, 170, 242, 0.45);
  background: radial-gradient(
    circle at 50% 45%,
    rgba(56, 170, 242, 0.2) 0%,
    rgba(56, 170, 242, 0.02) 72%
  );
  box-shadow:
    0 0 12px rgba(56, 170, 242, 0.22),
    inset 0 0 10px rgba(56, 170, 242, 0.14);
  img {
    width: 2rem;
    height: 2rem;
  }
}

.setting-dialog .step-title {
  margin-top: 1rem;
  font-size: 1rem;
  font-weight: 600;
  color: #eaf6ff;
}

.setting-dialog .step-desc {
  margin-top: 0.4rem;
  font-size: 0.7rem;
  line-height: 1.6;
  color: rgba(180, 210, 230, 0.55);
}

.setting-dialog .step-download {
  margin-top: 0.4rem;
  padding-bottom: 1px;
  font-size: 0.7rem;
  color: #38aaf2;
  cursor: pointer;
  border-bottom: 1px dashed rgba(56, 170, 242, 0.5);
  transition:
    color 0.2s ease,
    border-color 0.2s ease;

  &:hover {
    color: #7fd0ff;
    border-color: #7fd0ff;
  }
}

.setting-dialog .flow-arrow {
  img {
    width: 5rem;
    height: auto;
  }
}

@media screen and (max-width: 768px) {
  .setting-dialog {
    width: 92% !important;
    padding: 1.5rem 1.25rem 1.25rem !important;
  }

  .setting-dialog .el-dialog__header {
    padding: 0 0 10px !important;
  }

  .setting-dialog__title {
    padding: 0 1rem;
    font-size: 1rem;
    line-height: 1.4;
    letter-spacing: 0.05rem;
  }

  .setting-dialog .flow {
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem 0;
  }

  .setting-dialog .flow-step {
    flex: none;
    width: 100%;
    padding: 0 0.25rem;
    box-sizing: border-box;
  }

  .setting-dialog .step-icon {
    width: 2.75rem;
    height: 2.75rem;
    img {
      width: 1.5rem;
      height: 1.5rem;
    }
  }

  .setting-dialog .step-title {
    margin-top: 0.6rem;
    font-size: 0.875rem;
  }

  .setting-dialog .step-desc {
    margin-top: 0.25rem;
    font-size: 0.75rem;
    line-height: 1.5;
  }

  .setting-dialog .step-download {
    margin-top: 0.4rem;
    font-size: 0.75rem;
  }

  .setting-dialog .flow-arrow {
    width: 100%;
    height: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    img {
      width: 2rem;
      height: auto;
      transform: rotate(90deg);
    }
  }
}
</style>
