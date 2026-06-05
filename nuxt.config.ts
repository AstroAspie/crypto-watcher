import vuetify from 'vite-plugin-vuetify'
import { transformAssetUrls } from '@vuetify/loader-shared'

export default defineNuxtConfig({
  build: {
    transpile: ['vuetify'],
  },
  modules: [
    async (options, nuxt) => {
      nuxt.hooks.hook('vite:extendConfig', (config) => {
        config.plugins?.push(
          vuetify({
            autoImport: true,
          })
        )
      })
    },
  ],
  vite: {
    vue: {
      template: {
        transformAssetUrls,
      },
    },
    server: {
      hmr: {
        host: 'localhost',
        port: 3000,
        protocol: 'ws'
      }
    }
  },
  css: [
    'vuetify/styles',
    '@mdi/font/css/materialdesignicons.css',
  ],
  compatibilityDate: '2026-06-05'
})