import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 128000 },
  worker: { format: 'iife' },
})
