import { Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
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
  return <Show when={reachable()}><Show when={layout() === 'phone'} fallback={<ComposerBox />}><PhoneComposer /></Show></Show>
}
/** The conflict, "changed elsewhere" and error notes: the same on the page and in the phone's sheet. */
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


function ComposerBox() {
  let root!: HTMLDivElement
  let ta!: HTMLTextAreaElement
  onMount(() => {
    registerField(ta)
    onCleanup(installComposerSync())
    onCleanup(() => registerField(undefined))
  })
  const grow = () => {
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, window.innerHeight / 3)}px`
  }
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
  const mod = isMac ? '⌘' : 'Ctrl'
  return (
      <div ref={root} class="composer" classList={{ focused: focused(), sending: sending() }} data-testid="composer">
        <ComposerNotes />
        <textarea
          ref={ta}
          data-testid="composer-input"
          rows="1"
          spellcheck={false}
          placeholder="Write the next prompt (i)"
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
              onMouseDown={e => e.preventDefault()} onClick={() => void send('steer')}>Steer</button>
          </Show>
          <button type="button" class="btn btn-text composer-btn primary" data-testid="composer-send" title={`Send (${mod}+Enter)`} disabled={sending() || !text().trim()}
            onMouseDown={e => e.preventDefault()} onClick={() => void send('submit')}>Send</button>
        </div>
      </div>
  )
}

/**
 * The phone's composer: a bar above the bottom edge that shows the draft, and the box itself as a full-screen sheet that
 * opens on a tap. Leaving the sheet (Done, or the app going to the background) writes the draft, as blurring does on the page.
 */
function PhoneComposer() {
  let root!: HTMLDivElement
  const [open, setOpen] = createSignal(false)
  const ro = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--composer-h', `${root?.offsetHeight ?? 0}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => { ro.observe(root); onCleanup(installComposerSync()) })
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--composer-h') })
  const first = () => text().trim().split('\n')[0] ?? ''
  return (
    <>
      <div ref={root} class="composer composer-bar" classList={{ sending: sending() }} data-testid="composer">
        <button type="button" class="composer-open" data-testid="composer-open" onClick={() => setOpen(true)}>
          <Show when={first()} fallback={<span class="composer-ph">Write the next prompt</span>}>{first()}</Show>
        </button>
        <Show when={conflict() || elsewhere() || problem()}><span class="composer-flag" aria-hidden="true">!</span></Show>
      </div>
      <Show when={open()}><ComposerSheet onClose={() => setOpen(false)} /></Show>
    </>
  )
}

function ComposerSheet(p: { onClose: () => void }) {
  let ta!: HTMLTextAreaElement
  onMount(() => {
    registerField(ta)
    ta.focus()
    ta.setSelectionRange(ta.value.length, ta.value.length)
  })
  onCleanup(() => registerField(undefined))
  // leaving writes the draft; a conflict keeps the sheet open, so both texts are in front of the reader
  const done = async () => { await write(); if (conflict()) return; ta.blur(); p.onClose() }
  const submit = async (mode: 'submit' | 'steer') => {
    await send(mode)
    if (!problem() && !text()) { p.onClose(); scrollToEnd() }
  }
  return (
    <div class="sheet composer-sheet" data-testid="composer-sheet" role="dialog" aria-modal="true" aria-label="Next prompt" classList={{ sending: sending() }}>
      <div class="sheet-head">
        <span class="sheet-title">Next prompt</span>
        <button type="button" class="btn btn-text" data-testid="composer-done" onClick={() => void done()}>Done</button>
      </div>
      <ComposerNotes />
      <textarea
        ref={ta}
        class="sheet-text"
        data-testid="composer-input"
        spellcheck={false}
        placeholder="Write the next prompt"
        aria-label="Next prompt"
        value={text()}
        onInput={e => setText(e.currentTarget.value)}
        onFocus={() => { setFocused(true); void refresh() }}
        onBlur={() => { setFocused(false); void write() }}
      />
      <div class="composer-row">
        <Show when={canSteer()}>
          <button type="button" class="btn btn-text composer-btn" data-testid="composer-steer" disabled={sending() || !text().trim()}
            onMouseDown={e => e.preventDefault()} onClick={() => void submit('steer')}>Steer</button>
        </Show>
        <button type="button" class="btn btn-text composer-btn primary" data-testid="composer-send" disabled={sending() || !text().trim()}
          onMouseDown={e => e.preventDefault()} onClick={() => void submit('submit')}>Send</button>
      </div>
    </div>
  )
}
