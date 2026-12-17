// An SSE reader over a streaming fetch, for hosts that authenticate with headers and so cannot use EventSource
// (mobile-viewer design D2). It is one connection of Transport.events: it reports `live` when the response opens and
// `offline` when it breaks or ends. Reconnecting with `since=` stays in sse.ts, as with EventSource.
// Frame format: daemon/sse.ts (`id: <seq>\nevent: <name>\ndata: <json>\n\n`, `: ping` heartbeats, `retry: 2000`).
import type { Transport } from './transport'

export type SseFrameHandler = (type: string, data: string, id?: string) => void

/**
 * The text/event-stream parser (HTML spec, "Event stream interpretation"): lines end in \n, \r or \r\n; `data`
 * lines of one event join with \n; `:` lines are comments; a blank line dispatches (nothing is dispatched without
 * data); `id` sticks to later events like EventSource's lastEventId; `retry` is ignored (the caller owns backoff).
 */
export function createSseParser(emit: SseFrameHandler): { push(chunk: string): void } {
  let buf = ''
  let first = true
  let data: string[] = []
  let type = ''
  let id: string | undefined

  const line = (l: string) => {
    if (l === '') {
      if (data.length) emit(type || 'message', data.join('\n'), id)
      data = []; type = ''
      return
    }
    if (l[0] === ':') return
    const i = l.indexOf(':')
    const field = i < 0 ? l : l.slice(0, i)
    let value = i < 0 ? '' : l.slice(i + 1)
    if (value[0] === ' ') value = value.slice(1)
    if (field === 'data') data.push(value)
    else if (field === 'event') type = value
    else if (field === 'id' && !value.includes('\0')) id = value
  }

  return {
    push(chunk) {
      buf += chunk
      if (first && buf.length) { first = false; if (buf[0] === '\uFEFF') buf = buf.slice(1) }
      for (;;) {
        const m = /\r\n|\r|\n/.exec(buf)
        if (!m) return
        // a lone \r at the very end may be the first half of \r\n: wait for the next chunk
        if (m[0] === '\r' && m.index + 1 === buf.length) return
        line(buf.slice(0, m.index))
        buf = buf.slice(m.index + m[0].length)
      }
    },
  }
}

/** Build `Transport.events` on top of a transport's `fetch` (which adds the host's URL and credentials). */
export function fetchEvents(doFetch: Transport['fetch']): Transport['events'] {
  return (path, on, onState) => {
    const ctl = new AbortController()
    let done = false
    const end = () => { if (done) return; done = true; ctl.abort(); onState('offline') }
    void (async () => {
      try {
        const res = await doFetch(path, { headers: { accept: 'text/event-stream' }, cache: 'no-store', signal: ctl.signal })
        if (done) return
        if (!res.ok || !res.body) return end()
        onState('live')
        const dec = new TextDecoder()
        // like EventSource, a throwing listener does not break the stream
        const parser = createSseParser((t, d, i) => { if (!done) try { on(t, d, i) } catch (e) { console.error(e) } })
        const reader = res.body.getReader()
        for (;;) {
          const { value, done: eof } = await reader.read()
          if (done) return
          if (eof) break
          parser.push(dec.decode(value, { stream: true }))
        }
        end()
      } catch {
        end()
      }
    })()
    return () => { if (done) return; done = true; ctl.abort() }
  }
}
