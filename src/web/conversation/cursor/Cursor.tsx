// Cursor mode on the desktop layout: mounts the key owner, the engine and the mode indicator, and everything they listen to.
// Unmounting leaves no listener, observer, box or highlight.
import { Show, createEffect, createSignal, on, onCleanup, onMount } from 'solid-js'
import type { Session } from '../data/session'
import { useTransport } from '../data/transport'
import { noteFieldOpen } from '../notes/NoteField'
import { clipboardByCommand } from './clipboard'
import { createEngine } from './engine'
import { setSearchEnter } from './flags'
import { frontId } from './front'
import { installCursorKeys } from './keys'
import { currentSelection, frontSurface, mode, moved, notice, pendingKeys, registerSurfaces, resetCursor, type Mode } from './state'
import { createSurfaces } from './surface'
import { installWire } from './wire'
import { SelectionMenu } from './SelectionMenu'
import './cursor.css'

const NAME: Record<Mode, string> = { cursor: 'Cursor', visual: 'Visual', line: 'Visual line' }

export function CursorMode(p: { session: Session }) {
  const transport = useTransport()
  const [spoken, setSpoken] = createSignal('')
  createEffect(on(mode, (m, was) => {
    // a yank ends the selection and says "Copied": that is the news, not the mode
    if (m === 'cursor' && was && notice()) return
    if (m) setSpoken(m === 'cursor' && !was ? 'Cursor mode' : `${NAME[m]} mode`)
    else if (was) setSpoken('Cursor mode off')
  }))
  createEffect(on(notice, n => { if (n) setSpoken(n.text) }))

  let engineRef: ReturnType<typeof createEngine> | undefined
  onMount(() => {
    registerSurfaces(createSurfaces(p.session))
    const engine = createEngine()
    engineRef = engine
    const offKeys = installCursorKeys(engine)
    setSearchEnter(() => void engine.searchEnter())
    const offWire = installWire(p.session, transport)

    // opening or closing a view ends cursor mode
    createEffect(on(frontId, () => engine.leave(), { defer: true }))
    createEffect(on(moved, () => engine.refresh(), { defer: true }))

    // the layout or the text changed: the box, the selection and the positions follow (D8)
    let raf = 0
    // not under a note field: drawing the selection again would take the caret out of it
    const later = () => { if (mode()) raf ||= requestAnimationFrame(() => { raf = 0; if (!noteFieldOpen()) engine.refresh() }) }
    createEffect(on(noteFieldOpen, open => { if (!open) later() }, { defer: true }))
    let watched: Element | null = null
    const mo = new MutationObserver(records => {
      if (records.some(r => r.type !== 'childList' || [...r.addedNodes, ...r.removedNodes].some(n => !(n as Element).classList?.contains('cursor-layer')))) later()
    })
    const ro = new ResizeObserver(later)
    createEffect(on(mode, m => {
      const root = m ? (frontSurface()?.surface.root() ?? null) : null
      if (root === watched) return
      mo.disconnect()
      ro.disconnect()
      watched = root
      if (!root) return
      mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open', 'hidden'] })
      ro.observe(root)
      for (const c of root.children) ro.observe(c)
    }))

    // the reader's own move takes over from a motion on its way
    const onWheel = () => engine.cancel()
    const onCopy = (e: ClipboardEvent) => {
      if (engine.writing() || clipboardByCommand() || (mode() !== 'visual' && mode() !== 'line')) return
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return
      const s = currentSelection()
      if (!s?.text || !e.clipboardData) return
      e.clipboardData.setData('text/plain', s.text)
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    const down = (e: MouseEvent) => engine.mouseDown(e)
    const up = (e: MouseEvent) => engine.mouseUp(e)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('scroll', later, { passive: true, capture: true })
    window.addEventListener('resize', later)
    window.addEventListener('copy', onCopy, true)
    window.addEventListener('mousedown', down, true)
    window.addEventListener('mouseup', up, true)
    onCleanup(() => {
      offKeys()
      offWire()
      setSearchEnter(undefined)
      mo.disconnect()
      ro.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', later, true)
      window.removeEventListener('resize', later)
      window.removeEventListener('copy', onCopy, true)
      window.removeEventListener('mousedown', down, true)
      window.removeEventListener('mouseup', up, true)
      engine.dispose()
      engineRef = undefined
      registerSurfaces(undefined)
      resetCursor()
    })
  })

  return (
    <>
      <Show when={mode() || notice()}>
        <div class="cursor-indicator" data-testid="cursor-indicator" aria-hidden="true">
          <Show when={mode()}>{m => <span class="cursor-mode-name" data-testid="cursor-mode">{NAME[m()]}</span>}</Show>
          <Show when={pendingKeys()}><span class="cursor-pending" data-testid="cursor-pending">{pendingKeys()}</span></Show>
          <Show when={notice()}>{n => <span class="cursor-notice" classList={{ failed: n().failed }} data-testid="cursor-notice">{n().text}</span>}</Show>
        </div>
      </Show>
      <div class="sr-only" role="status" aria-live="polite" data-testid="cursor-live">{spoken()}</div>
      <SelectionMenu copy={(text, range) => engineRef?.copy(text, range) ?? Promise.resolve(false)} />
    </>
  )
}
