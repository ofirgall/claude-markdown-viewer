// The page's end of one nvim (composer-nvim D5): start it, send what was typed in order, one request at a time with what was
// typed meanwhile as the next, and keep the newest state whichever way it came. No DOM; the transport and clock are passed in.
import type { NvimAnswer, NvimEvent, NvimInput, NvimItem, NvimMode, NvimStart, NvimState } from '../../../shared/nvim-protocol'

export interface ClientTransport { fetch(path: string, init?: RequestInit): Promise<Response> }
export interface Clock { setTimeout(fn: () => void, ms: number): unknown; clearTimeout(t: unknown): void }

/** nvim is gone: what the plain box should hold */
export interface Gone { left: boolean; message: string; text: string; cursor: number }
export interface ClientHooks {
  state(s: NvimState): void
  /** `stuck`: no answer for a while; `on` again once one comes */
  status(s: 'on' | 'stuck'): void
  leave(): void
  write(): void
  gone(g: Gone): void
  saved?(s: NonNullable<NvimAnswer['saved']>, text: string): void
  /** the save found nvim gone: write `text` as the draft */
  lost?(text: string): void
  /** false while the page knows the daemon is away: then a late answer says nothing about nvim */
  online?(): boolean
}
export interface ClientOptions {
  transport: ClientTransport
  start: NvimStart & { page: string }
  hooks: ClientHooks
  clock?: Clock
  stuckMs?: number
  startStuckMs?: number
}

export interface Client {
  push(item: NvimItem): void
  /** every item is answered; undefined when that is so now */
  settle(): void | Promise<void>
  /** an `nvim` event of the session's stream */
  event(e: NvimEvent): void
  /** after the event stream was away: ask for the whole state */
  resync(): void
  /** the page is closing: send what is left with a draft write, in a request that outlives it; false when it cannot */
  save(save: NonNullable<NvimInput['save']>): boolean
  state(): NvimState | null
  mode(): NvimMode
  /** the last known text with what nvim has not answered for, as typed in insert mode */
  projected(): { text: string; cursor: number }
  dispose(): void
}

/** `keepalive` bodies are limited to 64 KB, all requests in flight together */
const KEEPALIVE_MAX = 60_000
const JSON_HEAD = { 'content-type': 'application/json' }
interface Entry { item: NvimItem; /** went in while insert or replace mode showed */ typed: boolean }

const realClock: Clock = { setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: t => clearTimeout(t as ReturnType<typeof setTimeout>) }

/** What `entries` would have added to `text` at `cursor`, had they stayed plain typing. */
export function applyTyped(text: string, cursor: number, entries: { item: NvimItem; typed: boolean }[]): { text: string; cursor: number } {
  let at = Math.max(0, Math.min(cursor, text.length))
  const insert = (s: string) => { text = text.slice(0, at) + s + text.slice(at); at += s.length }
  const NAMES: Record<string, string> = { lt: '<', CR: '\n', 'S-CR': '\n', kEnter: '\n', Tab: '\t', Space: ' ', Bslash: '\\' }
  for (const { item, typed } of entries) {
    if (!typed) continue
    if (item.t === 'text' || item.t === 'paste') insert(item.text.replace(/\r\n?/g, '\n'))
    else if (item.t === 'replace') {
      const to = Math.min(item.to, text.length), from = Math.min(item.from, to)
      text = text.slice(0, from) + item.text + text.slice(to)
      at = from + item.text.length
    } else if (item.t === 'key') {
      for (const [k, name] of item.keys.matchAll(/<([^<>]+)>|[\s\S]/gu)) {
        if (!name) insert(k)
        else if (NAMES[name] !== undefined) insert(NAMES[name]!)
        else if (name === 'BS') {
          const n = at >= 2 && (text.charCodeAt(at - 1) & 0xfc00) === 0xdc00 ? 2 : Math.min(1, at)
          text = text.slice(0, at - n) + text.slice(at)
          at -= n
        } else if (name === 'Esc' || name === 'C-[' || name === 'C-c') return { text, cursor: at } // what follows was no typing
      }
    }
  }
  return { text, cursor: at }
}

export function createClient(o: ClientOptions): Client {
  const clock = o.clock ?? realClock
  const { hooks, transport } = o
  let id: string | null = null
  let state: NvimState | null = null
  let rev = -1
  let seq = 0
  let queue: Entry[] = []
  let flight: { seq: number; entries: Entry[] } | null = null
  /** closing saves not answered: until then the text here is older than what they write */
  let saving = 0
  let entering = false
  let dead = false
  /** the daemon said it ended while a request's answer was still to come */
  let ended: { left: boolean; message: string } | null = null
  let netDown = false
  let stuck = false
  let stuckTimer: unknown
  let retryTimer: unknown
  let waiters: (() => void)[] = []

  const mode = (): NvimMode => entering || !state ? 'insert' : state.mode
  const idle = () => !flight && !queue.length && !saving
  const release = () => { const w = waiters; waiters = []; for (const f of w) f() }

  function watch(ms: number): void {
    clock.clearTimeout(stuckTimer)
    stuckTimer = clock.setTimeout(() => {
      if (dead) return
      if (netDown || state?.blocking || hooks.online?.() === false) return watch(ms)
      stuck = true
      hooks.status('stuck')
    }, ms)
  }
  function answered(): void {
    clock.clearTimeout(stuckTimer)
    netDown = false
    if (stuck) { stuck = false; hooks.status('on') }
  }

  function take(s: NvimState): void {
    if (s.rev <= rev) return
    rev = s.rev
    state = s
    hooks.state(s)
  }

  function projected(): { text: string; cursor: number } {
    const text = state?.text ?? o.start.text
    // before the first state the cursor is where the first focus puts it: at the end
    return applyTyped(text, state?.cursor ?? text.length, [...(flight?.entries ?? []), ...queue])
  }

  function end(left: boolean, message: string): void {
    if (dead) return
    // after `:qa` what was typed is nvim's to have dropped
    const kept = left ? { text: state?.text ?? o.start.text, cursor: state?.cursor ?? 0 } : projected()
    stop()
    hooks.gone({ left, message, ...kept })
    release()
  }
  function stop(): void {
    dead = true
    queue = []; flight = null
    clock.clearTimeout(stuckTimer)
    clock.clearTimeout(retryTimer)
  }

  /** an answer that is no success: nvim is gone, one way or another */
  async function refused(r: Response): Promise<void> {
    const d = await r.json().catch(() => ({}))
    if (r.status === 410) end(!!d.left, String(d.message ?? 'nvim exited'))
    else if (ended) end(ended.left, ended.message)
    else end(false, String(d.message ?? d.error ?? `the viewer answered ${r.status}`))
  }

  async function start(): Promise<void> {
    watch(o.startStuckMs ?? 15_000)
    try {
      const r = await transport.fetch('nvim', { method: 'POST', headers: JSON_HEAD, body: JSON.stringify(o.start) })
      if (dead) {
        if (r.ok) remove((await r.json()).id)
        return
      }
      if (!r.ok) return refused(r)
      const d = (await r.json()) as { id: string; state: NvimState }
      if (dead) return remove(d.id)
      id = d.id
      answered()
      take(d.state)
      hooks.status('on')
      pump()
    } catch { end(false, 'the viewer is not reachable') }
  }

  function pump(): void {
    if (dead || !id || flight) return
    if (!queue.length) { if (!saving) { entering = false; release() } return }
    flight = { seq: ++seq, entries: queue }
    queue = []
    watch(o.stuckMs ?? 2000)
    void post(flight, 0)
  }

  async function post(mine: { seq: number; entries: Entry[] }, tries: number): Promise<void> {
    let r: Response
    try {
      r = await transport.fetch(`nvim/${id}/input`, { method: 'POST', headers: JSON_HEAD, body: JSON.stringify({ seq: mine.seq, items: mine.entries.map(e => e.item) }) })
    } catch {
      if (dead || flight !== mine) return
      netDown = true // the same seq again: the daemon applies it once
      retryTimer = clock.setTimeout(() => void post(mine, tries + 1), Math.min(2000, 100 * 2 ** tries))
      return
    }
    if (dead || flight !== mine) return
    if (!r.ok) return refused(r)
    let a: NvimAnswer
    try { a = await r.json() } catch {
      retryTimer = clock.setTimeout(() => void post(mine, tries + 1), 200)
      return
    }
    if (dead || flight !== mine) return
    flight = null
    answered()
    deliver(a.state, a.leave, a.write)
  }

  function deliver(s: NvimState, leave?: boolean, write?: boolean): void {
    if (!queue.length) entering = false
    take(s)
    if (write) hooks.write()
    if (leave) hooks.leave()
    if (ended && !flight) return end(ended.left, ended.message)
    pump()
  }

  function remove(which: string): void {
    void transport.fetch(`nvim/${which}`, { method: 'DELETE', keepalive: true }).catch(() => {})
  }

  void start()

  return {
    push(item) {
      if (dead) return
      const typed = mode() === 'insert' || mode() === 'replace'
      if (item.t === 'enter') entering = true
      const last = queue.at(-1)
      if (item.t === 'key' && last?.item.t === 'key' && last.typed === typed) last.item = { t: 'key', keys: last.item.keys + item.keys }
      else if (item.t === 'resize' && last?.item.t === 'resize') last.item = item
      else if (item.t === 'mouse' && item.action === 'drag' && last?.item.t === 'mouse' && last.item.action === 'drag') last.item = item
      else queue.push({ item, typed })
      pump()
    },
    settle() {
      if (dead || idle()) return
      return new Promise<void>(r => waiters.push(r))
    },
    event(e) {
      if (dead || e.id !== id) return
      if (e.type === 'state') {
        take(e.state)
        if (e.write) hooks.write()
        if (e.leave) hooks.leave()
      } else if (flight) ended = e
      else end(e.left, e.message)
    },
    resync() {
      if (dead || !id) return
      void transport.fetch(`nvim/${id}`).then(async r => {
        if (dead) return
        if (!r.ok) return refused(r)
        const d = await r.json()
        answered()
        take(d.state ?? d)
      }).catch(() => {})
    },
    save(save) {
      if (dead || !id) return false
      const body = JSON.stringify({ seq: seq + 1, items: queue.map(e => e.item), save })
      if (new TextEncoder().encode(body).length > KEEPALIVE_MAX) return false
      // the request in flight is nvim's already; the daemon applies by seq, so this one comes after it
      const sent = queue
      const kept = projected().text
      seq++
      queue = []
      saving++
      void transport.fetch(`nvim/${id}/input`, { method: 'POST', headers: JSON_HEAD, body, keepalive: true }).then(async r => {
        // gone already, or going: what this page knows of the text still has to be saved
        if (r.status === 410) { hooks.lost?.(kept); if (!dead) await refused(r); return }
        if (dead) return
        if (r.ok) {
          const a = (await r.json()) as NvimAnswer
          if (a.saved) hooks.saved?.(a.saved, a.state.text)
          take(a.state)
        }
        saving--
        pump()
      }).catch(() => { if (!dead) { saving--; queue = [...sent, ...queue]; pump() } })
      return true
    },
    state: () => state,
    mode,
    projected,
    dispose() {
      if (dead) return
      stop()
      if (id) remove(id)
      release()
    },
  }
}
