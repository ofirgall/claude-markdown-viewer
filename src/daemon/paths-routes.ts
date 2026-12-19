// `GET /api/s/<id>/paths?q=&limit=` (composer-controls D2, D9): fuzzy completion over the session's workspace.
//
// The root is the session's cwd as its mod reported it, never anything a request names. Group 6's controls registry feeds it:
// `paths.setRoot(session, cwd)` whenever the mod's controls state carries a cwd, `paths.clearRoot(session)` when the mod's
// control stream closes or the session ends. A session without a root is answered as unavailable.
import os from 'node:os'
import type { Daemon } from './lifecycle.ts'
import { send, type Ctx } from './http.ts'
import { isSessionId, type SessionStore } from './store.ts'
import { PathCache, clampLimit, queryIndex, relativeEdited } from './paths.ts'
import { PATHS_MAX_QUERY, tildePath, type PathsAnswer } from '../shared/controls-protocol.ts'

export interface PathRoutesDeps {
  store: SessionStore
  /** routes.ts `guard`: cookie + X-MDP, or the Bearer token */
  guard: (ctx: Ctx, write: boolean) => boolean
  cache?: PathCache
  home?: string
}
export interface PathRoutes {
  cache: PathCache
  /** the session's mod reported its working directory (absolute) */
  setRoot(session: string, cwd: string): void
  /** the session's mod is gone or the session ended: completion is unavailable */
  clearRoot(session: string): void
  rootOf(session: string): string | undefined
}

export function registerPaths(d: Daemon, o: PathRoutesDeps): PathRoutes {
  const roots = new Map<string, string>()
  const cache = o.cache ?? new PathCache()
  const home = o.home ?? os.homedir()
  const SID = '([A-Za-z0-9][A-Za-z0-9._-]{0,127})'

  d.tcp.get(new RegExp(`^/api/s/${SID}/paths$`), async ctx => {
    if (!o.guard(ctx, false)) return
    const id = ctx.match![1]!
    if (!isSessionId(id)) return send(ctx.res, 404, 'not found')
    const q = ctx.url.searchParams.get('q') ?? ''
    if (q.length > PATHS_MAX_QUERY) return send(ctx.res, 400, { error: 'bad_request', message: `q is at most ${PATHS_MAX_QUERY} characters` })
    const idx = await o.store.index(id)
    if (!idx) return send(ctx.res, 404, 'not found')
    const root = roots.get(id)
    if (!root) return send(ctx.res, 503, { error: 'unavailable', message: 'workspace unavailable' })
    const edited = relativeEdited(root, idx.files)
    let index
    try { index = await cache.get(root, edited.join('\n')) } catch { return send(ctx.res, 503, { error: 'unavailable', message: 'workspace unavailable' }) }
    const r = queryIndex(index, q, clampLimit(ctx.url.searchParams.get('limit')), edited)
    const body: PathsAnswer = { root: tildePath(root, home), items: r.items, truncated: r.truncated }
    send(ctx.res, 200, body)
  })

  return {
    cache,
    setRoot: (s, cwd) => { if (isSessionId(s) && cwd.startsWith('/')) roots.set(s, cwd) },
    clearRoot: s => { roots.delete(s) },
    rootOf: s => roots.get(s),
  }
}
