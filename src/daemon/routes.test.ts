import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import zlib from 'node:zlib'
import { createDaemon, type Daemon } from './lifecycle'
import { registerRoutes, type Routes } from './routes'
import { SessionStore } from './store'
import { sockPathOf } from './run'
import { sockRequest } from './socket'
import { sha1 } from './turns'
import { asst, tool, user } from './test-fixtures'
import type { IngestBody, SearchResult, SessionIndex, Turn } from '../shared/model'
import type { SessionMessage } from '../shared/messages'
import { COOKIE } from './http'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let dir: string, web: string, d: Daemon, routes: Routes, store: SessionStore

beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html><title>conv</title>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html><title>doc</title>')
  fs.writeFileSync(path.join(web, 'assets', 'app-abc.js'), 'console.log(1)\n'.repeat(200))
  fs.writeFileSync(path.join(web, 'assets', 'f.woff2'), 'x'.repeat(3000))
  fs.writeFileSync(path.join(dir, 'secret.txt'), 'top secret')
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  store = new SessionStore({ root: path.join(dir, 's') })
  routes = registerRoutes(d, { store, webRoot: web, heartbeatMs: 50, styleMs: 50, fileMs: 40 })
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

interface R { status: number; headers: http.IncomingHttpHeaders; body: string; raw: Buffer }
function get(p: string, headers: Record<string, string> = {}, auth = true): Promise<R> {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, ...(auth ? { cookie: `${COOKIE}_${d.port}=${d.token}` } : {}), ...headers } }, res => {
      const chunks: Buffer[] = []
      res.on('data', c => chunks.push(c))
      res.on('end', () => {
        let raw = Buffer.concat(chunks)
        const enc = res.headers['content-encoding']
        const dec = enc === 'br' ? zlib.brotliDecompressSync(raw) : enc === 'gzip' ? zlib.gunzipSync(raw) : raw
        resolve({ status: res.statusCode!, headers: res.headers, body: dec.toString('utf8'), raw })
      })
    }).on('error', reject)
  })
}
const push = (b: Partial<IngestBody> & { session: string }) =>
  sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { base: 0, from: 0, messages: [], ...b }, 20000)

const convo: SessionMessage[] = [
  user('first prompt about Apples'),
  asst('Answer one with `inline` and\n```ts\nconst Banana = 1\n```\n```mermaid\ngraph TD\n  Cherry-->B\n```', tool('t1', 'Bash', { command: 'echo Durian' }, 'output Elderberry')),
  user('second prompt'), asst('live reply'),
]

describe('ingest over the socket', () => {
  it('replies with the IngestResult, 409 for resync, 400 for garbage', async () => {
    const r = await push({ session: 's1', messages: convo })
    expect(r.status).toBe(200)
    expect(r.json).toMatchObject({ status: 200, seq: 1 })
    expect((await push({ session: 's1', base: 5, from: 4, messages: [asst('x')] })).status).toBe(409)
    expect((await push({ session: '../x' })).status).toBe(400)
  })
})

describe('4.1 pages, assets and headers', () => {
  it('shells: no-cache, ETag; unauthenticated is refused', async () => {
    const r = await get('/s/s1')
    expect(r.status).toBe(200)
    expect(r.headers['cache-control']).toBe('no-cache')
    expect(r.headers['content-type']).toContain('text/html')
    expect(r.body).toContain('conv')
    expect((await get('/f/0123456789abcdef')).body).toContain('doc')
    expect((await get('/s/s1', {}, false)).status).toBe(401)
    expect((await get('/s/s1', { 'if-none-match': r.headers.etag! })).status).toBe(304)
  })

  it('assets: immutable, content types, compressed above 1 KB, traversal safe', async () => {
    const r = await get('/assets/app-abc.js', { 'accept-encoding': 'br, gzip' })
    expect(r.status).toBe(200)
    expect(r.headers['cache-control']).toBe('public, max-age=31536000, immutable')
    expect(r.headers['content-type']).toContain('text/javascript')
    expect(r.headers['content-encoding']).toBe('br')
    expect(r.headers.vary).toContain('Accept-Encoding')
    expect(r.raw.length).toBeLessThan(500)
    expect(r.body).toBe('console.log(1)\n'.repeat(200))
    expect((await get('/assets/app-abc.js', { 'accept-encoding': 'gzip' })).headers['content-encoding']).toBe('gzip')
    expect((await get('/assets/app-abc.js')).headers['content-encoding']).toBeUndefined()
    const f = await get('/assets/f.woff2', { 'accept-encoding': 'gzip' })
    expect(f.headers['content-type']).toBe('font/woff2')
    expect(f.headers['content-encoding']).toBeUndefined()
    for (const p of ['/assets/../../secret.txt', '/assets/%2e%2e/%2e%2e/secret.txt', '/assets/..%2fsecret.txt', '/assets/missing.js']) {
      const x = await get(p)
      expect(x.status, p).toBe(404)
      expect(x.body).not.toContain('top secret')
    }
  })

  it('index carries the data protocol (subagent-view D11: minor 5)', async () => {
    await push({ session: 's1', messages: convo })
    const r = await get('/api/s/s1/index')
    expect(r.status).toBe(200)
    expect(JSON.parse(r.body).protocol).toEqual({ major: 1, minor: 5 })
  })

  it('index carries agents: { total: 0, running: 0 } for a session without agents (subagent-view D11)', async () => {
    await push({ session: 's1', messages: convo })
    expect(JSON.parse((await get('/api/s/s1/index')).body).agents).toEqual({ total: 0, running: 0 })
  })

  it('index: ETag = seq, 304 on If-None-Match, no-cache', async () => {
    await push({ session: 's1', messages: convo, ended: true }) // not working, so the tag is the bare seq
    const r = await get('/api/s/s1/index')
    expect(r.status).toBe(200)
    expect(r.headers.etag).toBe('"1"')
    expect(r.headers['cache-control']).toBe('no-cache')
    expect((JSON.parse(r.body) as SessionIndex).turnCount).toBe(2)
    const c = await get('/api/s/s1/index', { 'if-none-match': '"1"' })
    expect(c.status).toBe(304)
    await push({ session: 's1', base: 1, from: 4, messages: [asst('more')], ended: true })
    expect((await get('/api/s/s1/index', { 'if-none-match': '"1"' })).status).toBe(200)
    expect((await get('/api/s/nope/index')).status).toBe(404)
  })

  it('turns: sealed are immutable and their bytes never change; live is no-store', async () => {
    await push({ session: 's1', messages: convo })
    const a = await get('/api/s/s1/t/1?rev=1')
    expect(a.status).toBe(200)
    expect(a.headers['cache-control']).toBe('public, max-age=31536000, immutable')
    expect((JSON.parse(a.body) as Turn).sealed).toBe(true)
    const live = await get('/api/s/s1/t/2')
    expect(live.headers['cache-control']).toBe('no-store')
    expect((JSON.parse(live.body) as Turn).sealed).toBe(false)

    await push({ session: 's1', base: 1, from: 4, messages: [asst('more'), user('third'), asst('x')] })
    await push({ session: 's1', base: 2, from: 0, messages: [...convo.slice(0, 3), asst('live reply v2'), asst('more'), user('third'), asst('x')] }) // rewrite: turn 2 gets a new rev
    const b = await get('/api/s/s1/t/1?rev=1')
    expect(b.body).toBe(a.body)
    // a sealed turn whose rev moved: the old rev is still served, the new one too
    const idx = JSON.parse((await get('/api/s/s1/index')).body) as SessionIndex
    const t2 = idx.turns[1]!
    expect(t2.sealed).toBe(true)
    const cur = await get(`/api/s/s1/t/2?rev=${t2.rev}`)
    expect(cur.headers['cache-control']).toContain('immutable')
    expect((await get('/api/s/s1/t/2')).headers['cache-control']).toBe('no-cache')
    expect((await get('/api/s/s1/t/1?rev=999')).status).toBe(404)
    expect((await get('/api/s/s1/t/9')).status).toBe(404)
  })

  it('blobs: immutable, per session; large ones truncated with a header, full=1 serves all', async () => {
    const big = 'é'.repeat(900_000) // 1.8 MB
    await push({ session: 's1', messages: [user('p'), asst('a', tool('t1', 'Bash', { command: 'x' }, big), tool('t2', 'Read', { file_path: '/f' }, 'small'))] })
    const small = await get(`/api/s/s1/blob/${sha1('small')}`)
    expect(small.status).toBe(200)
    expect(small.headers['cache-control']).toContain('immutable')
    expect(small.headers['x-mdp-truncated']).toBeUndefined()
    expect(small.body).toBe('small')
    const h = sha1(big)
    const t = await get(`/api/s/s1/blob/${h}`)
    expect(t.status).toBe(200)
    expect(t.headers['x-mdp-truncated']).toBe(String(Buffer.byteLength(big)))
    expect(t.headers['cache-control']).toContain('immutable')
    expect(Buffer.byteLength(t.body)).toBeLessThanOrEqual(1_000_000)
    expect(Buffer.byteLength(t.body)).toBeGreaterThan(999_000)
    expect(t.body).not.toContain('�')
    const full = await get(`/api/s/s1/blob/${h}?full=1`)
    expect(full.headers['x-mdp-truncated']).toBeUndefined()
    expect(full.body).toBe(big)
    expect((await get(`/api/s/other/blob/${h}`)).status).toBe(404)
    expect((await get('/api/s/s1/blob/nothex')).status).toBe(404)
  })

  it('theme.css from the session options; custom.css fresh from disk', async () => {
    const css = path.join(dir, 'my.css')
    fs.writeFileSync(css, 'a{color:red}')
    await push({ session: 's1', messages: convo, options: { theme: 'nord', strongColor: '#ff0000', customCss: css } })
    const t = await get('/s/s1/theme.css')
    expect(t.headers['content-type']).toContain('text/css')
    expect(t.headers['cache-control']).toBe('no-cache')
    expect(t.body).toContain('theme nord')
    expect(t.body).toContain('--strong:#ff0000')
    expect((await get('/s/unknown/theme.css')).body).toContain('theme github')
    expect((await get('/s/s1/custom.css')).body).toBe('a{color:red}')
    fs.writeFileSync(css, 'b{color:blue}')
    expect((await get('/s/s1/custom.css')).body).toBe('b{color:blue}')
    fs.rmSync(css)
    const m = await get('/s/s1/custom.css')
    expect(m.status).toBe(200)
    expect(m.body).toBe('')
    expect(m.headers['cache-control']).toBe('no-cache')
  })
})

describe('3.5 edited markdown files over HTTP', () => {
  it('serves a markdown file in the edited set with an ETag; 404 otherwise', async () => {
    const md = path.join(dir, 'notes.md'), txt = path.join(dir, 'a.txt'), other = path.join(dir, 'other.md')
    fs.writeFileSync(md, '# Notes\n'.repeat(5)); fs.writeFileSync(txt, 'plain'); fs.writeFileSync(other, 'not edited')
    await push({ session: 's1', messages: [user('p'), asst('a', tool('e1', 'Write', { file_path: md, content: 'x' }, 'ok'), tool('e2', 'Edit', { file_path: txt }, 'ok'))] })
    const q = (p: string) => `/api/s/s1/file?path=${encodeURIComponent(p)}`
    const r = await get(q(md))
    expect(r.status).toBe(200)
    expect(r.body).toBe('# Notes\n'.repeat(5))
    expect(r.headers['content-type']).toContain('text/markdown')
    expect(r.headers['cache-control']).toBe('no-cache')
    expect((await get(q(md), { 'if-none-match': r.headers.etag! })).status).toBe(304)
    fs.writeFileSync(md, 'changed')
    const r2 = await get(q(md), { 'if-none-match': r.headers.etag! })
    expect(r2.status).toBe(200)
    expect(r2.body).toBe('changed')
    expect((await get(q(other))).status).toBe(404) // exists, not edited
    expect((await get(q(txt))).status).toBe(404) // edited, not markdown
    expect((await get(q('/etc/passwd'))).status).toBe(404)
    expect((await get('/api/s/s1/file')).status).toBe(404)
    expect((await get(q(md).replace('s1', 'zz'))).status).toBe(404)
  })
})

// ---- SSE

interface Sse { events: { id?: string; event: string; data: any }[]; raw: () => string; close: () => void; wait: (pred: (e: Sse['events']) => boolean, ms?: number) => Promise<void> }
function sse(p: string): Promise<Sse> {
  return new Promise((resolve, reject) => {
    const events: Sse['events'] = []
    let text = ''
    const req = http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
      expect(res.headers['content-type']).toContain('text/event-stream')
      res.setEncoding('utf8')
      res.on('data', (c: string) => {
        text += c
        for (const block of text.split('\n\n').slice(0, -1)) { /* parsed below */ void block }
        const blocks = text.split('\n\n'); text = blocks.pop()!
        for (const b of blocks) {
          const ev: any = {}
          for (const line of b.split('\n')) {
            if (line.startsWith('id: ')) ev.id = line.slice(4)
            else if (line.startsWith('event: ')) ev.event = line.slice(7)
            else if (line.startsWith('data: ')) ev.data = JSON.parse(line.slice(6))
          }
          if (ev.event) events.push(ev)
          else all += b + '\n\n'
        }
      })
      let all = ''
      resolve({
        events, raw: () => all, close: () => req.destroy(),
        async wait(pred, ms = 2000) { const end = Date.now() + ms; while (!pred(events)) { if (Date.now() > end) throw new Error('timeout: ' + JSON.stringify(events.map(e => e.event))); await sleep(5) } },
      })
    })
    req.on('error', e => { if ((e as any).code !== 'ECONNRESET') reject(e) })
  })
}

describe('4.2 SSE', () => {
  it('sends version on connect; a push reaches the subscriber within 100 ms with index, turn and live events', async () => {
    await push({ session: 's1', messages: convo })
    const c = await sse('/api/s/s1/events')
    await c.wait(e => e.length >= 1)
    expect(c.events[0]!.event).toBe('version')
    expect(c.events[0]!.data.assets).toMatch(/^[0-9a-f]{16}$/)
    const t0 = Date.now()
    await push({ session: 's1', base: 1, from: 4, messages: [asst('more text'), user('third'), asst('third reply')] })
    await c.wait(e => e.some(x => x.event === 'live'))
    expect(Date.now() - t0).toBeLessThan(100)
    const names = c.events.map(e => e.event)
    expect(names).toEqual(['version', 'agents', 'index', 'turn', 'live'])
    const idx = c.events.find(e => e.event === 'index')!
    expect(idx.id).toBe('2')
    expect(idx.data.seq).toBe(2)
    expect(c.events.find(e => e.event === 'turn')!.data).toEqual({ n: 2, rev: 2 })
    expect(c.events.find(e => e.event === 'live')!.data).toMatchObject({ n: 3, rev: 2, fromItem: 0, items: [{ kind: 'text', md: 'third reply' }] })
    // appending to the live turn sends only the changed tail
    await push({ session: 's1', base: 2, from: 7, messages: [asst('tail')] })
    await c.wait(e => e.filter(x => x.event === 'live').length === 2)
    const l2 = c.events.filter(e => e.event === 'live')[1]!
    expect(l2.data.fromItem).toBe(1)
    expect(l2.data.items).toEqual([{ kind: 'text', md: 'tail' }])
    c.close()
  })

  it('reconnect with since gets only the missed events', async () => {
    await push({ session: 's1', messages: convo })
    await push({ session: 's1', base: 1, from: 4, messages: [asst('a')] }) // seq 2
    await push({ session: 's1', base: 2, from: 5, messages: [asst('b')] }) // seq 3
    await push({ session: 's1', base: 3, from: 6, messages: [asst('c')] }) // seq 4
    const c = await sse('/api/s/s1/events?since=2')
    await c.wait(e => e.filter(x => x.event === 'live').length === 2)
    await sleep(30)
    expect(c.events.map(e => [e.event, e.id])).toEqual([['version', undefined], ['agents', undefined], ['live', '3'], ['live', '4']])
    c.close()
  })

  it('a too-old since (or ahead of the daemon) gets the index plus turn events newer than since', async () => {
    await push({ session: 's1', messages: convo }) // 1: turn 1 sealed rev 1
    await push({ session: 's1', base: 1, from: 4, messages: [user('third'), asst('x')] }) // 2: turn 2 sealed rev 2
    // a fresh store (daemon restart): the ring is empty, so any since below the current seq resyncs
    for (const since of [0, 1]) {
      const c = await sse(`/api/s/s1/events?since=${since}`)
      await c.wait(e => e.some(x => x.event === 'live'))
      const turns = c.events.filter(e => e.event === 'turn').map(e => e.data.n)
      expect(c.events.slice(0, 3).map(e => e.event)).toEqual(['version', 'agents', 'index'])
      expect(turns).toEqual(since === 0 ? [1, 2] : [2])
      expect(c.events.at(-1)!.data).toMatchObject({ n: 3, fromItem: 0 })
      c.close()
    }
    const ahead = await sse('/api/s/s1/events?since=99')
    await ahead.wait(e => e.some(x => x.event === 'index'))
    ahead.close()
    expect((await get('/api/s/nope/events')).status).toBe(404)
  })

  it('ring overflow falls back to a fresh index', async () => {
    routes.close()
    await d.close()
    d = await createDaemon({ runDir: path.join(dir, 'r2'), version: '1.0.0', idleMs: 60000 })
    routes = registerRoutes(d, { store, webRoot: web, ring: 3 })
    await push({ session: 's1', messages: convo })
    const w = await sse('/api/s/s1/events') // creates the ring at seq 1
    for (let i = 0; i < 4; i++) await push({ session: 's1', base: i + 1, from: 4 + i, messages: [asst(`m${i}`)] }) // 4 live events, ring keeps 3 (+ index each: 8 events)
    await w.wait(e => e.filter(x => x.event === 'live').length === 4)
    w.close()
    const old = await sse('/api/s/s1/events?since=1')
    await old.wait(e => e.some(x => x.event === 'live'))
    expect(old.events.map(e => e.event)).toEqual(['version', 'agents', 'index', 'live']) // fresh: index + the live turn
    const recent = await sse('/api/s/s1/events?since=4')
    await sleep(30)
    expect(recent.events.map(e => [e.event, e.id])).toEqual([['version', undefined], ['agents', undefined], ['live', '5']]) // replayed from the ring: seq 5 only
    old.close(); recent.close()
  })

  it('heartbeats and counts as a client for the idle timer', async () => {
    await push({ session: 's1', messages: convo })
    const c = await sse('/api/s/s1/events')
    await sleep(160)
    expect(c.raw()).toContain(': ping')
    expect(routes.hub.clients('s1')).toBe(1)
    c.close()
    await sleep(50)
    expect(routes.hub.clients('s1')).toBe(0)
  })

  it('style events when options change, and when custom.css changes on disk; file events via emitFile', async () => {
    const css = path.join(dir, 'c.css')
    fs.writeFileSync(css, 'a{}')
    await push({ session: 's1', messages: convo, options: { theme: 'nord', customCss: css } })
    const c = await sse('/api/s/s1/events')
    await c.wait(e => e.length >= 1)
    await push({ session: 's1', base: 1, from: 4, messages: [asst('x')], options: { theme: 'dracula', customCss: css } })
    await c.wait(e => e.some(x => x.event === 'style'))
    await sleep(120)
    const n = c.events.filter(e => e.event === 'style').length
    await sleep(20); fs.writeFileSync(css, 'b{}'); fs.utimesSync(css, new Date(), new Date(Date.now() + 5000))
    await c.wait(e => e.filter(x => x.event === 'style').length > n)
    routes.emitFile('s1', '/x.md', 'hello')
    await c.wait(e => e.some(x => x.event === 'file'))
    expect(c.events.find(e => e.event === 'file')!.data.path).toBe('/x.md')
    c.close()
  })
})

describe('11.1 file events from disk', () => {
  it('a `file` event follows a change of an edited Markdown file while a page streams; other files stay quiet', async () => {
    const md = path.join(dir, 'live.md'), txt = path.join(dir, 'a.txt')
    fs.writeFileSync(md, 'one'); fs.writeFileSync(txt, 'x')
    await push({ session: 's1', messages: [user('p'), asst('a', tool('e1', 'Write', { file_path: md, content: 'x' }, 'ok'), tool('e2', 'Edit', { file_path: txt }, 'ok'))] })
    const c = await sse('/api/s/s1/events')
    await c.wait(e => e.length >= 1)
    await sleep(150) // the first poll records the file's state
    expect(c.events.some(e => e.event === 'file')).toBe(false)
    fs.writeFileSync(txt, 'changed text')
    fs.writeFileSync(md, 'two, longer')
    await c.wait(e => e.some(x => x.event === 'file'), 1000)
    const files = c.events.filter(e => e.event === 'file')
    expect(files.map(f => f.data.path)).toEqual([md])
    expect(files[0]!.data.hash).toMatch(/^[0-9a-f]{40}$/)
    c.close()
  })
})

describe('4.3 search', () => {
  const q = async (query: string, kinds?: string) => {
    const r = await get(`/api/s/s1/search?q=${encodeURIComponent(query)}${kinds ? `&in=${kinds}` : ''}`)
    expect(r.status).toBe(200)
    return JSON.parse(r.body) as SearchResult
  }
  beforeEach(async () => { await push({ session: 's1', messages: convo }) })

  it('per filter, case-insensitive', async () => {
    expect(await q('apples', 'prompts')).toEqual({ total: 1, hits: [{ turn: 1, count: 1, kinds: { prompts: 1 } }] })
    expect(await q('APPLES', 'responses')).toEqual({ total: 0, hits: [] })
    expect(await q('answer one', 'responses')).toMatchObject({ total: 1, hits: [{ turn: 1, kinds: { responses: 1 } }] })
    expect(await q('banana', 'code')).toMatchObject({ total: 1, hits: [{ turn: 1, kinds: { code: 1 } }] })
    expect(await q('banana', 'responses,prompts,diagrams,tools')).toEqual({ total: 0, hits: [] })
    expect(await q('cherry', 'diagrams')).toMatchObject({ total: 1, hits: [{ turn: 1, kinds: { diagrams: 1 } }] })
    expect(await q('durian', 'tools')).toMatchObject({ total: 2, hits: [{ turn: 1, kinds: { tools: 2 } }] }) // label and input blob
    expect(await q('elderberry', 'tools')).toMatchObject({ total: 1, hits: [{ turn: 1, kinds: { tools: 1 } }] }) // output blob
    expect(await q('bash', 'tools')).toMatchObject({ total: 2 }) // call label
  })
  it('all kinds by default, live turn included, counts summed per turn', async () => {
    const all = await q('e')
    expect(all.hits.map(h => h.turn)).toEqual([1, 2])
    expect((await q('live reply')).hits).toEqual([{ turn: 2, count: 1, kinds: { responses: 1 } }])
    expect((await q('')).total).toBe(0)
    expect((await get('/api/s/zz/search?q=a')).status).toBe(404)
    const r = await q('a', 'bogus') // unknown filter: all kinds
    expect(r.total).toBeGreaterThan(0)
  })

  it('a ~10 MB session answers in under 2 s', async () => {
    const msgs: SessionMessage[] = []
    const para = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(40)
    for (let i = 0; i < 100; i++) {
      msgs.push(user(`prompt ${i} ${para}`))
      msgs.push(asst(`reply ${i} ${para}${i === 77 ? ' NEEDLE ' : ''}\n\`\`\`js\n${'const x = 1;\n'.repeat(500)}\`\`\``,
        tool(`a${i}`, 'Bash', { command: `echo ${i}` }, `out ${i} ${'log line\n'.repeat(4500)}`),
        tool(`b${i}`, 'Read', { file_path: `/f${i}` }, `file ${i} ${'content line\n'.repeat(4500)}`)))
    }
    const size = JSON.stringify(msgs).length
    expect(size).toBeGreaterThan(10_000_000)
    const s2 = 'big'
    expect((await push({ session: s2, messages: msgs })).status).toBe(200)
    for (const [query, kinds] of [['needle', undefined], ['log line', 'tools'], ['const x', 'code'], ['zzzz', undefined]] as const) {
      const t0 = Date.now()
      const r = await get(`/api/s/${s2}/search?q=${encodeURIComponent(query)}${kinds ? `&in=${kinds}` : ''}`)
      const ms = Date.now() - t0
      expect(r.status).toBe(200)
      expect(ms, `${query} took ${ms} ms`).toBeLessThan(2000)
      const res = JSON.parse(r.body) as SearchResult
      if (query === 'needle') expect(res.hits).toEqual([{ turn: 78, count: 1, kinds: { responses: 1 } }])
      if (query === 'zzzz') expect(res.total).toBe(0)
    }
  }, 60000)
})

describe('live-turn: the index says whether Claude is working', () => {
  const idxOf = async () => JSON.parse((await get('/api/s/s1/index')).body) as SessionIndex & { working?: boolean }
  // a daemon restart: a new daemon and store over the same session files; nothing has pushed yet
  async function restart() {
    routes.close()
    await d.close()
    d = await createDaemon({ runDir: path.join(dir, 'r2'), version: '1.0.0', idleMs: 60000 })
    store = new SessionStore({ root: path.join(dir, 's') })
    routes = registerRoutes(d, { store, webRoot: web, heartbeatMs: 50, styleMs: 50, fileMs: 40 })
  }

  it('is true mid-turn after a push and false once the push is ended', async () => {
    await push({ session: 's1', messages: convo })
    expect((await idxOf()).working).toBe(true)
    await push({ session: 's1', base: 1, from: 4, messages: [asst('live reply')], ended: true })
    expect((await idxOf()).working).toBe(false)
  })

  it('is false for an unsealed session that has not pushed since the daemon started', async () => {
    await push({ session: 's1', messages: convo })
    await restart()
    expect((await idxOf()).turns.at(-1)!.sealed).toBe(false)
    expect((await idxOf()).working).toBe(false)
    const c = await sse('/api/s/s1/events?since=0')
    await c.wait(e => e.some(x => x.event === 'index'))
    expect(c.events.find(e => e.event === 'index')!.data.working).toBe(false)
    c.close()
  })

  it('does not serve a 304 once working has flipped', async () => {
    await push({ session: 's1', messages: convo })
    const a = await get('/api/s/s1/index')
    expect(JSON.parse(a.body).working).toBe(true)
    expect((await get('/api/s/s1/index', { 'if-none-match': a.headers.etag! })).status).toBe(304)
    await restart() // same seq, working flips to false
    const b = await get('/api/s/s1/index', { 'if-none-match': a.headers.etag! })
    expect(b.status).toBe(200)
    expect(JSON.parse(b.body).working).toBe(false)
    expect(b.headers.etag).not.toBe(a.headers.etag)
  })

  it('emits an index event when the first push after a restart flips working without an index change', async () => {
    await push({ session: 's1', messages: convo })
    await restart()
    const c = await sse('/api/s/s1/events')
    await c.wait(e => e.length >= 1)
    const r = await push({ session: 's1', base: 1, from: 4, messages: [asst('live reply')] }) // identical tail: no index change
    expect((r.json as any).changed.index).toBe(false)
    await c.wait(e => e.some(x => x.event === 'index'))
    const ev = c.events.find(x => x.event === 'index')!
    expect(ev.data.working).toBe(true)
    expect(ev.id).toBe(String((r.json as any).seq))
    c.close()
  })
})
