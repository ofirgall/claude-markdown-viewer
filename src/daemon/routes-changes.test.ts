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
import { asst, tool, user } from './test-fixtures'
import { editCall, lines, writeCall } from './changes-fixtures'
import { LIMITS, stats } from './changes'
import { turnChanges } from './changes-view'
import { COOKIE } from './http'
import type { AgentChanges, FileChanges, TurnChanges } from '../shared/model'
import type { SessionMessage } from '../shared/messages'

let base = 0, from = 0
let dir: string, d: Daemon, routes: Routes, store: SessionStore
beforeEach(async () => {
  base = 0; from = 0
  dir = fs.mkdtempSync('/tmp/mdp-ch')
  const web = path.join(dir, 'w')
  fs.mkdirSync(path.join(web, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(web, 'conversation.html'), '<!doctype html>')
  fs.writeFileSync(path.join(web, 'document.html'), '<!doctype html>')
  d = await createDaemon({ runDir: path.join(dir, 'r'), version: '1.0.0', idleMs: 60000 })
  store = new SessionStore({ root: path.join(dir, 's') })
  routes = registerRoutes(d, { store, webRoot: web, heartbeatMs: 50, styleMs: 50, fileMs: 40 })
})
afterEach(async () => { routes.close(); await d.close(); fs.rmSync(dir, { recursive: true, force: true }) })

interface R { status: number; headers: http.IncomingHttpHeaders; body: string; json: any }
const get = (p: string, headers: Record<string, string> = {}) => new Promise<R>((resolve, reject) => {
  http.get({ host: '127.0.0.1', port: d.port, path: p, headers: { host: `127.0.0.1:${d.port}`, cookie: `${COOKIE}_${d.port}=${d.token}`, ...headers } }, res => {
    const c: Buffer[] = []
    res.on('data', x => c.push(x))
    res.on('end', () => {
      let raw = Buffer.concat(c)
      const e = res.headers['content-encoding']
      if (e === 'br') raw = zlib.brotliDecompressSync(raw); else if (e === 'gzip') raw = zlib.gunzipSync(raw)
      const body = raw.toString('utf8')
      let json: any; try { json = JSON.parse(body) } catch {}
      resolve({ status: res.statusCode!, headers: res.headers, body, json })
    })
  }).on('error', reject)
})
const push = async (msgs: SessionMessage[], extra: object = {}) => {
  const r = await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest', { session: 's1', base, from, messages: msgs, ...extra }, 20000)
  base = (r.json as any).seq; from += msgs.length
  return r
}
const T = (n: number, q = '') => get(`/api/s/s1/changes/t/${n}${q}`)

const A = 'one\ntwo\nthree\nfour\nfive\n'
const B = A.replace('two', 'TWO'), C = B.replace('four', 'FOUR'), D = C.replace('five', 'FIVE')

describe('changes/t/<n>', () => {
  it('one file edited three times: one net diff and the edits in order', async () => {
    await push([user('p'), asst('', editCall('e1', '/w/a', A, B), editCall('e2', '/w/a', B, C), editCall('e3', '/w/a', C, D)), user('q'), asst('live')])
    const r = await T(1)
    expect(r.status).toBe(200)
    const t = r.json as TurnChanges
    expect(t.files).toHaveLength(1)
    const f = t.files[0]!
    expect(f.net).toMatchObject({ path: '/w/a', status: 'modified', add: 3, del: 3 })
    expect(f.net!.expandable).toBe(false) // five lines: the diff already holds the whole file
    expect(f.edits.map(e => e.call)).toEqual(['e1', 'e2', 'e3'])
    expect(f.edits[0]!.hunks).toBeDefined()
    expect(f.outside).toBeUndefined()
  })

  it('files in first-edit order; failed calls and turns without edits give nothing', async () => {
    await push([user('p'), asst('', editCall('e1', '/w/b', A, B), editCall('e2', '/w/a', A, B), { ...tool('e3', 'Edit', { file_path: '/w/z', old_string: 'q', new_string: 'r' }, 'not found', true) }),
      user('q'), asst('', tool('b1', 'Bash', { command: 'ls' }, 'x')), user('r'), asst('live')])
    expect((await T(1)).json.files.map((f: any) => f.path)).toEqual(['/w/b', '/w/a'])
    expect((await T(2)).json).toMatchObject({ n: 2, files: [] })
    expect((await T(9)).status).toBe(404)
  })

  it('a change between Claude\'s edits is in the net diff and marked', async () => {
    await push([user('p'), asst('', editCall('e1', '/w/a', A, B), editCall('e2', '/w/a', 'one\nTWO\nthree\nfour\nfive\nsix\n', 'one\nTWO\nthree\nfour\nfive\nSIX\n')), user('q'), asst('live')])
    const f = (await T(1)).json.files[0]
    expect(f.outside).toBe(true)
    expect(f.net.add).toBe(2)
  })

  it('net not known: edits only, with the reason', async () => {
    const big = lines(120_000)
    await push([user('p'), asst('', editCall('e1', '/w/big', big, big.replace('line 5\n', 'x\n')), { ...tool('e2', 'Edit', { file_path: '/w/h', old_string: 'a', new_string: 'b' }, 'ok') }), user('q'), asst('live')])
    const fs_ = (await T(1)).json.files
    expect(fs_[0]).toMatchObject({ path: '/w/big', net: null, netWhy: 'too-large', add: 1, del: 1 })
    expect(fs_[1]).toMatchObject({ path: '/w/h', net: null, netWhy: 'unknown', edits: [{ located: false }] })
  })

  it('a turn stored before the feature is reconstructed from its inputs, not located', async () => {
    await push([user('p'), asst('', editCall('e1', '/w/a', A, B)), user('q'), asst('live')])
    const f1 = path.join(store.dir('s1'), 't')
    const file = fs.readdirSync(f1).find(n => /^1\.\d+\.json$/.test(n))!
    const turn = JSON.parse(fs.readFileSync(path.join(f1, file), 'utf8'))
    delete turn.recorded
    for (const c of turn.items[0].calls) delete c.change
    fs.writeFileSync(path.join(f1, file), JSON.stringify(turn))
    const fresh = new SessionStore({ root: path.join(dir, 's') }) // nothing cached
    const src = { turn: (n: number, r?: number) => fresh.turn('s1', n, r), blob: async (h: string) => (await fresh.blob('s1', h))?.toString('utf8'), snap: (h: string) => fresh.snap('s1', h) }
    const f = (await turnChanges(src, 1, undefined))!.answer.files[0]!
    expect(f).toMatchObject({ path: '/w/a', net: null, netWhy: 'unknown', edits: [{ located: false, add: 1, del: 1 }] })
  })

  it('cache: sealed+rev immutable; sealed without rev no-cache + ETag (304); live no-store and it follows a push', async () => {
    await push([user('p'), asst('', editCall('e1', '/w/a', A, B)), user('q'), asst('', editCall('e2', '/w/l', A, B))])
    const rev = (await get('/api/s/s1/index')).json.turns[0].rev
    const imm = await T(1, `?rev=${rev}`)
    expect(imm.headers['cache-control']).toContain('immutable')
    const dot = await get(`/api/s/s1/changes/t/1.${rev}`)
    expect(dot.json).toEqual(imm.json)
    const plain = await T(1)
    expect(plain.headers['cache-control']).toBe('no-cache')
    expect(plain.headers.etag).toBe(`"${rev}"`)
    expect((await T(1, '', ), await get('/api/s/s1/changes/t/1', { 'if-none-match': plain.headers.etag! })).status).toBe(304)
    const live1 = await T(2)
    expect(live1.headers['cache-control']).toBe('no-store')
    expect(live1.json.files).toHaveLength(1)
    await push([asst('', editCall('e3', '/w/l2', A, B))])
    expect((await T(2)).json.files.map((f: any) => f.path)).toEqual(['/w/l', '/w/l2'])
    expect((await T(1, '?rev=abc')).status).toBe(400)
    expect((await T(1, `?rev=${rev + 5}.`)).status).toBe(400)
  })
})

describe('changes/file', () => {
  it('turns in order, the session net, 404 for a path Claude never edited', async () => {
    await push([user('1'), asst('', editCall('e1', '/w/a', A, B)), user('2'), asst('no edits'), user('3'), asst('', editCall('e2', '/w/a', B, C)),
      user('4'), asst('', editCall('e3', '/w/a', C, D)), user('5'), asst('live')])
    const r = await get('/api/s/s1/changes/file?path=%2Fw%2Fa')
    expect(r.status).toBe(200)
    const f = r.json as FileChanges
    expect(f.turns.map(t => t.n)).toEqual([1, 3, 4])
    expect(f.session).toMatchObject({ add: 3, del: 3, status: 'modified' })
    expect(f.outside).toBeUndefined()
    expect(r.headers['cache-control']).toBe('no-cache')
    expect((await get('/api/s/s1/changes/file?path=%2Fetc%2Fpasswd')).status).toBe(404)
    expect((await get('/api/s/s1/changes/file')).status).toBe(400)
  })

  it('changed between turns outside Claude\'s edits: marked, net spans it', async () => {
    await push([user('1'), asst('', editCall('e1', '/w/a', A, B)), user('2'), asst('', editCall('e2', '/w/a', B + 'x\n', C + 'x\n')), user('3'), asst('live')])
    const f = (await get('/api/s/s1/changes/file?path=%2Fw%2Fa')).json as FileChanges
    expect(f.outside).toBe(true)
    expect(f.session!.add).toBe(3)
  })
})

describe('size limits and full context', () => {
  it('per-file limit with truncated.lines; full=1 up to the hard cap', async () => {
    await push([user('p'), asst('', writeCall('w1', '/w/big', null, lines(5000)), writeCall('w2', '/w/huge', null, lines(60_000))), user('q'), asst('live')])
    const f = (await T(1, '?path=%2Fw%2Fbig')).json.files[0]
    expect(f.net.truncated).toEqual({ lines: 5000 })
    expect(f.net.add).toBe(5000)
    expect(f.net.hunks[0].lines).toHaveLength(LIMITS.fileLines)
    const full = (await T(1, '?path=%2Fw%2Fbig&full=1')).json.files[0]
    expect(full.net.truncated).toBeUndefined()
    expect(full.net.hunks[0].lines).toHaveLength(5000)
    const huge = (await T(1, '?path=%2Fw%2Fhuge&full=1')).json.files[0]
    expect(huge.net.truncated.lines).toBeGreaterThanOrEqual(60_000)
    expect(huge.net.hunks[0].lines).toHaveLength(LIMITS.hardLines)
    expect((await T(1, '?full=1')).status).toBe(400)
  })

  it('per-answer limit: later edits are omitted with counts; &path= fetches them', async () => {
    const calls = [1, 2, 3, 4, 5].map(i => writeCall(`w${i}`, `/w/f${i}`, null, lines(4000, `f${i}`)))
    await push([user('p'), asst('', ...calls), user('q'), asst('live')])
    const t = (await T(1)).json as TurnChanges
    const omitted = t.files.flatMap(f => f.edits.filter(e => e.omitted))
    expect(omitted.length).toBeGreaterThan(0)
    expect(omitted[0]).toMatchObject({ add: 4000, del: 0 })
    expect(omitted[0]!.hunks).toBeUndefined()
    const last = t.files.at(-1)!
    expect(last.add).toBe(4000)
    const one = (await T(1, '?path=%2Fw%2Ff5')).json.files[0]
    expect(one.edits[0].omitted).toBeUndefined()
    expect(one.edits[0].hunks.length).toBeGreaterThan(0)
  })

  it('a second identical request does not recompute', async () => {
    await push([user('p'), asst('', editCall('e1', '/w/a', A, B), editCall('e2', '/w/a', B, C)), user('q'), asst('live')])
    await T(1)
    const n = stats.computed
    await T(1)
    expect(stats.computed).toBe(n)
  })

  it('too-different when jsdiff gives up', async () => {
    const old = lines(20_000, 'a'), nu = lines(20_000, 'b')
    const hunk = { oldStart: 1, oldLines: 20_000, newStart: 1, newLines: 20_000, lines: [...old.trimEnd().split('\n').map(l => `-${l}`), ...nu.trimEnd().split('\n').map(l => `+${l}`)] }
    const w = { tool_use_id: 'w1', tool: 'Write', input: { file_path: '/w/x', content: nu }, text: 'ok',
      result: { type: 'update', filePath: '/w/x', content: nu, structuredPatch: [hunk], originalFile: old } }
    await push([user('p'), asst('', w), user('q'), asst('live')])
    const saved = LIMITS.diffMs; LIMITS.diffMs = 1
    try {
      const f = (await T(1)).json.files[0]
      expect(f).toMatchObject({ net: null, netWhy: 'too-different', add: 20_000, del: 20_000 })
    } finally { LIMITS.diffMs = saved }
  })

  it('ctx=all: the whole file around the change when the content is known; ordinary hunks and expandable:false when not; hard cap', async () => {
    const orig = lines(100)
    const next = orig.replace('line 50\n', 'changed\n')
    await push([user('p'), asst('', editCall('e1', '/w/a', orig, next), { ...tool('e2', 'Edit', { file_path: '/w/r', old_string: 'a', new_string: 'b' }, 'ok') }), user('q'), asst('live')])
    const plain = (await T(1, '?path=%2Fw%2Fa')).json.files[0]
    expect(plain.net.expandable).toBe(true)
    expect(plain.net.hunks[0].lines).toHaveLength(8)
    const all = (await T(1, '?path=%2Fw%2Fa&ctx=all')).json.files[0]
    expect(all.net.hunks).toHaveLength(1)
    expect(all.net.hunks[0]).toMatchObject({ oldStart: 1, oldLines: 100, newStart: 1, newLines: 100 })
    expect(all.net.expandable).toBe(false)
    expect(all.edits[0].hunks[0].lines).toHaveLength(101)
    const unk = (await T(1, '?path=%2Fw%2Fr&ctx=all')).json.files[0]
    expect(unk.edits[0]).toMatchObject({ located: false, expandable: false, hunks: [{ lines: ['-a', '+b'] }] })
    expect((await get('/api/s/s1/changes/file?path=%2Fw%2Fa&ctx=all')).json.session.hunks[0].lines).toHaveLength(101)
    expect((await T(1, '?path=%2Fw%2Fa&ctx=some')).status).toBe(400)
    expect((await T(1, '?ctx=all')).status).toBe(400)

    const big = lines(60_000)
    await push([user('p2'), asst('', editCall('e3', '/w/big', big, big.replace('line 7\n', 'x\n'))), user('q2'), asst('live')])
    const b = (await T(3, '?path=%2Fw%2Fbig&ctx=all')).json.files[0]
    expect(b.net.truncated.lines).toBeGreaterThan(LIMITS.hardLines)
    expect(b.net.expandable).toBe(false)
  })
})

// ---- per-agent changes (subagent-view 6.3)

describe('changes/a/<id> and changes/file with agents', () => {
  const INFO = { call: 'toolu_A', type: 'Explore', description: 'edit things', background: false, kind: 'subagent', status: 'running', startedAt: 1000 }
  const alen = new Map<string, number>(), aseq = new Map<string, number>()
  const pa = async (agent: string, msgs: SessionMessage[], extra: object = {}) => {
    const r = await sockRequest(sockPathOf(d.runDir), 'POST', '/ingest/agent', { session: 's1', agent, base: aseq.get(agent) ?? 0, from: alen.get(agent) ?? 0, messages: msgs, ...extra }, 20000)
    if ((r.json as any).status === 200) { aseq.set(agent, (r.json as any).seq); alen.set(agent, (alen.get(agent) ?? 0) + msgs.length) }
    return r
  }
  const link = { ...tool('toolu_A', 'Agent', { description: 'd' }, 'ok'), agentId: 'a1' }
  beforeEach(() => { alen.clear(); aseq.clear() })

  async function delegated() {
    await push([user('go'), asst('', editCall('m1', '/w/a', A, B), link), user('next'), asst('live')])
    // run 1 edits /w/a (after Claude's own edit) and creates /w/n; run 2 (a resume) edits /w/a again
    await pa('a1', [user('task'), asst('', editCall('e1', '/w/a', B, C), writeCall('e2', '/w/n', null, 'x\ny\n'))], { info: INFO })
    await pa('a1', [], { ended: true, info: { status: 'completed', endedAt: 5000, durationMs: 4000, runStartedAt: null } })
    await pa('a1', [user('again please'), asst('', editCall('e3', '/w/a', C, D))], { info: { status: 'running', endedAt: null, runStartedAt: 6000 } })
  }
  const AG = (q = '', h: Record<string, string> = {}) => get(`/api/s/s1/changes/a/a1${q}`, h)

  it('the shape for an agent with two runs; the live agent is no-store', async () => {
    await delegated()
    const r = await AG()
    expect(r.status).toBe(200)
    expect(r.headers['cache-control']).toBe('no-store') // run 2 is still going
    const j = r.json as AgentChanges
    expect(j.id).toBe('a1')
    expect(j.runs.map(x => [x.k, x.files.map(f => f.path)])).toEqual([[1, ['/w/a', '/w/n']], [2, ['/w/a']]])
    expect(j.runs[0]!.files[0]).toMatchObject({ status: 'modified', add: 1, del: 1 })
    expect(j.runs[0]!.files[0]!.edits.map(e => e.call)).toEqual(['e1'])
    expect(j.runs[0]!.files[1]).toMatchObject({ status: 'added', add: 2, del: 0 })
    expect(j.runs[1]!.files[0]!.edits.map(e => e.call)).toEqual(['e3'])
    expect(j.runs.every(x => x.rev > 0)).toBe(true)
    // path narrows, ctx and full need a path, junk is 400
    expect(((await AG('?path=/w/n')).json as AgentChanges).runs.map(x => x.k)).toEqual([1])
    expect((await AG('?ctx=all&path=/w/a')).status).toBe(200)
    expect((await AG('?ctx=all')).status).toBe(400)
    expect((await AG('?full=2&path=/w/a')).status).toBe(400)
    expect((await AG('?rev=x')).status).toBe(400)
  })

  it('a sealed agent at its own rev is immutable; without a rev it is revalidated; an unknown agent is 404', async () => {
    await delegated()
    await pa('a1', [], { ended: true, info: { status: 'completed', endedAt: 9000, durationMs: 8000, runStartedAt: null } })
    const idx = (await get('/api/s/s1/a/a1')).json as { rev: number; sealed: boolean }
    expect(idx.sealed).toBe(true)
    const imm = await AG(`?rev=${idx.rev}`)
    expect(imm.headers['cache-control']).toBe('public, max-age=31536000, immutable')
    expect((imm.json as AgentChanges).rev).toBe(idx.rev)
    expect(imm.headers.etag).toBeTruthy()
    const plain = await AG()
    expect(plain.headers['cache-control']).toBe('no-cache')
    expect((await AG('', { 'if-none-match': plain.headers.etag! })).status).toBe(304)
    expect((await AG(`?rev=${idx.rev - 1}`)).headers['cache-control']).toBe('no-cache')
    expect((await get('/api/s/s1/changes/a/nobody')).status).toBe(404)
    expect((await get('/api/s/s1/changes/a/a%20b')).status).toBe(400)
    expect((await get('/api/s/nope/changes/a/a1')).status).toBe(404)
  })

  it("the turn's own changes stay Claude's: changes/t/<n> lists no agent edit and stays immutable", async () => {
    await delegated()
    const t = await T(1)
    expect((t.json as TurnChanges).files.map(f => f.path)).toEqual(['/w/a'])
    expect((t.json as TurnChanges).files[0]!.edits.map(e => e.call)).toEqual(['m1'])
  })

  it('changes/file includes the agent edits with agent set, after the main ones of the turn', async () => {
    await delegated()
    const r = await get('/api/s/s1/changes/file?path=/w/a')
    expect(r.status).toBe(200)
    const f = r.json as FileChanges
    expect(f.turns.map(t => t.n)).toEqual([1])
    expect(f.turns[0]!.edits.map(e => [e.call, e.agent])).toEqual([['m1', undefined], ['e1', 'a1'], ['e3', 'a1']])
    expect(f.turns[0]!.edits[0]).not.toHaveProperty('agent')
    expect(f.session).toMatchObject({ add: 3, del: 3 }) // A -> D across Claude's edit and the agent's two
    // a file only the agent wrote is reachable too
    const n = await get('/api/s/s1/changes/file?path=/w/n')
    expect(n.status).toBe(200)
    expect((n.json as FileChanges).turns[0]!.edits.map(e => [e.call, e.agent])).toEqual([['e2', 'a1']])
    // the validator moves when the agent edits again
    const tag = r.headers.etag!
    await pa('a1', [asst('', editCall('e4', '/w/a', D, D + 'six\n'))])
    expect((await get('/api/s/s1/changes/file?path=/w/a', { 'if-none-match': tag })).status).toBe(200)
  })
})
