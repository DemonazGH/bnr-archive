import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://demonazgh.github.io',
  base: '/bnr-archive',
  output: 'static',
  build: { inlineStylesheets: 'never' },
})
