import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { checkLive, findBridge, readBridgeFile, stateDir } from './bridge-discovery.ts'

describe('stateDir (SPEC 4.1)', () => {
  it('AGENTS_BRIDGE_DIR wins on every platform', () => {
    for (const platform of ['linux', 'darwin', 'win32'] as const) {
      expect(stateDir({ platform, env: { AGENTS_BRIDGE_DIR: '/x/y', XDG_STATE_HOME: '/s' }, home: '/h' })).toBe('/x/y')
    }
  })
  it('an empty AGENTS_BRIDGE_DIR is ignored', () => {
    expect(stateDir({ platform: 'linux', env: { AGENTS_BRIDGE_DIR: '' }, home: '/h' })).toBe('/h/.local/state/agents-bridge')
  })
  it('Linux: $XDG_STATE_HOME, else ~/.local/state', () => {
    expect(stateDir({ platform: 'linux', env: { XDG_STATE_HOME: '/xdg' }, home: '/h' })).toBe('/xdg/agents-bridge')
    expect(stateDir({ platform: 'linux', env: {}, home: '/h' })).toBe('/h/.local/state/agents-bridge')
  })
  it('macOS: Application Support, XDG_STATE_HOME ignored', () => {
    expect(stateDir({ platform: 'darwin', env: { XDG_STATE_HOME: '/xdg' }, home: '/Users/me' })).toBe('/Users/me/Library/Application Support/agents-bridge')
  })
  it('Windows: %LOCALAPPDATA%', () => {
    expect(stateDir({ platform: 'win32', env: { LOCALAPPDATA: 'C:\\Users\\me\\AppData\\Local' }, home: 'C:\\Users\\me' })).toBe('C:\\Users\\me\\AppData\\Local\\agents-bridge')
  })
})

let dir: string
let servers: net.Server[]
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-disc-')); servers = [] })
afterEach(() => { for (const s of servers) s.close(); fs.rmSync(dir, { recursive: true, force: true }) })

const env = () => ({ env: { AGENTS_BRIDGE_DIR: dir } })
const writeFile = (port: number, token: string) => fs.writeFileSync(path.join(dir, 'bridge.json'), JSON.stringify({ pid: 1, port, token, version: '0.1.0', protocol: { major: 1, minor: 0 }, editor: '/x editor' }))

/** a minimal bridge: answers hello according to `answer(token)` */
function listen(answer: (args: any) => unknown): Promise<number> {
  return new Promise(resolve => {
    const s = net.createServer(c => {
      let buf = ''
      c.on('data', d => {
        buf += d
        const nl = buf.indexOf('\n')
        if (nl < 0) return
        const m = JSON.parse(buf.slice(0, nl))
        c.write(JSON.stringify({ t: 'res', id: m.id, ...(answer(m.args) as object) }) + '\n')
      })
      c.on('error', () => {})
    })
    servers.push(s)
    s.listen(0, '127.0.0.1', () => resolve((s.address() as net.AddressInfo).port))
  })
}
const accept = (token: string) => (a: any) => a.token === token
  ? { ok: true, result: { version: { major: 1, minor: 0 }, session: 'c1' } }
  : { ok: false, error: { code: 'unauthorized', message: 'bad token' } }

describe('findBridge', () => {
  it('no bridge.json: missing', async () => {
    expect(readBridgeFile(env())).toBeUndefined()
    expect(await findBridge(env())).toEqual({ state: 'missing' })
  })
  it('a malformed bridge.json is missing', async () => {
    fs.writeFileSync(path.join(dir, 'bridge.json'), '{ nope')
    expect(await findBridge(env())).toEqual({ state: 'missing' })
    fs.writeFileSync(path.join(dir, 'bridge.json'), JSON.stringify({ port: 'x', token: 't' }))
    expect(await findBridge(env())).toEqual({ state: 'missing' })
  })
  it('a live bridge with the right token', async () => {
    writeFile(await listen(accept('tok')), 'tok')
    const r = await findBridge(env())
    expect(r.state).toBe('live')
    if (r.state === 'live') expect(r.file.editor).toBe('/x editor')
  })
  it('a stale file whose port refuses', async () => {
    const port = await listen(accept('tok'))
    servers.pop()!.close()
    await new Promise(r => setTimeout(r, 20))
    writeFile(port, 'tok')
    expect(await findBridge(env())).toEqual({ state: 'stale', reason: 'down' })
  })
  it('a wrong token', async () => {
    writeFile(await listen(accept('right')), 'wrong')
    expect(await findBridge(env())).toEqual({ state: 'stale', reason: 'unauthorized' })
  })
  it('a protocol major mismatch, from the error or from the result', async () => {
    writeFile(await listen(() => ({ ok: false, error: { code: 'version', message: 'no', data: { speaks: [2] } } })), 't')
    expect(await findBridge(env())).toMatchObject({ state: 'version', speaks: [2] })
    writeFile(await listen(() => ({ ok: true, result: { version: { major: 2, minor: 0 }, session: 's' } })), 't')
    expect(await findBridge(env())).toMatchObject({ state: 'version' })
  })
  it('something that accepts but never answers is down after the timeout', async () => {
    const port = await new Promise<number>(resolve => {
      const s = net.createServer(() => {})
      servers.push(s)
      s.listen(0, '127.0.0.1', () => resolve((s.address() as net.AddressInfo).port))
    })
    const t0 = Date.now()
    expect(await checkLive({ port, token: 't' }, 150)).toEqual({ ok: false, reason: 'down' })
    expect(Date.now() - t0).toBeLessThan(1000)
  })
})
