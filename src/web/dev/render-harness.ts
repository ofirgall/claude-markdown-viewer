// Dev/test only: renders a large fixture through the worker and the main-thread inserter.
// The Playwright test calls window.__render() with a long-task observer installed.
import '../styles/base.css' // the font variables
import '../styles/markdown.css'
import '../styles/hljs.css'
import { renderMarkdown, insertBlocksAsync } from '../render/md'
import { bigFixture } from '../render/fixtures'

declare global {
  interface Window {
    __done: boolean
    __render: () => Promise<{ blocks: number; ms: number }>
  }
}

window.__done = false
window.__render = async () => {
  window.__done = false
  const t0 = performance.now()
  const blocks = await renderMarkdown(bigFixture(5, 2000), { demote: true })
  const out = document.getElementById('out')!
  await insertBlocksAsync(out, blocks)
  window.__done = true
  return { blocks: blocks.length, ms: performance.now() - t0 }
}
