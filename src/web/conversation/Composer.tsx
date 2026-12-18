import { Show, createEffect, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { useTransport } from './data/transport'
import { canSteer, conflict, elsewhere, focused, initComposer, installComposerSync, keepMine, problem, reachable, refresh, registerField, send, sending, setFocused, setText, takeTheirs, text, write } from './draft'
import { scrollToEnd } from './nav'
import { follow } from './ui'
import { useLayout } from './layout'

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** Pinned under the list, outside the virtual scroller. Its height is published as --composer-h, which the list's bottom padding adds. */
export function Composer(p: { session: Session }) {
  initComposer(p.session, useTransport())
  const layout = useLayout()
  return <Show when={reachable()}><ComposerBox phone={layout() === 'phone'} /></Show>
}
/** The conflict, "changed elsewhere" and error notes: the same on the page and on the phone (compact there). */
function ComposerNotes() {
  return (
    <>
      <Show when={conflict()}>
        {c => (
          <div class="composer-conflict" role="alert" data-testid="composer-conflict">
            <div class="cc-head">The draft changed elsewhere while you edited. Nothing was overwritten.</div>
            <div class="cc-cols">
              <div><div class="cc-label">Yours</div><pre data-testid="conflict-mine">{c().mine}</pre></div>
              <div><div class="cc-label">Theirs</div><pre data-testid="conflict-theirs">{c().theirs}</pre></div>
            </div>
            <div class="cc-actions">
              <button type="button" class="btn btn-text" data-testid="keep-mine" onClick={() => void keepMine()}>Keep mine</button>
              <button type="button" class="btn btn-text" data-testid="take-theirs" onClick={takeTheirs}>Take theirs</button>
            </div>
          </div>
        )}
      </Show>
      <Show when={elsewhere() && !conflict()}>
        <div class="composer-note" data-testid="composer-elsewhere">Changed elsewhere. Your text is kept; saving will ask which to keep.</div>
      </Show>
      <Show when={problem()}>
        <div class="composer-note err" role="alert" data-testid="composer-error">{problem()}</div>
      </Show>
    </>
  )
}


/**
 * The phone's bar sits at the bottom of the *visual* viewport: iOS leaves the layout viewport alone when the keyboard opens, so a
 * `bottom:0` bar would be under it. `--kb` is how far the visual viewport's bottom is above the layout viewport's.
 */
function trackKeyboard(onChange: () => void): () => void {
  const vv = window.visualViewport
  const root = document.documentElement
  if (!vv) { root.style.setProperty('--kb', '0px'); return () => root.style.removeProperty('--kb') }
  const apply = () => {
    root.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.offsetTop - vv.height))}px`)
    onChange()
  }
  apply()
  vv.addEventListener('resize', apply)
  vv.addEventListener('scroll', apply)
  return () => { vv.removeEventListener('resize', apply); vv.removeEventListener('scroll', apply); root.style.removeProperty('--kb') }
}

/** Phone: the bar grows in place, up to 40% of the visible viewport. Page: a third of the window. */
function ComposerBox(p: { phone: boolean }) {
  let root!: HTMLDivElement
  let ta!: HTMLTextAreaElement
  onMount(() => {
    registerField(ta)
    onCleanup(installComposerSync())
    onCleanup(() => registerField(undefined))
  })
  const grow = () => {
    ta.style.height = 'auto'
    const room = p.phone ? (window.visualViewport?.height ?? window.innerHeight) * 0.4 : window.innerHeight / 3
    ta.style.maxHeight = `${room}px`
    ta.style.height = `${Math.min(ta.scrollHeight, room)}px`
  }
  createEffect(() => { if (p.phone) onCleanup(trackKeyboard(() => queueMicrotask(() => ta && grow()))) })
  createEffect(() => { text(); focused(); queueMicrotask(() => ta && grow()) })

  // the list's bottom inset follows this element's height; in follow mode the newest line stays in view
  const ro = new ResizeObserver(() => {
    const h = root?.offsetHeight ?? 0
    document.documentElement.style.setProperty('--composer-h', `${h}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => ro.observe(root))
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--composer-h') })

  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing) return
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); void write(); ta.blur(); return }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void send('submit') }
    else if (e.key === 'Enter' && e.altKey) { e.preventDefault(); if (canSteer()) void send('steer') }
  }
  // a sent prompt ends editing on the phone: the bar collapses and the conversation follows
  const submit = async (mode: 'submit' | 'steer') => {
    await send(mode)
    if (p.phone && !problem() && !text()) { ta.blur(); scrollToEnd() }
  }
  const mod = isMac ? '⌘' : 'Ctrl'
  return (
      <div ref={root} class="composer" classList={{ focused: focused(), sending: sending(), phone: p.phone }} data-testid="composer">
        <ComposerNotes />
        <textarea
          ref={ta}
          data-testid="composer-input"
          rows="1"
          spellcheck={false}
          placeholder={p.phone ? 'Write the next prompt' : 'Write the next prompt (i)'}
          aria-label="Next prompt"
          value={text()}
          onInput={e => { setText(e.currentTarget.value); grow() }}
          onFocus={() => { setFocused(true); void refresh() }}
          onBlur={() => { setFocused(false); void write() }}
          onKeyDown={onKey}
        />
        <div class="composer-row">
          <div class="composer-hint" data-testid="composer-hint">
            <Show when={focused()}>{mod}+Enter send{canSteer() ? ` · Alt+Enter steer` : ''} · Esc leave</Show>
          </div>
          {/* mousedown is kept from taking the focus, so the box keeps its caret and the draft isn't written mid-click */}
          <Show when={canSteer()}>
            <button type="button" class="btn btn-text composer-btn" data-testid="composer-steer" title={`Steer the running turn (Alt+Enter)`} disabled={sending() || !text().trim()}
              onMouseDown={e => e.preventDefault()} onClick={() => void submit('steer')}>Steer</button>
          </Show>
          <button type="button" class="btn btn-text composer-btn primary" data-testid="composer-send" title={`Send (${mod}+Enter)`} disabled={sending() || !text().trim()}
            onMouseDown={e => e.preventDefault()} onClick={() => void submit('submit')}>Send</button>
        </div>
      </div>
  )
}
