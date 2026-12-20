// The change routes (change-review D6, D12), read-only and session-scoped under /api/s/<id>/:
//
//   changes/t/<n>[.<rev>]?[rev=][&path=][&full=1][&ctx=all]   TurnChanges
//   changes/file?path=[&ctx=all]                              FileChanges (the path must be in the session's edited files); an agent's edits carry `agent`
//   changes/a/<agent>?[rev=][&path=][&full=1][&ctx=all]   AgentChanges (subagent-view D9): a sealed agent at its own rev is immutable
//
// Hunks come from recorded change blobs and snapshots only: nothing here reads the workspace.
import crypto from 'node:crypto'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import { IMMUTABLE, reply } from './compress.ts'
import type { SessionStore } from './store.ts'
import type { Turn } from '../shared/model.ts'
import { agentChanges, fileChanges, turnChanges, type ChangeOpts, type ChangeSource } from './changes-view.ts'
import { agentIdOf } from './agents-routes.ts'

const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'
const MAX_PATH = 4096

export interface ChangeRouteDeps { store: SessionStore }

const sourceOf = (store: SessionStore, id: string): ChangeSource => ({
  turn: (n, rev) => store.turn(id, n, rev),
  blob: async h => (await store.blob(id, h))?.toString('utf8'),
  snap: h => store.snap(id, h),
  // the agents attributed to a main turn, with their runs, for the file view (an agent's edits join the turn's in `changes/file`)
  agents: async n => {
    const out: { agent: string; runs: Turn[] }[] = []
    for (const a of await store.agents(id)) if (a.turn === n && !a.statusOnly && a.edits) out.push({ agent: a.id, runs: await store.agentRuns(id, a.id) })
    return out
  },
})

/** The query keys the change routes take, checked: `full` only as `1`, `ctx` only as `all`. A string is an error answer. */
function options(url: URL, needsPath: boolean): ChangeOpts | string {
  const q = url.searchParams
  const full = q.get('full'), ctx = q.get('ctx'), path = q.get('path')
  if (full !== null && full !== '1') return 'full must be 1'
  if (ctx !== null && ctx !== 'all') return 'ctx must be all'
  if (path !== null && (!path || path.length > MAX_PATH || path.includes('\0'))) return 'bad path'
  if ((full !== null || ctx !== null) && path === null && needsPath) return 'full and ctx need a path'
  return { ...(full ? { full: true } : {}), ...(ctx ? { ctx: 'all' as const } : {}), ...(path !== null ? { path } : {}) }
}

export function registerChanges(d: Daemon, o: ChangeRouteDeps): void {
  const { store } = o
  const bad = (ctx: Ctx, why: string) => send(ctx.res, 400, { error: 'bad_request', message: why })

  d.tcp.get(new RegExp(`^/api/s/${SID}/changes/t/(\\d+)(?:\\.(\\d+))?$`), async ctx => {
    const id = ctx.match![1]!, n = Number(ctx.match![2])
    const q = ctx.url.searchParams
    const revQ = q.get('rev')
    if (revQ !== null && !/^\d+$/.test(revQ)) return bad(ctx, 'bad rev')
    if (revQ !== null && ctx.match![3] !== undefined && revQ !== ctx.match![3]) return bad(ctx, 'rev given twice')
    const rev = revQ !== null ? Number(revQ) : ctx.match![3] !== undefined ? Number(ctx.match![3]) : undefined
    const opts = options(ctx.url, true)
    if (typeof opts === 'string') return bad(ctx, opts)
    const idx = await store.index(id)
    if (!idx || n < 1 || n > idx.turnCount) return send(ctx.res, 404, 'not found')
    const r = await turnChanges(sourceOf(store, id), n, rev, opts)
    if (!r) return send(ctx.res, 404, 'not found')
    const body = JSON.stringify(r.answer)
    // the live turn follows its pushes: never cached. A sealed turn at an explicit rev never changes; without one it is revalidated.
    if (!r.sealed) return reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-store' })
    const query = [...q].filter(([k]) => k !== 'rev').map(([k, v]) => `${k}=${v}`).sort().join('&')
    const etag = `"${r.answer.rev}${query ? `.${crypto.createHash('sha1').update(query).digest('hex').slice(0, 8)}` : ''}"`
    await reply(ctx.req, ctx.res, { type: 'application/json', body, cache: rev === undefined ? 'no-cache' : IMMUTABLE, etag })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/changes/a/([^/]+)$`), async ctx => {
    const id = ctx.match![1]!
    const agent = agentIdOf(ctx.match![2]!)
    if (!agent) return bad(ctx, 'bad agent id')
    const q = ctx.url.searchParams
    const revQ = q.get('rev')
    if (revQ !== null && !/^\d+$/.test(revQ)) return bad(ctx, 'bad rev')
    const opts = options(ctx.url, true)
    if (typeof opts === 'string') return bad(ctx, opts)
    const sum = await store.agentSummary(id, agent)
    if (!sum) return send(ctx.res, 404, 'not found')
    const runs = sum.statusOnly ? [] : await store.agentRuns(id, agent)
    const body = JSON.stringify(await agentChanges(agent, sum.rev, runs, sourceOf(store, id), opts))
    // a running agent follows its pushes: never cached. A sealed one at its own rev never changes; without a rev it is revalidated.
    if (!sum.sealed) return reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-store' })
    const query = [...q].filter(([k]) => k !== 'rev').map(([k, v]) => `${k}=${v}`).sort().join('&')
    const etag = `"${sum.rev}${query ? `.${crypto.createHash('sha1').update(query).digest('hex').slice(0, 8)}` : ''}"`
    await reply(ctx.req, ctx.res, { type: 'application/json', body, cache: revQ !== null && Number(revQ) === sum.rev ? IMMUTABLE : 'no-cache', etag })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/changes/file$`), async ctx => {
    const id = ctx.match![1]!
    const path = ctx.url.searchParams.get('path')
    if (!path) return bad(ctx, 'path is required')
    const opts = options(ctx.url, false)
    if (typeof opts === 'string') return bad(ctx, opts)
    const idx = await store.index(id)
    const file = idx?.files.find(f => f.path === path)
    if (!idx || !file) return send(ctx.res, 404, 'not found') // a path Claude never edited: nothing is read
    const body = JSON.stringify(await fileChanges(sourceOf(store, id), file, opts))
    // the answer depends only on the touching turns' revisions (a live turn's rev moves with every change) and the query
    const key = JSON.stringify([path, opts.ctx ?? null, file.turns.map(t => idx.turns[t - 1]?.rev), (await store.agents(id)).filter(a => a.turn !== undefined && file.turns.includes(a.turn)).map(a => [a.id, a.rev])])
    await reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-cache', etag: `"${crypto.createHash('sha1').update(key).digest('hex').slice(0, 16)}"` })
  })
}
