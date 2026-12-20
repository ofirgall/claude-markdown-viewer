import { describe, expect, it, vi } from 'vitest'
import { BACKOFF_MS, STREAM_FULL_MS, agentKeyFromEnv, createBridgeClient, type BridgeDeps, type Ensured } from './bridge-client'

const tick = async (n = 40) => { for (let i = 0; i < n; i++) await Promise.resolve() }

type Stream = { url: string; headers: Record<string, string>; push(s: string): void; end(): void; fail(e: Error): void }
interface Posted { url: string; headers: Record<string, string>; msg: any }

// a stub bridge + engine: scripted ensure results and streams, a manual clock, recorded POSTs
function rig(over: Partial<BridgeDeps> = {}) {
  let time = 0
  const posts: Posted[] = []
  const sleeps: number[] = []
  const streams: Stream[] = []
  let ensured: Ensured[] = [{ port: 4001, token: 'tok1' }]
  const ensure = vi.fn(async (): Promise<Ensured> => ensured.length > 1 ? ensured.shift()! : ensured[0]!)
  const status = { rpc: 200 }
  const prompt = {
    read: vi.fn(async () => ({ text: 'typed', cursor: 5 })),
    fill: vi.fn(async (_a: { text: string; mode: 'replace' }) => ({ isFilled: true as boolean, refusal: undefined as string | undefined })),
    submit: vi.fn(async (_a: { text: string; wait?: boolean }) => new Promise<unknown>(() => {})), // never resolves: a turn
  }
  const deps: BridgeDeps = {
    sessionId: 'sess-1',
    agent: 'herdr:p1@/s',
    ensure,
    post: async (url, headers, body) => {
      const msg = JSON.parse(body)
      posts.push({ url, headers, msg })
      if (status.rpc !== 200) return { status: status.rpc, text: '' }
      return { status: 200, text: JSON.stringify(msg.t === 'req' ? { t: 'res', id: msg.id, ok: true, result: {} } : { ok: true }) }
    },
    stream: (url, headers, signal) => ({
      [Symbol.asyncIterator]() {
        const q: (string | Error | null)[] = []
        let wake: (() => void) | undefined
        const s: Stream = {
          url, headers,
          push: x => { q.push(x); wake?.() }, end: () => { q.push(null); wake?.() }, fail: e => { q.push(e); wake?.() },
        }
        streams.push(s)
        signal.addEventListener('abort', () => s.end())
        return {
          async next() {
            while (!q.length) await new Promise<void>(r => { wake = r })
            const x = q.shift()!
            if (x instanceof Error) throw x
            return x === null ? { value: undefined, done: true } : { value: x, done: false }
          },
        }
      },
    }),
    sleep: async ms => { sleeps.push(ms) },
    now: async () => time,
    prompt,
    log: () => {},
    ...over,
  }
  return {
    deps, posts, sleeps, streams, prompt, ensure, status,
    setEnsure: (...e: Ensured[]) => { ensured = e },
    setTime: (t: number) => { time = t },
  }
}
type Rig = ReturnType<typeof rig>
const sent = (r: Rig) => r.posts.filter(p => p.msg.t === 'req')
const ops = (r: Rig) => sent(r).map(p => p.msg.op)
const replies = (r: Rig) => r.posts.filter(p => p.msg.t === 'res').map(p => p.msg)
const req = (id: string, op: string, args: unknown) => JSON.stringify({ t: 'req', id, op, args }) + '\n'

describe('agentKeyFromEnv', () => {
  it('follows SPEC 5.2 (first match wins)', () => {
    expect(agentKeyFromEnv({ AGENTS_BRIDGE_AGENT: 'x:1', HERDR_PANE_ID: 'p' })).toBe('x:1')
    expect(agentKeyFromEnv({ HERDR_PANE_ID: 'p', HERDR_SOCKET_PATH: '/s' })).toBe('herdr:p@/s')
    expect(agentKeyFromEnv({ HERDR_PANE_ID: 'p' })).toBe('herdr:p')
    expect(agentKeyFromEnv({ HC_TERMINAL_ID: 't', HC_TERMINAL_SOCKET: '/h' })).toBe('app:t@/h')
    expect(agentKeyFromEnv({ HERDR_PANE_ID: 'p', HC_TERMINAL_ID: 't' })).toBe('herdr:p')
    expect(agentKeyFromEnv({})).toBeUndefined()
  })
})

describe('connection', () => {
  it('says hello as the plugin, registers session and agent, then streams, with the bearer token', async () => {
    const r = rig()
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    expect(ops(r)).toEqual(['hello', 'plugin.register'])
    expect(r.posts[0]!.url).toBe('http://127.0.0.1:4001/v1/rpc?client=claude-sess-1')
    expect(r.posts[0]!.headers.authorization).toBe('Bearer tok1')
    expect(r.posts[0]!.msg.args).toEqual({ version: { major: 1, minor: 0 }, role: 'plugin', name: 'claude-mod session=sess-1', token: 'tok1' })
    expect(r.posts[1]!.msg.args).toEqual({ session: 'sess-1', agent: 'herdr:p1@/s', ops: ['read', 'fill', 'submit', 'steer'] })
    expect(r.streams).toHaveLength(1)
    expect(r.streams[0]!.url).toBe('http://127.0.0.1:4001/v1/stream?client=claude-sess-1')
    expect(r.streams[0]!.headers.authorization).toBe('Bearer tok1')
    c.stop()
  })

  it('puts the pid in the hello name when known, and logs every step without the token or the text', async () => {
    const lines: string[] = []
    const r = rig({ pid: 777, log: l => lines.push(l) })
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    expect(r.posts[0]!.msg.args.name).toBe('claude-mod session=sess-1 pid=777')
    r.streams[0]!.push(req('d1', 'fill', { text: 'secret draft' })); await tick()
    r.setTime(1234); r.streams[0]!.end(); await tick()
    const all = lines.join('\n')
    expect(all).toMatch(/ensuring the bridge/)
    expect(all).toMatch(/ensure: live port=4001 in 0 ms/)
    expect(all).toMatch(/hello ok as "claude-mod session=sess-1 pid=777"/)
    expect(all).toMatch(/registered session=sess-1 agent=herdr:p1@\/s/)
    expect(all).toMatch(/stream open/)
    expect(all).toMatch(/request fill: ok in \d+ ms/)
    expect(all).toMatch(/stream ended after 1234 ms \(early\).*backoff 1000 ms.*then re-ensure/s)
    expect(all).toMatch(/re-ensuring the bridge/)
    expect(all).not.toMatch(/tok1|secret draft/)
    c.stop()
  })

  it('registers by session alone without an agent', async () => {
    const r = rig({ agent: undefined })
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    expect(r.posts[1]!.msg.args).toEqual({ session: 'sess-1', ops: ['read', 'fill', 'submit', 'steer'] })
    c.stop()
  })

  it('reopens at once after the bridge\'s 50 s end, without a new ensure or hello', async () => {
    const r = rig()
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    r.setTime(50_000); r.streams[0]!.end(); await tick()
    expect(r.streams).toHaveLength(2)
    expect(ops(r)).toEqual(['hello', 'plugin.register'])
    expect(r.ensure).toHaveBeenCalledTimes(1)
    expect(r.sleeps).toEqual([])
    c.stop()
  })

  it('after a bridge restart (new port and token) ensures again, says hello and registers on the new bridge', async () => {
    const r = rig()
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    r.setEnsure({ port: 4002, token: 'tok2' })
    r.streams[0]!.fail(new Error('socket hang up')); await tick()
    expect(r.sleeps).toEqual([BACKOFF_MS[0]])
    expect(r.ensure).toHaveBeenCalledTimes(2)
    expect(ops(r)).toEqual(['hello', 'plugin.register', 'hello', 'plugin.register'])
    const again = sent(r).slice(2)
    expect(again.every(p => p.url.startsWith('http://127.0.0.1:4002/') && p.headers.authorization === 'Bearer tok2')).toBe(true)
    expect(again[0]!.msg.args.token).toBe('tok2')
    expect(again[1]!.msg.args).toMatchObject({ session: 'sess-1', agent: 'herdr:p1@/s' })
    expect(r.streams[1]!.url).toBe('http://127.0.0.1:4002/v1/stream?client=claude-sess-1')
    c.stop()
  })

  it('a stream cut well before 50 s is a drop: backoff, then ensure, hello and register again', async () => {
    const r = rig()
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    r.setTime(STREAM_FULL_MS - 1); r.streams[0]!.end(); await tick()
    expect(r.sleeps).toEqual([1000])
    expect(r.ensure).toHaveBeenCalledTimes(2)
    expect(ops(r)).toEqual(['hello', 'plugin.register', 'hello', 'plugin.register'])
    c.stop()
  })

  it('a 401 on rpc re-ensures with the backoff 1, 2, 5, 5 s, then recovers', async () => {
    const r = rig()
    r.status.rpc = 401
    const c = createBridgeClient(r.deps)
    void c.start(); await tick(100)
    // sleep resolves at once in the rig, so the loop spins until the status is fixed
    expect(r.sleeps.slice(0, 4)).toEqual([...BACKOFF_MS, BACKOFF_MS[2]])
    expect(r.ensure.mock.calls.length).toBeGreaterThanOrEqual(4)
    c.stop()
    const r2 = rig()
    const base = r2.deps.post
    let bad = 1
    r2.deps.post = async (u, h, b) => bad-- > 0 ? { status: 401, text: '' } : base(u, h, b)
    r2.setEnsure({ port: 4001, token: 'stale' }, { port: 4001, token: 'fresh' })
    const c2 = createBridgeClient(r2.deps)
    void c2.start(); await tick()
    expect(r2.sleeps).toEqual([1000])
    expect(r2.ensure).toHaveBeenCalledTimes(2)
    expect(ops(r2)).toEqual(['hello', 'plugin.register'])
    expect(r2.posts.at(-1)!.headers.authorization).toBe('Bearer fresh')
    expect(r2.streams).toHaveLength(1)
    c2.stop()
  })

  it('a stream that fails (a 401 body then an error) ensures again', async () => {
    const r = rig()
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    r.streams[0]!.fail(new Error('stream: status 401')); await tick()
    expect(r.ensure).toHaveBeenCalledTimes(2)
    c.stop()
  })

  it('a failing reply on rpc cuts the connection and reconnects from ensure', async () => {
    const r = rig()
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    const base = r.deps.post
    let fails = 1
    r.deps.post = async (u, h, b) => JSON.parse(b).t === 'res' && fails-- > 0 ? { status: 401, text: '' } : base(u, h, b)
    r.streams[0]!.push(req('d1', 'read', { agent: 'a' })); await tick()
    expect(r.ensure).toHaveBeenCalledTimes(2)
    expect(r.streams).toHaveLength(2)
    c.stop()
  })

  it('ends when the backoff sleep fails (the mod was unloaded) instead of spinning', async () => {
    const r = rig()
    r.deps.ensure = vi.fn(async (): Promise<Ensured> => { throw new Error('the plugin\'s environment is unloaded') })
    r.deps.sleep = vi.fn(async () => { throw new Error('the plugin\'s environment is unloaded') })
    const c = createBridgeClient(r.deps)
    await c.start() // resolves: the loop ended
    expect(r.deps.ensure).toHaveBeenCalledTimes(1)
    expect(r.deps.sleep).toHaveBeenCalledTimes(1)
    expect(r.posts).toEqual([])
  })

  it('missing: logs once and makes no requests, and stays stopped', async () => {
    const log = vi.fn()
    const r = rig({ log })
    r.setEnsure({ missing: true })
    const c = createBridgeClient(r.deps)
    await c.start(); await tick()
    expect(r.posts).toEqual([])
    expect(r.streams).toEqual([])
    expect(r.sleeps).toEqual([])
    expect(r.ensure).toHaveBeenCalledTimes(1)
    expect(log.mock.calls.filter(c => /not installed/.test(String(c[0])))).toHaveLength(1)
  })

  it('a bridge of another protocol major is treated as missing', async () => {
    const r = rig()
    const base = r.deps.post
    const seen: string[] = []
    r.deps.post = async (u, h, b) => {
      const m = JSON.parse(b)
      seen.push(m.op)
      if (m.op === 'hello') return { status: 200, text: JSON.stringify({ t: 'res', id: m.id, ok: false, error: { code: 'version', message: 'x', data: { speaks: [2] } } }) }
      return base(u, h, b)
    }
    const c = createBridgeClient(r.deps)
    await c.start()
    expect(seen).toEqual(['hello'])
    expect(r.streams).toEqual([])
  })
})

describe('answering the bridge', () => {
  const start = async (over?: Partial<BridgeDeps>) => {
    const r = rig(over)
    const c = createBridgeClient(r.deps)
    void c.start(); await tick()
    return { r, c }
  }

  it('read returns the box and the cursor', async () => {
    const { r, c } = await start()
    r.streams[0]!.push(req('d1', 'read', { agent: 'a' })); await tick()
    expect(replies(r)).toEqual([{ t: 'res', id: 'd1', ok: true, result: { text: 'typed', cursor: 5 } }])
    expect(r.posts.at(-1)!.url).toBe('http://127.0.0.1:4001/v1/rpc?client=claude-sess-1')
    c.stop()
  })

  it('ignores events and handles a request split across pieces and several in one piece', async () => {
    const { r, c } = await start()
    r.streams[0]!.push(JSON.stringify({ t: 'evt', ev: 'draft.changed', agent: 'a', data: {} }) + '\n'); await tick()
    expect(replies(r)).toEqual([])
    const line = req('d1', 'read', {})
    r.streams[0]!.push(line.slice(0, 10)); await tick()
    expect(replies(r)).toEqual([])
    r.streams[0]!.push(line.slice(10) + req('d2', 'read', {})); await tick()
    expect(replies(r).map(m => m.id)).toEqual(['d1', 'd2'])
    c.stop()
  })

  it('fill replaces the box and reports applied', async () => {
    const { r, c } = await start()
    r.streams[0]!.push(req('d1', 'fill', { agent: 'a', text: 'hello' })); await tick()
    expect(r.prompt.fill).toHaveBeenCalledWith({ text: 'hello', mode: 'replace' })
    expect(replies(r)[0]).toMatchObject({ ok: true, result: { applied: true } })
    c.stop()
  })

  it('a fill refused under a dialog is not applied, with the reason', async () => {
    const { r, c } = await start()
    r.prompt.fill.mockResolvedValueOnce({ isFilled: false, refusal: 'dialog' })
    r.streams[0]!.push(req('d1', 'fill', { agent: 'a', text: 'x' })); await tick()
    expect(replies(r)[0]).toMatchObject({ ok: true, result: { applied: false, reason: 'dialog' } })
    c.stop()
  })

  it('a fill refused by a hook (no cause) still says why', async () => {
    const { r, c } = await start()
    r.prompt.fill.mockResolvedValueOnce({ isFilled: false, refusal: undefined })
    r.streams[0]!.push(req('d1', 'fill', { agent: 'a', text: 'x' })); await tick()
    expect(replies(r)[0].result.applied).toBe(false)
    expect(replies(r)[0].result.reason).toBeTruthy()
    c.stop()
  })

  it('submit replies applied before its turn ends', async () => {
    const { r, c } = await start()
    r.streams[0]!.push(req('d1', 'submit', { agent: 'a', text: 'go' })); await tick()
    expect(r.prompt.submit).toHaveBeenCalledWith({ text: 'go' })
    expect(replies(r)[0]).toMatchObject({ ok: true, result: { applied: true } }) // the submit promise never resolves
    c.stop()
  })

  it('submits and steers a text that ends in an attachment block as it is: text, nothing else', async () => {
    const text = 'look at this\n\n[Attached files — read each with the Read tool]\n- /data/sessions/s1/attachments/0123456789abcdef0123456789abcdef.png (image/png, shot.png)'
    const { r, c } = await start()
    r.streams[0]!.push(req('d1', 'submit', { agent: 'a', text })); await tick()
    r.streams[0]!.push(req('d2', 'steer', { agent: 'a', text })); await tick()
    expect(r.prompt.submit).toHaveBeenNthCalledWith(1, { text })
    expect(r.prompt.submit).toHaveBeenNthCalledWith(2, { text, wait: false })
    expect(replies(r).map(x => x.result)).toEqual([{ applied: true }, { applied: true }])
    c.stop()
  })

  it('steer submits without waiting for idle, and a failing submit is only logged', async () => {
    const log = vi.fn()
    const { r, c } = await start({ log })
    r.prompt.submit.mockRejectedValueOnce(new Error('boom'))
    r.streams[0]!.push(req('d1', 'steer', { agent: 'a', text: 'skip docs' })); await tick()
    expect(r.prompt.submit).toHaveBeenCalledWith({ text: 'skip docs', wait: false })
    expect(replies(r)[0]).toMatchObject({ ok: true, result: { applied: true } })
    expect(log).toHaveBeenCalledWith(expect.stringContaining('boom'))
    c.stop()
  })

  it('tells onSubmit about a submit, not a steer, and a throwing onSubmit does not touch the submit', async () => {
    const onSubmit = vi.fn(() => { throw new Error('queue down') })
    const { r, c } = await start({ onSubmit })
    r.streams[0]!.push(req('d1', 'submit', { agent: 'a', text: 'go' }) + req('d2', 'steer', { agent: 'a', text: 'now' })); await tick()
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith('sess-1', 'go', expect.any(Promise))
    expect(replies(r)).toHaveLength(2)
    expect(replies(r).every(m => m.ok && m.result.applied)).toBe(true)
    c.stop()
  })

  it('submit without text sends what the box holds', async () => {
    const { r, c } = await start()
    r.streams[0]!.push(req('d1', 'submit', { agent: 'a' })); await tick()
    expect(r.prompt.submit).toHaveBeenCalledWith({ text: 'typed' })
    c.stop()
  })

  it('an op that throws answers with an error and keeps the stream', async () => {
    const { r, c } = await start()
    r.prompt.read.mockRejectedValueOnce(new Error('nope'))
    r.streams[0]!.push(req('d1', 'read', {}) + req('d2', 'bogus', {})); await tick()
    expect(replies(r).map(m => m.ok)).toEqual([false, false])
    expect(replies(r)[0].error.code).toBe('unavailable')
    expect(r.streams).toHaveLength(1)
    c.stop()
  })
})

describe('rpc and version (ask key delivery)', () => {
  it('reports the hello version and calls ops over the live connection; neither once stopped', async () => {
    const r = rig()
    const base = r.deps.post
    r.deps.post = async (url, headers, body) => {
      const m = JSON.parse(body)
      if (m.op === 'hello') { r.posts.push({ url, headers, msg: m }); return { status: 200, text: JSON.stringify({ t: 'res', id: m.id, ok: true, result: { version: { major: 1, minor: 1 }, session: 'x' } }) } }
      return base(url, headers, body)
    }
    const c = createBridgeClient(r.deps)
    expect(c.version()).toBeUndefined()
    await expect(c.rpc('agent.keys', {})).rejects.toThrow('not connected')
    void c.start(); await tick()
    expect(c.version()).toEqual({ major: 1, minor: 1 })
    await expect(c.rpc('agent.keys', { agent: 'a', keys: [] })).resolves.toMatchObject({ ok: true })
    expect(ops(r)).toContain('agent.keys')
    c.stop()
    expect(c.version()).toBeUndefined()
  })
})

describe('slash commands (composer-controls D6)', () => {
  const NAMES = ['compact', 'effort', 'opsx:propose']
  const cmdRig = (over: Partial<BridgeDeps> = {}) => {
    const run = vi.fn(async (_a: { command: string; args: string }) => ({ text: '' }))
    const onSubmit = vi.fn()
    const r = rig({ command: { names: async () => NAMES, run }, onSubmit, ...over })
    return { r, run, onSubmit }
  }
  async function startAndSend(r: Rig, op: string, text: string) {
    const c = createBridgeClient(r.deps)
    void c.start()
    await tick()
    r.streams[0]!.push(req('c1', op, { text }))
    await tick()
    return c
  }
  const answer = (r: Rig) => replies(r).find(m => m.id === 'c1')?.result

  it('runs a known command with arguments through command.run, not prompt.submit, and replies applied', async () => {
    const { r, run, onSubmit } = cmdRig()
    await startAndSend(r, 'submit', '/compact keep the plan')
    expect(run).toHaveBeenCalledWith({ command: 'compact', args: 'keep the plan' })
    expect(r.prompt.submit).not.toHaveBeenCalled()
    expect(answer(r)).toEqual({ applied: true })
    expect(onSubmit).toHaveBeenCalledWith('sess-1', '/compact keep the plan', expect.anything())
  })

  it('runs a command without arguments with empty args, and keeps a multi-line argument whole', async () => {
    const a = cmdRig()
    await startAndSend(a.r, 'submit', '/compact')
    expect(a.run).toHaveBeenCalledWith({ command: 'compact', args: '' })
    const b = cmdRig()
    await startAndSend(b.r, 'submit', '/compact keep\nthe plan\n\nand more')
    expect(b.run).toHaveBeenCalledWith({ command: 'compact', args: 'keep\nthe plan\n\nand more' })
    const c = cmdRig()
    await startAndSend(c.r, 'submit', '/opsx:propose add a thing')
    expect(c.run).toHaveBeenCalledWith({ command: 'opsx:propose', args: 'add a thing' })
  })

  it('refuses an unknown command: not applied, nothing sent', async () => {
    const { r, run, onSubmit } = cmdRig()
    await startAndSend(r, 'submit', '/nosuch thing')
    expect(answer(r)).toEqual({ applied: false, reason: 'unknown command /nosuch' })
    expect(run).not.toHaveBeenCalled()
    expect(r.prompt.submit).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('refuses text that starts with / but is not a command (/usr/bin/foo)', async () => {
    const { r, run } = cmdRig()
    await startAndSend(r, 'submit', '/usr/bin/foo --x')
    expect(answer(r)).toEqual({ applied: false, reason: 'starts with / but is not a command' })
    expect(run).not.toHaveBeenCalled()
    expect(r.prompt.submit).not.toHaveBeenCalled()
  })

  it('treats a steer as a submit', async () => {
    const { r, run, onSubmit } = cmdRig()
    await startAndSend(r, 'steer', '/effort high')
    expect(run).toHaveBeenCalledWith({ command: 'effort', args: 'high' })
    expect(r.prompt.submit).not.toHaveBeenCalled()
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('reports the run to the queue client: waiting while it runs, entered when command.run resolves', async () => {
    let done!: () => void
    const run = vi.fn(() => new Promise<unknown>(res => { done = () => res({}) }))
    const seen: Promise<unknown>[] = []
    const r = rig({ command: { names: async () => NAMES, run }, onSubmit: (_s, _t, p) => { seen.push(p) } })
    await startAndSend(r, 'submit', '/effort high')
    let settled = false
    void seen[0]!.then(() => { settled = true })
    await tick()
    expect(settled).toBe(false)
    done()
    await tick()
    expect(settled).toBe(true)
  })

  it('a failing run is only logged, and plain text still goes to prompt.submit', async () => {
    const run = vi.fn(async () => { throw new Error('rejected') })
    const r = rig({ command: { names: async () => NAMES, run } })
    await startAndSend(r, 'submit', '/compact')
    expect(answer(r)).toEqual({ applied: true })
    const r2 = cmdRig()
    await startAndSend(r2.r, 'submit', 'plain text')
    expect(r2.r.prompt.submit).toHaveBeenCalledWith({ text: 'plain text' })
  })

  it('without the command dep a leading slash goes to prompt.submit as before', async () => {
    const r = rig()
    await startAndSend(r, 'submit', '/compact')
    expect(r.prompt.submit).toHaveBeenCalled()
  })
})
