import { defineConfig } from 'vite'

export default defineConfig({
  devtools: {
    
    apply: 'serve',
  },
  base: './',
  build: {
    outDir: 'docs',
  },
})
