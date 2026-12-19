// The words of the session controls (composer-controls design "Look", U6, U8): mode names, descriptions, the model chip's text,
// disabled reasons and error notes. Pure, so the page, the phone and the tests read the same strings.
import { LOOSENESS, modePathAllowed, type ControlErrorCode, type Mode, type PublicControlsState } from '../../../shared/controls-protocol'

export interface ModeInfo { name: string; short: string; desc: string; /** the class that carries the mode's colour token */ cls: string }
export const MODE_INFO: Record<Mode, ModeInfo> = {
  plan: { name: 'Plan', short: 'Plan', desc: 'Claude explores and proposes; it changes nothing.', cls: 'mode-plan' },
  default: { name: 'Default', short: 'Default', desc: 'Claude asks before edits and commands.', cls: 'mode-default' },
  acceptEdits: { name: 'Accept edits', short: 'Edits', desc: 'File edits go through without asking.', cls: 'mode-edits' },
  auto: { name: 'Auto', short: 'Auto', desc: 'Claude decides what is safe to run without asking.', cls: 'mode-auto' },
  bypassPermissions: { name: 'Bypass permissions', short: 'Bypass', desc: 'Claude runs every tool without asking.', cls: 'mode-bypass' },
}
/** The picker's order: tightest first. */
export const MODE_ORDER: readonly Mode[] = LOOSENESS

export const REASON = {
  waiting: 'Claude is waiting for your answer. Answer it first.',
  busy: 'Not while Claude works. Stop first, or wait.',
  planOnly: "This agent's terminal can't be sent the keys.",
  no: "The mode can't be changed from here.",
  pending: 'Switching…',
  locked: 'Locked by settings.',
  unseen: 'This session may not allow it.',
} as const

export interface OptionState { disabled: boolean; reason?: string }

/** Whether `target` can be picked now, and why not (U6). The server stays the authority: a 409 still shows as a note. */
export function modeOption(st: PublicControlsState, target: Mode, switching: boolean): OptionState {
  if (switching) return { disabled: true, reason: REASON.pending }
  const { value, offered, switchable } = st.mode
  if (target === value) return { disabled: false }
  if (switchable === 'no') return { disabled: true, reason: REASON.no }
  if (st.status === 'waiting') return { disabled: true, reason: REASON.waiting }
  if (switchable === 'plan-only') return target === 'plan' ? { disabled: false } : { disabled: true, reason: REASON.planOnly }
  const r = modePathAllowed(value, target, st.status, offered)
  if (r.ok) return { disabled: false }
  return { disabled: true, reason: r.reason === 'waiting' ? REASON.waiting : REASON.busy }
}

/** The effort as the chip and the picker show it: a level's name, or a number the engine reported. */
export const effortText = (v: string | number | null | undefined): string => (v === null || v === undefined ? '' : String(v))

/** "opus · high", or "opus · high → low" with an effort queued; the thinking mark is separate (an icon). */
export function modelChipText(st: PublicControlsState): string {
  const e = effortText(st.effort.value)
  const queued = st.effort.pending && st.effort.pending !== st.effort.value ? st.effort.pending : undefined
  const eff = queued ? `${e || '—'} → ${queued}` : e
  return eff ? `${st.model.value} · ${eff}` : st.model.value
}

export const SAVED_DEFAULT = 'Model and effort are saved as your default for new sessions, as in the terminal.'

/** The note for a failed request, in plain words (spec: Control failures are shown). */
export function errorText(code: ControlErrorCode | 'network' | 'http', o: { key?: string; target?: Mode; reported?: Mode; message?: string; status?: number } = {}): string {
  switch (code) {
    case 'unavailable': return "Claude Code can't be reached for this session right now."
    case 'timeout': return 'Claude Code did not answer in time.'
    case 'bad_value': return `This session does not offer that ${o.key === 'effort' ? 'effort level' : o.key ?? 'value'}.`
    case 'busy': return REASON.busy
    case 'confirm_required': return `${o.target ? MODE_INFO[o.target].name : 'This mode'} needs your confirmation.`
    case 'mode_unavailable': {
      const t = o.target ? MODE_INFO[o.target].name : 'that mode'
      return `This session does not offer ${t}.${o.reported ? ` The mode is ${MODE_INFO[o.reported].name}.` : ''}`
    }
    case 'locked': return `Locked by settings${o.message && o.message !== 'locked' ? `: ${o.message}` : '.'}`
    case 'unsupported': return REASON.planOnly
    case 'network': return 'The viewer is not reachable.'
    default: return `The request failed (${o.status ?? '?'})${o.message ? `: ${o.message}` : '.'}`
  }
}
