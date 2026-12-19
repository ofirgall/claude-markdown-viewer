// GET /api/s/<id>/paths: protection, confinement, bounds, ended sessions.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import { execFileSync } from 'node:child_process'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type Routes } from './routes.ts'
import { SessionStore } from './store.ts'
import { COOKIE } from './http.ts'
import { sockRequest } from './socket.ts'
import { sockPathOf } from './run.ts'
import { asst, tool, user } from './test-fixtures.ts'

let dir: string, ws: string, d: Daemon, routes: Routes

beforeEach(async () => {
  dir = fs.realpathSync(fs.mkdtempSync('/tmp/mdp'))
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  ws = path.join(dir, 'work')
  fs.mkdirSync(path.join(ws, 'src/web'), { recursive: true })
  fs.mkdirSync(path.join(ws, 'config'), { recursive: true })
  for (const f of ['src/web/Composer.tsx', 'config/mapping.ts', 'README.md']) fs.writeFileSync(path.join(ws, f), 'x')
  execFileSync('git', ['-C', ws, 'init', '-q']); execFileSync('git', ['-C', ws, 'add', '.'])
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000, log: () => {} })
  routes = registerRoutes(d, { log: () => {}, store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000 })
  await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', {
    session: 's1', base: 0, from: 0,
    messages: [user('hi'), asst('ok', tool('e1', 'Edit', { file_path: path.join(ws, 'README.md') }, 'ok'))],
  }, 20000)
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

interface Opts { cookie?: boolean; mdp?: boolean; bearer?: string | null; origin?: string | null }
function get(p: string, o: Opts = {}): Promise<{ status: number; json: any; headers: http.IncomingHttpHeaders; text: string }> {
  const { cookie = true, mdp = true, bearer = null, origin = null } = o
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}` }
  if (cookie) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  if (mdp) headers['x-mdp'] = '1'
  if (origin !== null) headers.origin = origin
  if (bearer !== null) headers.authorization = `Bearer ${bearer}`
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: d.port, path: p, headers }, res => {
      let text = ''
      res.on('data', c => (text += c))
      res.on('end', () => { let json: any; try { json = JSON.parse(text) } catch {} resolve({ status: res.statusCode!, json, headers: res.headers, text }) })
    }).on('error', reject)
  })
}
const items = async (q: string, extra = '') => (await get(`/api/s/s1/paths?q=${encodeURIComponent(q)}${extra}`)).json.items.map((i: any) => i.path)

describe('GET /api/s/<id>/paths', () => {
  it('lists workspace paths ranked, with dir and edited marks, and the root in ~ form', async () => {
    routes.paths.setRoot('s1', ws)
    const r = await get('/api/s/s1/paths?q=comp')
    expect(r.status).toBe(200)
    expect(r.json.items.map((i: any) => i.path)).toEqual(['src/web/Composer.tsx', 'config/mapping.ts'])
    expect(r.json.truncated).toBe(false)
    const read = (await get('/api/s/s1/paths?q=read')).json.items[0]
    expect(read).toEqual({ path: 'README.md', dir: false, edited: true })
    const src = (await get('/api/s/s1/paths?q=src')).json.items.find((i: any) => i.path === 'src')
    expect(src).toEqual({ path: 'src', dir: true })
    expect(r.headers['cache-control']).toBe('no-store')
  })

  it('an empty query returns the edited file first', async () => {
    routes.paths.setRoot('s1', ws)
    const r = await get('/api/s/s1/paths')
    expect(r.json.items[0]).toEqual({ path: 'README.md', dir: false, edited: true })
  })

  it('the root is shown in ~ form and no absolute path appears anywhere in the answer', async () => {
    const home = fs.mkdtempSync(path.join(os.homedir(), '.mdp-paths-test-'))
    try {
      fs.writeFileSync(path.join(home, 'a.txt'), 'x')
      routes.paths.setRoot('s1', home)
      const r = await get('/api/s/s1/paths?q=a')
      expect(r.json.root).toBe('~/' + path.basename(home))
      expect(r.text).not.toContain(os.homedir())
      expect(r.text).not.toContain(home)
    } finally { fs.rmSync(home, { recursive: true, force: true }) }
  })

  it('a traversal query returns only workspace paths', async () => {
    routes.paths.setRoot('s1', ws)
    const found = await items('../../etc/passwd')
    expect(found).toEqual([])
    for (const q of ['/etc/passwd', '~', '..', 'passwd']) for (const p of await items(q)) {
      expect(fs.existsSync(path.join(ws, p)), p).toBe(true)
    }
  })

  it('limit is clamped to 1..100 and q to 256 characters', async () => {
    for (let i = 0; i < 130; i++) fs.writeFileSync(path.join(ws, `many${i}.txt`), 'x')
    routes.paths.setRoot('s1', ws)
    expect((await items('many', '&limit=1000'))).toHaveLength(100)
    expect((await items('many'))).toHaveLength(50)
    expect((await items('many', '&limit=0'))).toHaveLength(1)
    expect((await items('many', '&limit=abc'))).toHaveLength(50)
    expect((await get(`/api/s/s1/paths?q=${'a'.repeat(257)}`)).status).toBe(400)
    expect((await get(`/api/s/s1/paths?q=${'a'.repeat(256)}`)).status).toBe(200)
  })

  it('a session whose mod reported no working directory, or ended, is unavailable', async () => {
    let r = await get('/api/s/s1/paths?q=a')
    expect(r.status).toBe(503)
    expect(r.json).toEqual({ error: 'unavailable', message: 'workspace unavailable' })
    routes.paths.setRoot('s1', ws)
    expect((await get('/api/s/s1/paths?q=read')).status).toBe(200)
    routes.paths.clearRoot('s1')
    r = await get('/api/s/s1/paths?q=read')
    expect(r.status).toBe(503)
    expect(r.json.items).toBeUndefined()
  })

  it('a root that no longer exists is unavailable; an unknown session is 404', async () => {
    routes.paths.setRoot('s1', path.join(dir, 'gone'))
    expect((await get('/api/s/s1/paths?q=a')).status).toBe(503)
    routes.paths.setRoot('nosuch', ws)
    expect((await get('/api/s/nosuch/paths?q=a')).status).toBe(404)
  })

  it('a new file Claude edits shows up at once (the edited set changed)', async () => {
    routes.paths.setRoot('s1', ws)
    expect(await items('plan')).toEqual([])
    fs.mkdirSync(path.join(ws, 'notes')); fs.writeFileSync(path.join(ws, 'notes/plan.md'), 'x')
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', {
      session: 's1', base: 1, from: 2, messages: [user('more'), asst('ok', tool('e2', 'Write', { file_path: path.join(ws, 'notes/plan.md') }, 'ok'))],
    }, 20000)
    expect(await items('plan')).toEqual(['notes/plan.md'])
  })

  it('protection: no cookie 401, no X-MDP 403, a Bearer token passes, a Bearer with an Origin is refused', async () => {
    routes.paths.setRoot('s1', ws)
    expect((await get('/api/s/s1/paths?q=a', { cookie: false, mdp: false })).status).toBe(401)
    expect((await get('/api/s/s1/paths?q=a', { mdp: false })).status).toBe(403)
    const b = await get('/api/s/s1/paths?q=read', { cookie: false, mdp: false, bearer: d.token })
    expect(b.status).toBe(200)
    expect(b.json.items[0].path).toBe('README.md')
    expect((await get('/api/s/s1/paths?q=read', { cookie: false, mdp: false, bearer: d.token, origin: 'http://evil.example' })).status).toBe(403)
    expect((await get('/api/s/s1/paths?q=read', { cookie: false, mdp: false, bearer: 'wrong' })).status).toBe(401)
  })

  it('setRoot ignores a relative cwd', async () => {
    routes.paths.setRoot('s1', 'relative/dir')
    expect(routes.paths.rootOf('s1')).toBeUndefined()
  })
})
