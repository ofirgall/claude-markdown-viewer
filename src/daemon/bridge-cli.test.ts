// `mdp bridge --ensure` (design D2) with a fake `agents-bridge` on PATH, and with none.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { cli } from './cli.ts'
import { ensureBridge, callerLine, parentCommand } from './bridge-discovery.ts'
import { createBridgeStub, type BridgeStub } from '../../e2e/bridge-stub.ts'

let root: string, bin: string, stub: BridgeStub, saved: string, out: string[], logSpy: ReturnType<typeof vi.spyOn>
beforeEach(async () => {
  root = fs.mkdtempSync(path.join('/tmp', 'mdp-bcli-'))
  bin = path.join(root, 'bin')
  fs.mkdirSync(bin)
  stub = await createBridgeStub({ dir: path.join(root, 'state') })
  // the bridge is "not started yet": its file is set aside, and the fake `serve --detach` puts it back
  saved = path.join(root, 'saved.json')
  fs.renameSync(path.join(stub.dir, 'bridge.json'), saved)
  out = []
  logSpy = vi.spyOn(console, 'log').mockImplementation((s: string) => { out.push(s) })
})
afterEach(async () => { logSpy.mockRestore(); await stub.dispose(); fs.rmSync(root, { recursive: true, force: true }) })

const fake = (body: string) => { const f = path.join(bin, 'agents-bridge'); fs.writeFileSync(f, `#!/bin/sh\necho "$@" >> "${root}/calls"\n${body}\n`, { mode: 0o755 }) }
const env = (p: string) => ({ PATH: p, AGENTS_BRIDGE_DIR: stub.dir, MDP_RUN_DIR: path.join(root, 'run') })
const dlog = () => fs.readFileSync(path.join(root, 'run', 'daemon.log'), 'utf8')
const run = async (p: string) => ({ code: await cli(['bridge', '--ensure'], { version: '1', script: 'x', env: env(p) }), line: out.join('\n') })
const calls = () => (fs.existsSync(`${root}/calls`) ? fs.readFileSync(`${root}/calls`, 'utf8').trim().split('\n') : [])
const SERVE = `[ "$1 $2" = "serve --detach" ] && /bin/cp "${'$SAVED'}" "$AGENTS_BRIDGE_DIR/bridge.json"`

describe('mdp bridge --ensure', () => {
  it('a live bridge: prints {port, token, editor} and starts nothing', async () => {
    fs.renameSync(saved, path.join(stub.dir, 'bridge.json'))
    fake('exit 1')
    const r = await run(`${bin}:/bin`)
    expect(r.code).toBe(0)
    expect(out).toHaveLength(1)
    expect(JSON.parse(r.line)).toEqual({ port: stub.port, token: stub.token, editor: `${path.join(stub.dir, 'agents-bridge')} editor` })
    expect(calls()).toEqual([])
  })

  it('none running: starts `agents-bridge serve --detach` from PATH and prints the new bridge', async () => {
    fake(SERVE.replace('$SAVED', saved))
    const r = await run(`${bin}:/bin`)
    expect(r.code).toBe(0)
    expect(JSON.parse(r.line)).toMatchObject({ port: stub.port, token: stub.token })
    expect(calls()).toEqual(['serve --detach'])
    expect(dlog()).toMatch(/\[mdp-bridge-ensure pid=\d+\] no live bridge \(no bridge.json\); starting one\n.*running agents-bridge serve --detach \(launcher pid=\d+.*started bridge, live on port=\d+/s)
    expect(dlog()).not.toContain(stub.token)
  })

  it('a stale bridge.json is replaced by starting the bridge', async () => {
    fs.writeFileSync(path.join(stub.dir, 'bridge.json'), JSON.stringify({ pid: 1, port: 1, token: 'old', editor: '' }))
    fake(SERVE.replace('$SAVED', saved))
    const r = await run(`${bin}:/bin`)
    expect(JSON.parse(r.line)).toMatchObject({ port: stub.port, token: stub.token })
  })

  it('no agents-bridge on PATH: {"missing":true}, exit 0', async () => {
    const r = await run(bin) // an empty dir
    expect(r.code).toBe(0)
    expect(r.line).toBe('{"missing":true}')
    expect(dlog()).toContain('agents-bridge not found on PATH: missing')
  })

  it('a bridge speaking another protocol major is missing, and is not started over', async () => {
    await stub.dispose()
    stub = await createBridgeStub({ dir: path.join(root, 'state'), major: 2 })
    fake('exit 1')
    const r = await run(`${bin}:/bin`)
    expect(r).toEqual({ code: 0, line: '{"missing":true}' })
    expect(calls()).toEqual([])
  })

  it('serve failing prints {"error"} and exits 1', async () => {
    fake('echo boom >&2; exit 3')
    const r = await run(`${bin}:/bin`)
    expect(r.code).toBe(1)
    expect(JSON.parse(r.line)).toEqual({ error: 'agents-bridge serve --detach failed: boom' })
  })

  it('serve returning but no bridge coming up is an error', async () => {
    fake('exit 0')
    const r = await ensureBridge({ env: env(`${bin}:/bin`), startMs: 1500 })
    expect(r).toEqual({ error: 'agents-bridge did not come up' })
  })

  it('without --ensure it is a usage error', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await cli(['bridge'], { version: '1', script: 'x', env: env(bin) })).toBe(2)
    err.mockRestore()
  })

  it('logs who called on the first line: parent pid and command, and --by when given', async () => {
    fake(SERVE.replace('$SAVED', saved))
    await cli(['bridge', '--ensure', '--by', 'claude-mod session=abc'], { version: '1', script: 'x', env: env(`${bin}:/bin`) })
    const first = dlog().split('\n')[0]!
    expect(first).toMatch(/\[mdp-bridge-ensure pid=\d+\] caller: ppid=\d+/)
    if (process.platform !== 'win32') expect(first).toMatch(/cmd="[^"]+"/)
    expect(first).toContain('by="claude-mod session=abc"')
  })

  it('without --by the line has no by=; callerLine/parentCommand shape', () => {
    expect(callerLine(undefined, 42, 'node x')).toBe('caller: ppid=42 cmd="node x"')
    expect(callerLine('me', 42, undefined)).toBe('caller: ppid=42 by="me"')
    expect(parentCommand(process.pid, 'win32')).toBeUndefined()
    expect(parentCommand(process.pid, 'linux')).toBeTruthy()
    expect(parentCommand(2 ** 30, 'linux')).toBeUndefined()
    const long = parentCommand(process.pid)!
    expect(long.length).toBeLessThanOrEqual(123)
  })
})
