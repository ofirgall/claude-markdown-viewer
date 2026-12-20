// The status line (session-status U1, U2, U7): one row docked directly above the composer, or at the page's bottom without one.
// Two buttons in a group: the model label (opens a registered model picker, else the details) and the rest of the row (opens the
// details). Its height is published as --status-h, which the list's inset and the bars above it add. The phone shows a fixed,
// smaller set of parts (phone.css) and gives way to the keyboard, an edited file, a full-screen diagram, the review and an ask's sheet.
import { Index, Show, createEffect, createMemo, createSignal, on, onCleanup, onMount } from 'solid-js'
import type { Session } from '../data/session'
import { useLayout } from '../layout'
import { scrollToEnd } from '../nav'
import { focused } from '../draft'
import { formOpen } from '../asks/state'
import { reviewOpen } from '../review/state'
import { follow, modelPicker, openFile, overlayOpen, setStatusOpen, statusOpen } from '../ui'
import { useNow } from './clock'
import { Meter } from './Meter'
import { DETAILS_ID, StatusPanel } from './StatusPanel'
import { createAnnouncer, statusView } from './view'

export function StatusStrip(p: { session: Session }) {
  return <Show when={p.session.state.sessionStatus}><Strip session={p.session} /></Show>
}

/** pointerdown and mousedown are kept from taking the focus, as the composer's chips do: a click never blurs the prompt field by itself */
const keep = (e: Event) => e.preventDefault()

function Strip(p: { session: Session }) {
  const layout = useLayout()
  const phone = () => layout() === 'phone'
  const now = useNow()
  const working = () => !!p.session.state.index?.working
  const view = createMemo(() => statusView(p.session.state.sessionStatus!, now(), working()))
  let root!: HTMLDivElement
  let inner!: HTMLDivElement
  let main!: HTMLButtonElement
  let modelBtn!: HTMLButtonElement

  // the polite announcement of a meter crossing 90% (U9): only on a new status, never on the first one
  const announcer = createAnnouncer()
  const [said, setSaid] = createSignal('')
  createEffect(on(() => JSON.stringify(p.session.state.sessionStatus), () => {
    const s = p.session.state.sessionStatus
    if (!s) return
    const t = announcer.next(s, Date.now())
    if (t) setSaid(t)
  }))

  // the phone's strip gives way (8.1); its height then goes to 0 and the insets follow
  const yieldNow = () => phone() && (focused() || formOpen() || !!openFile() || overlayOpen() || !!reviewOpen())
  createEffect(() => { if (yieldNow() && statusOpen()) setStatusOpen(false) })

  const ro = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--status-h', `${root?.offsetHeight ?? 0}px`)
    if (follow()) scrollToEnd()
  })
  onMount(() => ro.observe(root))
  onCleanup(() => { ro.disconnect(); document.documentElement.style.removeProperty('--status-h'); setStatusOpen(false) })

  const toggle = () => setStatusOpen(!statusOpen())
  const pickerReady = () => !phone() && !!modelPicker() && (modelPicker()!.available?.() ?? true)
  const onModel = () => {
    const mp = modelPicker()
    if (pickerReady() && mp) {
      if (mp.isOpen?.()) return void mp.close?.()
      if (mp.open(modelBtn)) { setStatusOpen(false); return }
    }
    toggle()
  }
  const modelName = () => {
    const m = view().model
    return `Model: ${m.name}${m.effort ? `, ${m.effort}` : ''}`
  }

  return (
    <div ref={root} class="status-strip" classList={{ muted: view().muted, 'st-yield': yieldNow(), 'st-tight': view().context.acOff || view().limits.some(l => !!l.countdown) }} role="group" aria-label="Session status" data-testid="status-strip">
      <div ref={inner} class="st-inner">
        <div class="st-row">
          <button ref={modelBtn} type="button" class="st-model" data-testid="status-model"
            title={`${[view().model.name, view().model.thinking && 'Thinking', view().model.fast && 'Fast', view().model.effort, view().model.window].filter(Boolean).join(' · ')} — model of the last request (${view().modelId})`}
            aria-label={pickerReady() ? `${modelName()}. Change…` : `${modelName()}. Opens the status details.`}
            aria-haspopup={pickerReady() ? 'menu' : 'dialog'} aria-expanded={pickerReady() ? !!modelPicker()?.isOpen?.() : statusOpen()}
            onPointerDown={keep} onMouseDown={keep} onClick={onModel}>
            <span class="st-name" data-testid="status-model-name">{view().model.name}</span>
            <Show when={view().model.thinking}><span class="st-tag st-tf">Thinking</span></Show>
            <Show when={view().model.fast}><span class="st-tag st-tf">Fast</span></Show>
            <Show when={view().model.effort}><span class="st-tag st-effort" data-testid="status-effort">{view().model.effort}</span></Show>
            <Show when={view().model.window}><span class="st-tag st-win">{view().model.window}</span></Show>
          </button>
          <button ref={main} type="button" class="st-main" data-testid="status-open" aria-label={view().summary}
            aria-expanded={statusOpen()} aria-controls={DETAILS_ID} aria-haspopup="dialog" onPointerDown={keep} onMouseDown={keep} onClick={toggle}>
            <span class="st-part st-ctx" title={view().context.title} data-testid="status-context">
              <Meter kind="context" value={view().context.value} testid="status-context-meter" />
              <span class={`st-pct tone-${view().context.tone}`} data-testid="status-context-pct">{view().context.text}</span>
              <Show when={view().context.acOff}><span class="st-acoff" data-testid="status-acoff">AC off</span></Show>
            </span>
            <Index each={view().limits}>{l => (
              <span class="st-part st-lim" classList={{ muted: l().muted, 'st-has-cd': !!l().countdown, reset: l().reset }} data-kind={l().kind} title={l().title} data-testid={`status-${l().kind}`}>
                <span class="st-k">{l().short}</span>{' '}
                <Meter kind={l().kind} value={l().value} own={l().own} muted={l().muted} testid={`status-${l().kind}-meter`} />
                <span class="st-pct st-lim-pct" data-testid={`status-${l().kind}-pct`}>{l().text}</span>
                <Show when={l().share}><span class="st-share" data-testid={`status-${l().kind}-share`}>· {l().share} here</span></Show>
                <Show when={l().countdown}><span class="st-cd" data-testid={`status-${l().kind}-cd`}>{l().countdown}</span></Show>
              </span>
            )}</Index>
            <Show when={view().stripCost}><span class="st-part st-cost" data-testid="status-cost" title="Estimated cost of this session">{view().stripCost}</span></Show>
            <Show when={view().worktree}><span class="st-part st-wt" data-testid="status-worktree" title={`Worktree ${view().worktree!.path}${view().worktree!.branch ? ` on ${view().worktree!.branch}` : ''}`}>⑂ {view().worktree!.name}</span></Show>
            <Show when={view().email}><span class="st-part st-email" data-testid="status-email" title={`Signed in as ${view().email}`}>{view().email}</span></Show>
            <Show when={view().muted}><span class="st-part st-asof" data-testid="status-asof">as of {view().asOf}</span></Show>
            <span class="st-chev" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
      <div class="sr-only" role="status" aria-live="polite" data-testid="status-live">{said()}</div>
      <Show when={statusOpen() && !yieldNow()}>
        <StatusPanel view={view} anchor={() => inner} toggle={() => main} />
      </Show>
    </div>
  )
}
