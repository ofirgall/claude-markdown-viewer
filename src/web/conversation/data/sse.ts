// SSE client for /api/s/<id>/events: tracks the last seq, reconnects with backoff and `since=`,
// and reloads the page when the asset version differs from the one it first saw (design D5, D12).
import type { SseEvents } from '../../../shared/model'

export type SseHandlers = { [K in keyof SseEvents]?: (data: SseEvents[K]) => void }
export type SseStatus = 'connecting' | 'live' | 'offline'

export interface SseOptions {
  /** the seq the page already has (from the index it fetched) */
  since: number
  handlers: SseHandlers
  onStatus?: (s: SseStatus) => void
  /** test hooks */
  reload?: () => void
  minDelay?: number
  maxDelay?: number
}

export interface SseClient {
  readonly lastSeq: () => number
  close(): void
}

const NAMES: (keyof SseEvents)[] = ['version', 'index', 'turn', 'live', 'file', 'style', 'draft', 'prompt']

export function connectEvents(session: string, o: SseOptions): SseClient {
  let es: EventSource | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let closed = false
  let seq = o.since
  let failures = 0
  let assets: string | undefined
  const min = o.minDelay ?? 400
  const max = o.maxDelay ?? 8000

  const open = () => {
    if (closed) return
    o.onStatus?.('connecting')
    const src = new EventSource(`/api/s/${encodeURIComponent(session)}/events?since=${seq}`)
    es = src
    src.onopen = () => {
      failures = 0
      o.onStatus?.('live')
    }
    for (const name of NAMES) {
      src.addEventListener(name, (e: Event) => {
        const m = e as MessageEvent<string>
        const id = Number(m.lastEventId)
        let data: any
        try { data = JSON.parse(m.data) } catch { return }
        if (name === 'version') {
          const h = (data as SseEvents['version']).assets
          if (assets === undefined) assets = h
          else if (assets !== h) return void (o.reload ?? (() => location.reload()))()
        }
        // handlers first, then the seq: a throwing handler must not skip the event on reconnect
        try { (o.handlers[name] as ((d: unknown) => void) | undefined)?.(data) } finally {
          if (Number.isFinite(id) && m.lastEventId !== '') seq = id
        }
      })
    }
    src.onerror = () => {
      // own the reconnect: close, then reopen with since= after a backoff
      src.close()
      if (es === src) es = undefined
      if (closed) return
      o.onStatus?.('offline')
      const delay = Math.min(max, min * 2 ** failures++)
      timer = setTimeout(open, delay)
    }
  }
  open()
  return {
    lastSeq: () => seq,
    close() {
      closed = true
      clearTimeout(timer)
      es?.close()
    },
  }
}
