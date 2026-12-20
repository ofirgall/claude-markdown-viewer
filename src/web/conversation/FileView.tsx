import { Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { useTransport } from './data/transport'
import { insertBlocksAsync, renderMarkdown } from '../render/md'
import { addAnchors } from '../render/enhance'
import { closeFile, fileScope, installFileHistory, relPath } from './files'
import { canReview, openReview } from './review/state'
import { overlayOpen, openFile } from './ui'

/**
 * An edited Markdown file shown over the conversation, which stays mounted and untouched underneath (so Back
 * lands on the same scroll position and follow state). Rendered by the shared worker and Mermaid, re-fetched
 * when the daemon announces a change on disk (a `file` event) and after a reconnect.
 */
export function FileView(p: { session: Session }) {
  const transport = useTransport()
  let box!: HTMLDivElement
  let body!: HTMLDivElement
  const [text, setText] = createSignal<string | null>(null)
  const [err, setErr] = createSignal<string | null>(null)
  let run = 0 // renders
  let gen = 0 // fetches

  async function load(path: string) {
    const my = ++gen
    try {
      const r = await transport.fetch(`file?path=${encodeURIComponent(path)}`, { cache: 'no-cache' })
      if (my !== gen) return
      if (r.status === 404) { setText(null); setErr('This file is not Markdown, or is no longer available, so it is not shown here.'); return }
      if (!r.ok) { setErr(`Could not load the file (${r.status}).`); return }
      const t = await r.text()
      if (my !== gen) return
      setErr(null)
      setText(t)
    } catch { /* offline: loaded again on reconnect */ }
  }

  // load on open; reload on a change event for this file and when the stream is back
  createEffect(() => {
    const f = openFile()
    gen++; run++
    setText(null); setErr(null)
    if (f) { body.replaceChildren(); void load(f) }
  })
  onMount(() => {
    onCleanup(p.session.onFile(e => { const f = openFile(); if (f && e.path === f) void load(f) }))
    onCleanup(installFileHistory())
  })
  let was = p.session.state.status
  createEffect(() => {
    const s = p.session.state.status
    const f = openFile()
    if (s === 'live' && was !== 'live' && f) void load(f)
    was = s
  })

  createEffect(() => {
    const t = text()
    if (t === null) return
    const my = ++run
    const y = box.scrollTop
    void renderMarkdown(t, { demote: false }).then(async blocks => {
      if (my !== run) return
      await insertBlocksAsync(body, blocks)
      if (my !== run) return
      addAnchors(body)
      if (y > 0 && Math.abs(box.scrollTop - y) > 1) box.scrollTop = y
      body.dataset.ready = String(my)
    }, () => { if (my === run) body.textContent = t })
  })

  // keys: Esc goes back; j/k/d/u/Space/g/G scroll the file (the conversation keymap is off while a file shows)
  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!openFile() || overlayOpen() || e.isComposing) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      if (e.key === 'Escape') { e.preventDefault(); closeFile(); return }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === ' ' && t && /^(BUTTON|SUMMARY|A)$/.test(t.tagName)) return
      const page = box.clientHeight - 56
      const by = (dy: number) => { e.preventDefault(); box.scrollBy({ top: dy, behavior: 'instant' }) }
      switch (e.key) {
        case 'j': by(84); break
        case 'k': by(-84); break
        case 'd': by(box.clientHeight / 2); break
        case 'u': by(-box.clientHeight / 2); break
        case ' ': by(e.shiftKey ? -page : page); break
        case 'g': e.preventDefault(); box.scrollTo({ top: 0, behavior: 'instant' }); break
        case 'G': e.preventDefault(); box.scrollTo({ top: box.scrollHeight, behavior: 'instant' }); break
      }
    }
    addEventListener('keydown', onKey)
    onCleanup(() => removeEventListener('keydown', onKey))
  })

  const ws = () => p.session.state.index?.meta?.workspace
  return (
    <div ref={box} class="file-view" classList={{ open: !!openFile() }} hidden={!openFile()} data-testid="file-view" role="region" aria-label="Edited file"
      onWheel={e => e.stopPropagation()}>
      <div class="fv-bar">
        <button type="button" class="btn btn-text" data-testid="file-back" title="Back to the conversation (Esc)" onClick={closeFile}>← Conversation</button>
        <span class="fv-path" data-testid="file-path" title={openFile() ?? ''}>{openFile() ? relPath(ws(), openFile()!) : ''}</span>
        <Show when={canReview(p.session.state) && openFile()}>{f => (
          <div class="rv-seg fv-switch" role="group" aria-label="Rendered file or its diff">
            <button type="button" class="rv-seg-btn" aria-pressed="true" data-testid="fv-rendered">Rendered</button>
            <button type="button" class="rv-seg-btn" aria-pressed="false" data-testid="fv-diff" onClick={() => openReview({ scope: fileScope(), path: f(), fromFile: true })}>Diff</button>
          </div>
        )}</Show>
      </div>
      <Show when={err()}>{e => <div class="fv-msg" data-testid="file-msg">{e()}<div class="fv-full">{openFile()}</div></div>}</Show>
      <div class="fv-content">
        <div ref={body} class="md doc-body" data-testid="file-doc" />
      </div>
    </div>
  )
}
