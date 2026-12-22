<template>
  <div class="protocol-page">
    <div class="protocol-shell">
      <el-card shadow="never" class="guide-card">
        <template #header>
          <div class="card-header">
            <span>使用说明</span>
          </div>
        </template>
        <div class="guide-list">
          <div>1. 填入各程序实际安装的完整路径，点击【确认输入并导出 <code>.reg</code> 】。</div>
          <div>2. 下载完成后，双击导出的 <code>.reg</code> 文件并确认导入。</div>
          <div>3. 需要恢复默认未配置状态时，点击【一键清空配置】导出删除注册表文件。</div>
        </div>
      </el-card>
      <div class="content-grid">
        <el-card shadow="hover" class="panel-card">
          <template #header>
            <div class="card-header">
              <span>路径配置</span>
            </div>
          </template>
          <el-form label-position="top" class="config-form">
            <el-form-item>
              <template #label>
                <span>QQ 可执行文件路径</span>
                <el-link type="primary" style="margin-left: 8px; font-size: 12px" @click="download"
                  >去下载</el-link
                >
              </template>
              <el-input v-model="config.qqPath" placeholder="例如：D:\app\QQ.exe" clearable />
            </el-form-item>
            <el-form-item>
              <template #label>
                <span>微信可执行文件路径</span>
                <el-link type="primary" style="margin-left: 8px; font-size: 12px" @click="download"
                  >去下载</el-link
                >
              </template>
              <el-input
                v-model="config.wechatPath"
                placeholder="例如：D:\app\Weixin\Weixin.exe"
                clearable
              />
            </el-form-item>
          </el-form>
          <el-alert
            title="路径需要填写完整路径。例如：D:\app\QQ.exe"
            type="info"
            :closable="false"
            show-icon
          />
          <div class="action-row">
            <el-button type="primary" plain @click="confirmConfig"> 确认输入并导出 reg </el-button>
            <el-button type="danger" plain @click="exportClearConfig"> 一键清空配置 </el-button>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
const config = ref({
  qqPath: 'D:\\app\\QQ.exe',
  wechatPath: 'D:\\app\\Weixin\\Weixin.exe',
})
function getProtocolConfigs() {
  return [
    {
      protocol: 'qq', //协议名
      label: 'QQ Launch',
      exePath: config.value.qqPath.trim(),
    },
    {
      protocol: 'wechat',
      label: 'WeChat Launch',
      exePath: config.value.wechatPath.trim(),
    },
  ]
}
// "D:\app\QQ.exe" "%1" → \"D:\\app\\QQ.exe\" \"%1\"
//字符串转义`D:\app` → `D:\\app` `abc"123` → `abc\"123`
function escapeRegString(value) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}
function buildProtocolCommand(exePath) {
  return `"${exePath}" "%1"`
}
//生成 reg 文本  mode： set 设置  clear 清空
function buildRegContent(mode = 'set') {
  const lines = ['Windows Registry Editor Version 5.00', '']
  getProtocolConfigs().forEach((config, index) => {
    //清空配置
    if (mode === 'clear') {
      lines.push(`; ${index + 1}. 清空 ${config.protocol.toUpperCase()} 协议配置`)
      lines.push(`[-HKEY_CLASSES_ROOT\\${config.protocol}]`)
      lines.push('')
      return
    }
    //设置配置
    // 转义路径中的特殊字符
    const escapedCommand = escapeRegString(buildProtocolCommand(config.exePath))
    lines.push(`; ${index + 1}. 启动 ${config.protocol.toUpperCase()}，协议名：${config.protocol}`)
    lines.push(`[HKEY_CLASSES_ROOT\\${config.protocol}]`)
    lines.push(`@="URL:${config.label}"`)
    lines.push('"URL Protocol"=""')
    lines.push(`[HKEY_CLASSES_ROOT\\${config.protocol}\\shell\\open\\command]`)
    lines.push(`@="${escapedCommand}"`)
    lines.push('')
  })
  return lines.join('\r\n')
}
// 把 JS 字符串，编码成 UTF‑16LE（小端序）二进制 ArrayBuffer，并且带上 BOM 头
function encodeUtf16Le(text) {
  const buffer = new ArrayBuffer(2 + text.length * 2)
  const view = new DataView(buffer)
  view.setUint16(0, 0xfeff, true)
  for (let index = 0; index < text.length; index += 1) {
    view.setUint16(2 + index * 2, text.charCodeAt(index), true)
  }
  return buffer
}
function downloadRegFile(content, fileName) {
  const blob = new Blob([encodeUtf16Le(content)], {
    type: 'application/octet-stream',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${dayjs().format('YYYYMMDDHHmmss')}_${fileName}`
  link.click()
  URL.revokeObjectURL(url)
}
function validatePaths() {
  //路径为空或者文件结尾不是 exe 格式，提示用户填写正确的路径格式
  const invalidConfig = getProtocolConfigs().find(
    (item) => !item.exePath || !/\.exe$/i.test(item.exePath),
  )
  if (!invalidConfig) {
    return true
  }
  ElMessage.warning(`请先填写正确的 ${invalidConfig.protocol.toUpperCase()} 可执行文件路径`)
  return false
}

function exportReg(mode, fileName, successMessage) {
  downloadRegFile(buildRegContent(mode), fileName)
  if (mode === 'clear') {
    config.value.qqPath = ''
    config.value.wechatPath = ''
  }
  ElMessage({
    message: successMessage,
    grouping: true,
    type: 'success',
  })
}
async function confirmConfig() {
  if (!validatePaths()) {
    return
  }
  try {
    await ElMessageBox.confirm(
      '确认路径无误后，将导出 reg 文件。下载完成后请双击该文件并确认导入注册表。',
      '准备导出',
      {
        confirmButtonText: '立即导出',
        cancelButtonText: '取消',
        type: 'warning',
      },
    )

    exportReg('set', 'set.reg', 'reg 文件已导出，请双击文件完成注入')
  } catch {
    ElMessage.info('已取消导出')
  }
}
async function exportClearConfig() {
  if (config.value.qqPath == '' && config.value.wechatPath == '') {
    ElMessage({
      message: '请先进行路径配置！',
      grouping: true,
      type: 'warning',
    })
    return
  }
  try {
    await ElMessageBox.confirm(
      '将导出一个用于删除当前配置的协议注册项的 reg 文件，同时清空当前页面的路径配置。',
      '确认清空配置',
      {
        confirmButtonText: '导出清空 reg',
        cancelButtonText: '取消',
        type: 'warning',
      },
    )
    exportReg('clear', 'clear.reg', '清空配置 reg 已导出，请双击文件完成注入')
  } catch {
    ElMessage.info('已取消清空操作')
  }
}
const download = () => {
  const link = document.createElement('a')
  link.href = '/20250118.zip' // public目录资源，直接根路径
  link.download = '20250118.zip'
  link.click()
}
</script>
<style scoped>
.protocol-page {
  height: 100vh;
  padding: 32px;
  background:
    radial-gradient(circle at top left, rgba(64, 158, 255, 0.14), transparent 28%),
    linear-gradient(180deg, #f5f9ff 0%, #f7f8fc 100%);
  box-sizing: border-box;
}

.protocol-shell {
  /* max-width: 1200px; */
  width: 80%;
  height: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.content-grid {
  flex: 1;
  min-height: 0;
}

.panel-card,
.guide-card {
  border: none;
  border-radius: 22px;
  box-shadow: 0 14px 40px rgba(15, 23, 42, 0.08);
}
.panel-card {
  height: 100%;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 16px;
  font-weight: 600;
}

.config-form {
  margin-bottom: 20px;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

.summary-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 16px;
  background: #f8fafc;
}

.summary-label {
  font-size: 13px;
  color: #64748b;
}

.summary-value {
  color: #0f172a;
  word-break: break-all;
}

.preview-box {
  margin: 0;
  padding: 16px;
  min-height: 320px;
  border-radius: 16px;
  background: #0f172a;
  color: #dbeafe;
  font-size: 12px;
  line-height: 1.7;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.guide-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #475569;
  line-height: 1.7;
}

@media (max-width: 960px) {
  .protocol-page {
    padding: 20px;
  }
}
</style>
