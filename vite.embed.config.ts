import { defineConfig, type Plugin } from 'vite'
import solid from 'vite-plugin-solid'
import fs from 'node:fs'
import { resolve } from 'node:path'
import { scopeCssPlugin } from './src/web/embed/scope-css.ts'

// The embed (mobile-viewer D1): dist/embed/ = mdp-embed.js (ESM, Solid bundled), mdp-embed.css (one file, scoped under
// `.mdp-embed`), the Markdown worker and the lazy chunks (Mermaid, highlight.js) under assets/, and mdp-embed.d.ts.
// A host serves the folder from its own origin; the worker and chunks are found relative to mdp-embed.js.
const types = (): Plugin => ({
  name: 'mdp-embed-types',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'mdp-embed.d.ts', source: fs.readFileSync(resolve(import.meta.dirname, 'src/web/embed/mdp-embed.d.ts'), 'utf8') })
  },
})

export default defineConfig({
  root: 'src/web',
  base: './',
  plugins: [solid(), types()],
  css: { postcss: { plugins: [scopeCssPlugin('.mdp-embed')] } },
  build: {
    outDir: '../../dist/embed',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: resolve(import.meta.dirname, 'src/web/embed/index.tsx'),
      formats: ['es'],
      fileName: () => 'mdp-embed.js',
      cssFileName: 'mdp-embed',
    },
    rollupOptions: { output: { chunkFileNames: 'assets/[name]-[hash].js', assetFileNames: a => (a.names?.some(n => n.endsWith('.css')) ? 'mdp-embed[extname]' : 'assets/[name]-[hash][extname]') } },
  },
  worker: { format: 'es' },
})
