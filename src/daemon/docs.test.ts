import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createDaemon, type Daemon } from './lifecycle'
import { registerRoutes, type Routes } from './routes'
import { SessionStore } from './store'
import { sockPathOf } from './run'
import { sockRequest } from './socket'
import { COOKIE } from './http'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let dir: string, docDir: string, d: Daemon, routes: Routes, docsFile: string

async function boot() {
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  routes = registerRoutes(d, { store: new SessionStore({ root: path.join(dir, 's') }), webRoot: path.join(dir, 'w'), docsFile, heartbeatMs: 50 })
}
beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  fs.mkdirSync(path.join(dir, 'w', 'assets'), { recursive: true })
  fs.mkdirSync(path.join(dir, 'docs', 'img'), { recursive: true })
  docDir = fs.realpathSync(path.join(dir, 'docs'))
  docsFile = path.join(dir, 'docs.json')
  fs.writeFileSync(path.join(dir, 'secret.txt'), 'top secret')
  fs.writeFileSync(path.join(docDir, 'a.md'), '# One\n')
  fs.writeFileSync(path.join(docDir, 'img', 'p.png'), 'PNGDATA')
  await boot()
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

const post = (body: object) => sockRequest(sockPathOf(d.runDir), 'POST', '/doc', body)
function get(p: string) {
  return new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }>((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
      const c: Buffer[] = []
      res.on('data', x => c.push(x))
      res.on('end', () => resolve({ status: res.statusCode!, headers: res.headers, body: Buffer.concat(c).toString('utf8') }))
    }).on('error', reject)
  })
}
/** Open the SSE stream; collects event names. */
function events(hash: string) {
  const got: string[] = []
  const req = http.get({ host: '127.0.0.1', port: d.port, path: `/api/f/${hash}/events`, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
    res.setEncoding('utf8')
    res.on('data', (t: string) => { for (const m of t.matchAll(/^event: (\w+)/gm)) got.push(m[1]!) })
  })
  req.on('error', () => {})
  return { got, close: () => req.destroy() }
}
async function until(f: () => boolean, ms = 2000) {
  const end = Date.now() + ms
  while (!f() && Date.now() < end) await sleep(20)
  expect(f()).toBe(true)
}

describe('registration', () => {
  it('hashes the path, rejects bad input, survives a restart', async () => {
    const f = path.join(docDir, 'a.md')
    const r = await post({ path: f })
    expect(r.status).toBe(200)
    expect(r.json.hash).toMatch(/^[0-9a-f]{16}$/)
    expect((await post({ path: f })).json.hash).toBe(r.json.hash)
    expect((await post({ path: 'a.md' })).status).toBe(400)
    expect((await post({ path: path.join(docDir, 'nope.md') })).status).toBe(404)
    expect((await post({})).status).toBe(400)
    const s = await post({ snapshot: { name: 'p.md', md: '# Piped' } })
    routes.close(); await d.close()
    await boot()
    expect(JSON.parse((await get(`/api/f/${r.json.hash}`)).body)).toMatchObject({ path: f, name: 'a.md', md: '# One\n', gone: false, snapshot: false })
    expect(JSON.parse((await get(`/api/f/${s.json.hash}`)).body)).toMatchObject({ name: 'p.md', md: '# Piped', snapshot: true, gone: false })
  })
  it('serves the document with an ETag; unknown hash is 404', async () => {
    const { hash } = (await post({ path: path.join(docDir, 'a.md') })).json
    const r = await get(`/api/f/${hash}`)
    expect(r.headers.etag).toBeTruthy()
    expect((await get('/api/f/0123456789abcdef')).status).toBe(404)
    expect((await get(`/f/${hash}/theme.css`)).body).toContain('--configured-theme:github')
    expect((await get(`/f/${hash}/theme.css?theme=nord`)).body).toContain('--configured-theme:nord')
  })
})

describe('watching', () => {
  it('replace-on-save emits doc and serves the new content', async () => {
    const f = path.join(docDir, 'a.md')
    const { hash } = (await post({ path: f })).json
    const ev = events(hash)
    await until(() => ev.got.includes('version'))
    fs.writeFileSync(f + '.tmp', '# Two\n')
    fs.renameSync(f + '.tmp', f)
    await until(() => ev.got.includes('doc'))
    expect(JSON.parse((await get(`/api/f/${hash}`)).body).md).toBe('# Two\n')
    ev.close()
  })
  it('deletion emits gone, keeps the last content; recreation emits doc', async () => {
    const f = path.join(docDir, 'a.md')
    const { hash } = (await post({ path: f })).json
    const ev = events(hash)
    await until(() => ev.got.includes('version'))
    fs.unlinkSync(f)
    await until(() => ev.got.includes('gone'))
    expect(JSON.parse((await get(`/api/f/${hash}`)).body)).toMatchObject({ gone: true, md: '# One\n' })
    fs.writeFileSync(f, '# Back\n')
    await until(() => ev.got.includes('doc'))
    expect(JSON.parse((await get(`/api/f/${hash}`)).body)).toMatchObject({ gone: false, md: '# Back\n' })
    ev.close()
  })
  it('watches only while a page subscribes; snapshots never watch', async () => {
    const f = path.join(docDir, 'a.md')
    const { hash } = (await post({ path: f })).json
    const reg = routes.docs
    expect(reg.watching(hash)).toBe(false)
    const a = events(hash), b = events(hash)
    await until(() => a.got.includes('version') && b.got.includes('version'))
    expect(reg.watching(hash)).toBe(true)
    a.close(); await sleep(100)
    expect(reg.watching(hash)).toBe(true)
    b.close()
    await until(() => !reg.watching(hash))
    const s = (await post({ snapshot: { name: 's.md', md: 'x' } })).json.hash
    const c = events(s)
    await until(() => c.got.includes('version'))
    expect(reg.watching(s)).toBe(false)
    c.close()
  })
})

describe('relative files', () => {
  it('serves beside the document with content types; refuses escapes', async () => {
    const { hash } = (await post({ path: path.join(docDir, 'a.md') })).json
    const ok = await get(`/api/f/${hash}/rel/img/p.png`)
    expect(ok.status).toBe(200)
    expect(ok.headers['content-type']).toBe('image/png')
    expect(ok.body).toBe('PNGDATA')
    for (const p of ['../secret.txt', '..%2Fsecret.txt', '%2e%2e/secret.txt', 'img/..%2f..%2fsecret.txt', `${encodeURIComponent(path.join(dir, 'secret.txt'))}`, '%2Fetc%2Fpasswd', 'img', 'nope.png']) {
      expect((await get(`/api/f/${hash}/rel/${p}`)).status, p).toBe(404)
    }
  })
  it('refuses a symlink that leaves the directory', async () => {
    fs.symlinkSync(path.join(dir, 'secret.txt'), path.join(docDir, 'link.txt'))
    fs.symlinkSync(dir, path.join(docDir, 'up'))
    const { hash } = (await post({ path: path.join(docDir, 'a.md') })).json
    expect((await get(`/api/f/${hash}/rel/link.txt`)).status).toBe(404)
    expect((await get(`/api/f/${hash}/rel/up/secret.txt`)).status).toBe(404)
  })
  it('snapshots have no neighbours', async () => {
    const { hash } = (await post({ snapshot: { name: 's.md', md: 'x' } })).json
    expect((await get(`/api/f/${hash}/rel/a.md`)).status).toBe(404)
  })
})
