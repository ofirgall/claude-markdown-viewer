import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import { resolve } from 'node:path'

// Pages: dist/web/{conversation,document}.html with hashed assets/.
export default defineConfig({
  root: 'src/web',
  base: '/',
  plugins: [solid()],
  build: {
    outDir: '../../dist/web',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        conversation: resolve(import.meta.dirname, 'src/web/conversation.html'),
        document: resolve(import.meta.dirname, 'src/web/document.html'),
      },
    },
  },
  worker: { format: 'es' },
})
