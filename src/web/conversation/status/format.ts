// The status line's figures as text (session-status design "Formatting"). Pure: every function takes the page's clock as `now`.
import type { SessionStatus } from '../../../shared/status-protocol'

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const trim1 = (x: number): string => x.toFixed(1).replace(/\.0$/, '')

/** Token counts: under 1000 as is; under 10K one decimal; under 1M whole K; M with one decimal unless whole. `850`, `8.5K`, `112K`, `1M`, `1.2M` */
export function tokens(n: number): string {
  const v = Math.max(0, Math.round(n))
  if (v < 1000) return String(v)
  if (v < 10_000) return `${trim1(v / 1000)}K`
  if (Math.round(v / 1000) < 1000) return `${Math.round(v / 1000)}K`
  return `${trim1(v / 1_000_000)}M`
}

/** The auto-compact window tag, as the status line script prints it: whole M when a multiple of 1M, else whole K. */
export const windowTag = (n: number): string => (n >= 1_000_000 && n % 1_000_000 === 0 ? `${n / 1_000_000}M` : `${Math.floor(n / 1000)}K`)

/** The context fill: the served `fill` floored and capped at 100; unknown → `—`. */
export const fillText = (fill: number | undefined): string => (fill === undefined || !Number.isFinite(fill) ? '—' : `${Math.min(100, Math.max(0, Math.floor(fill)))}%`)

/** A limit's percentage, floored as the script does. */
export const limitText = (pct: number): string => `${Math.max(0, Math.floor(pct))}%`

/** This session's share in points: one decimal under 10, whole from 10; unknown (`null`) or absent → '' (the details say "not known yet"). */
export function shareText(share: number | null | undefined): string {
  if (share === null || share === undefined || !Number.isFinite(share)) return ''
  const s = Math.max(0, share)
  return s < 10 ? `${s.toFixed(1)}%` : `${Math.round(s)}%`
}

/** The cost, to the cent, marked as an estimate; `+` when part of it was priced at another model's rates. */
export const costText = (c: { usd: number; hasUnknownPrice?: boolean }): string => `≈ $${c.usd.toFixed(2)}${c.hasUnknownPrice ? '+' : ''}`

/** Time left until `resetsAt`: `3d 4h`, `2h 14m`, `14m`, `<1m`; passed → `reset`. */
export function countdown(resetsAt: string | number, now: number): string {
  const ms = (typeof resetsAt === 'number' ? resetsAt : Date.parse(resetsAt)) - now
  if (!Number.isFinite(ms) || ms <= 0) return 'reset'
  if (ms >= DAY) return `${Math.floor(ms / DAY)}d ${Math.floor((ms % DAY) / HOUR)}h`
  if (ms >= HOUR) return `${Math.floor(ms / HOUR)}h ${Math.floor((ms % HOUR) / MIN)}m`
  if (ms >= MIN) return `${Math.floor(ms / MIN)}m`
  return '<1m'
}

/** The countdown in words, for a screen reader: `2 hours 14 minutes`. */
export function countdownWords(resetsAt: string | number, now: number): string {
  const c = countdown(resetsAt, now)
  if (c === 'reset') return 'now'
  if (c === '<1m') return 'less than a minute'
  const unit: Record<string, string> = { d: 'day', h: 'hour', m: 'minute' }
  return c.split(' ').map(p => { const n = parseInt(p, 10); const u = unit[p.slice(-1)]!; return `${n} ${u}${n === 1 ? '' : 's'}` }).join(' ')
}

const pad = (n: number): string => String(n).padStart(2, '0')
const hm = (d: Date): string => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const dayStart = (t: number): number => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
/** whole local calendar days from `t` to `now` (positive: t is in the past) */
const daysBetween = (t: number, now: number): number => Math.round((dayStart(now) - dayStart(t)) / DAY)

/** A reset time in the reader's local time: the time today, the weekday and time within 7 days, else the date and time. */
export function resetTime(resetsAt: string | number, now: number): string {
  const t = typeof resetsAt === 'number' ? resetsAt : Date.parse(resetsAt)
  const d = new Date(t)
  const ahead = -daysBetween(t, now)
  if (ahead === 0) return hm(d)
  if (ahead > 0 && ahead < 7) return `${WEEKDAYS[d.getDay()]} ${hm(d)}`
  return `${MONTHS[d.getMonth()]} ${d.getDate()} ${hm(d)}`
}

/** A clock time for "as of": the time today, `yesterday 14:32`, else the date and time. */
export function clockTime(t: number, now: number): string {
  const d = new Date(t)
  const back = daysBetween(t, now)
  if (back <= 0) return hm(d)
  if (back === 1) return `yesterday ${hm(d)}`
  return `${MONTHS[d.getMonth()]} ${d.getDate()} ${hm(d)}`
}

/** How long ago `t` was: `just now`, `5m ago`, `2h ago` (the same day), `yesterday 14:32`, else the date. */
export function age(t: number, now: number): string {
  const ms = now - t
  if (ms < MIN) return 'just now'
  if (ms < HOUR) return `${Math.floor(ms / MIN)}m ago`
  const back = daysBetween(t, now)
  if (back <= 0) return `${Math.floor(ms / HOUR)}h ago`
  return clockTime(t, now)
}

/** An effort level capitalised as the script prints it (`high` → `High`). */
export const effortText = (e: string | number): string => { const s = String(e); return s.charAt(0).toUpperCase() + s.slice(1) }

export interface ModelLabel {
  name: string
  thinking: boolean
  fast: boolean
  effort?: string
  /** the auto-compact window (the model's window when auto-compact is off), as the script prints it */
  window?: string
}
/** The model label's parts, in the script's order: name, Thinking, Fast, the effort, the window. */
export function modelLabel(s: Pick<SessionStatus, 'model' | 'thinking' | 'fast' | 'effort' | 'compact' | 'context'>): ModelLabel {
  const win = s.compact.enabled ? s.compact.window : s.context.window
  return {
    name: s.model.name || s.model.id,
    thinking: s.thinking === true,
    fast: s.fast === true,
    ...(s.effort !== undefined && s.effort !== '' ? { effort: effortText(s.effort) } : {}),
    ...(win > 0 ? { window: windowTag(win) } : {}),
  }
}

export type Tone = 'ok' | 'warn' | 'hot' | 'crit'
/** The tone of a fill: the terminal bar's cell reached (`ceil(pct / 10)`): 1–2 ok, 3–4 warn, 5–7 hot, 8–10 critical. */
export function fillTone(fill: number | undefined): Tone {
  if (fill === undefined || !Number.isFinite(fill)) return 'ok'
  const cell = Math.ceil(Math.min(100, Math.max(0, Math.floor(fill))) / 10)
  return cell <= 2 ? 'ok' : cell <= 4 ? 'warn' : cell <= 7 ? 'hot' : 'crit'
}
