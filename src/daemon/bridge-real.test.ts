// Opt-in integration test against the real agents-bridge binary (design D8, task 7.3): `npm run test:bridge`.
// Skipped unless MDP_TEST_BRIDGE=1 and `agents-bridge` is on PATH. Uses a temp AGENTS_BRIDGE_DIR, never the real one.
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { BridgeClient } from './bridge-client.ts'
import { BridgeBackend } from './bridge-backend.ts'
import type { PromptDraftEvent } from './routes.ts'

const onPath = (() => { try { execFileSync('agents-bridge', ['status'], { stdio: 'ignore', env: { ...process.env, AGENTS_BRIDGE_DIR: os.tmpdir() + '/mdp-none' } }); return true } catch (e: any) { return e.code !== 'ENOENT' } })()
const enabled = process.env.MDP_TEST_BRIDGE === '1' && onPath

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
async function until(cond: () => boolean, ms = 5000): Promise<void> {
  const t0 = Date.now()
  while (!cond()) { if (Date.now() - t0 > ms) throw new Error('timed out waiting'); await sleep(20) }
}

let dir: string
const env = () => ({ ...process.env, AGENTS_BRIDGE_DIR: dir })
const serve = () => execFileSync('agents-bridge', ['serve', '--detach'], { env: env(), stdio: 'ignore' })
const stop = () => { try { execFileSync('agents-bridge', ['stop'], { env: env(), stdio: 'ignore' }) } catch { /* not running */ } }
const info = () => JSON.parse(fs.readFileSync(path.join(dir, 'bridge.json'), 'utf8')) as { port: number; token: string }

/** A minimal plugin client over JSON lines: registers for a session and agent, records and answers daemon requests. */
function plugin(session: string, agent: string) {
  const { port, token } = info()
  const sock = net.connect(port, '127.0.0.1')
  const got: { op: string; args: any }[] = []
  let buf = ''
  sock.on('data', d => {
    buf += d.toString()
    let i
    while ((i = buf.indexOf('\n')) >= 0) {
      const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1)
      if (m.t === 'req') {
        got.push({ op: m.op, args: m.args })
        const result = m.op === 'read' ? { text: 'from box' } : { applied: true }
        sock.write(JSON.stringify({ t: 'res', id: m.id, ok: true, result }) + '\n')
      }
    }
  })
  const send = (id: number, op: string, args: object) => sock.write(JSON.stringify({ t: 'req', id, op, args }) + '\n')
  send(1, 'hello', { version: { major: 1, minor: 0 }, role: 'plugin', name: 'test-plugin', token })
  send(2, 'plugin.register', { session, agent, ops: ['read', 'fill', 'submit', 'steer'] })
  return { got, close: () => sock.destroy() }
}

describe.skipIf(!enabled)('agents-bridge (real binary)', () => {
  let client: BridgeClient, backend: BridgeBackend
  const events: PromptDraftEvent[] = []

  beforeAll(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-ab-'))
    serve()
    client = new BridgeClient({ env: { AGENTS_BRIDGE_DIR: dir }, backoffMs: [50, 100, 200] })
    backend = new BridgeBackend(client)
    backend.subscribe(e => events.push(e))
    client.start()
    await until(() => client.connected)
  })
  afterAll(() => {
    backend?.dispose(); client?.close(); stop()
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it('maps a session to its plugin agent, forwards drafts and submit, and fans out draft.changed', async () => {
    const p = plugin('s1', 'app:T1')
    backend.noteAgent('s1', 'app:T1')
    await until(() => { void backend.warm('s1'); return backend.ops('s1')?.submit === 'plugin' })

    const g = await backend.draftGet('s1')
    const put = await backend.draftPut('s1', 'hello bridge', g.rev)
    expect(put.text).toBe('hello bridge')
    await until(() => events.some(e => e.session === 's1' && e.data.text === 'hello bridge'))

    await expect(backend.draftPut('s1', 'stale', g.rev)).rejects.toMatchObject({ code: 'conflict' })

    const after = await backend.submit('s1')
    expect(after.text).toBe('')
    await until(() => p.got.some(r => r.op === 'submit'))
    expect(p.got.find(r => r.op === 'submit')!.args).toMatchObject({ agent: 'app:T1', text: 'hello bridge' })
    p.close()
  })

  it('reconnects after the bridge restarts with a new port and token', async () => {
    const before = info()
    stop()
    await until(() => !client.connected)
    serve()
    const now = info()
    expect(now.token).not.toBe(before.token)
    await until(() => client.connected, 10000)
    const g = await backend.draftGet('s2')
    expect(g.rev).toBeTypeOf('number')
  })
})
