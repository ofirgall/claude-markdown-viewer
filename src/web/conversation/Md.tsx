import { createEffect, onCleanup } from 'solid-js'
import { insertBlocksAsync, renderMarkdown, type Block } from '../render/md'

// Re-mounting a turn renders the same text again: keep the worker's answers for the recent ones.
const CACHE_MAX = 300
const cache = new Map<string, Block[]>()
function render(text: string): Promise<Block[]> {
  const hit = cache.get(text)
  if (hit) {
    cache.delete(text)
    cache.set(text, hit)
    return Promise.resolve(hit)
  }
  return renderMarkdown(text, { demote: true }).then(blocks => {
    cache.set(text, blocks)
    if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!)
    return blocks
  })
}

/** Markdown text rendered through the worker into keyed blocks; re-renders diff by block key.
 * `onSettled` runs after each render (first or later) has been inserted. */
export function Md(p: { text: string; class?: string; onSettled?: () => void }) {
  let el!: HTMLDivElement
  let run = 0
  createEffect(() => {
    const text = p.text
    const my = ++run
    void render(text).then(async blocks => {
      if (my !== run) return
      await insertBlocksAsync(el, blocks)
      if (my === run) p.onSettled?.()
    }, () => {
      if (my !== run) return
      el.textContent = text
      p.onSettled?.()
    })
  })
  onCleanup(() => { run++ })
  return <div ref={el} class={`md ${p.class ?? ''}`} />
}
