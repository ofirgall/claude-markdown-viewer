// What the status line shows, decided once from the served status, the page's clock and whether Claude is working
// (session-status design U5, U6, U8, U9). Pure, so the strip and the details only render it.
import type { SessionStatus, StatusLimit } from '../../../shared/status-protocol'
import { age, clockTime, costText, countdown, countdownWords, fillText, fillTone, limitText, modelLabel, resetTime, shareText, tokens, windowTag, type ModelLabel, type Tone } from './format'

/** a limit reading older than this is muted; a status older than this, of a session not working, mutes the whole line (U8) */
export const STALE_MS = 15 * 60_000
/** a limit at or above this shows its countdown in the strip (U6) */
export const COUNTDOWN_AT = 80
/** crossing this announces once (U9) */
export const ANNOUNCE_AT = 90

/** the limit kinds shown as meters, in this order, with their short and long names */
export const METER_KINDS = { five_hour: { short: '5h', long: '5-hour limit' }, seven_day: { short: 'wk', long: 'Weekly limit' } } as const
export type MeterKind = keyof typeof METER_KINDS
const isMeterKind = (k: string): k is MeterKind => k in METER_KINDS

export interface ContextView {
  /** `42%` or `—` */
  text: string
  /** the bar's length, 0–100 (0 when unknown) */
  value: number
  known: boolean
  tone: Tone
  acOff: boolean
  /** `112K of 267K tokens; compacts at 267K` */
  title: string
  /** the details' lines */
  used?: string
  compactsAt?: string
  window: string
  modelWindow: string
}

export interface LimitView {
  kind: MeterKind
  short: string
  long: string
  /** `62%`, or `reset` once the window's reset time has passed */
  text: string
  reset: boolean
  /** the bar's length, 0–100 */
  value: number
  /** this session's points, inside the bar (absent when unknown or reset) */
  own?: number
  /** `4.2%`; '' when unknown */
  share: string
  shareKnown: boolean
  /** the countdown for the strip (from 80%), else undefined */
  countdown?: string
  /** always: the time left and the local reset time, for the details */
  left?: string
  resetsAt?: string
  /** `5m ago` */
  read: string
  muted: boolean
  title: string
}

export interface OtherLimitView { kind: string; text: string; read: string; muted: boolean }

export interface StatusView {
  model: ModelLabel
  modelId: string
  context: ContextView
  limits: LimitView[]
  others: OtherLimitView[]
  /** the cost in the strip (only when there are no meter limits) */
  stripCost?: string
  cost?: { text: string; partly: boolean }
  email?: string
  worktree?: { name: string; path: string; branch: string | null }
  /** the whole line is old (U8 rule 2) */
  muted: boolean
  /** `14:32`, `yesterday 14:32`: when the figures were read, shown in the strip only while muted */
  asOf: string
  /** the accessible name of the strip's button */
  summary: string
}

function contextView(s: SessionStatus): ContextView {
  const acOff = !s.compact.enabled || s.compact.threshold === null
  const limit = acOff ? s.context.window : s.compact.threshold!
  const known = s.context.fill !== undefined && Number.isFinite(s.context.fill)
  const value = known ? Math.min(100, Math.max(0, s.context.fill!)) : 0
  const used = s.context.tokens !== undefined ? `${tokens(s.context.tokens)} of ${tokens(limit)} tokens` : undefined
  const compactsAt = acOff ? undefined : `compacts at ${tokens(s.compact.threshold!)}`
  const title = !used ? 'No context reading yet' : acOff ? `${used}; auto-compact off` : `${used}; ${compactsAt}`
  return {
    text: fillText(s.context.fill), value, known, tone: fillTone(s.context.fill), acOff, title, used, compactsAt,
    window: `window ${windowTag(acOff ? s.context.window : s.compact.window)}`, modelWindow: `model window ${tokens(s.context.window)}`,
  }
}

function limitView(l: StatusLimit & { kind: MeterKind }, now: number): LimitView {
  const names = METER_KINDS[l.kind]
  const reset = !!l.resetsAt && countdown(l.resetsAt, now) === 'reset'
  const value = reset ? 0 : Math.min(100, Math.max(0, l.percentUsed))
  const shareKnown = typeof l.share === 'number' && Number.isFinite(l.share)
  const own = !reset && shareKnown && l.share! > 0 ? Math.min(value, l.share!) : undefined
  const left = l.resetsAt && !reset ? countdown(l.resetsAt, now) : undefined
  const text = reset ? 'reset' : limitText(l.percentUsed)
  const muted = !reset && now - l.readAt > STALE_MS
  const read = age(l.readAt, now)
  const share = reset ? '' : shareText(l.share)
  const title = reset ? `${names.long}: the window has reset` :
    `${names.long} ${text}${share ? `, this session ${share}` : ''}${left ? `; resets ${resetTime(l.resetsAt!, now)} (in ${left})` : ''}; read ${read}`
  return {
    kind: l.kind, short: names.short, long: names.long, text, reset, value, ...(own !== undefined ? { own } : {}),
    share, shareKnown: shareKnown && !reset,
    ...(left && Math.floor(l.percentUsed) >= COUNTDOWN_AT ? { countdown: left } : {}),
    ...(left ? { left, resetsAt: resetTime(l.resetsAt!, now) } : {}),
    read, muted, title,
  }
}

export function statusView(s: SessionStatus, now: number, working: boolean): StatusView {
  const context = contextView(s)
  const limits: LimitView[] = []
  const others: OtherLimitView[] = []
  for (const k of Object.keys(METER_KINDS) as MeterKind[]) {
    const l = s.limits.find(x => x.kind === k)
    if (l) limits.push(limitView(l as StatusLimit & { kind: MeterKind }, now))
  }
  for (const l of s.limits) if (!isMeterKind(l.kind)) others.push({ kind: l.kind, text: limitText(l.percentUsed), read: age(l.readAt, now), muted: now - l.readAt > STALE_MS })
  const cost = s.cost ? { text: costText(s.cost), partly: !!s.cost.hasUnknownPrice } : undefined
  const model = modelLabel(s)
  const muted = !working && now - s.at > STALE_MS
  const asOf = clockTime(s.at, now)
  const parts = [`${model.name}${model.effort ? `, ${model.effort}` : ''}.`]
  parts.push(context.known ? `Context ${context.text} of ${context.acOff ? 'the model window, auto-compact off' : 'the auto-compact point'}.` : 'Context not known yet.')
  for (const l of limits) parts.push(l.reset ? `${l.long} has reset.` : `${l.long} ${l.text}${l.share ? `, this session ${l.share}` : ''}${l.countdown ? `, resets in ${countdownWords(s.limits.find(x => x.kind === l.kind)!.resetsAt!, now)}` : ''}.`)
  const stripCost = !limits.length && cost ? cost.text : undefined
  if (stripCost) parts.push(`Cost about $${s.cost!.usd.toFixed(2)}${cost!.partly ? ' or more' : ''}.`)
  if (muted) parts.push(`As of ${asOf}.`)
  parts.push('Opens the status details.')
  return {
    model, modelId: s.model.id, context, limits, others, ...(stripCost ? { stripCost } : {}), ...(cost ? { cost } : {}),
    ...(s.email ? { email: s.email } : {}), ...(s.worktree ? { worktree: { ...s.worktree } } : {}),
    muted, asOf, summary: parts.join(' '),
  }
}

/**
 * The polite announcements (U9): one sentence when a meter goes from under 90% to 90% or more; nothing for the first status after
 * load, nothing again while it stays up there. `next` takes each new status and returns the sentence, or '' for none.
 */
export function createAnnouncer(): { next(s: SessionStatus, now: number): string } {
  let above: Map<string, boolean> | undefined
  return {
    next(s, now) {
      const v = statusView(s, now, true)
      const cur = new Map<string, boolean>()
      const say: string[] = []
      cur.set('context', v.context.known && v.context.value >= ANNOUNCE_AT)
      for (const l of v.limits) cur.set(l.kind, !l.reset && l.value >= ANNOUNCE_AT)
      if (above) {
        if (cur.get('context') && !above.get('context')) say.push(`Context at ${v.context.text} of ${v.context.acOff ? 'the model window' : 'the auto-compact point'}`)
        for (const l of v.limits) {
          if (!cur.get(l.kind) || above.get(l.kind)) continue
          const raw = s.limits.find(x => x.kind === l.kind)!
          say.push(`${l.long} at ${l.text}${raw.resetsAt ? `, resets in ${countdownWords(raw.resetsAt, now)}` : ''}`)
        }
      }
      above = cur
      return say.length ? say.join('. ') + '.' : ''
    },
  }
}
