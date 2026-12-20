// The workspace diff routes (change-review D6, D7), read-only and session-scoped under /api/s/<id>/:
//
//   git?base=head|branch                              WorktreeSummary, or { unavailable, message } (200)
//   git/file?base=&path=[&full=1][&ctx=all]           FileDiff + base.sha; 404 unless the summary for that base lists the path
//
// The workspace is the session's `meta.workspace` (what its mod reported at start), else the cwd the controls relay gave
// `paths.setRoot`; never anything a request names. Git itself runs in git.ts.
import { createHash } from 'node:crypto'
import type { Daemon } from './lifecycle.ts'
import { send } from './http.ts'
import { reply } from './compress.ts'
import { isSessionId, type SessionStore } from './store.ts'
import { Git, NOT_LISTED, type GitOptions } from './git.ts'
import type { WorktreeBase } from '../shared/model.ts'

const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'
const MAX_PATH = 4096

export interface GitRouteDeps { store: SessionStore; rootOf?: (sid: string) => string | undefined; git?: Git | GitOptions }
export function registerGit(d: Daemon, o: GitRouteDeps): Git {
  const git = o.git instanceof Git ? o.git : new Git(o.git)
  const bad = (res: Parameters<typeof send>[0], why: string) => send(res, 400, { error: 'bad_request', message: why })
  const baseOf = (v: string | null): WorktreeBase | undefined => (v === 'head' || v === 'branch' ? v : undefined)
  const workspace = async (id: string) => {
    const idx = await o.store.index(id)
    return idx ? { cwd: idx.meta?.workspace || o.rootOf?.(id) } : undefined
  }

  d.tcp.get(new RegExp(`^/api/s/${SID}/git$`), async ctx => {
    const id = ctx.match![1]!, q = ctx.url.searchParams
    const base = baseOf(q.get('base'))
    if (!base) return bad(ctx.res, 'base must be head or branch')
    if (!isSessionId(id)) return send(ctx.res, 404, 'not found')
    const ws = await workspace(id)
    if (!ws) return send(ctx.res, 404, 'not found')
    const { r, etag } = await git.summary(id, ws.cwd, base)
    const body = JSON.stringify(r)
    if ('unavailable' in r) return reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-store' })
    await reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-cache', etag })
  })

  d.tcp.get(new RegExp(`^/api/s/${SID}/git/file$`), async ctx => {
    const id = ctx.match![1]!, q = ctx.url.searchParams
    const base = baseOf(q.get('base')), path = q.get('path'), full = q.get('full'), cx = q.get('ctx')
    if (!base) return bad(ctx.res, 'base must be head or branch')
    if (!path || path.length > MAX_PATH || path.includes('\0')) return bad(ctx.res, 'bad path')
    if (full !== null && full !== '1') return bad(ctx.res, 'full must be 1')
    if (cx !== null && cx !== 'all') return bad(ctx.res, 'ctx must be all')
    if (!isSessionId(id)) return send(ctx.res, 404, 'not found')
    const ws = await workspace(id)
    if (!ws) return send(ctx.res, 404, 'not found')
    const r = await git.file(id, ws.cwd, base, path, { ...(full ? { full: true } : {}), ...(cx ? { ctx: 'all' as const } : {}) })
    if (r === NOT_LISTED) return send(ctx.res, 404, 'not found')
    const body = JSON.stringify(r)
    if ('unavailable' in r) return reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-store' })
    const etag = `"${createHash('sha1').update(body).digest('hex').slice(0, 16)}"`
    await reply(ctx.req, ctx.res, { type: 'application/json', body, cache: 'no-cache', etag })
  })
  return git
}
