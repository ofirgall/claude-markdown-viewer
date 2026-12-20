// Change resources for the review (change-review U5): a turn's changes, a file's changes across the session, the git
// summary and one git file, all through the session's Transport. Shaped like blobs.ts: one queue of 4 parallel requests
// shared by every change fetch, in-flight dedupe, and an LRU for the only immutable answers (a sealed turn at a rev).
// Everything else is "the last answer" kept by the review and fetched again with `cache: 'no-cache'` (the daemon's
// ETag makes an unchanged answer a 304 in the browser's cache).
import type { AgentChanges, FileChanges, GitFileDiff, TurnChanges, WorktreeBase, WorktreeResult } from '../../../shared/model'
import type { Transport } from './transport'

/** A change answer: the data, or why there is none. `unavailable` is a 404 (a host that does not forward the routes, or a path the daemon does not list). */
export type ChangeResult<T> =
  | { ok: true; data: T }
  | { ok: false; kind: 'unavailable' | 'error' | 'cancelled'; status?: number; message: string }

export interface FetchOpts {
  /** a request that has not started when this aborts is dropped from the queue and never reaches the transport */
  signal?: AbortSignal
}
export interface TurnOpts extends FetchOpts { path?: string; full?: boolean; ctx?: 'all' }
export interface FileOpts extends FetchOpts { full?: boolean; ctx?: 'all' }
export interface GitFileOpts extends FetchOpts { full?: boolean; ctx?: 'all' }

export interface ChangesClient {
  /** `changes/t/<n>`: with `rev` (a sealed turn) the answer is immutable and kept in the LRU */
  turnChanges(n: number, rev?: number, o?: TurnOpts): Promise<ChangeResult<TurnChanges>>
  fileChanges(path: string, o?: FileOpts): Promise<ChangeResult<FileChanges>>
  /** `changes/a/<id>` (subagent-view D9): one agent's changes per run; with `rev` (a sealed agent) immutable and kept in the LRU */
  agentChanges(id: string, rev?: number, o?: TurnOpts): Promise<ChangeResult<AgentChanges>>
  gitSummary(base: WorktreeBase, o?: FetchOpts): Promise<ChangeResult<WorktreeResult>>
  gitFile(base: WorktreeBase, path: string, o?: GitFileOpts): Promise<ChangeResult<GitFileDiff>>
}

export interface ChangesOptions { parallel?: number; lru?: number }

const enc = encodeURIComponent
const cancelled = (): ChangeResult<never> => ({ ok: false, kind: 'cancelled', message: 'cancelled' })

/** One shared request: several callers may wait on it; it is dropped when every one of them cancelled before it started. */
interface Job {
  path: string
  init: RequestInit
  waiters: number
  started: boolean
  ctl: AbortController
  promise: Promise<ChangeResult<unknown>>
  run?: () => void
}

export function createChanges(transport: Transport, o: ChangesOptions = {}): ChangesClient {
  const parallel = o.parallel ?? 4
  const lruMax = o.lru ?? 30
  const lru = new Map<string, unknown>()
  const inflight = new Map<string, Job>()
  const waiting: Job[] = []
  let running = 0

  const pump = () => {
    while (running < parallel && waiting.length) {
      const j = waiting.shift()!
      running++
      j.started = true
      j.run!()
    }
  }

  function request<T>(path: string, init: RequestInit, signal: AbortSignal | undefined, keep: boolean): Promise<ChangeResult<T>> {
    if (signal?.aborted) return Promise.resolve(cancelled())
    if (keep && lru.has(path)) {
      const v = lru.get(path)!
      lru.delete(path); lru.set(path, v)
      return Promise.resolve({ ok: true, data: v as T })
    }
    let j = inflight.get(path)
    if (!j) {
      const job: Job = { path, init, waiters: 0, started: false, ctl: new AbortController(), promise: undefined as never }
      job.promise = new Promise<ChangeResult<unknown>>(resolve => {
        job.run = () => {
          transport.fetch(path, { ...init, signal: job.ctl.signal })
            .then(async (r): Promise<ChangeResult<unknown>> => {
              if (r.status === 404) return { ok: false, kind: 'unavailable', status: 404, message: 'not found' }
              if (!r.ok) return { ok: false, kind: 'error', status: r.status, message: `The daemon answered ${r.status}.` }
              const data: unknown = await r.json()
              if (keep) {
                lru.set(path, data)
                if (lru.size > lruMax) lru.delete(lru.keys().next().value!)
              }
              return { ok: true, data }
            })
            .catch((e: unknown): ChangeResult<unknown> =>
              (e as Error)?.name === 'AbortError' ? cancelled() : { ok: false, kind: 'error', message: 'The viewer could not be reached.' })
            .then(r => { running--; if (inflight.get(path) === job) inflight.delete(path); resolve(r); pump() })
        }
      })
      inflight.set(path, job)
      waiting.push(job)
      j = job
    }
    const job = j
    job.waiters++
    if (!signal) { queueMicrotask(pump); return job.promise as Promise<ChangeResult<T>> }
    return new Promise<ChangeResult<T>>(resolve => {
      let done = false
      const onAbort = () => {
        if (done) return
        done = true
        resolve(cancelled())
        if (--job.waiters > 0) return
        if (!job.started) { // nobody wants it and it never started: it never reaches the transport
          const i = waiting.indexOf(job)
          if (i >= 0) waiting.splice(i, 1)
          if (inflight.get(job.path) === job) inflight.delete(job.path)
        }
      }
      signal.addEventListener('abort', onAbort, { once: true })
      job.promise.then(r => { if (done) return; done = true; signal.removeEventListener('abort', onAbort); resolve(r as ChangeResult<T>) })
      queueMicrotask(pump)
    })
  }

  const fresh: RequestInit = { cache: 'no-cache' }
  return {
    turnChanges(n, rev, op = {}) {
      const q: string[] = []
      if (rev !== undefined) q.push(`rev=${rev}`)
      if (op.path !== undefined) q.push(`path=${enc(op.path)}`)
      if (op.full) q.push('full=1')
      if (op.ctx) q.push('ctx=all')
      const path = `changes/t/${n}${q.length ? `?${q.join('&')}` : ''}`
      // a sealed turn at a rev never changes (immutable on the daemon too); the live turn is never kept
      return request<TurnChanges>(path, rev !== undefined ? {} : fresh, op.signal, rev !== undefined)
    },
    agentChanges(id, rev, op = {}) {
      const q: string[] = []
      if (rev !== undefined) q.push(`rev=${rev}`)
      if (op.path !== undefined) q.push(`path=${enc(op.path)}`)
      if (op.full) q.push('full=1')
      if (op.ctx) q.push('ctx=all')
      const path = `changes/a/${enc(id)}${q.length ? `?${q.join('&')}` : ''}`
      return request<AgentChanges>(path, rev !== undefined ? {} : fresh, op.signal, rev !== undefined)
    },
    fileChanges(path, op = {}) {
      return request<FileChanges>(`changes/file?path=${enc(path)}${op.full ? '&full=1' : ''}${op.ctx ? '&ctx=all' : ''}`, fresh, op.signal, false)
    },
    gitSummary(base, op = {}) {
      return request<WorktreeResult>(`git?base=${base}`, fresh, op.signal, false)
    },
    gitFile(base, path, op = {}) {
      return request<GitFileDiff>(`git/file?base=${base}&path=${enc(path)}${op.full ? '&full=1' : ''}${op.ctx ? '&ctx=all' : ''}`, fresh, op.signal, false)
    },
  }
}

const clients = new WeakMap<Transport, ChangesClient>()
/** The one client of a transport (so its queue and LRU are shared by every part of the review). */
export function changesFor(t: Transport): ChangesClient {
  let c = clients.get(t)
  if (!c) { c = createChanges(t); clients.set(t, c) }
  return c
}
