import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { builtinModules } from 'node:module'

// Daemon + CLI: one bundled ESM file, dist/mdp.mjs, run with node.
export default defineConfig({
  build: {
    ssr: true,
    target: 'node18',
    outDir: 'dist',
    emptyOutDir: false,
    minify: false,
    rollupOptions: {
      input: resolve(import.meta.dirname, 'src/daemon/main.ts'),
      external: [...builtinModules, /^node:/],
      output: {
        format: 'es',
        entryFileNames: 'mdp.mjs',
        banner: '#!/usr/bin/env node',
      },
    },
  },
  ssr: { noExternal: true },
})
