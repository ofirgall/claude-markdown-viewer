// The upload and read routes for attachments (prompt-attachments D4, D7), /health's sessionsRoot, and the sweep timer.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type Routes } from './routes.ts'
import { SessionStore } from './store.ts'
import { COOKIE } from './http.ts'
import { sockRequest } from './socket.ts'
import { sockPathOf } from './run.ts'
import { asst, user } from './test-fixtures.ts'
import * as fx from './attachment-fixtures.ts'

let dir: string, web: string, d: Daemon, routes: Routes, store: SessionStore, logged: string[]

async function start(opts: Partial<Parameters<typeof registerRoutes>[1]> = {}, idleMs = 60000) {
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs, log: l => logged.push(l) })
  store = new SessionStore({ root: path.join(dir, 's') })
  routes = registerRoutes(d, { log: l => logged.push(l), store, webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000, ...opts })
}
beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  logged = []
  await start()
  await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

interface Opts { cookie?: boolean; mdp?: boolean; origin?: string | null; bearer?: string | null; query?: string; type?: string }
interface Res { status: number; json: any; body: Buffer; headers: http.IncomingHttpHeaders }
function call(method: 'GET' | 'POST', p: string, body?: Buffer, o: Opts = {}): Promise<Res> {
  const { cookie = true, mdp = true, origin = `http://127.0.0.1:${d.port}`, bearer = null } = o
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}` }
  if (cookie) headers.cookie = `${COOKIE}_${d.port}=${d.token}`
  if (mdp) headers['x-mdp'] = '1'
  if (origin !== null) headers.origin = origin
  if (bearer !== null) headers.authorization = `Bearer ${bearer}`
  if (body) { headers['content-type'] = o.type ?? 'application/octet-stream'; headers['content-length'] = String(body.length) }
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: d.port, method, path: p + (o.query ?? ''), headers }, res => {
      const chunks: Buffer[] = []
      res.on('data', c => chunks.push(c))
      res.on('end', () => {
        const buf = Buffer.concat(chunks)
        let json: any; try { json = JSON.parse(buf.toString('utf8')) } catch {}
        resolve({ status: res.statusCode!, json, body: buf, headers: res.headers })
      })
    })
    r.on('error', reject)
    r.end(body)
  })
}
const upload = (sid: string, name: string, body: Buffer, o: Opts = {}) => call('POST', `/api/s/${sid}/attachments?name=${encodeURIComponent(name)}`, body, o)
const read = (id: string, o: Opts = {}, sid = 's1') => call('GET', `/api/s/${sid}/attachments/${id}`, undefined, o)
const stored = () => { try { return fs.readdirSync(path.join(store.dir('s1'), 'attachments')).filter(f => f !== 'manifest.json') } catch { return [] } }

describe('2.4 upload', () => {
  it('a PNG is stored and answered with id, kind, media type, size and dimensions', async () => {
    const png = fx.png(40, 30)
    const r = await upload('s1', 'Screen Shot.png', png)
    expect(r.status).toBe(201)
    expect(r.json).toMatchObject({ name: 'Screen Shot.png', kind: 'image', mediaType: 'image/png', size: png.length, width: 40, height: 30 })
    expect(r.json.id).toMatch(/^[0-9a-f]{32}$/)
    expect(fs.readFileSync(path.join(store.dir('s1'), 'attachments', `${r.json.id}.png`))).toEqual(png)
    expect(logged.join('\n')).toMatch(/page attachment\.upload session=s1: 201 kind=image/)
    expect(logged.join('\n')).not.toContain('Screen Shot') // never the name
  })

  it('nothing is sent to Claude by an upload', async () => {
    const calls: string[] = []
    const log = (k: string) => async (): Promise<any> => { calls.push(k); return { text: '', rev: 0, agent: 'a', ops: {} } }
    routes.close(); await d.close()
    await start({ prompt: { connected: () => true, subscribe: () => () => {}, ops: () => undefined, draftGet: log('draftGet'), draftPut: log('draftPut'), submit: log('submit'), steer: log('steer') } })
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
    expect((await upload('s1', 'a.png', fx.png())).status).toBe(201)
    expect(calls).toEqual([])
  })

  it('an unknown session is 404 {error: not_found}, nothing stored', async () => {
    const r = await upload('nope', 'a.png', fx.png())
    expect(r).toMatchObject({ status: 404, json: { error: 'not_found' } })
    expect(fs.existsSync(path.join(store.dir('nope')))).toBe(false)
  })

  it('a refused kind is 415 with a reason; a bad request body is not stored', async () => {
    const r = await upload('s1', 'photo.jpg', fx.machO())
    expect(r).toMatchObject({ status: 415, json: { error: 'unsupported', reason: 'binary' } })
    expect(typeof r.json.message).toBe('string')
    expect(stored()).toEqual([])
    expect((await upload('s1', 'empty.txt', Buffer.alloc(0))).json).toMatchObject({ error: 'unsupported', reason: 'empty' })
  })

  it('HEIC without a converter is 415 "HEIC is not supported here"; with one it is stored as a JPEG', async () => {
    routes.close(); await d.close()
    await start({ attachments: { convertHeic: async () => { const { HeicError } = await import('./attachments.ts'); throw new HeicError('absent') } } })
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
    expect(await upload('s1', 'a.heic', fx.heic())).toMatchObject({ status: 415, json: { error: 'unsupported', reason: 'heic_unsupported', message: 'HEIC is not supported here.' } })
    routes.close(); await d.close()
    await start({ attachments: { convertHeic: async () => fx.jpeg(8, 8) } })
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
    expect(await upload('s1', 'a.heic', fx.heic())).toMatchObject({ status: 201, json: { mediaType: 'image/jpeg', name: 'a.jpg' } })
  })

  it('35 MiB is 413 naming the 20 MiB limit, with nothing stored', async () => {
    const r = await upload('s1', 'big.pdf', Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(35 * 1024 * 1024, 0x20)]))
    expect(r).toMatchObject({ status: 413, json: { error: 'too_large', reason: 'file_limit' } })
    expect(r.json.message).toContain('20 MiB')
    expect(stored()).toEqual([])
  })

  it('a session over its quota is 413 quota, with nothing more stored', async () => {
    routes.close(); await d.close()
    await start({ attachments: { limits: { session: 2000 } } })
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [user('hi'), asst('hello')] }, 20000)
    expect((await upload('s1', 'a.txt', Buffer.alloc(1500, 0x61))).status).toBe(201)
    expect(await upload('s1', 'b.txt', Buffer.alloc(1500, 0x62))).toMatchObject({ status: 413, json: { error: 'quota' } })
    expect(stored()).toHaveLength(1)
  })

  it('a hostile name is sanitized in the answer and on disk', async () => {
    const r = await upload('s1', '../../.ssh/authorized_keys', fx.log())
    expect(r.json.name).toBe('authorized_keys')
    expect(stored()).toEqual([`${r.json.id}.txt`])
  })

  describe('protection', () => {
    it('a cross-site upload is rejected and stores nothing', async () => {
      expect((await upload('s1', 'a.png', fx.png(), { cookie: false, mdp: false, origin: null })).status).toBe(401)
      expect((await upload('s1', 'a.png', fx.png(), { origin: 'http://evil.example' })).status).toBe(403)
      expect((await upload('s1', 'a.png', fx.png(), { mdp: false })).status).toBe(403)
      expect((await upload('s1', 'a.png', fx.png(), { origin: null })).status).toBe(403)
      expect((await upload('s1', 'a.png', fx.png(), { cookie: false, query: `&k=${d.token}` })).status).toBe(401) // the ?k= token is not a write credential
      expect(stored()).toEqual([])
    })
    it('Bearer without an Origin is accepted; Bearer with one is not', async () => {
      const proxy: Opts = { cookie: false, mdp: false, origin: null, bearer: d.token }
      expect((await upload('s1', 'a.png', fx.png(), proxy)).status).toBe(201)
      expect((await upload('s1', 'b.png', fx.png(9, 9), { ...proxy, origin: `http://127.0.0.1:${d.port}` })).status).toBe(403)
      expect(stored()).toHaveLength(1)
    })
  })
})

describe('2.4 read', () => {
  const H = (r: Res) => r.headers
  it('an image is served inline with its own type and the safety headers', async () => {
    const up = (await upload('s1', 'shot.png', fx.png(4, 4))).json
    const r = await read(up.id)
    expect(r.status).toBe(200)
    expect(r.body).toEqual(fx.png(4, 4))
    expect(H(r)).toMatchObject({
      'content-type': 'image/png', 'content-disposition': 'inline', 'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox", 'cache-control': 'private, max-age=31536000, immutable',
    })
  })

  it('a PDF and a text file are downloads; the name is encoded', async () => {
    const pdf = (await upload('s1', 'plan v2 ünï.pdf', fx.pdf())).json
    const r = await read(pdf.id)
    expect(H(r)['content-type']).toBe('application/pdf')
    expect(H(r)['content-disposition']).toBe("attachment; filename*=UTF-8''plan%20v2%20%C3%BCn%C3%AF.pdf")
    const log = (await upload('s1', 'server.log', fx.log())).json
    const t = await read(log.id)
    expect(H(t)['content-type']).toBe('text/plain; charset=utf-8')
    expect(H(t)['content-disposition']).toMatch(/^attachment; filename\*=/)
    expect(H(t)['x-content-type-options']).toBe('nosniff')
  })

  it('HTML and SVG content is plain text and a download, never a rendered type', async () => {
    const html = (await upload('s1', 'page.html', Buffer.from('<html><script>window.__x=1</script></html>'))).json
    const r = await read(html.id)
    expect(html.kind).toBe('text')
    expect(H(r)['content-type']).toBe('text/plain; charset=utf-8')
    expect(H(r)['content-disposition']).toMatch(/^attachment/)
    const svg = (await upload('s1', 'x.svg', fx.svg())).json
    expect(svg).toMatchObject({ kind: 'text', mediaType: 'text/plain' })
    expect(H(await read(svg.id))['content-type']).toBe('text/plain; charset=utf-8')
  })

  it('needs the session read access (cookie, ?k= or Bearer); another session\'s id is 404', async () => {
    const up = (await upload('s1', 'a.png', fx.png())).json
    expect((await read(up.id, { cookie: false })).status).toBe(401)
    expect((await read(up.id, { cookie: false, query: `?k=${d.token}` })).status).toBe(200)
    expect((await read(up.id, { cookie: false, mdp: false, origin: null, bearer: d.token })).status).toBe(200)
    await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's2', base: 0, from: 0, messages: [user('hi')] }, 20000)
    expect((await read(up.id, {}, 's2')).status).toBe(404)
  })

  it('a swept id is 404 JSON', async () => {
    const up = (await upload('s1', 'a.txt', fx.log())).json
    fs.rmSync(path.join(store.dir('s1'), 'attachments', `${up.id}.txt`))
    expect(await read(up.id)).toMatchObject({ status: 404, json: { error: 'not_found' } })
    expect((await read('f'.repeat(32))).status).toBe(404)
  })
})

describe('2.6 /health', () => {
  it('reports sessionsRoot, the store\'s root', async () => {
    const h = await sockRequest(sockPathOf(d.runDir), 'GET', '/health')
    expect(h.json.sessionsRoot).toBe(store.root)
    expect(h.json.sessionsRoot).toBe(path.join(dir, 's'))
  })
})

describe('2.5 sweep timer', () => {
  it('runs at start and on its interval, and never keeps the daemon alive', async () => {
    routes.close(); await d.close()
    let swept = 0
    await start({ attachments: { sweepMs: 30, limits: { unsentMs: 0 } } }, 150)
    const orig = routes.attachments.sweep.bind(routes.attachments)
    routes.attachments.sweep = () => { swept++; return orig() }
    await new Promise(r => setTimeout(r, 100))
    expect(swept).toBeGreaterThan(0)
    const t0 = Date.now()
    await d.closed // idle exit with the sweep timer still set
    expect(Date.now() - t0).toBeLessThan(2000)
  })
})
