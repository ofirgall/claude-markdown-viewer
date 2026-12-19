// The controls routes (composer-controls 6.2): success, each error code, protections, the catalogue's ETag, no absolute path served.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { answerer, baseState, startKit, until, type Kit } from './controls-test-kit.ts'
import { CONTROL_ERROR_STATUS, type ControlErrorCode } from '../shared/controls-protocol.ts'

let k: Kit
const HOME = '/Users/someone'
beforeEach(async () => { k = await startKit({ timeoutMs: 400, home: HOME }) })
afterEach(async () => { await k.close() })

async function connect(state = baseState()) {
  const m = k.mod()
  await m.opened
  await k.sock('POST', '/controls', { session: 's1', state })
  return m
}
const ok = (result: string, extra: Record<string, unknown> = {}) => ({ ok: true, result, ...extra })
const fail = (code: ControlErrorCode, extra: Record<string, unknown> = {}) => ({ ok: false, error: { code, message: `m ${code}` }, ...extra })
const setControl = (body: unknown, o = {}) => k.call('POST', '/api/s/s1/controls', { body, ...o })

describe('GET controls and the index', () => {
  it('serves the state, and the index carries controls with its own validator', async () => {
    const i0 = await k.call('GET', '/api/s/s1/index')
    expect(i0.json.controls).toEqual({ available: false })
    await connect()
    const g = await k.call('GET', '/api/s/s1/controls')
    expect(g.status).toBe(200)
    expect(g.json.available).toBe(true)
    const i1 = await k.call('GET', '/api/s/s1/index')
    expect(i1.json.controls).toEqual(g.json)
    expect(i1.json.working).toBe(true) // the live-turn flag is kept (the fixture's turn is unsealed)
    expect(i1.headers.etag).not.toBe(i0.headers.etag)
    await k.sock('POST', '/controls', { session: 's1', state: baseState({ rev: 2, status: 'busy' }) })
    const i2 = await k.call('GET', '/api/s/s1/index')
    expect(i2.headers.etag).not.toBe(i1.headers.etag)
    expect(i2.json.controls.state.status).toBe('busy')
  })
  it('404 for an unknown session', async () => {
    expect((await k.call('GET', '/api/s/nope/controls')).status).toBe(404)
    expect((await k.call('POST', '/api/s/nope/stop', { body: {} })).status).toBe(404)
  })
})

describe('POST stop', () => {
  it('stopped and idle, with an empty body too', async () => {
    const m = await connect()
    let n = 0
    answerer(k, m, () => ok(n++ === 0 ? 'stopped' : 'idle'))
    expect((await k.call('POST', '/api/s/s1/stop')).json).toEqual({ result: 'stopped' })
    expect((await k.call('POST', '/api/s/s1/stop', { body: { from: 'desktop' } })).json).toEqual({ result: 'idle' })
    expect(m.lines[1]!.args).toEqual({ from: 'desktop' })
  })
  it('de-duplicates a retry by X-Request-Id', async () => {
    const m = await connect()
    answerer(k, m, () => ok('stopped'))
    const h = { 'x-request-id': 'req-1' }
    const a = await k.call('POST', '/api/s/s1/stop', { body: {}, headers: h })
    const b = await k.call('POST', '/api/s/s1/stop', { body: {}, headers: h })
    expect(a.json).toEqual(b.json)
    expect(m.lines).toHaveLength(1)
    await k.call('POST', '/api/s/s1/stop', { body: {}, headers: { 'x-request-id': 'req-2' } })
    expect(m.lines).toHaveLength(2)
  })
  it('a timed-out request is not replayed on retry', async () => {
    const m = await connect()
    const h = { 'x-request-id': 'req-t' }
    expect((await k.call('POST', '/api/s/s1/stop', { body: {}, headers: h })).status).toBe(504)
    answerer(k, m, l => (l === m.lines[0] ? undefined : ok('stopped')))
    expect((await k.call('POST', '/api/s/s1/stop', { body: {}, headers: h })).json).toEqual({ result: 'stopped' })
  })
  it('400 for a bad from', async () => {
    await connect()
    const r = await k.call('POST', '/api/s/s1/stop', { body: { from: 'tv' } })
    expect(r.status).toBe(400)
    expect(r.json.error).toBe('bad_value')
  })
})

describe('POST controls', () => {
  it('relays a model change and answers done with the public state', async () => {
    const m = await connect()
    answerer(k, m, () => ok('done', { state: baseState({ rev: 2, model: { value: 'sonnet', id: 'claude-sonnet-5-5', options: ['default', 'sonnet', 'opus'], locked: false } }) }))
    const r = await setControl({ key: 'model', value: 'sonnet', from: 'phone' })
    expect(r.status).toBe(200)
    expect(r.json.result).toBe('done')
    expect(r.json.state.model.value).toBe('sonnet')
    expect(r.json.state.cwd).toBe('~/work/proj')
    expect(m.lines[0]).toMatchObject({ op: 'model', args: { value: 'sonnet', from: 'phone' } })
    expect((await k.call('GET', '/api/s/s1/controls')).json.state.model.value).toBe('sonnet')
  })
  it('queued effort and a thinking toggle', async () => {
    const m = await connect()
    answerer(k, m, l => ok(l.op === 'effort' ? 'queued' : 'done'))
    expect((await setControl({ key: 'effort', value: 'low' })).json.result).toBe('queued')
    expect((await setControl({ key: 'thinking', value: false })).json.result).toBe('done')
    expect(m.lines.map(l => [l.op, l.args.value])).toEqual([['effort', 'low'], ['thinking', false]])
  })
  it('relays a confirmed bypass and a tighter mode without confirmation', async () => {
    const m = await connect()
    answerer(k, m, () => ok('done'))
    expect((await setControl({ key: 'mode', value: 'plan' })).status).toBe(200)
    expect((await setControl({ key: 'mode', value: 'bypassPermissions', confirm: true, from: 'desktop' })).status).toBe(200)
    expect(m.lines[0]!.args).toEqual({ value: 'plan' })
    expect(m.lines[1]!.args).toEqual({ value: 'bypassPermissions', confirm: true, from: 'desktop' })
  })
  it('confirm_required is answered before anything is relayed', async () => {
    const m = await connect()
    for (const value of ['bypassPermissions', 'auto']) {
      const r = await setControl({ key: 'mode', value })
      expect(r.status).toBe(409)
      expect(r.json.error).toBe('confirm_required')
      expect(r.json.state.mode.value).toBe('default')
    }
    expect(m.lines).toHaveLength(0)
  })
  it('maps every mod error to its status, and 409s carry the state', async () => {
    const m = await connect()
    let code: ControlErrorCode = 'busy'
    answerer(k, m, () => fail(code))
    const codes: ControlErrorCode[] = ['bad_value', 'busy', 'mode_unavailable', 'locked', 'unsupported', 'unavailable', 'confirm_required']
    for (const c of codes) {
      code = c
      const r = await setControl({ key: 'model', value: 'x' })
      expect(r.status, c).toBe(CONTROL_ERROR_STATUS[c])
      expect(r.json.error).toBe(c)
      expect(r.json.message).toBe(`m ${c}`)
      if (r.status === 409) expect(r.json.state.cwd).toBe('~/work/proj')
    }
  })
  it('400 bad_value for a bad body, nothing relayed', async () => {
    const m = await connect()
    for (const body of [{ key: 'fast', value: true }, { key: 'mode', value: 'yolo' }, { key: 'thinking', value: 'yes' }, { key: 'model' }, { key: 'mode', value: 'plan', from: 'tv' }]) {
      const r = await setControl(body)
      expect(r.status).toBe(400)
      expect(r.json.error).toBe('bad_value')
    }
    expect((await k.call('POST', '/api/s/s1/controls', { body: undefined })).status).toBe(400)
    expect(m.lines).toHaveLength(0)
  })
  it('503 with no stream, 504 when the mod is silent', async () => {
    expect((await setControl({ key: 'model', value: 'sonnet' })).status).toBe(503)
    await connect()
    const r = await setControl({ key: 'model', value: 'sonnet' })
    expect(r.status).toBe(504)
    expect(r.json.error).toBe('timeout')
  })
})

describe('protections', () => {
  it('rejects a cross-site POST with nothing relayed', async () => {
    const m = await connect()
    answerer(k, m, () => ok('stopped'))
    const bad = [
      { origin: 'https://evil.example' }, { origin: null }, { mdp: false }, { cookie: false }, { host: 'evil.example' },
    ]
    for (const o of bad) {
      const s = await k.call('POST', '/api/s/s1/stop', { body: {}, ...o })
      expect([401, 403], JSON.stringify(o)).toContain(s.status)
      const c = await setControl({ key: 'mode', value: 'plan' }, o)
      expect([401, 403]).toContain(c.status)
    }
    expect(m.lines).toHaveLength(0)
    expect((await k.call('GET', '/api/s/s1/controls', { cookie: false })).status).toBe(401)
  })
  it('accepts the Bearer token without cookie, header or Origin, and refuses a Bearer with an Origin', async () => {
    const m = await connect()
    answerer(k, m, () => ok('stopped'))
    const bearer = { cookie: false, mdp: false, origin: null, bearer: k.d.token }
    expect((await k.call('POST', '/api/s/s1/stop', { body: {}, ...bearer })).json).toEqual({ result: 'stopped' })
    expect((await k.call('GET', '/api/s/s1/controls', bearer)).json.available).toBe(true)
    expect((await k.call('POST', '/api/s/s1/stop', { body: {}, ...bearer, origin: 'http://x' })).status).toBe(403)
    expect(m.lines).toHaveLength(1)
  })
})

describe('GET commands', () => {
  const cmds = [
    { name: 'compact', description: 'Compact', source: 'builtin' },
    { name: 'review', description: 'Review', source: 'plugin', plugin: 'pr' },
    { name: 'junk', source: 'weird' },
  ]
  it('relays a refresh when the cache is empty, serves the list with an ETag, 304 when unchanged', async () => {
    const m = await connect()
    answerer(k, m, l => {
      if (l.op !== 'commands') return undefined
      void k.sock('POST', '/commands', { session: 's1', commands: cmds }).then(() => {})
      return ok('listed')
    })
    const a = await k.call('GET', '/api/s/s1/commands')
    expect(a.status).toBe(200)
    expect(a.json.commands).toEqual([cmds[0], cmds[1]]) // the invalid entry is dropped
    expect(a.json.rev).toMatch(/^[0-9a-f]{12}$/)
    expect(a.headers.etag).toBe(`"${a.json.rev}"`)
    const b = await k.call('GET', '/api/s/s1/commands', { headers: { 'if-none-match': a.headers.etag as string } })
    expect(b.status).toBe(304)
  })
  it('does not ask again while the cache is fresh, and serves the cache when the mod is slow', async () => {
    const m = await connect()
    await k.sock('POST', '/commands', { session: 's1', commands: cmds })
    const a = await k.call('GET', '/api/s/s1/commands')
    expect(a.status).toBe(200)
    expect(m.lines).toHaveLength(0)
  })
  it('answers 503 when nothing is cached and the mod does not list in time', async () => {
    await k.close()
    k = await startKit({ timeoutMs: 400, home: HOME })
    const m = await connect()
    // nothing cached, mod silent: unavailable after the wait
    const none = await k.call('GET', '/api/s/s1/commands')
    expect(none.status).toBe(503)
    expect(m.lines.filter(l => l.op === 'commands')).toHaveLength(1)
  })
  it('503 with no stream', async () => {
    expect((await k.call('GET', '/api/s/s1/commands')).status).toBe(503)
  })
})

describe('no absolute path leaves the daemon', () => {
  it('not in any answer, the index, the events or the result states', async () => {
    const m = await connect()
    answerer(k, m, () => ok('done', { state: baseState({ rev: 9 }) }))
    const seen: string[] = []
    seen.push(JSON.stringify((await k.call('GET', '/api/s/s1/controls')).json))
    seen.push(JSON.stringify((await k.call('GET', '/api/s/s1/index')).json))
    seen.push(JSON.stringify((await setControl({ key: 'model', value: 'sonnet' })).json))
    await until(() => m.lines.length > 0)
    for (const s of seen) { expect(s).not.toContain('/Users/someone'); expect(s).toContain('~/work/proj') }
  })
})
