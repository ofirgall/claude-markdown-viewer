// The workspace path query behind `@` (composer-controls U11, "State flow"): `paths?q=…&limit=50` 80 ms after the last keystroke,
// the request in flight aborted by the next one, and an answer for an older query never replacing a newer one. The rows shown stay
// until newer ones arrive, so the list does not flicker. A 503 or 404 makes completion unavailable for 30 s.
import { createSignal } from 'solid-js'
import type { PathItem, PathsAnswer } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'

export const DEBOUNCE_MS = 80
export const LIMIT = 50
export const UNAVAILABLE_MS = 30_000

export interface PathResult { q: string; items: PathItem[]; truncated: boolean }

export interface PathQuery {
  /** the newest answer (for the query it answered) */
  result(): PathResult | null
  /** completion is unavailable (a 503 or 404 within the last 30 s) */
  unavailable(): boolean
  /** ask for `q` after the debounce; the request in flight, if any, is aborted */
  query(q: string): void
  /** cancel the timer and abort the request in flight (closing the list, unmount) */
  cancel(): void
  /** forget the rows shown (a new `@` word: the last word's rows are not its) */
  clear(): void
  reset(): void
}

export interface PathDeps {
  transport: () => Transport | undefined
  now?: () => number
  debounceMs?: number
}

export function createPathQuery(o: PathDeps): PathQuery {
  const now = o.now ?? Date.now
  const [result, setResult] = createSignal<PathResult | null>(null)
  const [downAt, setDownAt] = createSignal(-Infinity)
  let timer: ReturnType<typeof setTimeout> | undefined
  let ctl: AbortController | undefined
  let seq = 0
  let shown = 0 // the sequence number of the answer shown
  const unavailable = () => now() - downAt() < UNAVAILABLE_MS

  async function run(q: string, n: number): Promise<void> {
    const t = o.transport()
    if (!t) return
    ctl?.abort()
    const c = (ctl = new AbortController())
    try {
      const r = await t.fetch(`paths?q=${encodeURIComponent(q)}&limit=${LIMIT}`, { signal: c.signal, headers: { 'x-mdp': '1' } })
      if (r.status === 503 || r.status === 404) { setDownAt(now()); setResult(null); return }
      if (!r.ok) return
      const d = (await r.json()) as PathsAnswer
      if (c.signal.aborted || n < shown) return // a newer query is in flight or already shown
      shown = n
      setResult({ q, items: Array.isArray(d.items) ? d.items : [], truncated: !!d.truncated })
    } catch { /* aborted, or the viewer is not reachable: the rows shown stay */ } finally { if (ctl === c) ctl = undefined }
  }

  return {
    result,
    unavailable,
    query(q) {
      if (unavailable()) return
      clearTimeout(timer)
      const n = ++seq
      timer = setTimeout(() => { timer = undefined; void run(q, n) }, o.debounceMs ?? DEBOUNCE_MS)
    },
    cancel() { clearTimeout(timer); timer = undefined; ctl?.abort(); ctl = undefined },
    clear() { shown = seq + 1; setResult(null) },
    reset() { clearTimeout(timer); timer = undefined; ctl?.abort(); ctl = undefined; seq = 0; shown = 0; setResult(null); setDownAt(-Infinity) },
  }
}
