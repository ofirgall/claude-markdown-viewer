// The transport under the data layer (mobile-viewer design D2). Everything the conversation reads or writes goes
// through one of these, so a host application (herdr-mobile) can supply its own: other URLs, a Bearer token, an
// event stream over fetch. `path` is always relative to the session API (`index`, `t/3?rev=2`, `draft`, ...).
import { createContext, useContext } from 'solid-js'

export type TransportState = 'connecting' | 'live' | 'offline'

/** The events the daemon names on /events (daemon/sse.ts, shared/model.ts SseEvents). EventSource has no wildcard, so a transport that uses it needs the list. */
export const SSE_NAMES = ['version', 'index', 'turn', 'live', 'file', 'style', 'draft', 'prompt', 'ask', 'ask-done', 'queue'] as const

export interface Transport {
  fetch(path: string, init?: RequestInit): Promise<Response>
  /**
   * Open ONE event stream at `path` (e.g. `events?since=12`). `on` gets each event's name, its data text and its
   * `id` (the last one the stream sent, as EventSource's lastEventId). `onState` says `live` once connected and
   * `offline` when the stream broke or ended; after `offline` the stream is closed. Reconnecting, with a backoff
   * and `since=`, is the caller's (sse.ts). Returns an unsubscribe that closes the stream and silences it.
   */
  events(path: string, on: (type: string, data: string, id?: string) => void, onState: (s: TransportState) => void): () => void
}

const TransportContext = createContext<Transport>()
export const TransportProvider = TransportContext.Provider
export function useTransport(): Transport {
  const t = useContext(TransportContext)
  if (!t) throw new Error('no Transport in context (wrap the app in <TransportProvider>)')
  return t
}

export interface SameOriginDeps {
  fetch?: typeof fetch
  EventSource?: typeof EventSource
}

/** `/api/s/<id>/<path>` on the page's own origin, with the daemon's cookie; events through EventSource. */
export function sameOrigin(sessionId: string, deps: SameOriginDeps = {}): Transport {
  const base = `/api/s/${encodeURIComponent(sessionId)}/`
  const url = (path: string) => base + path.replace(/^\/+/, '')
  return {
    fetch(path, init = {}) {
      const f = deps.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a))
      const method = (init.method ?? 'GET').toUpperCase()
      if (method === 'GET' || method === 'HEAD') return f(url(path), init)
      // writes carry the custom header the daemon requires (design: http.ts), next to the cookie
      const headers = new Headers(init.headers)
      if (!headers.has('x-mdp')) headers.set('x-mdp', '1')
      return f(url(path), { ...init, credentials: 'same-origin', headers })
    },
    events(path, on, onState) {
      const ES = deps.EventSource ?? EventSource
      const src = new ES(url(path))
      let done = false
      const stop = () => { done = true; src.close() }
      src.onopen = () => { if (!done) onState('live') }
      for (const name of SSE_NAMES) {
        src.addEventListener(name, (e: Event) => {
          if (done) return
          const m = e as MessageEvent<string>
          on(name, m.data, m.lastEventId === '' ? undefined : m.lastEventId)
        })
      }
      src.onerror = () => {
        if (done) return
        stop()
        onState('offline')
      }
      return stop
    },
  }
}
