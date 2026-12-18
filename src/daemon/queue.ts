// Queued sends: what the mod submitted detached and Claude has not taken yet, per session, in memory only
// (a daemon restart forgets them; the mod posts `queued` again for the ones still pending when its next report finds the daemon back).
//
//   socket  POST /queue {session, id, state: queued|entered|dropped|failed, text?, preview?, at?, reason?}
//
// Every change goes through the session's hub ring as a `queue` event carrying the whole pending list.
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import type { SseHub } from './sse.ts'
import type { SessionStore } from './store.ts'
import { isSessionId } from './store.ts'
import { QUEUE_ID, QUEUE_PREVIEW, type QueueEnded, type QueueEvent, type QueuedSend, type QueueState } from '../shared/queue-protocol.ts'

const MAX_PENDING = 50
const MAX_TEXT = 100_000
const STATES: readonly QueueState[] = ['queued', 'entered', 'dropped', 'failed']

interface Item extends QueuedSend { text: string }

export interface QueueRouteDeps {
  hub: SseHub
  store: SessionStore
  jsonBody: (ctx: Ctx) => Promise<Record<string, unknown> | undefined>
  log: (line: string) => void
}

export interface Queue {
  /** the session's pending sends, oldest first */
  pending(session: string): QueuedSend[]
}

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim()
const preview = (s: string) => { const t = oneLine(s); return t.length > QUEUE_PREVIEW ? t.slice(0, QUEUE_PREVIEW - 1) + '…' : t }

export function registerQueue(d: Daemon, o: QueueRouteDeps): Queue {
  const sessions = new Map<string, Map<string, Item>>()
  const list = (session: string): QueuedSend[] => [...(sessions.get(session)?.values() ?? [])].map(({ id, preview, at }) => ({ id, preview, at }))

  let chain: Promise<unknown> = Promise.resolve()
  const emit = (session: string, ended?: QueueEnded) => {
    const ev: QueueEvent = { pending: list(session), ...(ended ? { ended } : {}) }
    chain = chain.then(async () => {
      const seq = (await o.store.index(session))?.seq ?? 0 // rides the session's current seq, like asks (SseHub sticky replay)
      o.hub.emit(session, seq, 'queue', ev)
    }).catch(() => {})
  }

  d.sock.post('/queue', async ctx => {
    d.touch()
    const b = await o.jsonBody(ctx)
    if (!b) return
    const { session, id, state } = b
    if (typeof session !== 'string' || !isSessionId(session) || typeof id !== 'string' || !QUEUE_ID.test(id) || !STATES.includes(state as QueueState)
      || (b.text !== undefined && typeof b.text !== 'string') || (b.reason !== undefined && typeof b.reason !== 'string')
      || (b.preview !== undefined && typeof b.preview !== 'string')) {
      return send(ctx.res, 400, { error: 'bad_request', message: 'session, id and state (queued|entered|dropped|failed) are required' })
    }
    const text = typeof b.text === 'string' ? b.text.slice(0, MAX_TEXT) : undefined
    const map = sessions.get(session) ?? new Map<string, Item>()
    const had = map.get(id)
    if (state === 'queued') {
      if (had) return send(ctx.res, 200, { ok: true, changed: false })
      if (map.size >= MAX_PENDING) map.delete(map.keys().next().value!)
      const at = typeof b.at === 'number' && Number.isFinite(b.at) ? b.at : Date.now()
      map.set(id, { id, preview: typeof b.preview === 'string' && b.preview ? preview(b.preview) : preview(text ?? ''), at, text: text ?? '' })
      sessions.set(session, map)
      o.log(`queue queued session=${session} id=${id}`) // never the text
      emit(session)
      return send(ctx.res, 200, { ok: true, changed: true })
    }
    map.delete(id)
    if (map.size) sessions.set(session, map); else sessions.delete(session)
    const ended: QueueEnded = { id, state: state as 'entered' | 'dropped' | 'failed' }
    if (typeof b.reason === 'string' && b.reason) ended.reason = b.reason.slice(0, 300)
    if (state !== 'entered') { const full = text ?? had?.text; if (full) ended.text = full }
    o.log(`queue ${state} session=${session} id=${id}${ended.reason ? ` reason=${ended.reason}` : ''}`)
    emit(session, ended)
    send(ctx.res, 200, { ok: true, changed: !!had })
  })

  return { pending: list }
}
