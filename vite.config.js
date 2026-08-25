import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
export default defineConfig((command, mode) => {
  //获取各种环境下的对应的变量
  const env = loadEnv(mode, process.cwd())

  return {
    plugins: [vue(), vueDevTools()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          javascriptEnabled: true,
          additionalData: `@use "@/style/variable.scss" as *;`,
        },
      },
    },
    build: {
      commonjsOptions: {
        include: [/node_modules/],
      },
    },
    // 代理跨域
    server: {
      host: '0.0.0.0',
      // port: 8889,//测试端口
      port: 8891, //实际使用端口
      open: true,
      cors: true,
      proxy: {
        '^/api': {
          //获取数据的服务器地址设置
          target: env.VITE_APP_BASE_API,
          //需要代理跨域
          changeOrigin: true,
          //路径重写
          rewrite: (path) => path.replace(/^\/fallback/, ''),
        },
      },
    },
  }
})
