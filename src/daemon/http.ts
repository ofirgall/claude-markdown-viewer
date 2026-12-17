/**
 * HTTP building blocks for the daemon. API for other modules:
 *
 *   const d = await createDaemon({ runDir, idleMs, version })   // lifecycle.ts
 *   d.tcp.get('/s/x', ({ req, res, url, match }) => { ... })    // loopback TCP: Host + token checked
 *   d.sock.post('/ingest', async ({ req, res }) => { ... })     // Unix socket: no token (0700 dir)
 *   d.touch()              // call on every push (resets the idle timer)
 *   d.sseClientOpened() / d.sseClientClosed()   // keep the daemon alive while pages stream
 *   d.close(); await d.closed
 *
 * Router.get/post/put/delete(path | RegExp, handler). A string matches the
 * pathname exactly; a RegExp is tested against the pathname and its match is
 * passed as `ctx.match`. Handlers may be async; a thrown error answers 500.
 * Unmatched routes answer 404. Auth is done before routing on the TCP side:
 * handlers never see unauthenticated requests.
 */
import http from 'node:http'
import crypto from 'node:crypto'

export interface Ctx {
  req: http.IncomingMessage
  res: http.ServerResponse
  url: URL
  match: RegExpMatchArray | null
}
export type Handler = (ctx: Ctx) => void | Promise<void>

interface Route { method: string; path: string | RegExp; handler: Handler }

export class Router {
  private routes: Route[] = []
  add(method: string, path: string | RegExp, handler: Handler): this {
    this.routes.push({ method, path, handler })
    return this
  }
  get(path: string | RegExp, h: Handler) { return this.add('GET', path, h) }
  post(path: string | RegExp, h: Handler) { return this.add('POST', path, h) }
  put(path: string | RegExp, h: Handler) { return this.add('PUT', path, h) }
  delete(path: string | RegExp, h: Handler) { return this.add('DELETE', path, h) }

  async dispatch(req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<void> {
    const method = req.method === 'HEAD' ? 'GET' : req.method
    for (const r of this.routes) {
      if (r.method !== method) continue
      let match: RegExpMatchArray | null = null
      if (typeof r.path === 'string') { if (r.path !== url.pathname) continue }
      else { match = url.pathname.match(r.path); if (!match) continue }
      try { await r.handler({ req, res, url, match }) } catch (e) {
        if (!res.headersSent) send(res, 500, 'internal error')
        else res.destroy()
        console.error('mdp: handler error', e)
      }
      return
    }
    send(res, 404, 'not found')
  }
}

export function send(res: http.ServerResponse, status: number, body: string | object = '', type?: string): void {
  const isObj = typeof body === 'object'
  res.writeHead(status, { 'content-type': type ?? (isObj ? 'application/json' : 'text/plain; charset=utf-8'), 'cache-control': 'no-store' })
  res.end(isObj ? JSON.stringify(body) : body)
}

// Cookies are scoped by host, not port: two daemons on 127.0.0.1 (a test one beside the real one, another MDP_RUN_DIR)
// would overwrite each other's token under one name, and the other's pages would get 401. So the name carries the port.
export const COOKIE = 'mdpk'
export const cookieName = (port: number): string => `${COOKIE}_${port}`

function cookieOf(req: http.IncomingMessage, name: string): string | null {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
  return null
}

function tokenEq(a: string | null | undefined, token: string): boolean {
  if (!a) return false
  const x = crypto.createHash('sha256').update(a).digest()
  const y = crypto.createHash('sha256').update(token).digest()
  return crypto.timingSafeEqual(x, y)
}

/** The token from `Authorization: Bearer <token>`, or null. */
export function bearerOf(req: http.IncomingMessage): string | null {
  const m = /^Bearer +(\S+)$/i.exec(req.headers.authorization ?? '')
  return m ? m[1]! : null
}
/** Does the request carry the token as a Bearer header (proxy access, mobile-viewer D7)? */
export function hasBearer(req: http.IncomingMessage, token: string): boolean {
  return tokenEq(bearerOf(req), token)
}

/** Does the request carry the token as its cookie (a `?k=` token alone does not count)? */
export function hasCookie(req: http.IncomingMessage, token: string, port: number): boolean {
  return tokenEq(cookieOf(req, cookieName(port)), token)
}

/** Why a request has no valid cookie, for the log (never the token itself). */
export function cookieTrouble(req: http.IncomingMessage, token: string, port: number): string {
  const v = cookieOf(req, cookieName(port))
  const names = (req.headers.cookie ?? '').split(';').map(p => p.split('=')[0]!.trim()).filter(n => n.startsWith(COOKIE))
  if (v === null) return `no ${cookieName(port)} cookie${names.length ? ` (has ${names.join(',')})` : ''}`
  return tokenEq(v, token) ? 'cookie ok' : `${cookieName(port)} cookie holds another token (a restarted daemon or a stale page)`
}

/** The TCP server: Host check (403), token check (401), then the router. */
export function createTcpServer(router: Router, token: string, getPort: () => number, log?: (line: string) => void): http.Server {
  return http.createServer(async (req, res) => {
    const port = getPort()
    const host = req.headers.host
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return send(res, 403, 'forbidden')
    let url: URL
    try { url = new URL(req.url ?? '/', `http://127.0.0.1:${port}`) } catch { return send(res, 400, 'bad request') }
    const k = url.searchParams.get('k')
    // Proxy access (mobile-viewer D7): a local host process sends the token in a header, on /api/* only. The Host check above
    // still applies. A browser cannot attach this header cross-site without a preflight, which nothing here answers; a request
    // that has both an Origin (so it came from a page) and the Bearer token is refused, so a page that holds the token
    // cannot use this path to skip the cookie, header and Origin rules of the page's writes.
    if (bearerOf(req) !== null && url.pathname.startsWith('/api/')) {
      if (!tokenEq(bearerOf(req), token)) {
        log?.(`http: 401 ${req.method} ${url.pathname}: wrong bearer token`)
        return send(res, 401, 'unauthorized')
      }
      if (req.headers.origin !== undefined) {
        log?.(`http: 403 ${req.method} ${url.pathname}: bearer token with an Origin header`)
        return send(res, 403, { error: 'bearer with origin' })
      }
      return void await router.dispatch(req, res, url)
    }
    if (tokenEq(k, token)) {
      const cookie = `${cookieName(port)}=${token}; HttpOnly; SameSite=Strict; Path=/`
      if (req.method === 'GET' && (req.headers.accept ?? '').includes('text/html')) {
        url.searchParams.delete('k')
        res.writeHead(302, { 'set-cookie': cookie, location: url.pathname + url.search + url.hash, 'cache-control': 'no-store' })
        return void res.end()
      }
      res.setHeader('set-cookie', cookie)
    } else if (!tokenEq(cookieOf(req, cookieName(port)), token)) {
      log?.(`http: 401 ${req.method} ${url.pathname}: ${k ? 'wrong ?k= token' : cookieTrouble(req, token, port)}`)
      return send(res, 401, 'unauthorized')
    }
    await router.dispatch(req, res, url)
  })
}
