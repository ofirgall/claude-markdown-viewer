// Pure formatting for the agents UI (subagent-view U12, U14, design "Look"): times, the model's short name, the status word and the
// accessible names, which never hold the ticking seconds.
import type { AgentStatus, AgentSummary } from '../../../shared/model'

const pad = (n: number) => String(n).padStart(2, '0')

/** `12s`, `2m 14s`, `1h 03m`; a negative or unknown value is `0s` (a clock behind the daemon host's, U12). */
export function elapsed(ms: number): string {
  const s = Math.max(0, Math.floor((Number.isFinite(ms) ? ms : 0) / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${pad(s % 60)}s`
  return `${Math.floor(m / 60)}h ${pad(m % 60)}m`
}

/** The same time spelled out for a screen reader ("2 minutes 14 seconds"); used for a finished agent's duration only. */
export function elapsedWords(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const part = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
  if (s < 60) return part(s, 'second')
  const m = Math.floor(s / 60)
  if (m < 60) return s % 60 ? `${part(m, 'minute')} ${part(s % 60, 'second')}` : part(m, 'minute')
  return m % 60 ? `${part(Math.floor(m / 60), 'hour')} ${part(m % 60, 'minute')}` : part(Math.floor(m / 60), 'hour')
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)

/** `claude-haiku-5-5` → `Haiku 5.5`, `claude-sonnet-4-5-20250929` → `Sonnet 4.5`; an alias (`haiku`) → `Haiku`; anything else as given. */
export function modelShort(model: string | undefined): string {
  if (!model) return ''
  const m = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(?:\[.*\])?$/.exec(model)
  if (m) return `${cap(m[1]!)} ${m[2]}${m[3] ? `.${m[3]}` : ''}`
  // the older order: claude-3-5-sonnet-20241022
  const o = /^claude-(\d+)(?:-(\d))?-([a-z]+)(?:-\d{8})?$/.exec(model)
  if (o) return `${cap(o[3]!)} ${o[1]}${o[2] ? `.${o[2]}` : ''}`
  if (/^[a-z]+$/.test(model)) return cap(model)
  return model
}

export type Tone = 'run' | 'ok' | 'stop' | 'fail' | 'idle' | 'unknown'

/** The word, glyph and tone of a status (design "Look"): status is always a glyph and a word, never a colour alone. */
export const STATUS: Record<AgentStatus, { word: string; glyph: string; tone: Tone }> = {
  running: { word: 'running', glyph: '◔', tone: 'run' },
  waiting: { word: 'waiting', glyph: '◔', tone: 'run' },
  idle: { word: 'idle', glyph: '○', tone: 'idle' },
  completed: { word: 'done', glyph: '✓', tone: 'ok' },
  failed: { word: 'failed', glyph: '✕', tone: 'fail' },
  stopped: { word: 'stopped', glyph: '■', tone: 'stop' },
  unknown: { word: 'unknown', glyph: '?', tone: 'unknown' },
}

/** `Agent` for a call that started the agent, `Message to` for one that resumed it (SendMessage). */
export const callWord = (toolName: string | undefined): string => (toolName === 'SendMessage' ? 'Message to' : 'Agent')

/**
 * The row's accessible name (U14): "Agent Explore, find usages of the old API, running"; a finished one adds its duration
 * ("…, done, 2 minutes 3 seconds"). No ticking seconds: a screen reader would read a new name every second.
 */
export function accessibleName(o: { word?: string; type: string; description: string; status: string; durationMs?: number }): string {
  const parts = [`${o.word ?? 'Agent'} ${o.type}`.trim(), o.description, o.status].filter(Boolean)
  if (o.durationMs !== undefined && o.durationMs >= 0) parts.push(elapsedWords(o.durationMs))
  return parts.join(', ')
}

/** The marks after a row's description: background, teammate, workflow. */
export function marks(s: Pick<AgentSummary, 'background' | 'kind'> | undefined): string[] {
  if (!s) return []
  const out: string[] = []
  if (s.kind === 'teammate') out.push('teammate')
  else if (s.kind === 'workflow') out.push('workflow')
  else if (s.background) out.push('background')
  return out
}

/** The first line of a run's message, cut for a run header. */
export const firstLine = (text: string, max = 80): string => {
  const l = (text.split('\n').find(x => x.trim()) ?? '').trim()
  return l.length > max ? `${l.slice(0, max - 1)}…` : l
}
