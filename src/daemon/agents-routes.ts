// The agent read routes (subagent-view D6), session-scoped under /api/s/<id>/:
//
//   agents                              {agents, truncated?}   every agent by start, the newest 1,000; no-cache, ETag over (id, rev, status, turn)
//   a/<agent>[?rev=]                    AgentIndex             a sealed agent with ?rev= equal to its rev: immutable; else no-cache + ETag "<rev>.<status>"
//   a/<agent>/r/<k>[.<rev>][?rev=]      one run (a Turn)       sealed with a rev: immutable; sealed without: no-cache + ETag; the live run: no-store
//
// An agent's runs are not blobs: a host proxy revalidates them like turns. An unknown session or agent is a 404 with no further work,
// a malformed agent id a 400, and a request for the runs of a status-only agent a 404 that says there are none.
import crypto from 'node:crypto'
import type { Daemon } from './lifecycle.ts'
import { send } from './http.ts'
import { IMMUTABLE, reply } from './compress.ts'
import type { SessionStore } from './store.ts'
import { isAgentId } from './agents.ts'

const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'

export interface AgentRouteDeps { store: SessionStore }

/** The agent id of a path segment: decoded (a teammate's `@` may arrive as `%40`) and checked; undefined when it is not one. */
export function agentIdOf(segment: string): string | undefined {
  try { const id = decodeURIComponent(segment); return isAgentId(id) ? id : undefined } catch { return undefined }
}

const rev = (s: string | null): number | undefined | 'bad' => (s === null ? undefined : /^\d+$/.test(s) ? Number(s) : 'bad')

export function registerAgents(d: Daemon, o: AgentRouteDeps): void {
  const { store } = o
  const notFound = (res: import('node:http').ServerResponse) => send(res, 404, 'not found')

  d.tcp.get(new RegExp(`^/api/s/${SID}/agents$`), async ({ req, res, match }) => {
    const list = await store.agentList(match![1]!)
    if (!list) return notFound(res)
    const tag = crypto.createHash('sha1').update(JSON.stringify([list.agents.map(a => [a.id, a.rev, a.status, a.turn ?? null]), list.truncated ?? false])).digest('hex').slice(0, 16)
    await reply(req, res, { type: 'application/json', body: JSON.stringify(list), cache: 'no-cache', etag: `"${tag}"` })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/a/([^/]+)$`), async ({ req, res, url, match }) => {
    const sid = match![1]!
    const agent = agentIdOf(match![2]!)
    if (!agent) return send(res, 400, 'bad agent id')
    const r = rev(url.searchParams.get('rev'))
    if (r === 'bad') return send(res, 400, 'bad rev')
    const idx = await store.agentIndex(sid, agent)
    if (!idx) return notFound(res)
    // a sealed agent asked at its own rev never changes; anything else (no rev, a rev that is not the current one) is revalidated
    await reply(req, res, { type: 'application/json', body: JSON.stringify(idx), cache: idx.sealed && r === idx.rev ? IMMUTABLE : 'no-cache', etag: `"${idx.rev}.${idx.status}"` })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/a/([^/]+)/r/(\\d+)(?:\\.(\\d+))?$`), async ({ req, res, url, match }) => {
    const sid = match![1]!
    const agent = agentIdOf(match![2]!)
    if (!agent) return send(res, 400, 'bad agent id')
    const k = Number(match![3])
    const q = rev(url.searchParams.get('rev'))
    if (q === 'bad') return send(res, 400, 'bad rev')
    const inPath = match![4] === undefined ? undefined : Number(match![4])
    if (q !== undefined && inPath !== undefined && q !== inPath) return send(res, 400, 'rev given twice')
    const want = q ?? inPath
    const sum = await store.agentSummary(sid, agent)
    if (!sum) return notFound(res)
    if (sum.statusOnly) return send(res, 404, { error: 'no_runs', message: 'No runs are recorded for this agent.' })
    const t = await store.agentRun(sid, agent, k, want)
    if (!t) return notFound(res)
    const body = JSON.stringify(t)
    if (!t.sealed) return reply(req, res, { type: 'application/json', body, cache: 'no-store' })
    await reply(req, res, { type: 'application/json', body, cache: want === undefined ? 'no-cache' : IMMUTABLE, etag: `"${t.rev}"` })
  })
}
