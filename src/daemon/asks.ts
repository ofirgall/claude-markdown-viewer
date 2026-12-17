// Ask routes (mobile-viewer D4, D6): the mod's side on the ingest socket, the pages' and proxies' side on TCP.
//
//   socket  POST /ask                      the mod publishes an ask (again: idempotent)
//           POST /ask/<id>/done            the mod closes it {by, outcome}
//           GET  /ask/<id>/wait            streams one answer line, then ends
//   tcp     POST /api/s/<id>/asks/<askId>/answer {answer, from}   200 | 409 | 410 | 503
//           GET  /api/asks/events          every session's openings and closings, for a host process
//
// The `ask` and `ask-done` events go through the session's hub ring, so `since=` catch-up includes them.
import type http from 'node:http'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import { frame, type SseHub } from './sse.ts'
import type { SessionStore } from './store.ts'
import { isSessionId } from './store.ts'
import { AskRegistry, ASK_ID, parseAskInput, parseDone, summaryOf, type AskEvent } from './ask-registry.ts'

export interface AskRouteDeps {
  hub: SseHub
  store: SessionStore
  /** the page's write protection (routes.ts `guard`): cookie + X-MDP + Origin, or the Bearer token */
  guard: (ctx: Ctx, write: boolean) => boolean
  jsonBody: (ctx: Ctx) => Promise<Record<string, unknown> | undefined>
  /** daemon.log; never answer text or tokens */
  log: (line: string) => void
  heartbeatMs?: number
}

export function registerAsks(d: Daemon, o: AskRouteDeps): AskRegistry {
  const reg = new AskRegistry()
  const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'
  const AID = ASK_ID.source.slice(1, -1) // the id pattern without its anchors

  // ---- events: into the session's ring (serialized, so they leave in order) and to the all-sessions followers
  let chain: Promise<unknown> = Promise.resolve()
  reg.on((e: AskEvent) => {
    chain = chain.then(async () => {
      const seq = (await o.store.index(e.session))?.seq ?? 0 // ask events ride the session's current seq (see SseHub sticky replay)
      if (e.type === 'ask') o.hub.emit(e.session, seq, 'ask', e.ask)
      else o.hub.emit(e.session, seq, 'ask-done', e.done)
    }).catch(() => {})
  })

  const followers = new Set<http.ServerResponse>()
  reg.on(e => {
    const f = e.type === 'ask'
      ? frame('ask', { session: e.session, ask: summaryOf(e.ask) })
      : frame('ask-done', { session: e.session, ...e.done })
    for (const r of followers) r.write(f)
  })

  // ---- socket: the mod
  d.sock.post('/ask', async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    const a = parseAskInput(b)
    if (!a || !isSessionId(a.session)) return send(ctx.res, 400, { error: 'bad_request', message: 'session, id, kind and answerable are required' })
    const r = reg.publish(a.session, a)
    if (r.created) o.log(`ask published session=${a.session} id=${a.id} kind=${a.kind} answerable=${a.answerable}`)
    send(ctx.res, 200, { ok: true, created: r.created, state: r.ask.state })
  })

  const target = ({ match, url }: Ctx) => ({ id: match![1]!, session: url.searchParams.get('session') ?? undefined })
  d.sock.post(new RegExp(`^/ask/(${AID})/done$`), async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    const d1 = parseDone(b)
    if (!d1) return send(ctx.res, 400, { error: 'bad_request', message: 'by (terminal|desktop|phone) is required' })
    const t = target(ctx)
    const e = reg.find(t.id, typeof b.session === 'string' ? b.session : t.session)
    if (!e) return send(ctx.res, 404, { error: 'unknown' })
    const r = reg.done(e.session, t.id, d1)!
    if (r.changed) o.log(`ask closed session=${e.session} id=${t.id} by=${d1.by}${d1.outcome ? ` outcome=${d1.outcome}` : ''}`)
    send(ctx.res, 200, { ok: true, changed: r.changed })
  })

  d.sock.get(new RegExp(`^/ask/(${AID})/wait$`), ctx => {
    d.touch()
    const t = target(ctx)
    const e = reg.find(t.id, t.session)
    if (!e) return send(ctx.res, 404, { error: 'unknown' })
    const r = reg.wait(e.session, t.id, ctx.res)
    if (r === 'not_open') return send(ctx.res, 409, { error: 'not_open' })
    ctx.res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' })
    ctx.res.flushHeaders()
  })

  // ---- TCP: pages and proxies
  d.tcp.post(new RegExp(`^/api/s/${SID}/asks/(${AID})/answer$`), async ctx => {
    if (!o.guard(ctx, true)) return
    const b = await o.jsonBody(ctx)
    if (!b) return
    const session = ctx.match![1]!, id = ctx.match![2]!
    if (!('answer' in b) || b.answer === undefined || (b.from !== 'desktop' && b.from !== 'phone')) {
      return send(ctx.res, 400, { error: 'bad_request', message: 'answer and from (desktop|phone) are required' })
    }
    const r = await reg.answer(session, id, b.answer, b.from)
    o.log(`ask answer session=${session} id=${id} from=${b.from}: ${r}`) // never the answer itself
    if (r === 'ok') return send(ctx.res, 200, { ok: true })
    if (r === 'already_answered') return send(ctx.res, 409, { error: 'already_answered' })
    if (r === 'closed') return send(ctx.res, 410, { error: 'closed' })
    if (r === 'not_answerable') return send(ctx.res, 422, { error: 'not_answerable' })
    send(ctx.res, 503, { error: 'no_waiter' })
  })

  d.tcp.get('/api/asks/events', ({ req, res }) => {
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
    })
    res.write('retry: 2000\n\n')
    // a follower that (re)connects learns what is open now
    for (const { session, ask } of reg.openAll()) res.write(frame('ask', { session, ask: summaryOf(ask) }))
    followers.add(res)
    d.sseClientOpened()
    const beat = setInterval(() => res.write(': ping\n\n'), o.heartbeatMs ?? 15000)
    beat.unref()
    let closed = false
    const end = () => {
      if (closed) return
      closed = true
      clearInterval(beat)
      followers.delete(res)
      d.sseClientClosed()
    }
    req.on('close', end)
    res.on('close', end)
  })

  void d.closed.then(() => { for (const r of followers) r.end(); followers.clear() })
  return reg
}
