import { defineConfig } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  build: { outDir: '../docs', emptyOutDir: true },
  plugins: [{
    name: 'pages-entry',
    apply: 'build',
    closeBundle() {
      // GitHub Pages serves the repository root. Keep the URL there while
      // resolving the generated entry point and artwork inside docs/.
      const html = readFileSync(new URL('./docs/index.html', import.meta.url), 'utf8')
      writeFileSync(new URL('./index.html', import.meta.url),
        html.replace('<title>', '<base href="./docs/"><title>'))
    }
  }]
})
