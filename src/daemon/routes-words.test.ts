// GET /api/s/<id>/words: the answer, revalidation, compression and protection.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'
import zlib from 'node:zlib'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type Routes } from './routes.ts'
import { SessionStore } from './store.ts'
import { COOKIE } from './http.ts'
import { sockRequest } from './socket.ts'
import { sockPathOf } from './run.ts'
import { asst, user } from './test-fixtures.ts'

let dir: string, d: Daemon, routes: Routes
let logs: string[]

beforeEach(async () => {
  logs = []
  dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-rw')))
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000, log: m => { logs.push(m) } })
  routes = registerRoutes(d, { log: m => { logs.push(m) }, store: new SessionStore({ root: path.join(dir, 's') }), webRoot: web, heartbeatMs: 50, styleMs: 5000, fileMs: 5000 })
  await push(0, 0, [user('hi'), asst(Array.from({ length: 200 }, (_, i) => `secretWord_${i}`).join(' '))])
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

const push = (base: number, from: number, messages: unknown[]) =>
  sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base, from, messages }, 20000)

function get(p: string, extra: Record<string, string> = {}, auth: 'cookie' | 'bearer' | 'none' = 'cookie'): Promise<{ status: number; headers: http.IncomingHttpHeaders; text: string; json: any }> {
  const headers: Record<string, string> = { host: `127.0.0.1:${d.port}`, ...extra }
  if (auth === 'cookie') Object.assign(headers, { cookie: `${COOKIE}_${d.port}=${d.token}`, 'x-mdp': '1' })
  if (auth === 'bearer') headers.authorization = `Bearer ${d.token}`
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: d.port, path: p, headers }, res => {
      const c: Buffer[] = []
      res.on('data', x => c.push(x))
      res.on('end', () => {
        let raw = Buffer.concat(c)
        if (res.headers['content-encoding'] === 'gzip') raw = zlib.gunzipSync(raw)
        const text = raw.toString('utf8')
        let json: any; try { json = JSON.parse(text) } catch {}
        resolve({ status: res.statusCode!, headers: res.headers, text, json })
      })
    }).on('error', reject)
  })
}

describe('GET /api/s/<id>/words', () => {
  it('answers the words with an ETag, compressed; the tag revalidates to 304 until a word is new', async () => {
    const r = await get('/api/s/s1/words', { 'accept-encoding': 'gzip' })
    expect(r.status).toBe(200)
    expect(r.headers).toMatchObject({ 'content-encoding': 'gzip', 'cache-control': 'no-cache', etag: `"${r.json.rev}"` })
    expect(r.json.words).toHaveLength(200)
    const same = await get('/api/s/s1/words', { 'if-none-match': r.headers.etag! })
    expect(same).toMatchObject({ status: 304, text: '' })
    await push(1, 2, [asst('createWordCatalog')])
    const next = await get('/api/s/s1/words', { 'if-none-match': r.headers.etag! })
    expect(next.status).toBe(200)
    expect(next.json.words).toContain('createWordCatalog')
    expect(logs.join('\n')).not.toMatch(/secretWord|createWordCatalog/)
  })

  it('serves a Bearer caller', async () => {
    expect((await get('/api/s/s1/words', {}, 'bearer')).status).toBe(200)
  })

  it('answers 404 for an unknown session', async () => {
    expect((await get('/api/s/nope/words')).status).toBe(404)
  })

  it('refuses a caller without credentials, and returns no word', async () => {
    for (const r of [
      await get('/api/s/s1/words', {}, 'none'),
      await get(`/api/s/s1/words?k=${d.token}`, { 'x-mdp': '1' }, 'none'),
      await get('/api/s/s1/words', { authorization: 'Bearer wrong' }, 'none'),
      await get('/api/s/s1/words', { cookie: `${COOKIE}_${d.port}=${d.token}` }, 'none'),
    ]) {
      expect([401, 403]).toContain(r.status)
      expect(r.text).not.toContain('secretWord')
    }
  })
})
