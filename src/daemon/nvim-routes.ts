// The composer's nvim for pages (composer-nvim D5, D8, D10), and the life of the processes.
//
//   tcp  POST   /api/s/<id>/nvim                  NvimStart with `page`          -> 201 {id, state}
//        POST   /api/s/<id>/nvim/<nvim>/input     NvimInput                      -> 200 NvimAnswer
//        GET    /api/s/<id>/nvim/<nvim>                                          -> 200 NvimState
//        DELETE /api/s/<id>/nvim/<nvim>                                          -> 200 {ok}
//
// The page only (cookie, X-MDP, Origin; never a proxy's Bearer token), and only while the session's options turn vim mode on:
// nvim runs `:!`, so the command comes from those options and nothing in a request names it.
// Errors are {error, message}; one that ended is 410 with {left, message}, an unknown or another session's id 404.
// The log gets starts, ends and statuses: never keys, text or nvim's messages.
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type http from 'node:http'
import { setTimeout as sleep } from 'node:timers/promises'
import type { Daemon } from './lifecycle.ts'
import { send, hasBearer, type Ctx } from './http.ts'
import { frame } from './sse.ts'
import type { SessionStore } from './store.ts'
import { BridgeError } from './bridge-error.ts'
import { NvimError, sweepLeftovers } from './nvim-process.ts'
import { startSession, type Session, type SessionEvent } from './nvim-session.ts'
import { NVIM_MAX_COLS, NVIM_MAX_ROWS, type NvimAnswer, type NvimEvent, type NvimItem } from '../shared/nvim-protocol.ts'
import type { DraftState } from '../shared/prompt-protocol.ts'

export const PAGE_GONE_MS = 30_000
export const IDLE_MS = 30 * 60_000
export const EVICT_IDLE_MS = 60_000
/** how long an input waits for the ones before it */
export const HOLD_MS = 1000
export const MAX_NVIMS = 8
/** the draft route's body limit */
const BODY_LIMIT = 2_000_000
const MAX_ITEMS = 2000
/** ended ids remembered, and saves kept for a repeated seq */
const KEPT_ENDED = 64
const KEPT_SAVES = 16
const PAGE_ID = /^[A-Za-z0-9_-]{8,64}$/

export interface Clock {
  now(): number
  setTimeout(fn: () => void, ms: number): unknown
  clearTimeout(timer: unknown): void
}
/** unref'd: an idle nvim does not hold the daemon */
const CLOCK: Clock = {
  now: Date.now,
  setTimeout: (fn, ms) => setTimeout(fn, ms).unref(),
  clearTimeout: t => clearTimeout(t as NodeJS.Timeout),
}

export const vimOn = (options: Record<string, unknown> | undefined): boolean => options?.vimMode === true || options?.vimMode === 'on'

export interface NvimRouteOptions {
  /** tests */
  start?: typeof startSession
  clock?: Clock
}

export interface NvimRouteDeps extends NvimRouteOptions {
  store: SessionStore
  /** routes.ts `guard` */
  guard: (ctx: Ctx, write: boolean) => boolean
  log: (line: string) => void
  draftPut?: (session: string, text: string, base: number, force?: boolean) => Promise<DraftState>
  /** the session's current directory, when its mod reports one */
  cwdOf: (session: string) => string | undefined
}

export interface NvimRoutes {
  /** a page's event stream: its nvim ends when the page stays away */
  stream(session: string, page: string | null, res: http.ServerResponse): void
  /** the session's control stream closed: end its nvims unless `back()` in time */
  sessionLost(session: string, back: () => boolean): void
  /** ends every nvim; resolves when they are gone */
  close(): Promise<void>
}

interface Ended { session: string; left: boolean; message: string }
interface Entry {
  id: string
  session: string
  page: string
  /** undefined while starting */
  nvim?: Session
  /** last start or input */
  used: number
  idle?: unknown
  gone?: unknown
  exited: Promise<Ended>
  resolveExited: (e: Ended) => void
  saves: Map<number, Promise<NonNullable<NvimAnswer['saved']>>>
  /** the seq the session is to get next, and the inputs that came before their turn */
  next: number
  held: Held[]
}
interface Held { seq: number; timer: unknown; apply: () => void; drop: () => void }

const int = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max
const str = (v: unknown): v is string => typeof v === 'string'
const WHEEL = ['up', 'down', 'left', 'right']

/** The item with its own fields only, or undefined. */
function parseItem(v: unknown): NvimItem | undefined {
  if (!v || typeof v !== 'object') return
  const i = v as Record<string, unknown>
  switch (i.t) {
    case 'key': return str(i.keys) ? { t: 'key', keys: i.keys } : undefined
    case 'text': case 'paste': case 'set': return str(i.text) ? { t: i.t, text: i.text } : undefined
    case 'replace': return str(i.text) && int(i.from, 0, BODY_LIMIT) && int(i.to, i.from, BODY_LIMIT) ? { t: 'replace', from: i.from, to: i.to, text: i.text } : undefined
    case 'resize': return int(i.cols, 1, NVIM_MAX_COLS) && int(i.maxRows, 1, NVIM_MAX_ROWS) ? { t: 'resize', cols: i.cols, maxRows: i.maxRows } : undefined
    case 'enter': return { t: 'enter' }
    case 'mouse': {
      const { button, action, mods, row, cell } = i
      const ok = (button === 'wheel' ? WHEEL : ['press', 'drag', 'release']).includes(action as string)
        && ['left', 'middle', 'right', 'wheel'].includes(button as string)
        && str(mods) && /^[SCAMD-]{0,8}$/.test(mods) && int(row, 0, NVIM_MAX_ROWS - 1) && int(cell, 0, NVIM_MAX_COLS - 1)
      return ok ? { t: 'mouse', button, action, mods, row, cell } as NvimItem : undefined
    }
  }
}

export function registerNvim(d: Daemon, o: NvimRouteDeps): NvimRoutes {
  const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'
  const NID = '([0-9a-f]{32})'
  const clock = o.clock ?? CLOCK
  const start = o.start ?? startSession
  const live = new Map<string, Entry>()
  const ended = new Map<string, Ended>()
  /** open event streams per session and page */
  const streams = new Map<string, Set<http.ServerResponse>>()
  const closing = new Set<Promise<void>>()
  const lost = new Set<unknown>()
  let closed = false
  // the daemon holds its lock by now
  sweepLeftovers(d.runDir, o.log)

  const keyOf = (session: string, page: string) => `${session}\0${page}`
  /** To its own page only: another tab has no use for it, and a proxy must not see it. */
  const tell = (e: Entry, ev: NvimEvent) => { for (const res of streams.get(keyOf(e.session, e.page)) ?? []) res.write(frame('nvim', ev)) }

  /** for an nvim that is over: its timers, and the inputs still waiting for their turn */
  const settle = (e: Entry) => {
    clock.clearTimeout(e.idle); clock.clearTimeout(e.gone)
    for (const h of e.held.splice(0)) { clock.clearTimeout(h.timer); h.drop() }
  }
  const shut = (nvim: Session) => {
    const p = nvim.close().catch(() => {})
    closing.add(p)
    void p.then(() => closing.delete(p))
  }
  /** Out of the list, remembered for a 410, and the page told. */
  const retire = (e: Entry, left: boolean, message: string): boolean => {
    if (live.get(e.id) !== e) return false
    live.delete(e.id)
    settle(e)
    const how = { session: e.session, left, message }
    ended.set(e.id, how)
    if (ended.size > KEPT_ENDED) ended.delete(ended.keys().next().value!)
    e.resolveExited(how)
    tell(e, { id: e.id, type: 'exit', left, message })
    return true
  }
  const end = (e: Entry, why: string, message: string) => {
    if (!retire(e, false, message)) return
    o.log(`nvim end session=${e.session}: ${why}`)
    if (e.nvim) shut(e.nvim)
  }

  /** Hands the waiting inputs whose turn has come to the session, lowest seq first; `upTo` gives up on what is missing below it. */
  const drain = (e: Entry, upTo = 0) => {
    for (let h; (h = e.held[0]) && (h.seq <= e.next || h.seq <= upTo);) {
      e.held.shift()
      clock.clearTimeout(h.timer)
      h.apply()
    }
  }
  /**
   * The session gets inputs by seq, not by arrival: a page that is closing sends its last one while the one before may
   * still be on its way, and the session takes nothing older than what it has. Undefined: the nvim ended first.
   */
  const inOrder = (e: Entry, seq: number, items: NvimItem[]) => new Promise<NvimAnswer | undefined>(resolve => {
    const apply = () => {
      resolve(e.nvim!.input({ seq, items }))
      e.next = Math.max(e.next, seq + 1)
    }
    // its turn, or a repeat: at once
    if (seq <= e.next) { apply(); return drain(e) }
    const timer = clock.setTimeout(() => {
      o.log(`nvim input session=${e.session}: an earlier input never arrived`)
      drain(e, seq)
    }, HOLD_MS)
    const at = e.held.findIndex(h => h.seq > seq)
    e.held.splice(at < 0 ? e.held.length : at, 0, { seq, timer, apply, drop: () => resolve(undefined) })
  })

  const use = (e: Entry) => {
    e.used = clock.now()
    clock.clearTimeout(e.idle)
    e.idle = clock.setTimeout(() => end(e, 'idle', 'nvim was closed after 30 minutes without input'), IDLE_MS)
  }
  const awayTimer = (e: Entry) => {
    clock.clearTimeout(e.gone)
    e.gone = clock.setTimeout(() => end(e, 'page gone', 'nvim was closed because the page went away'), PAGE_GONE_MS)
  }
  const ofPage = (session: string, page: string) => [...live.values()].filter(e => e.session === session && e.page === page)

  const stream: NvimRoutes['stream'] = (session, page, res) => {
    if (!page || !PAGE_ID.test(page) || res.closed) return
    const key = keyOf(session, page)
    const open = streams.get(key) ?? new Set()
    streams.set(key, open.add(res))
    for (const e of ofPage(session, page)) clock.clearTimeout(e.gone)
    res.once('close', () => {
      open.delete(res)
      if (open.size) return
      streams.delete(key)
      for (const e of ofPage(session, page)) awayTimer(e)
    })
  }

  const fail = (res: http.ServerResponse, what: string, session: string, status: number, error: string, message: string, more?: object) => {
    o.log(`page ${what} session=${session}: ${status} ${error}`)
    send(res, status, { error, message, ...more })
  }

  /** guard() without the Bearer path: a proxy does not reach nvim, for reads too. */
  const guardPage = (ctx: Ctx, write: boolean): boolean => {
    if (!hasBearer(ctx.req, d.token)) return o.guard(ctx, write)
    fail(ctx.res, 'nvim', ctx.match![1]!, 403, 'bearer_refused', 'vim mode is for the viewer\'s own page')
    return false
  }

  /** Read before anything is awaited, so a client that has gone still has its request handled. */
  const readBody = async (ctx: Ctx): Promise<{ n: number; raw: string }> => {
    const chunks: Buffer[] = []
    let n = 0
    for await (const c of ctx.req) { n += (c as Buffer).length; if (n <= BODY_LIMIT) chunks.push(c as Buffer) }
    return { n, raw: Buffer.concat(chunks).toString('utf8') }
  }

  /** The session's options while vim mode is on; else answers 404. */
  const vimSession = async (ctx: Ctx, what: string) => {
    const session = ctx.match![1]!
    const s = await o.store.config(session)
    if (s && vimOn(s.options)) return s
    fail(ctx.res, what, session, 404, 'not_found', s ? 'vim mode is off' : 'unknown session')
  }

  const parsed = (ctx: Ctx, what: string, body: { n: number; raw: string }): Record<string, unknown> | undefined => {
    const session = ctx.match![1]!
    if (body.n > BODY_LIMIT) return void fail(ctx.res, what, session, 413, 'too_large', 'the text is too large')
    try {
      const v = JSON.parse(body.raw)
      if (v && typeof v === 'object' && !Array.isArray(v)) return v
    } catch {}
    fail(ctx.res, what, session, 400, 'bad_request', 'bad json')
  }

  const gone = (res: http.ServerResponse, what: string, e: Ended) => fail(res, what, e.session, 410, 'exited', e.message, { left: e.left })

  /** The session's own running nvim, else 404 or 410. */
  const entryOf = (ctx: Ctx, what: string): Entry | undefined => {
    const session = ctx.match![1]!, id = ctx.match![2]!
    const e = live.get(id)
    if (e?.session === session && e.nvim) return e
    const x = ended.get(id)
    if (x?.session === session) return void gone(ctx.res, what, x)
    fail(ctx.res, what, session, 404, 'not_found', 'no such nvim')
  }

  /** nvim's failure after the start: an exit is a 410 with what the exit event says. */
  const nvimFailed = async (res: http.ServerResponse, what: string, e: Entry, err: unknown) => {
    const code = err instanceof NvimError ? err.code : 'internal'
    const message = err instanceof NvimError ? err.message : 'the request failed'
    if (code === 'exited' || code === 'closed') {
      const x = await Promise.race([e.exited, sleep(1000, undefined, { ref: false })])
      return gone(res, what, x ?? { session: e.session, left: false, message })
    }
    fail(res, what, e.session, code === 'timeout' ? 504 : 500, code === 'timeout' ? 'timeout' : code === 'internal' ? 'internal' : 'nvim_error', message)
  }

  /** Room for one more, at the cost of the longest unused one that has had no input for a minute. */
  const makeRoom = (): boolean => {
    if (live.size < MAX_NVIMS) return true
    const spare = [...live.values()].filter(e => e.nvim && clock.now() - e.used >= EVICT_IDLE_MS).sort((a, b) => a.used - b.used)[0]
    if (spare) end(spare, 'evicted', 'nvim was closed to make room for another composer')
    return !!spare
  }

  d.tcp.post(new RegExp(`^/api/s/${SID}/nvim$`), async ctx => {
    if (!guardPage(ctx, true)) return
    const t0 = Date.now(), what = 'nvim.start', session = ctx.match![1]!
    const body = await readBody(ctx)
    const conf = await vimSession(ctx, what)
    if (!conf) return
    const b = parsed(ctx, what, body)
    if (!b) return
    const { cols, maxRows, text, page } = b
    if (!int(cols, 1, NVIM_MAX_COLS) || !int(maxRows, 1, NVIM_MAX_ROWS) || !str(text) || !str(page) || !PAGE_ID.test(page)) {
      return fail(ctx.res, what, session, 400, 'bad_request', `cols (1-${NVIM_MAX_COLS}), maxRows (1-${NVIM_MAX_ROWS}), text and page are required`)
    }
    if (closed) return fail(ctx.res, what, session, 503, 'unavailable', 'the viewer is shutting down')
    const set = conf.options.nvimCommand
    const command = str(set) && set.trim() ? set : 'nvim'
    // the mod's `~` form is what a session without controls has
    const dir = o.cwdOf(session) ?? conf.workspace?.replace(/^~(?=\/|$)/, os.homedir())
    let cwd = os.homedir()
    try { if (dir && path.isAbsolute(dir) && fs.statSync(dir).isDirectory()) cwd = dir } catch {}
    if (!makeRoom()) return fail(ctx.res, what, session, 429, 'too_many', `${MAX_NVIMS} composers are already using vim mode; close one and try again`)

    let resolveExited!: (e: Ended) => void
    const e: Entry = {
      id: crypto.randomBytes(16).toString('hex'), session, page, used: clock.now(), saves: new Map(), next: 1, held: [],
      exited: new Promise<Ended>(r => { resolveExited = r }), resolveExited: x => resolveExited(x),
    }
    live.set(e.id, e)
    const onEvent = (ev: SessionEvent) => {
      if (live.get(e.id) !== e) return
      if (ev.type === 'state') return tell(e, { id: e.id, ...ev })
      o.log(`nvim end session=${session}: ${ev.left ? 'quit' : 'exited'}`)
      retire(e, ev.left, ev.message)
    }
    let nvim: Session | undefined
    try {
      nvim = await start({ command, cwd, runDir: d.runDir, start: { cols, maxRows, text }, onEvent, log: o.log })
      const state = await nvim.state()
      // ended while starting: the session went, or the daemon is closing
      const was = ended.get(e.id)
      if (closed || was) { shut(nvim); return was ? gone(ctx.res, what, was) : fail(ctx.res, what, session, 503, 'unavailable', 'the viewer is shutting down') }
      e.nvim = nvim
      use(e)
      // the page may have left while nvim started
      if (!streams.has(keyOf(session, page))) awayTimer(e)
      o.log(`page ${what} session=${session}: 201 in ${Date.now() - t0} ms`)
      send(ctx.res, 201, { id: e.id, state })
    } catch (err) {
      live.delete(e.id)
      if (nvim) shut(nvim)
      const code = err instanceof NvimError ? err.code : 'internal'
      const message = err instanceof NvimError ? err.message : 'nvim could not be started'
      if (code === 'not-found') return fail(ctx.res, what, session, 422, 'command_not_found', message)
      if (code === 'command') return fail(ctx.res, what, session, 422, 'bad_command', message)
      fail(ctx.res, what, session, code === 'timeout' ? 504 : 502, 'start_failed', message)
    }
  })

  /** As POST draft does, logged the same way. */
  const save = async (session: string, text: string, base: number, force: boolean): Promise<NonNullable<NvimAnswer['saved']>> => {
    const t0 = Date.now()
    const line = `page draft.put base=${base}${force ? ' force' : ''} len=${text.length} (nvim) session=${session}`
    try {
      if (!o.draftPut) throw new BridgeError('unavailable', 'no prompt bridge')
      const r = await o.draftPut(session, text, base, force)
      o.log(`${line}: ok rev=${r.rev} in ${Date.now() - t0} ms`)
      return { rev: r.rev }
    } catch (err) {
      const code = err instanceof BridgeError ? err.code : 'internal'
      o.log(`${line}: ${code} in ${Date.now() - t0} ms`)
      const data = (err as BridgeError).data as { text?: string; rev?: number } | undefined
      return { error: code, ...(code === 'conflict' ? { text: data?.text, rev: data?.rev } : {}) }
    }
  }

  d.tcp.post(new RegExp(`^/api/s/${SID}/nvim/${NID}/input$`), async ctx => {
    if (!guardPage(ctx, true)) return
    const what = 'nvim.input', session = ctx.match![1]!
    const body = await readBody(ctx)
    if (!await vimSession(ctx, what)) return
    const b = parsed(ctx, what, body)
    if (!b) return
    const bad = (message: string) => fail(ctx.res, what, session, 400, 'bad_request', message)
    if (!int(b.seq, 1, Number.MAX_SAFE_INTEGER) || !Array.isArray(b.items)) return bad('seq and items are required')
    if (b.items.length > MAX_ITEMS) return bad(`at most ${MAX_ITEMS} items`)
    const items = b.items.map(parseItem)
    if (items.includes(undefined)) return bad('bad item')
    const s = b.save as { base?: unknown; force?: unknown } | undefined
    if (s !== undefined && (!s || !Number.isInteger(s.base) || (s.force !== undefined && typeof s.force !== 'boolean'))) return bad('save needs base, and force is a boolean')
    const e = entryOf(ctx, what)
    if (!e) return
    use(e)
    let answer: NvimAnswer | undefined
    try { answer = await inOrder(e, b.seq, items as NvimItem[]) } catch (err) { return nvimFailed(ctx.res, what, e, err) }
    if (!answer) {
      const x = ended.get(e.id)
      if (x) return gone(ctx.res, what, x)
      return closed ? fail(ctx.res, what, session, 503, 'unavailable', 'the viewer is shutting down') : fail(ctx.res, what, session, 404, 'not_found', 'no such nvim')
    }
    if (s) {
      // once per seq: a repeated input gets the same result
      let saved = e.saves.get(b.seq)
      if (!saved) {
        e.saves.set(b.seq, saved = save(session, answer.state.text, s.base as number, s.force === true))
        if (e.saves.size > KEPT_SAVES) e.saves.delete(e.saves.keys().next().value!)
      }
      answer = { ...answer, saved: await saved }
    }
    send(ctx.res, 200, answer)
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/nvim/${NID}$`), async ctx => {
    if (!guardPage(ctx, false) || !await vimSession(ctx, 'nvim.state')) return
    const e = entryOf(ctx, 'nvim.state')
    if (!e) return
    try { send(ctx.res, 200, await e.nvim!.state()) } catch (err) { await nvimFailed(ctx.res, 'nvim.state', e, err) }
  })

  d.tcp.delete(new RegExp(`^/api/s/${SID}/nvim/${NID}$`), async ctx => {
    if (!guardPage(ctx, true) || !await vimSession(ctx, 'nvim.delete')) return
    const e = entryOf(ctx, 'nvim.delete')
    if (!e) return
    live.delete(e.id)
    settle(e)
    e.resolveExited({ session: e.session, left: false, message: 'nvim was closed' })
    o.log(`nvim end session=${e.session}: deleted`)
    shut(e.nvim!)
    send(ctx.res, 200, { ok: true })
  })

  const close = async () => {
    if (!closed) {
      closed = true
      for (const t of lost) clock.clearTimeout(t)
      for (const e of live.values()) { settle(e); if (e.nvim) shut(e.nvim) }
      live.clear()
    }
    await Promise.all(closing)
  }
  void d.closed.then(close)

  return {
    stream,
    sessionLost(session, back) {
      if (closed || ![...live.values()].some(e => e.session === session)) return
      const t = clock.setTimeout(() => {
        lost.delete(t)
        if (back()) return
        for (const e of [...live.values()]) if (e.session === session) end(e, 'session ended', 'nvim was closed because the session ended')
      }, PAGE_GONE_MS)
      lost.add(t)
    },
    close,
  }
}
