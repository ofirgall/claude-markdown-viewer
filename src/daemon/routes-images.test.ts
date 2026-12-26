// When terminal images are looked for, and what pages are told (terminal-prompt-images D6, D8), with shortened retry delays.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import * as fx from './attachment-fixtures.ts'
import { COOKIE } from './http.ts'
import { createDaemon, type Daemon } from './lifecycle.ts'
import { registerRoutes, type RouteOptions, type Routes } from './routes.ts'
import { sockPathOf } from './run.ts'
import { sockRequest } from './socket.ts'
import { SessionStore } from './store.ts'
import { asst, user } from './test-fixtures.ts'
import { companion, jsonl, pasted, reply, userRow } from './transcript-fixtures.ts'
import { readPrompts } from './transcript-images.ts'
import type { IngestBody, SessionIndex, Turn } from '../shared/model.ts'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let dir: string, d: Daemon, routes: Routes, store: SessionStore, reads: number, logged: string[]
let projects: string, file: string

const counted: typeof readPrompts = (f, log) => { reads++; return readPrompts(f, log) }
async function start(opts: Partial<RouteOptions> = {}) {
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  store = new SessionStore({ root: path.join(dir, 's') })
  routes = registerRoutes(d, { log: l => logged.push(l), store, webRoot: dir, heartbeatMs: 50, styleMs: 5000, fileMs: 5000, projectsDir: projects, imageLookup: { delays: [0, 20, 40, 80, 120], read: counted }, ...opts })
}
beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp')
  projects = path.join(dir, 'projects')
  fs.mkdirSync(path.join(projects, '-w'), { recursive: true })
  file = path.join(projects, '-w', 's1.jsonl')
  reads = 0
  logged = []
  await start()
})
afterEach(async () => {
  routes.close()
  await d.close()
  fs.rmSync(dir, { recursive: true, force: true })
})

const push = async (b: Partial<IngestBody>) =>
  (await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base: 0, from: 0, messages: [], ...b }, 20000)).json as any
function get(p: string): Promise<any> {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
      const chunks: Buffer[] = []
      res.on('data', c => chunks.push(c))
      res.on('end', () => resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))))
    }).on('error', reject)
  })
}
/** the events of s1 from now on */
function events(): { list: { event: string; id?: string; data: any }[]; close(): void } {
  const list: { event: string; id?: string; data: any }[] = []
  let buf = ''
  const req = http.get({ host: '127.0.0.1', port: d.port, path: '/api/s/s1/events?since=999', headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
    res.on('data', c => {
      buf += c
      const parts = buf.split('\n\n')
      buf = parts.pop()!
      for (const p of parts) {
        const f = Object.fromEntries(p.split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]))
        if (f.event) list.push({ event: f.event, id: f.id, data: JSON.parse(f.data!) })
      }
    })
  })
  return { list, close: () => req.destroy() }
}
const until = async (f: () => boolean | Promise<boolean>) => { for (let i = 0; i < 300 && !(await f()); i++) await sleep(5); expect(await f()).toBe(true) }
const atts = async (n: number) => ((await store.turn('s1', n))?.attachments ?? []).map(a => a.name)

const P = 'look [Image #1]'
const msgs = [user(P), asst('a')]

describe('after a push', () => {
  it('images present at once are on the turn, pages are told, and the mod\'s next push is accepted', async () => {
    fs.writeFileSync(file, jsonl([pasted(P, [fx.png()], [1]), reply()]))
    await push({ messages: [user('earlier'), asst('e')] })
    const ev = events()
    await until(() => ev.list.some(e => e.event === 'live'))
    ev.list.length = 0
    const r = await push({ base: 1, from: 2, messages: msgs })
    await until(async () => (await atts(2)).length === 1)
    await until(() => ev.list.filter(e => e.event === 'turn').length === 2)
    expect(ev.list.map(e => [e.event, e.id])).toEqual([['index', '2'], ['turn', '2'], ['live', '2'], ['index', '3'], ['turn', '3']])
    expect(ev.list[3]!.data.turns[1].attachments).toBe(1)
    expect(ev.list[4]!.data).toEqual({ n: 2, rev: 3 })
    expect((await get('/api/s/s1/t/2') as Turn).attachments).toMatchObject([{ name: 'Image #1', mark: 1 }])
    ev.close()
    expect(await push({ base: r.seq, from: 4, messages: [asst('b')] })).toMatchObject({ status: 200, seq: 4 })
    expect(await push({ base: r.seq, from: 5, messages: [asst('stale')] })).toEqual({ status: 409, resync: true })
    expect((await get('/api/s/s1/t/2') as Turn).attachments).toHaveLength(1)
    expect(logged.join('\n')).not.toContain('look')
  })

  it('images written later are found by a retry', async () => {
    fs.writeFileSync(file, jsonl([userRow('<command-name>/r</command-name> [Image #1]')]))
    await push({ messages: [user('<command-name>/r</command-name> [Image #1]'), asst('a')] })
    await until(() => reads >= 2)
    fs.appendFileSync(file, jsonl([companion([fx.png()])]))
    await until(async () => (await atts(1)).length === 1)
  })

  it('a marker typed as text is searched no further once its row is settled, not even when the turn is sealed', async () => {
    fs.writeFileSync(file, jsonl([userRow(P), reply()]))
    await push({ messages: msgs })
    await until(() => reads === 1)
    await sleep(60)
    await push({ base: 1, from: 2, messages: [asst('more')] })
    await push({ base: 2, from: 3, messages: [user('next'), asst('n')] })
    await sleep(100)
    expect(reads).toBe(1)
    expect(await atts(1)).toEqual([])
  })

  it('tries five times while unsettled, then once more when the turn is sealed', async () => {
    fs.writeFileSync(file, jsonl([userRow(P)]))
    await push({ messages: msgs })
    await until(() => reads === 5)
    await push({ base: 1, from: 2, messages: [asst('more')] }) // growth does not start over
    await sleep(150)
    expect(reads).toBe(5)
    await push({ base: 2, from: 3, messages: [], ended: true })
    await until(() => reads === 6)
    await sleep(150)
    expect(reads).toBe(6)
  })

  it('a turn without a marker is not looked up', async () => {
    fs.writeFileSync(file, jsonl([pasted('plain', [fx.png()], [1])]))
    await push({ messages: [user('plain'), asst('a')] })
    await sleep(60)
    expect(reads).toBe(0)
  })

  it('neither the push nor the index waits for a slow read', async () => {
    routes.close(); await d.close()
    let release!: () => void
    const gate = new Promise<void>(r => { release = r })
    await start({ imageLookup: { delays: [0], read: async (f, log) => { await gate; return readPrompts(f, log) } } })
    fs.writeFileSync(file, jsonl([pasted(P, [fx.png()], [1])]))
    expect(await push({ messages: msgs })).toMatchObject({ status: 200 })
    expect((await get('/api/s/s1/index') as SessionIndex).turns[0]!.attachments).toBeUndefined()
    expect(await push({ base: 1, from: 2, messages: [asst('b')] })).toMatchObject({ status: 200 })
    release()
    await until(async () => (await atts(1)).length === 1)
  })

  it('reads the path the push reported, without a projects root', async () => {
    routes.close(); await d.close()
    await start({ projectsDir: undefined })
    const own = path.join(dir, 's1.jsonl')
    fs.writeFileSync(own, jsonl([pasted(P, [fx.png()], [1])]))
    await push({ messages: msgs, transcript: own })
    await until(async () => (await atts(1)).length === 1)
  })

  it('without a projects root or a reported path nothing is read', async () => {
    routes.close(); await d.close()
    await start({ projectsDir: undefined })
    await push({ messages: msgs })
    await get('/api/s/s1/index')
    await sleep(200)
    expect(reads).toBe(0)
  })
})

describe('when a page opens a session', () => {
  it('a session stored without images answers the index at once, then gets them; a second request reads nothing', async () => {
    const seed = new SessionStore({ root: path.join(dir, 's') })
    await seed.ingest({ session: 's1', base: 0, from: 0, messages: [user(P), asst('a'), user('two [Image #2]'), asst('b'), user('three'), asst('c')] })
    fs.writeFileSync(file, jsonl([pasted(P, [fx.png()], [1]), reply(), pasted('two [Image #2]', [fx.png(9, 9)], [2]), reply(), userRow('three'), reply()]))
    const first = await get('/api/s/s1/index') as SessionIndex
    expect(first.turns.map(t => t.attachments)).toEqual([undefined, undefined, undefined])
    await until(async () => (await atts(1)).length === 1 && (await atts(2)).length === 1)
    expect(await atts(2)).toEqual(['Image #2'])
    expect((await get('/api/s/s1/index') as SessionIndex).turns.map(t => t.attachments)).toEqual([1, 1, undefined])
    await sleep(60)
    expect(reads).toBe(1)
  })
})
