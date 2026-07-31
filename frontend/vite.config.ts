import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import ui from '@nuxt/ui/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    ui({
      icon: {
        clientBundle: {
          scan: true,
        },
      },
      ui: {
        colors: {
          primary: 'amber',
          neutral: 'stone',
          warning: 'orange',
        },
        modal: {
          slots: {
            content:
              'bg-parchment border-2 border-parchment-border rounded-md shadow-[0_4px_24px_rgba(0,0,0,0.3)] flex flex-col focus:outline-none dark:bg-parchment-dark dark:border-parchment-border-dark dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)]',
            header:
              'flex items-center gap-1.5 p-6 pb-4 border-b-2 border-dashed border-parchment-border dark:border-parchment-border-dark',
            body: 'flex-1 overflow-y-auto px-6 py-0',
            footer: 'flex items-center gap-1.5 pt-2 px-6 pb-6',
          },
        },
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
