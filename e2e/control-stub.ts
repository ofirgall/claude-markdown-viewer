// A stand-in for the mod's control channel (composer-controls D1, design "Wire details (apply)"), for the e2e specs: it holds
// `GET /control/wait?session=<id>` on the scratch daemon's ingest socket, pushes `POST /controls` states and `POST /commands`, and
// answers each relayed request through `POST /control/<id>/result`, as a test scripts it (delays, errors, step-by-step mode events).
import http from 'node:http'
import path from 'node:path'
import { CYCLE, type CommandEntry, type ControlErrorCode, type ControlRelay, type ControlsState, type Mode } from '../src/shared/controls-protocol'
import { socketPost, type DaemonHandle } from './daemon'

export type Answer =
  | { ok: true; result: 'stopped' | 'not-running' | 'idle' | 'done' | 'queued' | 'listed' }
  | { ok: false; code: ControlErrorCode; message?: string }
/** A test's handler: an answer (sent with the stub's state), a promise of one, or undefined to let the default behaviour answer. */
export type Handler = (r: ControlRelay, stub: ControlStub) => Answer | Promise<Answer> | undefined | null | 'silent'

export const baseState = (over: Partial<ControlsState> = {}): ControlsState => ({
  rev: 1, status: 'idle', turn: false,
  mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' },
  model: { value: 'opus', id: 'claude-opus-5-5', options: ['default', 'sonnet', 'opus', 'haiku', 'sonnet[1m]'], locked: false },
  effort: { value: 'high', levels: ['low', 'medium', 'high', 'xhigh', 'max'], source: 'settings' },
  thinking: { value: true, locked: false },
  cwd: '/tmp/cc-stub-workspace',
  ...over,
})

export interface ControlStub {
  readonly session: string
  /** every request relayed to the stub, in order */
  readonly requests: ControlRelay[]
  readonly connected: boolean
  /** the state the stub reports (its last push) */
  readonly state: ControlsState
  /** the modes the session's Shift+Tab cycle really has (default: CYCLE without bypass) */
  cycle: Mode[]
  /** ms between two mode steps (each a pushed state, as each key press is) */
  stepMs: number
  /** ms before any answer */
  delayMs: number
  /** open the wait stream (and push the current state); resolves once the daemon answered 200 */
  connect(): Promise<void>
  /** end the wait stream, as the mod ending */
  disconnect(): Promise<void>
  /** change the state (rev + 1) and push it */
  push(over?: Partial<ControlsState> | ((s: ControlsState) => Partial<ControlsState>)): Promise<void>
  commands(list: CommandEntry[]): Promise<void>
  /** script the answers: the handler is asked first for every request */
  handle(fn: Handler | undefined): void
  /** the next request (any op, or of `op`) answers this error */
  failNext(code: ControlErrorCode, message?: string, op?: ControlRelay['op']): void
  /** resolves with the n-th request (0-based) of `op`, once it arrived */
  waitRequest(op?: ControlRelay['op'], n?: number, ms?: number): Promise<ControlRelay>
  /** answer a request by hand (with the current state) */
  answer(id: string, a: Answer): Promise<void>
  /** a queued effort applies (Claude became idle) */
  applyEffort(): Promise<void>
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

export function createControlStub(d: DaemonHandle, session: string, initial: Partial<ControlsState> = {}): ControlStub {
  const sock = path.join(d.runDir, 'ingest.sock')
  let state = baseState(initial)
  let req: http.ClientRequest | undefined
  let open = false
  let handler: Handler | undefined
  const fails: { code: ControlErrorCode; message?: string; op?: ControlRelay['op'] }[] = []
  const requests: ControlRelay[] = []
  const waiters: (() => void)[] = []

  const post = async (p: string, body: object) => {
    const r = await socketPost(sock, p, body)
    if (r.status !== 200) throw new Error(`${p}: ${r.status} ${JSON.stringify(r.body)}`)
    return r.body
  }
  const pushState = () => post('/controls', { session, state })
  const setState = async (over: Partial<ControlsState>) => { state = { ...state, ...over, rev: state.rev + 1 }; await pushState() }

  const answer = async (id: string, a: Answer) => {
    await post(`/control/${id}/result`, a.ok ? { session, ok: true, result: a.result, state } : { session, ok: false, error: { code: a.code, message: a.message ?? a.code }, state })
  }

  /** what a mod would do by default */
  async function byDefault(r: ControlRelay): Promise<Answer> {
    const v = r.args.value
    switch (r.op) {
      case 'stop':
        return { ok: true, result: state.turn ? 'stopped' : 'idle' }
      case 'stop-agent': // (subagent-view D8) a test that wants the agent's status to change pushes it through e2e/agent-stub.ts
        return { ok: true, result: 'stopped' }
      case 'commands':
        return { ok: true, result: 'listed' }
      case 'model':
        if (state.model.locked) return { ok: false, code: 'locked', message: 'locked by policy' }
        if (!state.model.options.includes(String(v))) return { ok: false, code: 'bad_value', message: `${String(v)} is not an option` }
        await setState({ model: { ...state.model, value: String(v), id: `claude-${String(v).replace(/\W+/g, '-')}-5-5` } })
        return { ok: true, result: 'done' }
      case 'effort':
        if (!state.effort.levels.includes(String(v))) return { ok: false, code: 'bad_value', message: `${String(v)} is not a level` }
        if (state.status !== 'idle') { await setState({ effort: { ...state.effort, pending: String(v) } }); return { ok: true, result: 'queued' } }
        await setState({ effort: { value: String(v), levels: state.effort.levels, source: state.effort.source } })
        return { ok: true, result: 'done' }
      case 'thinking':
        if (!state.thinking) return { ok: false, code: 'unsupported', message: 'no thinking row' }
        if (state.thinking.locked) return { ok: false, code: 'locked', message: 'locked by policy' }
        await setState({ thinking: { value: !!v, locked: false } })
        return { ok: true, result: 'done' }
      case 'mode': {
        const to = v as Mode
        if (state.status === 'waiting') return { ok: false, code: 'busy', message: 'a dialog is open' }
        const start = state.mode.value
        // one press at a time, each a pushed state, until the target or back at the start
        for (let i = 0; i < 6; i++) {
          const at = stub.cycle.indexOf(state.mode.value)
          const next = stub.cycle[(at + 1) % stub.cycle.length]!
          await sleep(stub.stepMs)
          const offered = state.mode.offered.includes(next) ? state.mode.offered : [...state.mode.offered, next]
          await setState({ mode: { ...state.mode, value: next, offered } })
          if (next === to) return { ok: true, result: 'done' }
          if (next === start) break
        }
        return { ok: false, code: 'mode_unavailable', message: `${to} is not in this session's cycle` }
      }
    }
  }

  async function onRequest(r: ControlRelay) {
    requests.push(r)
    for (const w of waiters.splice(0)) w()
    if (stub.delayMs) await sleep(stub.delayMs)
    const fi = fails.findIndex(f => !f.op || f.op === r.op)
    if (fi >= 0) { const f = fails.splice(fi, 1)[0]!; return answer(r.id, { ok: false, code: f.code, message: f.message }) }
    const h = handler?.(r, stub)
    if (h === 'silent') return
    const a = (h ? await h : undefined) ?? (await byDefault(r))
    await answer(r.id, a)
  }

  const stub: ControlStub = {
    session,
    requests,
    get connected() { return open },
    get state() { return state },
    cycle: CYCLE.filter(m => m !== 'bypassPermissions'),
    stepMs: 60,
    delayMs: 0,
    async connect() {
      if (open) return
      await new Promise<void>((resolve, reject) => {
        const r = http.get({ socketPath: sock, path: `/control/wait?session=${encodeURIComponent(session)}` }, res => {
          if (res.statusCode !== 200) { reject(new Error(`control/wait: ${res.statusCode}`)); return }
          open = true
          resolve()
          let buf = ''
          res.setEncoding('utf8')
          res.on('data', c => {
            buf += c
            for (let i = buf.indexOf('\n'); i >= 0; i = buf.indexOf('\n')) {
              const line = buf.slice(0, i).trim()
              buf = buf.slice(i + 1)
              if (line) void onRequest(JSON.parse(line) as ControlRelay).catch(() => {})
            }
          })
          res.on('close', () => { if (req === r) open = false })
        })
        r.on('error', e => { if (!open) reject(e); open = false })
        req = r
      })
      state = { ...state, rev: state.rev + 1 }
      await pushState()
    },
    async disconnect() {
      const r = req
      req = undefined
      open = false
      r?.destroy()
      await sleep(50)
    },
    async push(over = {}) { await setState(typeof over === 'function' ? over(state) : over) },
    async commands(list) { await post('/commands', { session, commands: list }) },
    handle(fn) { handler = fn },
    failNext(code, message, op) { fails.push({ code, message, op }) },
    async waitRequest(op, n = 0, ms = 5000) {
      const t0 = Date.now()
      for (;;) {
        const l = requests.filter(r => !op || r.op === op)
        if (l.length > n) return l[n]!
        if (Date.now() - t0 > ms) throw new Error(`no ${op ?? ''} request #${n} within ${ms} ms (got ${requests.map(r => r.op).join(',')})`)
        await new Promise<void>(r => { waiters.push(r); setTimeout(r, 50) })
      }
    },
    answer,
    async applyEffort() {
      const p = state.effort.pending
      await setState({ effort: { value: p ?? state.effort.value, levels: state.effort.levels, source: 'turn' } })
    },
  }
  return stub
}
