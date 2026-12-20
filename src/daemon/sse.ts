// SSE hub: a ring buffer of recent events per session and the live subscribers (design D5).
//
//   hub.emit(session, seq, 'turn', { n, rev })   // buffers and writes to subscribers
//   hub.subscribe(session, since, res, fresh)    // replay or resync, then stream
//
// Events carry `id: <seq>`. Events of one push share a seq and are written
// together. A reconnect with `since` inside the buffer gets only what it missed.
// Older (or ahead of the daemon, after a reset) gets `fresh()`'s events: the
// current index plus the turns newer than `since`.
import type http from 'node:http'
import type { SseEvents } from '../shared/model.ts'

export const RING = 256
export type EventName = keyof SseEvents

// `ask`, `ask-done`, `queue`, `controls` and `status` ride the session's current seq without raising it (an ask is not an ingest), so a client
// that reconnects with since == that seq would miss one emitted after it last looked. They are replayed at
// seq >= since instead of > since; the page applies them by id, so seeing one twice changes nothing.
interface Entry { seq: number; frame: string; sticky: boolean; name: string }
interface Ring { entries: Entry[]; floor: number; clients: Set<Client> }
interface Client { write(s: string): void; end(): void }

export const frame = (name: string, data: unknown, id?: number) =>
  `${id === undefined ? '' : `id: ${id}\n`}event: ${name}\ndata: ${JSON.stringify(data)}\n\n`

export class SseHub {
  private rings = new Map<string, Ring>()
  private timers = new Set<NodeJS.Timeout>()
  private opts: { heartbeatMs?: number; ring?: number; onOpen?: () => void; onClose?: () => void; version: () => string }
  constructor(opts: { heartbeatMs?: number; ring?: number; onOpen?: () => void; onClose?: () => void; version: () => string }) { this.opts = opts }

  private ring(session: string, floor: number): Ring {
    let r = this.rings.get(session)
    if (!r) this.rings.set(session, r = { entries: [], floor, clients: new Set() })
    return r
  }

  /** Buffer an event and send it to the session's subscribers. */
  emit<K extends EventName>(session: string, seq: number, name: K, data: SseEvents[K]): void {
    // a session seen first through a push: what came before is not replayable
    const r = this.ring(session, seq - 1)
    const f = frame(name, data, seq)
    // a `status` event carries the whole status and changes at most once a second per session: only the latest is kept, so
    // a busy turn does not push the turn events out of the buffer (and a reconnect replays one, not hundreds)
    if (name === 'status') r.entries = r.entries.filter(e => e.name !== 'status')
    r.entries.push({ seq, frame: f, sticky: name === 'ask' || name === 'ask-done' || name === 'queue' || name === 'controls' || name === 'status', name })
    const max = this.opts.ring ?? RING
    while (r.entries.length > max) r.floor = Math.max(r.floor, r.entries.shift()!.seq)
    for (const c of r.clients) c.write(f)
  }

  clients(session: string): number { return this.rings.get(session)?.clients.size ?? 0 }
  sessionsWithClients(): string[] { return [...this.rings].filter(([, r]) => r.clients.size).map(([s]) => s) }
  broadcast(session: string, name: EventName, data: unknown, seq?: number): void {
    const r = this.rings.get(session)
    if (!r) return
    const f = frame(name, data, seq)
    for (const c of r.clients) c.write(f)
  }

  /**
   * Open a stream. `seq` is the session's current seq (0 if unknown); `fresh` builds the
   * events for a client that cannot be caught up from the buffer. `head` builds the one frame every connect gets first.
   */
  async subscribe(session: string, since: number | undefined, seq: number, req: http.IncomingMessage, res: http.ServerResponse, fresh: (since: number) => Promise<string[]>, head?: () => Promise<string>): Promise<void> {
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    })
    res.write(`retry: 2000\n${frame('version', { assets: this.opts.version() })}`)
    const r = this.ring(session, seq)
    // events emitted while `fresh` runs are held and sent after its frames
    let held: string[] | null = []
    const client: Client = { write: s => (held ? held.push(s) : void res.write(s)), end: () => void res.end() }
    r.clients.add(client)
    // `head`: one frame sent after `version` and before anything replayed (the session's agents); events during its build are held
    if (head) res.write(await head())
    if (since !== undefined) {
      if (since <= seq && since >= r.floor) for (const e of r.entries) { if (e.seq > since || (e.sticky && e.seq === since)) res.write(e.frame) }
      else for (const f of await fresh(since)) res.write(f)
    }
    for (const f of held) res.write(f)
    held = null
    this.opts.onOpen?.()
    const beat = setInterval(() => res.write(': ping\n\n'), this.opts.heartbeatMs ?? 15000)
    beat.unref()
    this.timers.add(beat)
    let closed = false
    const done = () => {
      if (closed) return
      closed = true
      clearInterval(beat); this.timers.delete(beat)
      r.clients.delete(client)
      this.opts.onClose?.()
    }
    req.on('close', done)
    res.on('close', done)
  }

  close(): void {
    for (const t of this.timers) clearInterval(t)
    for (const r of this.rings.values()) for (const c of r.clients) c.end()
  }
}
