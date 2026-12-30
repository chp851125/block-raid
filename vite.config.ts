import {defineConfig} from 'vite'

export default defineConfig({
  base: '/block-raid/',
  build: {target: 'es2022', chunkSizeWarningLimit: 2000}
})
