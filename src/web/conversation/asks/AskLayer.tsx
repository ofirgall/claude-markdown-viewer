// The shell for asks (mobile-viewer D3): the "asking" banner above the composer and the form over the page: a dialog on the
// desktop, a full-screen sheet on the phone (the layout only restyles them: conversation.css). The forms are layout-agnostic (forms.tsx).
import { Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import type { Session } from '../data/session'
import { useTransport } from '../data/transport'
import { useLayout } from '../layout'
import { scrollToEnd } from '../nav'
import { follow, openFile, overlayOpen } from '../ui'
import { agentOpen, confirmOpen } from '../agents/state'
import { controlsOpen } from '../controls/state'
import { reviewOpen } from '../review/state'
import { AskForm, askKindLabel, askTitle } from './forms'
import { answer, askKeyOff, closeForm, current, ended, error, formOpen, initAsks, openForm, pending, position, sending, step, takesEnter } from './state'

export function AskLayer(p: { session: Session }) {
  const layout = useLayout()
  onMount(() => onCleanup(initAsks(p.session, useTransport(), layout() === 'phone' ? 'phone' : 'desktop')))
  return (
    <>
      <Show when={pending().length}><Banner /></Show>
      <Show when={formOpen() && (current() || ended())}><Overlay /></Show>
    </>
  )
}

/** Sits on top of the composer (or at the page's bottom); its height is --ask-h, which the list's bottom padding adds. */
function Banner() {
  let root!: HTMLDivElement
  const ro = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--ask-h', `${root?.offsetHeight ?? 0}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => ro.observe(root))
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--ask-h') })
  const first = () => pending()[0]!
  // name the key only while it would open the form: the page keymap's stand-downs (keys.ts) and the focus (D12)
  const away = () => askKeyOff() || formOpen() || overlayOpen() || controlsOpen() || confirmOpen() || reviewOpen() || agentOpen() || !!openFile()
  const [taken, setTaken] = createSignal(false)
  // Enter on the banner's own button opens the form too
  const look = (t: EventTarget | null) => setTaken(takesEnter(t) && !root.contains(t as Node))
  onMount(() => {
    const onIn = (e: FocusEvent) => look(e.target)
    const onOut = (e: FocusEvent) => look(e.relatedTarget)
    document.addEventListener('focusin', onIn)
    document.addEventListener('focusout', onOut)
    onCleanup(() => { document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut) })
  })
  // a focused element that is removed (the closed form's choice) may report no focusout: read again
  createEffect(() => { away(); queueMicrotask(() => look(document.activeElement)) })
  return (
    <div ref={root} class="ask-banner" role="status" data-testid="ask-banner" onClick={openForm}>
      <span class="ask-pulse" aria-hidden="true" />
      <span class="ask-banner-text"><b>Claude is asking</b> · {askKindLabel(first())}: <span class="ask-banner-title">{askTitle(first())}</span></span>
      <Show when={pending().length > 1}><span class="ask-count" data-testid="ask-count">{pending().length} asks</span></Show>
      <Show when={!first().answerable}><span class="ask-count">answer on the computer</span></Show>
      <button type="button" class="ask-btn primary" data-testid="ask-open" onClick={e => { e.stopPropagation(); openForm() }}>{first().answerable ? 'Answer' : 'View'}<Show when={!away() && !taken()}> <kbd>Enter</kbd></Show></button>
    </div>
  )
}

function Overlay() {
  const layout = useLayout()
  let dlg!: HTMLDivElement
  const shown = () => ended()?.ask ?? current()!
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeForm() }
  }
  // keep focus in the form: the page's keys are off while it is open, and a click outside closes it
  onMount(() => {
    const onFocusIn = (e: FocusEvent) => { if (!dlg.contains(e.target as Node)) dlg.querySelector<HTMLElement>('[data-nav]:not(:disabled)')?.focus() }
    document.addEventListener('focusin', onFocusIn)
    onCleanup(() => document.removeEventListener('focusin', onFocusIn))
  })
  // The press that opened the form (or answered the ask before this one) must not answer, however long it is held (D12):
  // only a fresh press counts, and a repeat is stopped before it reaches a form or a button's own activation.
  onMount(() => {
    const onRepeat = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !e.repeat || e.target instanceof HTMLTextAreaElement) return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    window.addEventListener('keydown', onRepeat, true)
    onCleanup(() => window.removeEventListener('keydown', onRepeat, true))
  })
  return (
    <div class="ask-overlay" classList={{ sheet: layout() === 'phone' }} data-testid="ask-overlay" onKeyDown={onKey} onMouseDown={e => { if (e.target === e.currentTarget) closeForm() }}>
      <div ref={dlg} class="ask-dialog" role="dialog" aria-modal="true" aria-label="Claude is asking">
        <div class="ask-head">
          <span class="ask-kind">{askKindLabel(shown())}</span>
          <Show when={position().n > 1 && !ended()}>
            <span class="ask-step">
              <button type="button" class="ask-btn" aria-label="Previous ask" data-testid="ask-prev" onClick={() => step(-1)}>‹</button>
              <span data-testid="ask-pos">{position().i + 1} of {position().n}</span>
              <button type="button" class="ask-btn" aria-label="Next ask" data-testid="ask-next" onClick={() => step(1)}>›</button>
            </span>
          </Show>
          <button type="button" class="ask-btn ask-close" aria-label="Close (the ask stays open)" data-testid="ask-close" onClick={closeForm}>✕</button>
        </div>
        <Show when={ended()} fallback={
          <>
            {/* keyed by ask: stepping or the next ask starts a fresh form */}
            <Show when={current()} keyed>{a => <AskForm ask={a} busy={sending()} onSubmit={v => void answer(a, v)} />}</Show>
            <Show when={error()}><div class="ask-err" role="alert" data-testid="ask-error">{error()}</div></Show>
          </>
        }>
          {e => <div class="ask-ended" role="status" data-testid="ask-ended">{e().note}</div>}
        </Show>
      </div>
    </div>
  )
}
