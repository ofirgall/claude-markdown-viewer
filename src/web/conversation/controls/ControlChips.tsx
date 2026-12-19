// The mode chip, the model chip and the phone's mode badge (composer-controls U4, U5, U13). What they show is always the daemon's
// last state; a pending mode switch is an overlay ("Default → Plan" with a busy mark) that the answer removes.
import { Show, type JSX } from 'solid-js'
import type { Mode } from '../../../shared/controls-protocol'
import { AutoIcon, BypassIcon, ChevronIcon, ClockIcon, EditsIcon, PlanIcon, ShieldIcon, ThinkIcon } from '../icons'
import { MODE_INFO, REASON, effortText, modelChipText } from './labels'
import { cstate, openControl, openSurface, pending, setOpenSurface } from './state'

export function ModeIcon(p: { mode: Mode; size?: number }): JSX.Element {
  // read p.mode inside the memo: a component body runs once, so a plain switch would keep the first mode's icon
  return <>{(() => {
    const s = p.size
    switch (p.mode) {
      case 'plan': return <PlanIcon size={s} />
      case 'acceptEdits': return <EditsIcon size={s} />
      case 'auto': return <AutoIcon size={s} />
      case 'bypassPermissions': return <BypassIcon size={s} />
      default: return <ShieldIcon size={s} />
    }
  })()}</>
}

/** The mode the chip shows: the one reported, or, while a switch is pending, the one it started from (events don't move it). */
const shownMode = (): Mode => pending.mode?.from ?? cstate()!.mode.value
/** pointerdown and mousedown are kept from taking the focus: a tap never blurs the field by itself (U13); the surface decides */
const keep = (e: Event) => e.preventDefault()
const toggle = (kind: 'mode' | 'model', el: HTMLElement) => { if (openSurface()?.kind === kind) setOpenSurface(null); else openControl(kind, el) }

export function ModeChip(p: { short?: boolean }) {
  const info = () => MODE_INFO[shownMode()]
  const name = (m: Mode) => (p.short ? MODE_INFO[m].short : MODE_INFO[m].name)
  const label = () => (pending.mode ? `${name(pending.mode.from)} → ${name(pending.mode.to)}` : name(shownMode()))
  const fixed = () => cstate()!.mode.switchable === 'no'
  return (
    <Show when={!fixed()} fallback={
      <span class={`ctl-chip mode-chip fixed ${info().cls}`} data-testid="mode-chip" data-mode={shownMode()} title={REASON.no}>
        <ModeIcon mode={shownMode()} /><span class="ctl-chip-text">{label()}</span>
      </span>
    }>
      <button type="button" class={`ctl-chip mode-chip ${info().cls}`} classList={{ busy: !!pending.mode }} data-testid="mode-chip" data-mode={shownMode()}
        aria-haspopup="menu" aria-expanded={openSurface()?.kind === 'mode'} aria-busy={pending.mode ? 'true' : undefined}
        aria-label={`Permission mode: ${pending.mode ? `switching from ${MODE_INFO[pending.mode.from].name} to ${MODE_INFO[pending.mode.to].name}` : info().name}`}
        title="Permission mode (m)" onPointerDown={keep} onMouseDown={keep} onClick={e => toggle('mode', e.currentTarget)}>
        <ModeIcon mode={shownMode()} />
        <span class="ctl-chip-text" data-testid="mode-chip-text">{label()}</span>
        <Show when={pending.mode} fallback={<ChevronIcon />}><span class="ctl-spin" aria-hidden="true" /></Show>
      </button>
    </Show>
  )
}

export function ModelChip() {
  const st = () => cstate()!
  const queued = () => !!st().effort.pending && st().effort.pending !== effortText(st().effort.value)
  const busy = () => pending.model !== undefined || pending.effort !== undefined || pending.thinking !== undefined
  return (
    <button type="button" class="ctl-chip model-chip" classList={{ busy: busy() }} data-testid="model-chip" aria-haspopup="menu" aria-expanded={openSurface()?.kind === 'model'}
      aria-busy={busy() ? 'true' : undefined}
      aria-label={`Model settings: ${modelChipText(st())}${queued() ? ', effort change waiting for Claude to be idle' : ''}${st().thinking?.value ? ', thinking on' : ''}`}
      title="Model, effort and thinking (M)" onPointerDown={keep} onMouseDown={keep} onClick={e => toggle('model', e.currentTarget)}>
      <span class="ctl-chip-text" data-testid="model-chip-text">{modelChipText(st())}</span>
      <Show when={queued()}><span class="ctl-wait" data-testid="effort-waiting" title="Applies when Claude is idle"><ClockIcon /></span></Show>
      <Show when={st().thinking?.value}><span class="ctl-think" data-testid="thinking-mark" title="Thinking on"><ThinkIcon /></span></Show>
      <Show when={busy()} fallback={<ChevronIcon />}><span class="ctl-spin" aria-hidden="true" /></Show>
    </button>
  )
}

/** Phone, collapsed bar: the mode as a round icon in its colour inside a 44 px target (U13). */
export function ModeBadge() {
  const info = () => MODE_INFO[shownMode()]
  return (
    <button type="button" class={`ctl-badge ${info().cls}`} classList={{ busy: !!pending.mode }} data-testid="mode-badge" data-mode={shownMode()}
      disabled={cstate()!.mode.switchable === 'no'} aria-haspopup="menu" aria-label={`Permission mode: ${info().name}`}
      onPointerDown={keep} onMouseDown={keep} onClick={e => toggle('mode', e.currentTarget)}>
      <span class="ctl-badge-dot"><ModeIcon mode={shownMode()} size={14} /></span>
    </button>
  )
}
