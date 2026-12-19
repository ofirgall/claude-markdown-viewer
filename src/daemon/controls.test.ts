// The control relay and the per-session controls registry (composer-controls 6.1).
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { answerer, baseState, sleep, sse, startKit, until, type Kit } from './controls-test-kit.ts'

let k: Kit
beforeEach(async () => { k = await startKit({ timeoutMs: 300 }) })
afterEach(async () => { await k.close() })

const post = (state = baseState()) => k.sock('POST', '/controls', { session: 's1', state })
const ok = (result: string, extra: Record<string, unknown> = {}) => ({ ok: true, result, ...extra })

describe('control relay', () => {
  it('relays a request to the mod and returns its result', async () => {
    const m = k.mod()
    await m.opened
    answerer(k, m, l => l.op === 'stop' ? ok('stopped') : undefined)
    const r = await k.call('POST', '/api/s/s1/stop', { body: { from: 'phone' } })
    expect(r.status).toBe(200)
    expect(r.json).toEqual({ result: 'stopped' })
    expect(m.lines).toHaveLength(1)
    expect(m.lines[0]).toMatchObject({ op: 'stop', args: { from: 'phone' } })
    expect(typeof m.lines[0]!.id).toBe('string')
  })

  it('answers unavailable at once with no stream', async () => {
    const t0 = Date.now()
    const r = await k.call('POST', '/api/s/s1/stop', { body: {} })
    expect(r.status).toBe(503)
    expect(r.json.error).toBe('unavailable')
    expect(Date.now() - t0).toBeLessThan(200)
    const rel = await k.routes.controls.relay('s1', 'stop', {})
    expect(rel).toEqual({ kind: 'unavailable' })
  })

  it('times out, then drops the late answer', async () => {
    const m = k.mod()
    await m.opened
    const r = await k.call('POST', '/api/s/s1/stop', { body: {} })
    expect(r.status).toBe(504)
    expect(r.json.error).toBe('timeout')
    await until(() => m.lines.length === 1)
    const late = await k.sock('POST', `/control/${m.lines[0]!.id}/result`, { session: 's1', ok: true, result: 'stopped' })
    expect(late.status).toBe(200)
    expect(late.json).toEqual({ ok: true, accepted: false })
  })

  it('ignores an answer for another session or an unknown id', async () => {
    const m = k.mod()
    await m.opened
    const p = k.call('POST', '/api/s/s1/stop', { body: {} })
    await until(() => m.lines.length === 1)
    const wrong = await k.sock('POST', `/control/${m.lines[0]!.id}/result`, { session: 's2', ok: true, result: 'stopped' })
    expect(wrong.json.accepted).toBe(false)
    expect((await k.sock('POST', '/control/nope/result', { session: 's1', ok: true, result: 'idle' })).json.accepted).toBe(false)
    expect((await k.sock('POST', `/control/${m.lines[0]!.id}/result`, { session: 's1', ok: false, error: { code: 'weird' } })).status).toBe(400)
    expect((await p).status).toBe(504)
  })

  it('a newer stream replaces the older: requests go to the newer', async () => {
    const m1 = k.mod()
    await m1.opened
    const m2 = k.mod()
    await m2.opened
    await m1.closed // the daemon ended the older stream
    expect(k.routes.controls.available('s1')).toBe(true)
    answerer(k, m2, () => ok('idle'))
    const r = await k.call('POST', '/api/s/s1/stop', { body: {} })
    expect(r.json).toEqual({ result: 'idle' })
    expect(m1.lines).toHaveLength(0)
    expect(m2.lines).toHaveLength(1)
  })

  it('is unavailable after the stream closes, and fails what was in flight', async () => {
    const m = k.mod()
    await m.opened
    await post()
    expect(k.routes.controls.view('s1').state?.rev).toBe(1)
    const p = k.call('POST', '/api/s/s1/stop', { body: {} })
    await until(() => m.lines.length === 1)
    m.abort()
    expect((await p).status).toBe(503)
    await until(() => !k.routes.controls.available('s1'))
    expect(k.routes.controls.view('s1')).toEqual({ available: false })
    expect(k.routes.controls.state('s1')).toBeUndefined()
    expect((await k.call('GET', '/api/s/s1/controls')).json).toEqual({ available: false })
  })
})

describe('controls state', () => {
  it('serves what the mod reported, with the cwd in the ~ form', async () => {
    await k.close()
    k = await startKit({ home: '/Users/someone' })
    const m = k.mod()
    await m.opened
    await post()
    const r = await k.call('GET', '/api/s/s1/controls')
    expect(r.json.available).toBe(true)
    expect(r.json.state.cwd).toBe('~/work/proj')
    expect(r.json.state.mode.value).toBe('default')
    expect(k.routes.controls.state('s1')?.cwd).toBe('/Users/someone/work/proj') // the daemon keeps the absolute one
  })

  it('takes only newer revs, but the first after a reconnect whatever its rev', async () => {
    const m = k.mod()
    await m.opened
    await post(baseState({ rev: 5 }))
    expect((await post(baseState({ rev: 4, status: 'busy' }))).json.changed).toBe(false)
    expect(k.routes.controls.state('s1')?.status).toBe('idle')
    expect((await post(baseState({ rev: 6, status: 'busy' }))).json.changed).toBe(true)
    const m2 = k.mod()
    await m2.opened
    expect((await post(baseState({ rev: 1, status: 'waiting' }))).json.changed).toBe(true)
    expect(k.routes.controls.state('s1')?.status).toBe('waiting')
  })

  it('names each stream with a larger epoch, on the view, its state and an answer, so pages compare revs per stream', async () => {
    const m = k.mod()
    await m.opened
    await post(baseState({ rev: 9 }))
    const a = (await k.call('GET', '/api/s/s1/controls')).json
    expect(typeof a.epoch).toBe('number')
    expect(a.state.epoch).toBe(a.epoch)
    const tag1 = (await k.call('GET', '/api/s/s1/index')).headers.etag
    // a restarted mod: its stream replaces the old one with no unavailable view between, and it counts from rev 1
    const m2 = k.mod()
    await m2.opened
    await post(baseState({ rev: 1, status: 'busy' }))
    const b = (await k.call('GET', '/api/s/s1/controls')).json
    expect(b.epoch).toBeGreaterThan(a.epoch)
    expect(b.state).toMatchObject({ rev: 1, status: 'busy', epoch: b.epoch })
    expect((await k.call('GET', '/api/s/s1/index')).headers.etag).not.toBe(tag1)
    answerer(k, m2, l => (l.op === 'model' ? ok('done') : undefined))
    const r = await k.call('POST', '/api/s/s1/controls', { body: { key: 'model', value: 'sonnet' } })
    expect(r.status).toBe(200)
    expect(r.json.state.epoch).toBe(b.epoch)
    m.abort()
    m2.abort()
  })

  it('rejects a malformed state', async () => {
    expect((await k.sock('POST', '/controls', { session: 's1', state: { rev: 1 } })).status).toBe(400)
    expect((await k.sock('POST', '/controls', { session: '../x', state: baseState() })).status).toBe(400)
  })

  it('gives the paths module the cwd while the stream is open, and takes it back when it closes', async () => {
    const m = k.mod()
    await m.opened
    await post()
    expect(k.routes.paths.rootOf('s1')).toBe('/Users/someone/work/proj')
    await post(baseState({ rev: 2, cwd: '/Users/someone/other' }))
    expect(k.routes.paths.rootOf('s1')).toBe('/Users/someone/other')
    m.abort()
    await until(() => k.routes.paths.rootOf('s1') === undefined)
  })

  it('does not set a root for a state pushed before any stream', async () => {
    await post()
    expect(k.routes.paths.rootOf('s1')).toBeUndefined()
    const m = k.mod()
    await m.opened
    await until(() => k.routes.paths.rootOf('s1') === '/Users/someone/work/proj')
    m.abort()
  })
})

describe('controls events', () => {
  it('emits controls on open, on every change and on close, and replays them for since=', async () => {
    const idx = (await k.call('GET', '/api/s/s1/index')).json
    const live = sse(k, `/api/s/s1/events`)
    await live.ready
    const m = k.mod()
    await m.opened
    await post()
    await post(baseState({ rev: 2, mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }))
    await until(() => live.frames.filter(f => f.event === 'controls').length === 3)
    const ev = live.frames.filter(f => f.event === 'controls').map(f => f.data)
    expect(ev[0]).toEqual({ available: true, epoch: expect.any(Number) })
    expect(ev[2].state.mode.value).toBe('plan')
    expect(live.frames.find(f => f.event === 'controls')!.id).toBe(String(idx.seq))
    // an identical state is not announced again
    await post(baseState({ rev: 3, mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } }))
    await sleep(50)
    expect(live.frames.filter(f => f.event === 'controls')).toHaveLength(4)
    m.abort()
    await until(() => live.frames.some(f => f.event === 'controls' && f.data.available === false))
    live.abort()

    // a page that reconnects with since = the session's seq still gets the controls events
    const again = sse(k, `/api/s/s1/events?since=${idx.seq}`)
    await again.ready
    await until(() => again.frames.some(f => f.event === 'controls'))
    expect(again.frames.filter(f => f.event === 'controls').pop()!.data).toEqual({ available: false })
    again.abort()
  })
})
