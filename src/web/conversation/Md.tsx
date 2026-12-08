import { createEffect, onCleanup } from 'solid-js'
import { insertBlocksAsync, renderMarkdown } from '../render/md'

/** Markdown text rendered through the worker into keyed blocks; re-renders diff by block key. */
export function Md(p: { text: string; class?: string }) {
  let el!: HTMLDivElement
  let run = 0
  createEffect(() => {
    const text = p.text
    const my = ++run
    void renderMarkdown(text, { demote: true }).then(async blocks => {
      if (my !== run) return
      await insertBlocksAsync(el, blocks)
    }, () => { if (my === run) el.textContent = text })
  })
  onCleanup(() => { run++ })
  return <div ref={el} class={`md ${p.class ?? ''}`} />
}
