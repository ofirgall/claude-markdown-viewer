import { Show, createEffect, onCleanup, onMount } from 'solid-js'
import type { Session } from './data/session'
import { canSteer, conflict, elsewhere, focused, initComposer, installComposerSync, keepMine, problem, reachable, refresh, registerField, send, sending, setFocused, setText, takeTheirs, text, write } from './draft'
import { scrollToEnd } from './nav'
import { follow } from './ui'

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** Pinned under the list, outside the virtual scroller. Its height is published as --composer-h, which the list's bottom padding adds. */
export function Composer(p: { session: Session }) {
  initComposer(p.session)
  return <Show when={reachable()}><ComposerBox /></Show>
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
        <Show when={focused()}>
          <div class="composer-hint" data-testid="composer-hint">
            {mod}+Enter send{canSteer() ? ` · Alt+Enter steer` : ''} · Esc leave
          </div>
        </Show>
      </div>
  )
}
