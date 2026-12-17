import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { BridgeClient } from './bridge-client.ts'
import { BridgeError } from './bridge-error.ts'
import { createBridgeStub, type BridgeStub } from '../../e2e/bridge-stub.ts'
import type { Evt } from '../shared/prompt-protocol.ts'

let stub: BridgeStub
let client: BridgeClient | undefined
let logs: string[]
beforeEach(async () => { stub = await createBridgeStub(); logs = [] })
afterEach(async () => { client?.close(); client = undefined; await stub.dispose() })

const FAST = [20, 40, 80]
const make = (o: Partial<ConstructorParameters<typeof BridgeClient>[0]> = {}) =>
  (client = new BridgeClient({ env: { AGENTS_BRIDGE_DIR: stub.dir }, backoffMs: FAST, log: l => logs.push(l), ...o }))
async function until(cond: () => boolean, ms = 3000): Promise<void> {
  const t0 = Date.now()
  while (!cond()) { if (Date.now() - t0 > ms) throw new Error('timed out waiting'); await new Promise(r => setTimeout(r, 10)) }
}

describe('connecting', () => {
  it('says hello as ui, subscribes to everything and reports connected', async () => {
    const c = make()
    const changes: boolean[] = []
    c.onChange(v => changes.push(v))
    c.start()
    await until(() => c.connected)
    expect(changes).toEqual([true])
    expect(stub.clients()).toEqual([`mdp-viewer pid=${process.pid}`])
  })

  it('draft.get, draft.put with a conflict, submit and steer', async () => {
    const c = make()
    c.start()
    await until(() => c.connected)
    stub.setOps('app:T', { read: 'plugin', fill: 'plugin', submit: 'plugin' })
    expect(await c.draftGet('app:T')).toMatchObject({ agent: 'app:T', text: '', rev: 0, ops: { submit: 'plugin', steer: null } })
    expect(await c.draftPut('app:T', 'one', 0)).toEqual({ text: 'one', rev: 1 })
    stub.write('app:T', 'two', 'kvim')
    const e = await c.draftPut('app:T', 'mine', 1).catch(x => x)
    expect(e).toBeInstanceOf(BridgeError)
    expect(e).toMatchObject({ code: 'conflict', data: { text: 'two', rev: 2 } })
    expect(await c.draftPut('app:T', 'mine', 1, true)).toEqual({ text: 'mine', rev: 3 })
    expect(await c.submit('app:T')).toEqual({ text: '', rev: 4 })
    expect(stub.sent).toEqual([{ op: 'submit', agent: 'app:T', text: 'mine' }])
    await expect(c.steer('app:T', 'x')).rejects.toMatchObject({ code: 'unsupported' })
  })

  it('events: draft.changed for a draft written by someone else, with the canonical key; the alias resolves', async () => {
    const c = make()
    const evs: Evt[] = []
    c.onEvent(e => evs.push(e))
    c.start()
    await until(() => c.connected)
    stub.link('s1', 'app:T')
    expect((await c.draftGet('session:s1')).agent).toBe('app:T')
    stub.write('app:T', 'typed in vim', 'kvim')
    await until(() => evs.length >= 2)
    expect(evs.at(-1)).toMatchObject({ t: 'evt', ev: 'draft.changed', agent: 'app:T', data: { text: 'typed in vim', rev: 1, by: 'kvim' } })
  })

  it('requests fail with unavailable while disconnected', async () => {
    const c = make()
    await expect(c.draftGet('app:T')).rejects.toMatchObject({ code: 'unavailable' })
  })

  it('a request that gets no answer times out with unavailable', async () => {
    const c = make({ requestTimeoutMs: 80 })
    c.start()
    await until(() => c.connected)
    stub.mute(true)
    const t0 = Date.now()
    await expect(c.draftGet('app:T')).rejects.toMatchObject({ code: 'unavailable', message: expect.stringMatching(/timed out/) })
    expect(Date.now() - t0).toBeGreaterThanOrEqual(70)
    stub.mute(false)
    expect((await c.draftGet('app:T')).rev).toBe(0) // the session is still usable
  })

  it('an agent op outlives the default timeout (the editor path answers late); other ops do not', async () => {
    const c = make({ requestTimeoutMs: 80, agentRequestTimeoutMs: 600 })
    c.start()
    await until(() => c.connected)
    stub.delay(250)
    await expect(c.draftGet('app:T')).rejects.toMatchObject({ code: 'unavailable', message: expect.stringMatching(/timed out/) })
    // the stub's (late) answer arrives as the bridge's own error, not as our timeout
    await expect(c.submit('app:T', 'go')).rejects.not.toMatchObject({ message: expect.stringMatching(/timed out/) })
  })
})

describe('no bridge, a late bridge, a restart', () => {
  it('no bridge.json: not connected; it connects when the bridge appears (found through the watch, well before the backoff)', async () => {
    await stub.stop()
    const c = make({ backoffMs: [5000] })
    c.start()
    await new Promise(r => setTimeout(r, 100))
    expect(c.connected).toBe(false)
    await stub.start()
    await until(() => c.connected, 1500)
  })

  it('without the watch it still finds the bridge by backing off', async () => {
    await stub.stop()
    const c = make({ watch: false })
    c.start()
    await new Promise(r => setTimeout(r, 60))
    await stub.start()
    await until(() => c.connected)
  })

  it('bridge restart on a new port and token: disconnected, then connected again, subscribed again', async () => {
    const c = make()
    const evs: Evt[] = []
    c.onEvent(e => evs.push(e))
    const changes: boolean[] = []
    c.onChange(v => changes.push(v))
    c.start()
    await until(() => c.connected)
    const [port, token] = [stub.port, stub.token]
    await c.draftPut('app:T', 'kept', 0)
    const pending = c.draftGet('app:T')
    await pending
    await stub.restart()
    expect(stub.port !== port || stub.token !== token).toBe(true)
    expect(stub.token).not.toBe(token)
    await until(() => changes.length >= 3 && c.connected)
    expect(changes).toEqual([true, false, true])
    // the persisted draft is there, and events flow on the new session
    expect(await c.draftGet('app:T')).toMatchObject({ text: 'kept', rev: 1 })
    stub.write('app:T', 'after restart', 'kvim')
    await until(() => evs.some(e => (e.data as any).text === 'after restart'))
  })

  it('a request in flight when the bridge goes away fails with unavailable', async () => {
    const c = make()
    c.start()
    await until(() => c.connected)
    stub.mute(true)
    const p = c.draftGet('app:T')
    const failed = p.catch(e => e)
    await stub.stop()
    expect(await failed).toMatchObject({ code: 'unavailable' })
    await until(() => !c.connected)
    await expect(c.draftGet('app:T')).rejects.toMatchObject({ code: 'unavailable' })
  })

  it('a stale bridge.json (its port refuses) is retried, and the token is re-read', async () => {
    const c = make()
    await stub.stop()
    const fs = await import('node:fs')
    fs.writeFileSync(`${stub.dir}/bridge.json`, JSON.stringify({ pid: 1, port: 1, token: 'old', protocol: { major: 1, minor: 0 }, editor: '' }))
    c.start()
    await new Promise(r => setTimeout(r, 80))
    expect(c.connected).toBe(false)
    await stub.start()
    await until(() => c.connected)
  })
})

describe('log lines', () => {
  it('traces connect, hello, drop and the reconnect, without the token', async () => {
    const c = make()
    c.start()
    await until(() => c.connected)
    await stub.stop()
    await until(() => !c.connected)
    await new Promise(r => setTimeout(r, 100))
    const all = logs.join('\n')
    expect(all).toMatch(/connected to 127\.0\.0\.1:\d+/)
    expect(all).toMatch(/hello ok as "mdp-viewer pid=\d+" session=/)
    expect(all).toMatch(/disconnected: /)
    expect(all).toMatch(/reconnect in \d+ ms/)
    expect(all).not.toContain(stub.token)
  })

  it('logs a failed request with its op and code', async () => {
    const c = make()
    await expect(c.draftGet('app:T')).rejects.toMatchObject({ code: 'unavailable' })
    expect(logs.some(l => /request draft\.get failed after \d+ ms: unavailable/.test(l))).toBe(false) // not connected: refused before sending
    c.start()
    await until(() => c.connected)
    await c.draftPut('app:T', 'x', 99).catch(() => {})
    expect(logs.some(l => /request draft\.put failed after \d+ ms: \w+/.test(l))).toBe(true)
  })
})

describe('version mismatch', () => {
  it('a bridge speaking another major is treated as missing, logged once, and never connected', async () => {
    await stub.dispose()
    stub = await createBridgeStub({ major: 2 })
    const c = make()
    c.start()
    await new Promise(r => setTimeout(r, 400)) // several attempts
    expect(c.connected).toBe(false)
    expect(logs.filter(l => /protocol major/.test(l))).toHaveLength(1)
    await expect(c.draftGet('app:T')).rejects.toMatchObject({ code: 'unavailable' })
  })

  it('it connects once the bridge is replaced by one that speaks 1', async () => {
    await stub.dispose()
    const dir = (stub = await createBridgeStub({ major: 2 })).dir
    const c = make({ env: { AGENTS_BRIDGE_DIR: dir } })
    c.start()
    await new Promise(r => setTimeout(r, 100))
    expect(c.connected).toBe(false)
    const s1 = await createBridgeStub({ dir, major: 1, start: false })
    await stub.stop()
    await s1.start()
    await until(() => c.connected)
    await s1.dispose()
  })
})
