// The status a row, an entry or the chip shows (subagent-view U12, "Agent call row"): the agent's own status, never its call's, with
// the elapsed time of the current run while it runs and the duration once it ended.
import type { AgentSummary, Call } from '../../../shared/model'
import { STATUS, elapsed, type Tone } from './format'

export interface RowStatus {
  word: string
  glyph: string
  tone: Tone
  /** the time shows and advances each second */
  ticking: boolean
  /** ms epoch the elapsed time counts from, while ticking */
  since?: number
  /** the fixed time (an ended agent's duration) */
  durationMs?: number
  /** the status in words for an accessible name (no seconds) */
  status: string
}

/**
 * `summary` is the agent's (absent while the table has not got it); `call` the Agent call, used only until the summary is known.
 * `now` is the page's clock (with the host's offset applied): a start in the future reads `0s`.
 */
export function rowStatus(summary: AgentSummary | undefined, call?: Pick<Call, 'status'>): RowStatus {
  if (!summary) {
    // the call's status only until the summary arrives; a returned call says nothing about a background agent, so no "done"
    const st = call?.status === 'failed' ? STATUS.failed : call?.status === 'running' ? STATUS.running : STATUS.unknown
    return { ...st, ticking: false, status: st.word }
  }
  const st = STATUS[summary.status] ?? STATUS.unknown
  const base = { word: st.word, glyph: st.glyph, tone: st.tone, status: st.word }
  switch (summary.status) {
    case 'running':
    case 'waiting':
      return { ...base, ticking: true, since: summary.runStartedAt ?? summary.startedAt }
    case 'completed':
    case 'failed':
    case 'stopped':
      return { ...base, ticking: false, durationMs: lifetime(summary) }
    default: // idle, unknown: no time
      return { ...base, ticking: false }
  }
}

/**
 * How long an ended agent lived: its end minus its start, which is what the engine's own "finished · 29s" says. The summary's
 * `durationMs` only when the end is not known: an older daemon serves the last run's time there, and a background agent woken by its
 * child's notification has a short last run and a long life (live check bug 5). Per-run times belong to the run headers.
 */
export function lifetime(s: Pick<AgentSummary, 'startedAt' | 'endedAt' | 'durationMs'>): number | undefined {
  if (s.endedAt !== undefined && Number.isFinite(s.endedAt) && Number.isFinite(s.startedAt)) return Math.max(0, s.endedAt - s.startedAt)
  return s.durationMs
}

/** The time text of a status at `now` (ms epoch), or '' when it has none. */
export function statusTime(s: RowStatus, now: number): string {
  if (s.ticking && s.since !== undefined) return elapsed(now - s.since)
  if (s.durationMs !== undefined) return elapsed(s.durationMs)
  return ''
}
