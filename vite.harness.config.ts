import { defineConfig, mergeConfig } from 'vite'
import { resolve } from 'node:path'
import base from './vite.config'

// Test-only build of the render harness (not part of dist/): `vite build -c vite.harness.config.ts`.
export default mergeConfig(
  base,
  defineConfig({
    build: {
      outDir: '../../.harness-dist',
      rollupOptions: {
        input: {
          harness: resolve(import.meta.dirname, 'src/web/dev/render-harness.html'),
          nvim: resolve(import.meta.dirname, 'src/web/dev/nvim-harness.html'),
          embed: resolve(import.meta.dirname, 'src/web/dev/embed-harness.html'),
        },
      },
    },
  }),
  true,
)
