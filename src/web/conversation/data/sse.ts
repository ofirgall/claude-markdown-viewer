// SSE client for the session's events: tracks the last seq, reconnects with backoff and `since=`,
// over Transport.events (transport.ts), and reloads the page when the asset version differs from the one it first saw (design D5, D12).
import type { SseEvents } from '../../../shared/model'
import { SSE_NAMES, type Transport, type TransportState } from './transport'

export type SseHandlers = { [K in keyof SseEvents]?: (data: SseEvents[K]) => void }
export type SseStatus = TransportState

export interface SseOptions {
  /** the seq the page already has (from the index it fetched) */
  since: number
  /** the page's id, for what the daemon keeps per page */
  page?: string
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

export function connectEvents(transport: Transport, o: SseOptions): SseClient {
  let stop: (() => void) | undefined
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
    let mine = true // this connection's callbacks go quiet once it has ended
    const end = () => { mine = false; stop?.(); stop = undefined }
    stop = transport.events(`events?since=${seq}${o.page ? `&page=${o.page}` : ''}`, (name, raw, lastId) => {
      if (!mine || !(SSE_NAMES as readonly string[]).includes(name)) return
      const key = name as keyof SseEvents
      const id = Number(lastId)
      let data: any
      try { data = JSON.parse(raw) } catch { return }
      if (key === 'version') {
        const h = (data as SseEvents['version']).assets
        if (assets === undefined) assets = h
        else if (assets !== h) return void (o.reload ?? (() => location.reload()))()
      }
      // handlers first, then the seq: a throwing handler must not skip the event on reconnect
      try { (o.handlers[key] as ((d: unknown) => void) | undefined)?.(data) } finally {
        // agent events carry no id of their own (subagent-view D7): the stream's seq is the session's, never theirs
        if (key !== 'agent' && key !== 'agents' && key !== 'nvim' && Number.isFinite(id) && lastId !== undefined && lastId !== '') seq = id
      }
    }, s => {
      if (!mine) return
      if (s === 'live') { failures = 0; o.onStatus?.('live'); return }
      if (s !== 'offline') return
      // own the reconnect: close, then reopen with since= after a backoff
      end()
      if (closed) return
      o.onStatus?.('offline')
      timer = setTimeout(open, Math.min(max, min * 2 ** failures++))
    })
  }
  open()
  return {
    lastSeq: () => seq,
    close() {
      closed = true
      clearTimeout(timer)
      stop?.()
    },
  }
}
