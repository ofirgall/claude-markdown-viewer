// The agent socket route, read routes and events (subagent-view 4.2, 5.1, 5.2): bodies, cache headers, the cap, the stream.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { createDaemon, type Daemon } from './lifecycle'
import { registerRoutes, type Routes } from './routes'
import { SessionStore } from './store'
import { sockPathOf } from './run'
import { sockRequest } from './socket'
import { asst, tool, user } from './test-fixtures'
import { COOKIE } from './http'
import { IMMUTABLE } from './compress'
import type { AgentSummary, AgentIndex, SessionIndex, Turn } from '../shared/model'
import type { AgentInfoPush, AgentPushBody, SessionMessage } from '../shared/messages'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
let dir: string, d: Daemon, routes: Routes, store: SessionStore

beforeEach(async () => {
  dir = fs.mkdtempSync('/tmp/mdp-ag')
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  store = new SessionStore({ root: path.join(dir, 's') })
  routes = registerRoutes(d, { store, webRoot: web, heartbeatMs: 5000, styleMs: 5000, fileMs: 5000 })
})
afterEach(async () => { routes.close(); await d.close(); fs.rmSync(dir, { recursive: true, force: true }) })

interface R { status: number; headers: http.IncomingHttpHeaders; body: string; json: any }
const get = (p: string, headers: Record<string, string> = {}) => new Promise<R>((resolve, reject) => {
  http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}`, ...headers } }, res => {
    const c: Buffer[] = []
    res.on('data', x => c.push(x))
    res.on('end', () => { const body = Buffer.concat(c).toString('utf8'); let json: any; try { json = JSON.parse(body) } catch {} resolve({ status: res.statusCode!, headers: res.headers, body, json }) })
  }).on('error', reject)
})
const sock = (method: string, p: string, body?: unknown) => sockRequest(sockPathOf(d.runDir), method, p, body, 20000)
let mainSeq = 0, mainLen = 0
const main = async (msgs: SessionMessage[]) => {
  const r = await sock('POST', '/ingest', { session: 's1', base: mainSeq, from: mainLen, messages: msgs })
  mainSeq = r.json.seq; mainLen += msgs.length
  return r
}
const seqs = new Map<string, number>()
const lens = new Map<string, number>()
/** push to an agent, tracking its seq and message count like the mod does */
const pa = async (agent: string, msgs: SessionMessage[], extra: Partial<AgentPushBody> = {}) => {
  const r = await sock('POST', '/ingest/agent', { session: 's1', agent, base: seqs.get(agent) ?? 0, from: lens.get(agent) ?? 0, messages: msgs, ...extra })
  if (r.json.status === 200) { seqs.set(agent, r.json.seq); lens.set(agent, (lens.get(agent) ?? 0) + msgs.length) }
  return r
}
const INFO: AgentInfoPush = { call: 'toolu_A', type: 'Explore', description: 'find usages', background: false, kind: 'subagent', status: 'running', startedAt: 1000 }
const agentCall = (id: string, agent: string) => ({ ...tool(id, 'Agent', { description: 'd' }, 'ok'), agentId: agent })
beforeEach(() => { mainSeq = 0; mainLen = 0; seqs.clear(); lens.clear() })
const task = (n = 1): SessionMessage[] => [user(`task ${n}`), asst('', tool(`c${n}`, 'Bash', { command: 'ls' }, 'o')), asst(`reply ${n}`)]

async function start() {
  await main([user('go'), asst('delegating', agentCall('toolu_A', 'a1'), agentCall('toolu_B', 'a2')), user('next'), asst('live')])
}

describe('4.2 POST /ingest/agent', () => {
  it('answers 200 with the agent seq; 404 for an unknown session with the exact body; 409 for a delta for an unknown agent; 400 for garbage', async () => {
    await start()
    const r = await pa('a1', task(), { info: INFO })
    expect(r.status).toBe(200)
    expect(r.json).toEqual({ status: 200, seq: 1 })
    const unknown = await sock('POST', '/ingest/agent', { session: 'never', agent: 'a1', base: 0, from: 0, messages: [], info: INFO })
    expect(unknown.status).toBe(404)
    expect(unknown.json).toEqual({ status: 404, error: 'unknown session' })
    expect((await sock('POST', '/ingest/agent', { session: 's1', agent: 'zz', base: 4, from: 3, messages: [asst('x')] })).json).toEqual({ status: 409, resync: true })
    expect((await sock('POST', '/ingest/agent', { session: 's1', agent: '../x', base: 0, from: 0, messages: [] })).status).toBe(400)
    expect((await sock('POST', '/ingest/agent', { session: '../x', agent: 'a1', base: 0, from: 0, messages: [] })).status).toBe(400)
    expect((await sock('POST', '/ingest/agent', 'nonsense')).status).toBe(400)
  })

  it('a main push after three agent pushes is accepted as a delta with the base it had before them', async () => {
    await start()
    const base = mainSeq
    await pa('a1', task(1), { info: INFO })
    await pa('a2', task(2), { info: { ...INFO, call: 'toolu_B' } })
    await pa('a1', [asst('more')])
    expect(((await get('/api/s/s1/index')).json as SessionIndex).seq).toBe(base)
    const next = await main([asst('live, again')])
    expect(next.json).toMatchObject({ status: 200, seq: base + 1 })
  })
})

describe('5.1 read routes', () => {
  async function two() {
    await start()
    await pa('a1', task(1), { info: INFO })
    await pa('a1', [], { ended: true, info: { status: 'completed', endedAt: 4000, durationMs: 3000, runStartedAt: null } })
    await pa('a1', task(2).slice(0, 2), { info: { status: 'running', endedAt: null, runStartedAt: 5000 } }) // a resume: run 2
    await pa('a2', [user('t'), asst('working')], { info: { ...INFO, call: 'toolu_B', description: 'second', startedAt: 2000, background: true } })
  }

  it('agents: the list by start with no-cache and an ETag; 304 on an unchanged list; a push changes the tag', async () => {
    await two()
    const r = await get('/api/s/s1/agents')
    expect(r.status).toBe(200)
    expect(r.headers['cache-control']).toBe('no-cache')
    const list = r.json.agents as AgentSummary[]
    expect(list.map(a => [a.id, a.status, a.runs, a.turn])).toEqual([['a1', 'running', 2, 1], ['a2', 'running', 1, 1]])
    expect(r.json.truncated).toBeUndefined()
    const tag = r.headers.etag!
    expect(tag).toBeTruthy()
    const again = await get('/api/s/s1/agents', { 'if-none-match': tag })
    expect(again.status).toBe(304)
    await pa('a2', [], { info: { status: 'completed', endedAt: 9, durationMs: 7 } })
    const r2 = await get('/api/s/s1/agents', { 'if-none-match': tag })
    expect(r2.status).toBe(200)
    expect(r2.headers.etag).not.toBe(tag)
    expect((await get('/api/s/nope/agents')).status).toBe(404)
  })

  it('a/<id>: the summary with runList; ETag "<rev>.<status>"; immutable only for a sealed agent at its own rev', async () => {
    await two()
    const live = await get('/api/s/s1/a/a1')
    const a = live.json as AgentIndex
    expect(a).toMatchObject({ id: 'a1', runs: 2, status: 'running', sealed: false, live: { k: 2 } })
    expect(a.runList.map(r => [r.n, r.sealed])).toEqual([[1, true], [2, false]])
    expect(live.headers['cache-control']).toBe('no-cache')
    expect(live.headers.etag).toBe(`"${a.rev}.running"`)
    expect((await get('/api/s/s1/a/a1', { 'if-none-match': live.headers.etag! })).status).toBe(304)
    expect((await get(`/api/s/s1/a/a1?rev=${a.rev}`)).headers['cache-control']).toBe('no-cache') // not sealed: never immutable
    await pa('a1', [], { ended: true, info: { status: 'completed', endedAt: 8000, durationMs: 4000 } })
    const done = (await get('/api/s/s1/a/a1')).json as AgentIndex
    expect(done).toMatchObject({ sealed: true, status: 'completed' })
    expect((await get('/api/s/s1/a/a1')).headers['cache-control']).toBe('no-cache')
    expect((await get(`/api/s/s1/a/a1?rev=${done.rev}`)).headers['cache-control']).toBe(IMMUTABLE)
    expect((await get(`/api/s/s1/a/a1?rev=${done.rev - 1}`)).headers['cache-control']).toBe('no-cache')
    expect((await get('/api/s/s1/a/a1?rev=x')).status).toBe(400)
  })

  it('a/<id>/r/<k>: a sealed run with a rev is immutable, without one revalidated; the live run is no-store', async () => {
    await two()
    const idx = (await get('/api/s/s1/a/a1')).json as AgentIndex
    const run1 = idx.runList[0]!
    const sealed = await get(`/api/s/s1/a/a1/r/1?rev=${run1.rev}`)
    expect(sealed.status).toBe(200)
    expect(sealed.headers['cache-control']).toBe(IMMUTABLE)
    expect((sealed.json as Turn)).toMatchObject({ n: 1, sealed: true, prompt: 'task 1' })
    const plain = await get('/api/s/s1/a/a1/r/1')
    expect(plain.headers['cache-control']).toBe('no-cache')
    expect(plain.headers.etag).toBe(`"${run1.rev}"`)
    expect((await get('/api/s/s1/a/a1/r/1', { 'if-none-match': plain.headers.etag! })).status).toBe(304)
    expect((await get(`/api/s/s1/a/a1/r/1.${run1.rev}`)).headers['cache-control']).toBe(IMMUTABLE)
    const live = await get('/api/s/s1/a/a1/r/2')
    expect(live.headers['cache-control']).toBe('no-store')
    expect(live.json).toMatchObject({ n: 2, sealed: false, prompt: 'task 2' })
    expect((await get(`/api/s/s1/a/a1/r/2?rev=${idx.runList[1]!.rev}`)).headers['cache-control']).toBe('no-store')
    expect((await get('/api/s/s1/a/a1/r/3')).status).toBe(404)
    expect((await get('/api/s/s1/a/a1/r/1?rev=999')).status).toBe(404) // a revision never written
    expect((await get('/api/s/s1/a/a1/r/1?rev=1x')).status).toBe(400)
    expect((await get(`/api/s/s1/a/a1/r/1.${run1.rev}?rev=${run1.rev + 1}`)).status).toBe(400)
  })

  it('an unknown agent or session is 404, a malformed id 400; a teammate address works with @ and %40; status-only agents have no runs', async () => {
    await two()
    expect((await get('/api/s/s1/a/nobody')).status).toBe(404)
    expect((await get('/api/s/s1/a/nobody/r/1')).status).toBe(404)
    expect((await get('/api/s/nope/a/a1')).status).toBe(404)
    expect((await get('/api/s/s1/a/a%20b')).status).toBe(400)
    expect((await get('/api/s/s1/a/-bad')).status).toBe(400)
    await pa('helper@session-1a2b3c4d', [], { info: { ...INFO, kind: 'teammate', type: 'teammate', statusOnly: true, name: 'helper', call: 'toolu_B' } })
    for (const id of ['helper@session-1a2b3c4d', 'helper%40session-1a2b3c4d']) {
      const r = await get(`/api/s/s1/a/${id}`)
      expect(r.status).toBe(200)
      expect(r.json).toMatchObject({ id: 'helper@session-1a2b3c4d', statusOnly: true, runList: [], runs: 0 })
      const runs = await get(`/api/s/s1/a/${id}/r/1`)
      expect(runs.status).toBe(404)
      expect(runs.json).toMatchObject({ error: 'no_runs' })
    }
  })

  it('the list holds at most 1,000 agents, the newest by start, with truncated; a/<id> still serves any', async () => {
    await start()
    await pa('seed', [], { info: { ...INFO, startedAt: 1 } })
    const src = path.join(dir, 's', 's1', 'agents', 'seed')
    for (let i = 0; i < 1004; i++) fs.cpSync(src, path.join(dir, 's', 's1', 'agents', `x${String(i).padStart(4, '0')}`), { recursive: true })
    // a fresh store reads them from disk; their start is rewritten so that order is by id
    for (let i = 0; i < 1004; i++) {
      const f = path.join(dir, 's', 's1', 'agents', `x${String(i).padStart(4, '0')}`, 'state.json')
      const j = JSON.parse(fs.readFileSync(f, 'utf8')); j.info.startedAt = 10 + i; fs.writeFileSync(f, JSON.stringify(j))
    }
    routes.close(); await d.close()
    d = await createDaemon({ runDir: path.join(dir, 'r2'), version: '1.0.0', idleMs: 60000 })
    store = new SessionStore({ root: path.join(dir, 's') })
    routes = registerRoutes(d, { store, webRoot: path.join(dir, 'w'), heartbeatMs: 5000, styleMs: 5000, fileMs: 5000 })
    const r = await get('/api/s/s1/agents')
    expect(r.status).toBe(200)
    expect(r.json.agents).toHaveLength(1000)
    expect(r.json.truncated).toBe(true)
    expect(r.json.agents.at(-1).id).toBe('x1003')
    expect(r.json.agents[0].id).toBe('x0004') // the 5 oldest (seed, x0000..x0003) are cut
    expect((await get('/api/s/s1/a/x0000')).status).toBe(200)
    expect((await get('/api/s/s1/a/seed')).status).toBe(200)
    const idx = (await get('/api/s/s1/index')).json as SessionIndex
    expect(idx.agents).toEqual({ total: 1005, running: 0 }) // none has pushed since this daemon started
  })

  it('the index carries agents and its validator moves with them', async () => {
    await start()
    const i0 = await get('/api/s/s1/index')
    expect(i0.json.agents).toEqual({ total: 0, running: 0 })
    await pa('a1', task(1), { info: INFO })
    const i1 = await get('/api/s/s1/index')
    expect(i1.json.agents).toEqual({ total: 1, running: 1 })
    expect(i1.headers.etag).not.toBe(i0.headers.etag)
    await pa('a1', [], { ended: true, info: { status: 'completed', endedAt: 1, durationMs: 1 } })
    const i2 = await get('/api/s/s1/index')
    expect(i2.json.agents).toEqual({ total: 1, running: 0 })
    expect(i2.headers.etag).not.toBe(i1.headers.etag)
  })
})

// ---- SSE

interface Ev { id?: string; event: string; data: any; at: number }
function sse(p: string): Promise<{ events: Ev[]; close(): void; wait(pred: (e: Ev[]) => boolean, ms?: number): Promise<void> }> {
  return new Promise((resolve, reject) => {
    const events: Ev[] = []
    let text = ''
    const req = http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}` } }, res => {
      res.setEncoding('utf8')
      res.on('data', (c: string) => {
        text += c
        const blocks = text.split('\n\n'); text = blocks.pop()!
        for (const b of blocks) {
          const ev: any = { at: Date.now() }
          for (const line of b.split('\n')) {
            if (line.startsWith('id: ')) ev.id = line.slice(4)
            else if (line.startsWith('event: ')) ev.event = line.slice(7)
            else if (line.startsWith('data: ')) ev.data = JSON.parse(line.slice(6))
          }
          if (ev.event) events.push(ev)
        }
      })
      resolve({
        events, close: () => req.destroy(),
        async wait(pred, ms = 2000) { const end = Date.now() + ms; while (!pred(events)) { if (Date.now() > end) throw new Error('timeout: ' + JSON.stringify(events.map(e => e.event))); await sleep(5) } },
      })
    })
    req.on('error', e => { if ((e as any).code !== 'ECONNRESET') reject(e) })
  })
}

describe('5.2 events', () => {
  it('300 agent events leave a turn event replayable with since=; agent events have no id and are not buffered', async () => {
    await start() // seq 1: turn 1 sealed, turn 2 live
    await pa('a1', [user('t')], { info: INFO })
    const a = await sse('/api/s/s1/events')
    await a.wait(e => e.some(x => x.event === 'agents'))
    for (let i = 0; i < 300; i++) await pa('a1', [asst(`step ${i}`)])
    await a.wait(e => e.filter(x => x.event === 'agent').length >= 300)
    const agentEvents = a.events.filter(e => e.event === 'agent')
    expect(agentEvents.every(e => e.id === undefined)).toBe(true)
    expect(agentEvents.at(-1)!.data).toMatchObject({ id: 'a1', live: { k: 1 } })
    a.close()
    // a reconnect with since=0 replays what the session's ring holds: the turn event is still there, no agent event is
    const b = await sse('/api/s/s1/events?since=0')
    await b.wait(e => e.some(x => x.event === 'live'))
    const names = b.events.map(e => e.event)
    expect(names.slice(0, 2)).toEqual(['version', 'agents'])
    expect(names).toContain('turn')
    expect(b.events.find(e => e.event === 'turn')!.data).toEqual({ n: 1, rev: 1 })
    expect(names.filter(n => n === 'agent')).toEqual([])
    expect(b.events.find(e => e.event === 'agents')!.data.agents).toHaveLength(1)
    b.close()
  }, 30000)

  it('a reconnect receives agents right after version, before the replayed turn events', async () => {
    await start()
    await pa('a1', task(1), { info: INFO })
    const hadSeq = mainSeq
    const c = await sse(`/api/s/s1/events?since=${hadSeq - 1}`)
    await c.wait(e => e.length >= 4)
    expect(c.events.map(e => e.event).slice(0, 3)).toEqual(['version', 'agents', 'index'])
    expect(c.events[1]!.id).toBeUndefined()
    expect(c.events[1]!.data.agents.map((x: AgentSummary) => x.id)).toEqual(['a1'])
    c.close()
    // a client of a session with no agents gets an empty list
    await sock('POST', '/ingest', { session: 'plain', base: 0, from: 0, messages: [user('x'), asst('y')] })
    const p = await sse('/api/s/plain/events')
    await p.wait(e => e.some(x => x.event === 'agents'))
    expect(p.events.find(e => e.event === 'agents')!.data).toEqual({ agents: [] })
    p.close()
  })

  it('a completing background agent reaches a connected client within 2 s; the counts ride an index event', async () => {
    await start()
    await pa('a1', task(1), { info: { ...INFO, background: true } })
    const c = await sse('/api/s/s1/events')
    await c.wait(e => e.some(x => x.event === 'agents'))
    const n0 = c.events.length
    const t0 = Date.now()
    await pa('a1', [], { ended: true, info: { status: 'completed', endedAt: 9000, durationMs: 8000, runStartedAt: null } })
    await c.wait(e => e.slice(n0).some(x => x.event === 'agent' && x.data.status === 'completed'), 2000)
    expect(Date.now() - t0).toBeLessThan(2000)
    const done = c.events.slice(n0).find(x => x.event === 'agent')!
    expect(done.data).toMatchObject({ id: 'a1', status: 'completed', sealed: true, durationMs: 8000 })
    expect(done.id).toBeUndefined()
    // running went 1 -> 0: the index event carries the counts
    await c.wait(e => e.slice(n0).some(x => x.event === 'index' && x.data.agents.running === 0))
    const idx = c.events.slice(n0).find(x => x.event === 'index')!
    expect(idx.data.agents).toEqual({ total: 1, running: 0 })
    expect(idx.id).toBe(String(mainSeq)) // the session's seq: Last-Event-ID stays the last turn event's
    // a new agent flips it back
    const m = c.events.length
    await pa('a3', [], { info: { ...INFO, call: 'toolu_Z' } })
    await c.wait(e => e.slice(m).some(x => x.event === 'index' && x.data.agents.running === 1))
    c.close()
  })

  it('an agent push that changes nothing sends no event', async () => {
    await start()
    await pa('a1', task(1), { info: INFO })
    const c = await sse('/api/s/s1/events')
    await c.wait(e => e.some(x => x.event === 'agents'))
    const n = c.events.length
    await sock('POST', '/ingest/agent', { session: 's1', agent: 'a1', base: 0, from: 0, messages: task(1), info: INFO })
    await sleep(100)
    expect(c.events.length).toBe(n)
    c.close()
  })
})
