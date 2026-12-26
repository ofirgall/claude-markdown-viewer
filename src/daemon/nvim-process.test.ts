import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { NvimError, killAll, parseCommand, startNvim, sweepLeftovers, type ExitInfo, type Nvim, type StartOptions } from './nvim-process.ts'
import { Ext } from './msgpack.ts'

const hasNvim = (() => { try { execFileSync('nvim', ['--version'], { stdio: 'ignore' }); return true } catch { return false } })()
const CLEAN = 'nvim --clean -i NONE'

let tmp: string
let open: Nvim[] = []
let logs: string[] = []
beforeEach(() => { tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-nvim-'))); logs = [] })
afterEach(async () => {
  await Promise.all(open.map(n => n.close()))
  open = []
  fs.rmSync(tmp, { recursive: true, force: true })
})

const start = async (command: string, extra: Partial<StartOptions> = {}) => {
  const n = await startNvim({ command, cwd: tmp, cols: 80, rows: 10, runDir: path.join(tmp, 'run'), log: l => logs.push(l), termAfterMs: 200, killAfterMs: 600, ...extra })
  open.push(n)
  return n
}
const script = (name: string, body: string) => {
  const file = path.join(tmp, name)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `#!/bin/sh\n${body}\n`, { mode: 0o755 })
  return file
}
/** answers the first request (id 1) with nil, as nvim answers nvim_ui_attach */
const ATTACHED = `printf '\\224\\001\\001\\300\\300'`
const pidFiles = () => { try { return fs.readdirSync(path.join(tmp, 'run', 'nvim')) } catch { return [] } }
const alive = (pid: number) => { try { process.kill(pid, 0) } catch { return false } return !execFileSync('ps', ['-o', 'stat=', '-p', String(pid)], { encoding: 'utf8' }).trim().startsWith('Z') }
/** the pids of a process group that still run */
const group = (pgid: number) => execFileSync('ps', ['-axo', 'pgid=,pid=,stat='], { encoding: 'utf8' }).split('\n')
  .map(l => l.trim().split(/\s+/)).filter(f => Number(f[0]) === pgid && !f[2]!.startsWith('Z')).map(f => Number(f[1]))
const until = async (ok: () => boolean, ms = 5000) => {
  const end = Date.now() + ms
  while (!ok()) { if (Date.now() > end) throw new Error('timed out waiting'); await new Promise(r => setTimeout(r, 20)) }
}
const exited = (n: Nvim) => new Promise<ExitInfo>(r => n.onExit(r))

describe('parseCommand', () => {
  const p = (s: string) => parseCommand(s, '/home/me')
  test('words, quotes and backslashes', () => {
    expect(p('  nvim\t-u  x ')).toEqual({ argv: ['nvim', '-u', 'x'], env: {} })
    expect(p(`'/a b/nvim' "c \\"d\\" \\\\ \\n" e\\ f g'h'"i" ''`).argv).toEqual(['/a b/nvim', 'c "d" \\ \\n', 'e f', 'ghi', ''])
  })
  test('nothing of a shell', () => {
    expect(p('nvim $HOME ; rm -rf /tmp/x | cat && `id` $(id) > o *').argv)
      .toEqual(['nvim', '$HOME', ';', 'rm', '-rf', '/tmp/x', '|', 'cat', '&&', '`id`', '$(id)', '>', 'o', '*'])
  })
  test('leading NAME=value words are environment', () => {
    expect(p(`A=1 B="x y" C= kv D=2`)).toEqual({ argv: ['kv', 'D=2'], env: { A: '1', B: 'x y', C: '' } })
    expect(p(`'A=1' x`)).toEqual({ argv: ['A=1', 'x'], env: {} })
    expect(p('./a=b').argv).toEqual(['./a=b'])
  })
  test('~ at the start of an unquoted word', () => {
    expect(p(`X=~/c ~/bin/nvim -u ~ a~ ~user '~' "~/q" \\~/e`)).toEqual({
      argv: ['/home/me/bin/nvim', '-u', '/home/me', 'a~', '~user', '~', '~/q', '~/e'], env: { X: '/home/me/c' },
    })
  })
  test('clear errors', () => {
    expect(() => p('   ')).toThrow(/empty/)
    expect(() => p('A=1')).toThrow(/no program/)
    expect(() => p("''")).toThrow(NvimError)
    expect(() => p("nvim 'x")).toThrow(/unterminated ' quote/)
    expect(() => p('nvim "x')).toThrow(/unterminated " quote/)
    expect(() => p('nvim \\')).toThrow(/backslash/)
  })
})

describe('stub processes', () => {
  test('arguments arrive as written, --embed added, variables removed', async () => {
    const stub = script('dir with space/stub', `printf '%s\\n' "$@" > "$OUT/args"; env > "$OUT/env"; pwd > "$OUT/cwd"; ${ATTACHED}; exec cat >/dev/null`)
    const removed = ['HERDR_PANE', 'HC_X', 'AGENTS_BRIDGE_DIR', 'KOALA_EDIT_PROMPT_FILE', 'NVIM', 'CLAUDECODE', 'CLAUDE_CODE_ENTRYPOINT']
    await start(`OUT='${tmp}' KOALA_MODE=edit-prompt "${stub}" '$HOME' ';' -- file`, {
      env: { PATH: process.env.PATH, KEPT: 'yes', ...Object.fromEntries(removed.map(k => [k, '1'])) },
    })
    expect(fs.readFileSync(path.join(tmp, 'args'), 'utf8')).toBe('$HOME\n;\n--embed\n--\nfile\n')
    expect(fs.readFileSync(path.join(tmp, 'cwd'), 'utf8').trim()).toBe(tmp)
    const env = fs.readFileSync(path.join(tmp, 'env'), 'utf8').split('\n')
    expect(env).toEqual(expect.arrayContaining(['KEPT=yes', 'MDP_COMPOSER=1', 'KOALA_MODE=edit-prompt']))
    for (const k of removed) expect(env.some(l => l.startsWith(`${k}=`)), k).toBe(false)
  })

  test('a missing command is told apart and named', async () => {
    await expect(start('no-such-nvim-xyz --clean')).rejects.toMatchObject({ code: 'not-found', message: expect.stringContaining('no-such-nvim-xyz') })
    await expect(start('nvim', { cwd: path.join(tmp, 'gone') })).rejects.toMatchObject({ code: 'cwd' })
    const plain = path.join(tmp, 'plain')
    fs.writeFileSync(plain, 'x')
    await expect(start(plain)).rejects.toMatchObject({ code: 'spawn' })
    await expect(start("'")).rejects.toMatchObject({ code: 'command' })
  })

  test('an exit before the attach reply rejects with the recent stderr', async () => {
    const stub = script('die', `head -c 100000 /dev/zero | tr '\\0' x >&2; echo boom-reason >&2; exit 3`)
    await expect(start(stub)).rejects.toMatchObject({ code: 'exited', message: expect.stringMatching(/code 3.*boom-reason/s) })
    expect(pidFiles()).toEqual([])
  })

  test('no answer at all times out and ends the process', async () => {
    const stub = script('mute', `echo $$ > '${tmp}/pid'; exec sleep 30`)
    await expect(start(stub, { startTimeoutMs: 2000 })).rejects.toMatchObject({ code: 'timeout' })
    expect(alive(Number(fs.readFileSync(path.join(tmp, 'pid'), 'utf8')))).toBe(false)
  })

  test('text on stdout is a protocol error', async () => {
    const stub = script('chatty', `echo Welcome; exec cat >/dev/null`)
    await expect(start(stub)).rejects.toMatchObject({ code: 'protocol' })
  })

  test('a process that ignores SIGTERM and EOF is SIGKILLed, with its children', async () => {
    const n = await start(script('stubborn', `trap '' TERM; ${ATTACHED}; while :; do sleep 1; done`))
    const waiting = n.request('x').catch(e => e)
    const info = exited(n)
    const began = Date.now()
    await n.close()
    expect(Date.now() - began).toBeGreaterThanOrEqual(550)
    expect(await info).toMatchObject({ signal: 'SIGKILL' })
    expect(await waiting).toMatchObject({ code: 'closed' })
    await until(() => !group(n.pid).length)
    expect(pidFiles()).toEqual([])
  })

  test('SIGTERM ends one that only ignores EOF', async () => {
    const n = await start(script('deaf', `${ATTACHED}; exec sleep 30`))
    const info = exited(n)
    await n.close()
    expect(await info).toMatchObject({ signal: 'SIGTERM' })
  })

  test('writing to a process that closed its stdin does not throw', async () => {
    const n = await start(script('shut', `${ATTACHED}; exec 0<&-; exec sleep 30`))
    await new Promise(r => setTimeout(r, 100))
    for (let i = 0; i < 20; i++) n.notify('x', 'y'.repeat(100_000))
    await expect(n.requestWithin(100, 'x')).rejects.toMatchObject({ code: 'timeout' })
  })

  test('killAll ends every one at once', async () => {
    const stub = script('two', `trap '' TERM; ${ATTACHED}; while :; do sleep 1; done`)
    const all = [await start(stub), await start(stub)]
    killAll()
    expect(pidFiles()).toEqual([])
    await Promise.all(all.map(exited))
    for (const n of all) await until(() => !group(n.pid).length)
  })

  test('the leftover sweep ends only the process it recorded', async () => {
    const run = path.join(tmp, 'run')
    const n = await start(script('left', `${ATTACHED}; sleep 30 & wait`))
    const file = path.join(run, 'nvim', `${n.pid}.json`)
    const record = JSON.parse(fs.readFileSync(file, 'utf8'))
    const asOld = (edit: (p: { start: string; command: string }) => object) =>
      fs.writeFileSync(file, JSON.stringify({ ...record, owner: 1, procs: record.procs.map((p: { start: string; command: string }) => ({ ...p, ...edit(p) })) }))

    sweepLeftovers(run) // our own: left alone
    expect(pidFiles()).toHaveLength(1)
    for (const edit of [() => ({ start: 'other' }), () => ({ command: 'other' })]) {
      asOld(edit) // the pid is someone else's now: forget the file, kill nothing
      sweepLeftovers(run)
      expect(alive(n.pid)).toBe(true)
      expect(pidFiles()).toEqual([])
    }
    asOld(() => ({}))
    sweepLeftovers(run, l => logs.push(l))
    await until(() => !group(n.pid).length)
    expect(logs).toContain(`mdp nvim: ended leftover pid=${n.pid}`)
    fs.writeFileSync(file, 'junk')
    sweepLeftovers(run)
    expect(pidFiles()).toEqual([])
  })
})

describe.skipIf(!hasNvim)(`real nvim${hasNvim ? '' : ' (skipped: nvim is not installed)'}`, () => {
  test('requests, rpc errors, notifications, requests from nvim and handles', async () => {
    const seen: string[] = []
    const n = await start(CLEAN)
    n.onNotification(m => seen.push(m))
    expect(await n.request('nvim_eval', '1 + 2')).toBe(3)
    expect(await n.request('nvim_eval', '$MDP_COMPOSER')).toBe('1')
    await expect(n.request('nvim_no_such')).rejects.toMatchObject({ code: 'rpc' })
    const buf = await n.request<Ext>('nvim_get_current_buf')
    expect(buf).toBeInstanceOf(Ext)
    const text = ['שלום 👩‍👩‍👧 中', 'x'.repeat(500_000)]
    await n.request('nvim_buf_set_lines', buf, 0, -1, true, text)
    expect(await n.request('nvim_buf_get_lines', buf, 0, -1, true)).toEqual(text)
    expect(seen).toContain('redraw') // what came before the listener too
    const [chan] = await n.request<[number]>('nvim_get_api_info')
    const ask = () => n.request('nvim_exec_lua', 'return vim.rpcrequest(..., "hello", 2)', [chan])
    await expect(ask()).rejects.toThrow(/no handler/)
    n.onRequest(async (m, a) => `${m}:${a[0]}`)
    expect(await ask()).toBe('hello:2')
    n.notify('nvim_command', 'let g:noted = 7')
    expect(await n.request('nvim_get_var', 'noted')).toBe(7)
    expect(logs.join('\n')).not.toContain('noted')
  })

  test('the UI is attached before the config, so the config sees it', async () => {
    const init = path.join(tmp, 'init.lua')
    fs.writeFileSync(init, 'vim.g.uis = #vim.api.nvim_list_uis()')
    const n = await start(`nvim -u ${init} -i NONE`)
    expect(await n.request('nvim_get_var', 'uis')).toBe(1)
  })

  test('an exit during a request rejects it; later ones reject too', async () => {
    const n = await start(CLEAN)
    const info = exited(n)
    const waiting = n.request('nvim_exec_lua', 'vim.uv.sleep(20000)', []).catch(e => e)
    await new Promise(r => setTimeout(r, 100))
    process.kill(n.pid, 'SIGKILL')
    expect(await waiting).toMatchObject({ code: 'exited' })
    expect(await info).toMatchObject({ signal: 'SIGKILL', code: null })
    await expect(n.request('nvim_eval', '1')).rejects.toMatchObject({ code: 'exited' })
    expect(await exited(n)).toMatchObject({ signal: 'SIGKILL' })
    n.notify('nvim_eval', '1')
    expect(logs.at(-1)).toBe(`mdp nvim: exited pid=${n.pid} signal=SIGKILL`)
  })

  test('a request timeout', async () => {
    const n = await start(CLEAN)
    await expect(n.requestWithin(100, 'nvim_exec_lua', 'vim.uv.sleep(400)', [])).rejects.toMatchObject({ code: 'timeout' })
    expect(await n.request('nvim_eval', '1')).toBe(1)
  })

  test('close lets nvim exit by itself', async () => {
    const n = await start(CLEAN, { termAfterMs: 3000, killAfterMs: 4000 })
    const info = exited(n)
    await n.close()
    expect((await info).signal).toBeNull()
  })

  /** forks nvim instead of exec'ing it; `<&3` because sh gives a background job /dev/null */
  const forking = () => script('wrapper', `exec 3<&0\nnvim "$@" <&3 &\nwait $!`)

  test('a forking launcher: nvim is in the group and goes with it', async () => {
    const n = await start(`${forking()} --clean -i NONE`)
    const child = await n.request<number>('nvim_call_function', 'getpid', [])
    expect(child).not.toBe(n.pid)
    expect(group(n.pid)).toEqual(expect.arrayContaining([n.pid, child]))
    await n.close()
    await until(() => !alive(child))
  })

  test('a launcher that dies takes its nvim along', async () => {
    const n = await start(`${forking()} --clean -i NONE`)
    const child = await n.request<number>('nvim_call_function', 'getpid', [])
    const info = exited(n)
    process.kill(n.pid, 'SIGKILL')
    await info
    await until(() => !alive(child))
  })

  test('the sweep finds a forked nvim after its launcher is gone', async () => {
    // started outside startNvim's care, as after a daemon crash
    const n = await start(`${forking()} --clean -i NONE`)
    const child = await n.request<number>('nvim_call_function', 'getpid', [])
    const file = path.join(tmp, 'run', 'nvim', `${n.pid}.json`)
    const record = JSON.parse(fs.readFileSync(file, 'utf8'))
    fs.writeFileSync(file, JSON.stringify({ ...record, owner: 1, procs: record.procs.filter((p: { pid: number }) => p.pid === child) }))
    sweepLeftovers(path.join(tmp, 'run'))
    await until(() => !group(n.pid).length)
  })

  const strips = !!(process.features as { typescript?: unknown }).typescript
  test.skipIf(!strips)(`none is left after the daemon is SIGKILLed${strips ? '' : ' (skipped: this Node cannot run TypeScript)'}`, async () => {
    const main = path.join(tmp, 'daemon.mjs')
    fs.writeFileSync(main, `import { startNvim } from ${JSON.stringify(path.join(import.meta.dirname, 'nvim-process.ts'))}
const o = { cwd: ${JSON.stringify(tmp)}, cols: 80, rows: 10, runDir: ${JSON.stringify(path.join(tmp, 'run'))} }
const a = await startNvim({ ...o, command: ${JSON.stringify(CLEAN)} })
const b = await startNvim({ ...o, command: ${JSON.stringify(`${forking()} --clean -i NONE`)} })
console.log(JSON.stringify([a.pid, b.pid]))
setInterval(() => {}, 1000)
`)
    const daemon = spawn(process.execPath, [main], { stdio: ['ignore', 'pipe', 'inherit'] })
    const pids = await new Promise<number[]>((resolve, reject) => {
      daemon.stdout.once('data', d => resolve(JSON.parse(String(d))))
      daemon.once('exit', c => reject(new Error(`daemon exited ${c}`)))
    })
    expect(pidFiles()).toHaveLength(2)
    daemon.kill('SIGKILL')
    for (const pid of pids) await until(() => !group(pid).length)
    sweepLeftovers(path.join(tmp, 'run'))
    expect(pidFiles()).toEqual([])
  })

  test.skipIf(!strips)('idle nvims do not keep Node running', async () => {
    const main = path.join(tmp, 'idle.mjs')
    fs.writeFileSync(main, `import { startNvim } from ${JSON.stringify(path.join(import.meta.dirname, 'nvim-process.ts'))}
const a = await startNvim({ cwd: ${JSON.stringify(tmp)}, cols: 80, rows: 10, runDir: ${JSON.stringify(path.join(tmp, 'run'))}, command: ${JSON.stringify(CLEAN)} })
await a.request('nvim_eval', '1')
console.log(a.pid)
`)
    const out = execFileSync(process.execPath, [main], { encoding: 'utf8', timeout: 8000 })
    await until(() => !group(Number(out)).length)
  })
})
