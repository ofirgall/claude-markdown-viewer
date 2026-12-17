// The ask registry (mobile-viewer D6): what the mod published and has not closed, per session, in memory only.
// A daemon restart empties it; the mod publishes its open asks again when its wait stream breaks.
//
//   publish -> open --answer (TCP, one wins)--> delivering --done (mod)--> closed
//                \------------------------------ done (terminal, cancelled, ...) --/
//
// Single-threaded: the first `answer` moves the ask to `delivering` before it awaits anything, so a second one
// sees `delivering` and is refused. Closed asks are kept (a few per session) so a late answer is told
// "already answered" (409) rather than "unknown" (410).
import type http from 'node:http'
import { ASK_BYS, ASK_KINDS, type Ask, type AskBy, type AskDone, type AskKind, type AskSummary } from '../shared/ask-protocol.ts'

export const ASK_ID = /^[A-Za-z0-9._:@-]{1,200}$/
const KEEP_CLOSED = 50

export interface AskInput { id: string; kind: AskKind; payload: unknown; answerable: boolean }
export type AnswerResult = 'ok' | 'already_answered' | 'closed' | 'no_waiter' | 'not_answerable'
export type AskEvent =
  | { type: 'ask'; session: string; ask: Ask }
  | { type: 'ask-done'; session: string; done: AskDone }

interface Entry { session: string; ask: Ask; waiter?: http.ServerResponse }

const str = (v: unknown): string => (typeof v === 'string' ? v : '')
/** One line for alerts, from whatever the mod put in the payload; never the whole of it. */
export function summarize(kind: AskKind, payload: unknown): string {
  const p = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>
  const first = (Array.isArray(p.questions) ? p.questions[0] : undefined) as Record<string, unknown> | undefined
  let s = ''
  if (kind === 'question') s = str(first?.question) || str(p.question)
  else if (kind === 'plan') s = 'Plan approval'
  else if (kind === 'permission') s = [str(p.tool), str(p.summary) || str(p.input)].filter(Boolean).join(': ')
  else s = str(p.message)
  s = s.replace(/\s+/g, ' ').trim()
  return s.length > 200 ? s.slice(0, 199) + '…' : s || kind
}
export const summaryOf = (a: Ask): AskSummary => ({ id: a.id, kind: a.kind, answerable: a.answerable, openedAt: a.openedAt, summary: summarize(a.kind, a.payload) })

/** Validates a POST /ask body; undefined when it is not one. */
export function parseAskInput(b: unknown): (AskInput & { session: string }) | undefined {
  if (!b || typeof b !== 'object') return undefined
  const o = b as Record<string, unknown>
  if (typeof o.session !== 'string' || typeof o.id !== 'string' || !ASK_ID.test(o.id)) return undefined
  if (!ASK_KINDS.includes(o.kind as AskKind) || typeof o.answerable !== 'boolean') return undefined
  return { session: o.session, id: o.id, kind: o.kind as AskKind, payload: o.payload ?? null, answerable: o.answerable }
}
export function parseDone(b: unknown): { by: AskBy; outcome?: string } | undefined {
  if (!b || typeof b !== 'object') return undefined
  const o = b as Record<string, unknown>
  if (!ASK_BYS.includes(o.by as AskBy)) return undefined
  if (o.outcome !== undefined && typeof o.outcome !== 'string') return undefined
  return { by: o.by as AskBy, ...(o.outcome !== undefined ? { outcome: o.outcome } : {}) }
}

export class AskRegistry {
  private entries = new Map<string, Entry>()
  private listeners = new Set<(e: AskEvent) => void>()
  private key = (session: string, id: string) => `${session}\0${id}`

  /** Subscribe to openings and closings. Returns the unsubscribe. */
  on(fn: (e: AskEvent) => void): () => void { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  private emit(e: AskEvent) { for (const f of this.listeners) { try { f(e) } catch { /* a listener must not break the registry */ } } }

  /** Open asks (open or delivering) of one session, oldest first. */
  open(session: string): Ask[] {
    return [...this.entries.values()].filter(e => e.session === session && e.ask.state !== 'closed').map(e => e.ask).sort((a, b) => a.openedAt - b.openedAt)
  }
  /** Open asks of every session. */
  openAll(): { session: string; ask: Ask }[] {
    return [...this.entries.values()].filter(e => e.ask.state !== 'closed').map(e => ({ session: e.session, ask: e.ask }))
  }
  /** Finds an ask by id; `session` narrows it (ids are the model's tool_use_ids, unique in practice). */
  find(id: string, session?: string): Entry | undefined {
    if (session !== undefined) return this.entries.get(this.key(session, id))
    for (const e of this.entries.values()) if (e.ask.id === id) return e
    return undefined
  }
  hasOpen(session: string): boolean { return this.open(session).length > 0 }

  /** Publishing an id again changes nothing and returns the ask as it is (the mod republishes after a reconnect). */
  publish(session: string, input: AskInput): { ask: Ask; created: boolean } {
    const had = this.entries.get(this.key(session, input.id))
    if (had) return { ask: had.ask, created: false }
    const ask: Ask = { id: input.id, kind: input.kind, payload: input.payload, answerable: input.answerable, openedAt: Date.now(), state: 'open' }
    this.entries.set(this.key(session, input.id), { session, ask })
    this.emit({ type: 'ask', session, ask })
    return { ask, created: true }
  }

  /** Closes an ask (from any state). Closing a closed ask is a no-op that returns it. */
  done(session: string, id: string, d: { by: AskBy; outcome?: string }): { ask: Ask; changed: boolean } | undefined {
    const e = this.entries.get(this.key(session, id))
    if (!e) return undefined
    if (e.ask.state === 'closed') return { ask: e.ask, changed: false }
    e.ask.state = 'closed'
    e.ask.by = d.by
    if (d.outcome !== undefined) e.ask.outcome = d.outcome
    const w = e.waiter
    e.waiter = undefined
    if (w && !w.writableEnded) w.end()
    this.emit({ type: 'ask-done', session, done: { id, by: d.by, ...(d.outcome !== undefined ? { outcome: d.outcome } : {}) } })
    this.trim(session)
    return { ask: e.ask, changed: true }
  }
  private trim(session: string) {
    const closed = [...this.entries].filter(([, e]) => e.session === session && e.ask.state === 'closed')
    for (const [k] of closed.slice(0, Math.max(0, closed.length - KEEP_CLOSED))) this.entries.delete(k)
  }

  /**
   * The mod's wait stream: kept open until one answer line is written to it. A newer wait for the same
   * ask replaces the older one (the mod reconnected before the old connection was noticed dead).
   * Returns false when the ask is unknown or no longer open.
   */
  wait(session: string, id: string, res: http.ServerResponse): 'ok' | 'unknown' | 'not_open' {
    const e = this.entries.get(this.key(session, id))
    if (!e) return 'unknown'
    if (e.ask.state !== 'open') return 'not_open'
    const old = e.waiter
    e.waiter = res
    if (old && old !== res && !old.writableEnded) old.end()
    res.once('close', () => { if (e.waiter === res) e.waiter = undefined })
    return 'ok'
  }

  /** Hands the first answer to the mod's wait stream. */
  async answer(session: string, id: string, answer: unknown, from: 'desktop' | 'phone'): Promise<AnswerResult> {
    const e = this.entries.get(this.key(session, id))
    if (!e) return 'closed'
    if (e.ask.state !== 'open') return 'already_answered'
    // spec agent-asks "Asks that cannot be answered remotely": no answer reaches the mod for these
    if (!e.ask.answerable) return 'not_answerable'
    const w = e.waiter
    if (!w || w.destroyed || w.writableEnded) return 'no_waiter'
    e.ask.state = 'delivering' // before any await: a second answer now sees `delivering`
    e.ask.by = from
    e.waiter = undefined
    const sent = await new Promise<boolean>(resolve => {
      w.write(JSON.stringify({ answer, from }) + '\n', err => resolve(!err))
    })
    if (!sent) {
      // the stream broke under the write: nothing reached the mod, the ask stays open
      e.ask.state = 'open'
      delete e.ask.by
      return 'no_waiter'
    }
    w.end()
    return 'ok'
  }
}
