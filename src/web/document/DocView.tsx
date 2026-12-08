import { createEffect, createSignal, onCleanup, onMount, For, Show } from 'solid-js'
import { insertBlocksAsync, renderMarkdown } from '../render/md'
import { addAnchors } from '../render/enhance'
import { prefs } from '../conversation/prefs'
import { rebase } from './rebase'
import type { DocumentState } from './data'

export interface Heading { id: string; text: string; level: number; el: HTMLElement }

export const [tocOpen, setTocOpen] = createSignal(
  prefs.get('cp-doc-toc') !== null ? prefs.get('cp-doc-toc') === '1' : matchMedia('(min-width: 900px)').matches,
)
export const toggleToc = () => { const v = !tocOpen(); setTocOpen(v); prefs.set('cp-doc-toc', v ? '1' : '0') }

/** The rendered document and its headings list. Re-renders diff by block key, so unchanged blocks keep their DOM and the scroll position stays. */
export function DocView(p: { hash: string; state: DocumentState }) {
  let el!: HTMLDivElement
  const [heads, setHeads] = createSignal<Heading[]>([])
  const [active, setActive] = createSignal('')
  let run = 0

  createEffect(() => {
    const d = p.state.doc()
    if (!d) return
    const my = ++run
    const y = scrollY
    void renderMarkdown(d.md, { demote: false }).then(async blocks => {
      if (my !== run) return
      await insertBlocksAsync(el, blocks)
      if (my !== run) return
      rebase(el, p.hash)
      addAnchors(el)
      setHeads([...el.querySelectorAll<HTMLElement>('h1,h2,h3')].map(h => ({
        id: h.id, level: Number(h.tagName[1]), el: h, text: (h.textContent ?? '').replace(/#$/, ''),
      })))
      // keep the reader where they were (the first render of a #fragment address scrolls there instead)
      if (y > 0 && Math.abs(scrollY - y) > 1) scrollTo({ top: y })
      else if (y === 0 && location.hash && !el.dataset.jumped) { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }
      el.dataset.jumped = '1'
      el.dataset.ready = String(my)
      onScroll()
    }, () => { if (my === run) el.textContent = d.md })
  })

  const onScroll = () => {
    let cur = ''
    for (const h of heads()) { if (h.el.getBoundingClientRect().top <= 80) cur = h.id; else break }
    setActive(cur)
  }
  onMount(() => addEventListener('scroll', onScroll, { passive: true }))
  onCleanup(() => { run++; removeEventListener('scroll', onScroll) })

  return (
    <>
      <nav id="toc" classList={{ open: tocOpen() }} data-testid="toc" aria-label="Headings">
        <Show when={heads().length} fallback={<div class="toc-empty">No headings</div>}>
          <For each={heads()}>{h => (
            <a href={`#${h.id}`} class={`toc-h${h.level}`} classList={{ active: active() === h.id }} title={h.text}
              onClick={e => { e.preventDefault(); h.el.scrollIntoView(); history.replaceState(null, '', `#${h.id}`) }}>{h.text}</a>
          )}</For>
        </Show>
      </nav>
      <main id="content" classList={{ 'toc-open': tocOpen() }}>
        <Show when={p.state.error()}>{e => <div class="status-msg" data-testid="error">{e()}</div>}</Show>
        <Show when={p.state.doc()?.gone}>
          <div class="doc-gone" role="status" data-testid="gone">This file is gone. Showing its last content.</div>
        </Show>
        <div ref={el} class="md doc-body" data-testid="doc" />
      </main>
    </>
  )
}
