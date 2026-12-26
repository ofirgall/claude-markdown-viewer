// The transport under the data layer (mobile-viewer design D2). Everything the conversation reads or writes goes
// through one of these, so a host application (herdr-mobile) can supply its own: other URLs, a Bearer token, an
// event stream over fetch. `path` is always relative to the session API (`index`, `t/3?rev=2`, `draft`, ...).
import { createContext, useContext } from 'solid-js'

export type TransportState = 'connecting' | 'live' | 'offline'

/** The events the daemon names on /events (daemon/sse.ts, shared/model.ts SseEvents). EventSource has no wildcard, so a transport that uses it needs the list. */
export const SSE_NAMES = ['version', 'index', 'turn', 'live', 'file', 'style', 'draft', 'prompt', 'ask', 'ask-done', 'queue', 'controls', 'worktree', 'status', 'agent', 'agents', 'nvim'] as const

export interface Transport {
  fetch(path: string, init?: RequestInit): Promise<Response>
  /**
   * Open ONE event stream at `path` (e.g. `events?since=12`). `on` gets each event's name, its data text and its
   * `id` (the last one the stream sent, as EventSource's lastEventId). `onState` says `live` once connected and
   * `offline` when the stream broke or ended; after `offline` the stream is closed. Reconnecting, with a backoff
   * and `since=`, is the caller's (sse.ts). Returns an unsubscribe that closes the stream and silences it.
   */
  events(path: string, on: (type: string, data: string, id?: string) => void, onState: (s: TransportState) => void): () => void
  /**
   * Optional (prompt-attachments U3): POST `body` unchanged to `path` (`attachments?name=<encoded>`), with the blob's type as
   * `Content-Type`, reporting how much was sent and stopping on `signal`. Resolves with the answer (any status); rejects on a
   * network error (a `TypeError`) or an abort (an `AbortError`). A transport without it offers no attaching.
   */
  upload?(path: string, body: Blob, o?: UploadOptions): Promise<Response>
}

export interface UploadOptions {
  signal?: AbortSignal
  onProgress?(sent: number, total: number): void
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
  XMLHttpRequest?: typeof XMLHttpRequest
}

const abortError = () => new DOMException('The upload was aborted.', 'AbortError')

/** Response headers of an XHR as a Headers object (`getAllResponseHeaders` is CRLF-separated `name: value` lines). */
function xhrHeaders(raw: string): Headers {
  const h = new Headers()
  for (const line of raw.trim().split(/[\r\n]+/)) {
    const i = line.indexOf(':')
    if (i > 0) { try { h.append(line.slice(0, i).trim(), line.slice(i + 1).trim()) } catch { /* a header the Headers class refuses */ } }
  }
  return h
}

/**
 * `fetch` has no upload progress (request streams are not in Safari), so uploads use XMLHttpRequest and wrap the answer
 * in a Response. Same origin: the cookie goes along; `x-mdp` as on every other request.
 */
export function xhrUpload(X: typeof XMLHttpRequest, url: string, body: Blob, o: UploadOptions = {}, headers: Record<string, string> = {}): Promise<Response> {
  return new Promise((resolve, reject) => {
    if (o.signal?.aborted) return reject(abortError())
    const xhr = new X()
    const onAbort = () => xhr.abort()
    const done = () => o.signal?.removeEventListener('abort', onAbort)
    xhr.open('POST', url)
    xhr.withCredentials = false // same-origin requests carry the cookie anyway; never another origin's
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v)
    if (body.type) xhr.setRequestHeader('content-type', body.type)
    xhr.responseType = 'text'
    xhr.upload.onprogress = (e: ProgressEvent) => o.onProgress?.(e.loaded, e.lengthComputable ? e.total : body.size)
    xhr.onload = () => {
      done()
      const status = xhr.status >= 200 && xhr.status <= 599 ? xhr.status : 500
      const nobody = status === 204 || status === 205 || status === 304
      resolve(new Response(nobody ? null : xhr.responseText, { status, statusText: xhr.statusText, headers: xhrHeaders(xhr.getAllResponseHeaders()) }))
    }
    xhr.onerror = () => { done(); reject(new TypeError('The upload failed: the viewer is not reachable.')) }
    xhr.ontimeout = xhr.onerror
    xhr.onabort = () => { done(); reject(abortError()) }
    o.signal?.addEventListener('abort', onAbort, { once: true })
    xhr.send(body)
  })
}

/** `/api/s/<id>/<path>` on the page's own origin, with the daemon's cookie; events through EventSource. */
export function sameOrigin(sessionId: string, deps: SameOriginDeps = {}): Transport {
  const base = `/api/s/${encodeURIComponent(sessionId)}/`
  const url = (path: string) => base + path.replace(/^\/+/, '')
  return {
    fetch(path, init = {}) {
      const f = deps.fetch ?? ((...a: Parameters<typeof fetch>) => fetch(...a))
      // every request carries the custom header the daemon requires (design: http.ts), next to the cookie:
      // guarded reads (draft, commands, paths) refuse a request without it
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
    upload(path, body, o) {
      return xhrUpload(deps.XMLHttpRequest ?? XMLHttpRequest, url(path), body, o, { 'x-mdp': '1' })
    },
  }
}
