// One composer's nvim (composer-nvim D2, D5–D7): setup, input items in order, the barrier, and state for the page.
//
//   startSession(opts) -> { pid, input, state, close }
//
// One job runs at a time (an input, or a look at what changed by itself), so an answer matches its input. While nvim waits
// for a key it runs no calls, so then the state is what the screen shows plus what nvim told on the way there.
// The log gets starts, exits and errors only: never keys or text.
import type { NvimAnswer, NvimEvent, NvimInput, NvimItem, NvimStart, NvimState } from '../shared/nvim-protocol.ts'
import { NvimError, startNvim, type ExitInfo, type Nvim } from './nvim-process.ts'
import { Screen, modeOf } from './nvim-screen.ts'
import { SETUP_LUA } from './nvim-setup.ts'

/** nvim's screen keeps a terminal's height, so floats and pagers have room; only the prompt's grid follows the text */
const UI_ROWS = 40
const SETUP_TIMEOUT_MS = 10_000
/** a prompt at start (a config's confirm) is dismissed after this */
const START_PROMPT_MS = 1500
const COALESCE_MS = 15
const PASTE_CHUNK = 32 * 1024
const INPUT_CHUNK = 4000
/** answers kept for a repeated seq */
const KEPT = 16

type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
export type SessionEvent = Without<NvimEvent, 'id'>

export interface SessionOptions {
  command: string
  cwd: string
  runDir: string
  start: NvimStart
  onEvent: (e: SessionEvent) => void
  log?: (line: string) => void
  env?: NodeJS.ProcessEnv
}

export interface Session {
  readonly pid: number
  input(input: Omit<NvimInput, 'save'>): Promise<NvimAnswer>
  state(): Promise<NvimState>
  close(): Promise<void>
}

/** What the Lua tells: rows and bytes are 0-based. */
interface Told { text: string; row: number; col: number; vrow?: number; vcol?: number; rec: string }
/** changed lines: where, how many went, what is there now */
interface Pre extends Omit<Told, 'text'> { splice?: [number, number, string[]] }
interface Snap extends Told { selected?: string; win: unknown; total: number; above: number; alt: NvimState['alt']; timeout: number }
interface Mode { mode: string; blocking: boolean }

/** waits for a key, a mapping's next key, or an answer to a prompt: a deferred call would wait with it */
const stuck = (m: Mode) => m.blocking || m.mode[0] === 'r'
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

let segmenter: Intl.Segmenter | undefined

/** Cursor and selection as UTF-16 offsets; nvim counts bytes. */
function offsets(t: Told, mode: NvimState['mode']): Pick<NvimState, 'cursor' | 'selection'> {
  const lines = t.text.split('\n')
  const starts = [0]
  for (const l of lines) starts.push(starts.at(-1)! + l.length + 1)
  const at = (row: number, col: number) => {
    const r = Math.max(0, Math.min(row, lines.length - 1))
    return starts[r]! + Buffer.from(lines[r]!).subarray(0, Math.max(0, col)).toString().length
  }
  const cursor = at(t.row, t.col)
  if (t.vrow === undefined || !(mode.startsWith('visual') || mode === 'select')) return { cursor, selection: null }
  if (mode === 'visual-line') {
    const [a, b] = t.vrow < t.row ? [t.vrow, t.row] : [t.row, t.vrow]
    return { cursor, selection: { from: starts[a]!, to: starts[b]! + (lines[b]?.length ?? 0) } }
  }
  const other = at(t.vrow, t.vcol ?? 0)
  const from = Math.min(cursor, other), last = Math.max(cursor, other)
  const char = (segmenter ??= new Intl.Segmenter()).segment(t.text.slice(last, last + 64))[Symbol.iterator]().next().value
  return { cursor, selection: { from, to: last + (char?.segment.length ?? 0) } }
}

/** text for nvim_input */
const asKeys = (s: string) => s.replaceAll('<', '<lt>').replace(/\r\n?|\n/g, '<CR>')

/** Pieces of at most `size`, none ending inside a `<…>` name. */
function keyPieces(keys: string, size: number): string[] {
  const out: string[] = []
  while (keys.length > size) {
    let end = size
    const open = keys.lastIndexOf('<', end - 1)
    if (open > 0 && keys.indexOf('>', open) >= end) end = open
    if ((keys.charCodeAt(end - 1) & 0xfc00) === 0xd800) end--
    out.push(keys.slice(0, end))
    keys = keys.slice(end)
  }
  return keys ? [...out, keys] : out
}

function chunksOf(s: string, size: number): string[] {
  const out: string[] = []
  for (let i = 0; i < s.length;) {
    let end = Math.min(s.length, i + size)
    // not inside a surrogate pair
    if (end < s.length && (s.charCodeAt(end - 1) & 0xfc00) === 0xd800) end--
    out.push(s.slice(i, end))
    i = end
  }
  return out
}

export async function startSession(opts: SessionOptions): Promise<Session> {
  const session = new NvimSession(opts)
  await session.start()
  return session
}

class NvimSession implements Session {
  private nvim!: Nvim
  private screen = new Screen()
  private opts: SessionOptions
  private cols: number
  private maxRows: number
  private told: Snap
  /** line changes told since the last snapshot, not yet put into its text */
  private splices: NonNullable<Pre['splice']>[] = []
  private grids = new Map<number, number>()
  /** the prompt's grid as last asked for */
  private sized: { win: number; cols: number; rows: number } | null = null
  private mode: Mode = { mode: 'n', blocking: false }
  private rev = 0
  private last = ''
  private lastState!: NvimState
  private queue: Promise<unknown> = Promise.resolve()
  private answers = new Map<number, Promise<NvimAnswer>>()
  private inputs = 0
  private leave = false
  private write = false
  /** something was drawn since the last snapshot */
  private dirty = false
  private timer: NodeJS.Timeout | undefined
  private closing = false
  private exit?: ExitInfo
  /** nvim told us it was exiting, not because of a signal */
  private quit = false
  /** the cursor is still where setup put it, at the end */
  private fresh = true
  private ready?: (error?: string) => void
  private live = false

  constructor(opts: SessionOptions) {
    this.opts = opts
    this.cols = opts.start.cols
    this.maxRows = opts.start.maxRows
    this.told = { text: opts.start.text, row: 0, col: 0, rec: '', win: 0, total: 1, above: 0, alt: { normal: [], insert: [], visual: [] }, timeout: 1000 }
  }

  get pid(): number { return this.nvim.pid }
  private get uiRows(): number { return Math.max(UI_ROWS, this.maxRows + 2) }

  async start(): Promise<void> {
    const { command, cwd, runDir, log, env } = this.opts
    // before a `--`, where the command has one
    const flag = ' --cmd "let g:mdp_composer=1"'
    const dash = /\s--(\s|$)/.exec(command)
    this.nvim = await startNvim({
      command: dash ? command.slice(0, dash.index) + flag + command.slice(dash.index) : command + flag,
      cwd, runDir, log, env, cols: this.cols, rows: this.uiRows,
      onNotification: (m, a) => this.note(m, a),
    })
    this.nvim.onExit(info => this.exited(info))
    try {
      await this.setup()
      await this.look()
    } catch (e) {
      this.closing = true
      await this.nvim.close()
      log?.(`mdp nvim: setup failed pid=${this.nvim.pid}`)
      throw e
    }
    this.live = true
    if (this.dirty) this.later()
  }

  private async setup(): Promise<void> {
    let done = false, error: string | undefined
    this.ready = e => { done = true; error = e }
    const began = Date.now()
    const call = this.lua(SETUP_LUA, this.opts.start.text.replace(/\r\n?/g, '\n'))
    let failed: Error | undefined
    call.catch((e: Error) => { failed = e })
    let blockedSince = 0
    while (!done) {
      if (failed) throw failed
      if (Date.now() - began > SETUP_TIMEOUT_MS) throw new NvimError('timeout', 'nvim did not finish starting')
      await sleep(5)
      if (done || Date.now() - began < 200) continue
      const m = await this.nvim.requestWithin<Mode>(SETUP_TIMEOUT_MS, 'nvim_get_mode')
      if (!stuck(m)) blockedSince = 0
      else if (!blockedSince) blockedSince = Date.now()
      else if (Date.now() - blockedSince > START_PROMPT_MS) { blockedSince = 0; await this.nvim.request('nvim_input', '<CR>') }
    }
    if (error) throw new NvimError('rpc', error)
    await call
  }

  private lua<R = unknown>(code: string, ...args: unknown[]): Promise<R> { return this.nvim.request<R>('nvim_exec_lua', code, args) }
  private call<R = unknown>(name: string, ...args: unknown[]): Promise<R> { return this.lua<R>(`return __mdp.${name}(...)`, ...args) }

  private note(method: string, args: unknown[]): void {
    switch (method) {
      case 'redraw': {
        for (const e of args as unknown[][]) {
          if (e[0] === 'win_pos') for (const [grid, win] of e.slice(1) as [number, { id: number }][]) this.grids.set(win.id, grid)
          // these alone come with every redraw we ask for
          if (e[0] !== 'flush' && e[0] !== 'grid_cursor_goto') this.dirty = true
        }
        const before = this.screen.flushed
        this.screen.apply(args)
        if (this.screen.flushed > before && this.dirty) this.later()
        break
      }
      // the snapshot that follows has it all
      case 'mdp_mark': this.dirty = false; this.splices = []; break
      case 'mdp_pre': {
        const { splice, ...place } = args[0] as Pre
        if (splice) this.splices.push(splice)
        Object.assign(this.told, { vrow: undefined, vcol: undefined, selected: undefined }, place)
        break
      }
      case 'mdp_ready': this.ready?.(args[0] as string | undefined ?? undefined); break
      case 'mdp_leave': this.leave = true; this.later(); break
      case 'mdp_write': this.write = true; this.later(); break
      case 'mdp_bye': {
        const bye = args[0] as { info?: Told; dying: number }
        if (bye.info) { this.splices = []; Object.assign(this.told, { vrow: undefined, vcol: undefined }, bye.info) }
        this.quit = !bye.dying
        break
      }
    }
  }

  /** A look at what changed with no input running, after a short wait so that a burst makes one. */
  private later(): void {
    if (!this.live || this.inputs || this.timer || this.closing || this.exit) return
    this.timer = setTimeout(() => {
      this.timer = undefined
      void this.run(async () => {
        if (this.closing || this.exit || this.inputs) return
        const before = this.last
        const state = await this.look()
        if (this.last !== before || this.leave || this.write) this.opts.onEvent({ type: 'state', state, ...this.flags() })
      }).catch(() => {})
    }, COALESCE_MS)
    this.timer.unref()
  }

  private flags(): { leave?: true; write?: true } {
    const out = { ...(this.leave && { leave: true as const }), ...(this.write && { write: true as const }) }
    this.leave = this.write = false
    return out
  }

  private run<T>(job: () => Promise<T>): Promise<T> {
    const next = this.queue.then(job)
    this.queue = next.catch(() => {})
    return next
  }

  private async getMode(): Promise<Mode> { return this.mode = await this.nvim.request<Mode>('nvim_get_mode') }

  /** The barrier, then the state: a snapshot, or what is known while nvim waits for a key. */
  private async look(): Promise<NvimState> {
    const m = await this.getMode()
    if (!stuck(m)) await this.snapshot()
    return this.compose()
  }

  private async snapshot(): Promise<void> {
    // a second round when the grid had to change
    let resized = false
    for (let round = 0; round < 3; round++) {
      const s = await this.call<Snap>('snap', this.sized?.rows ?? 0, resized)
      s.win = typeof s.win === 'number' ? s.win : (s.win as { id: number }).id
      this.told = s
      const win = s.win as number, grid = this.grids.get(win)
      this.screen.setPrompt(win)
      const rows = Math.max(1, Math.min(s.total, this.maxRows))
      if (grid === undefined || (this.sized?.win === win && this.sized.cols === this.cols && this.sized.rows === rows)) return
      await this.nvim.request('nvim_ui_try_resize_grid', grid, this.cols, rows)
      this.sized = { win, cols: this.cols, rows }
      resized = true
    }
  }

  private compose(): NvimState {
    if (this.splices.length) {
      const lines = this.told.text.split('\n')
      for (const [at, gone, now] of this.splices) lines.splice(at, gone, ...now)
      this.told.text = lines.join('\n')
      this.splices = []
    }
    const t = this.told, { mode, blocking } = this.mode
    const view = this.screen.view({ mode, recording: t.rec, scroll: { top: t.above, total: t.total } })
    const selected = modeOf(mode) === 'visual-block' ? t.selected : undefined
    const state: NvimState = { rev: 0, text: t.text, ...offsets(t, modeOf(mode)), ...(selected !== undefined && { selected }), ...view, blocking, alt: t.alt }
    this.last = JSON.stringify(state)
    state.rev = ++this.rev
    return this.lastState = state
  }

  input(input: Omit<NvimInput, 'save'>): Promise<NvimAnswer> {
    const kept = this.answers.get(input.seq)
    if (kept) return kept
    // older than what is kept: nothing is applied again
    if (input.seq <= Math.max(0, ...this.answers.keys())) return this.state().then(state => ({ seq: input.seq, state }))
    this.inputs++
    const answer = this.run(async (): Promise<NvimAnswer> => {
      try {
        // nvim seldom says msg_clear: messages go when the person starts something else
        if (input.seq > 1 && this.mode.mode === 'n' && !this.mode.blocking && input.items.some(i => i.t === 'key')) this.screen.clearMessages()
        await this.apply(input.items)
        const state = await this.look()
        return { seq: input.seq, state, ...this.flags() }
      } catch (e) {
        // `:qa` in this input: the text nvim left with still reaches the page
        if (!(e instanceof NvimError && e.code === 'exited')) throw e
        await new Promise<void>(r => this.nvim.onExit(() => r()))
        if (!this.left) throw e
        this.leave = true
        return { seq: input.seq, state: this.compose(), ...this.flags() }
      } finally {
        this.inputs--
        if (this.dirty || this.leave || this.write) this.later()
      }
    })
    this.answers.set(input.seq, answer)
    if (this.answers.size > KEPT) this.answers.delete(this.answers.keys().next().value!)
    return answer
  }

  state(): Promise<NvimState> {
    return this.run(async () => this.exit ? { ...this.lastState, rev: ++this.rev } : this.look())
  }

  private async keys(keys: string): Promise<void> {
    // in pieces with a wait between: fed more at once, nvim 0.12 stops taking input for good
    for (const piece of keyPieces(keys, INPUT_CHUNK)) {
      let rest = Buffer.from(piece), refused = 0
      while (rest.length) {
        const taken = await this.nvim.request<number>('nvim_input', rest.toString())
        rest = rest.subarray(taken)
        refused = taken ? 0 : refused + 1
        if (refused > 500) throw new NvimError('timeout', 'nvim takes no more input')
        if (rest.length) { await this.getMode(); if (!taken) await sleep(2) }
      }
      if (keys.length > INPUT_CHUNK) await this.getMode()
    }
  }

  /** The mode once nvim can take a call: a mapping's wait is given its time, a key wait is dropped when `drop`. */
  private async free(drop: boolean): Promise<Mode> {
    let m = await this.getMode()
    const until = Date.now() + Math.min(this.told.timeout, 3000) + 50
    while (stuck(m) && m.mode[0] !== 'r' && Date.now() < until) { await sleep(10); m = await this.getMode() }
    for (let i = 0; drop && stuck(m) && i < 3; i++) {
      await this.keys('<Esc>')
      m = await this.getMode()
    }
    return m
  }

  private async apply(items: NvimItem[]): Promise<void> {
    let pending = ''
    const flush = async () => { const k = pending; pending = ''; if (k) await this.keys(k) }
    for (const item of items) {
      if (item.t === 'key') { pending += item.keys; this.fresh = false; continue }
      await flush()
      switch (item.t) {
        case 'text': {
          this.fresh = false
          const m = await this.getMode()
          // the character `f` or `r` waits for
          if (stuck(m)) await this.keys(asKeys(item.text))
          else if (/^[iRcsS\x13t]/.test(m.mode)) await this.call('type', item.text)
          break
        }
        case 'paste': {
          this.fresh = false
          if (!item.text) break
          await this.free(true)
          const parts = chunksOf(item.text.replace(/\r\n?/g, '\n'), PASTE_CHUNK)
          for (const [i, part] of parts.entries()) {
            const phase = parts.length === 1 ? -1 : i === 0 ? 1 : i === parts.length - 1 ? 3 : 2
            if (!await this.nvim.request('nvim_paste', part, false, phase)) break
          }
          break
        }
        case 'replace': {
          const m = await this.free(false)
          if (!stuck(m) && /^[iR]/.test(m.mode)) await this.call('replace', item.from, item.to, item.text)
          break
        }
        case 'set': {
          let m = await this.free(true)
          if (m.mode.startsWith('no')) { await this.keys('<Esc>'); m = await this.getMode() }
          if (!stuck(m)) await this.call('set', item.text.replace(/\r\n?/g, '\n'))
          break
        }
        case 'mouse': {
          this.fresh = false
          const grid = this.grids.get(this.told.win as number)
          if (grid !== undefined) await this.nvim.request('nvim_input_mouse', item.button, item.action, item.mods, grid, item.row, item.cell)
          // nvim loses a drag that arrives before it has seen the press
          await this.getMode()
          break
        }
        case 'resize': {
          this.cols = item.cols
          this.maxRows = item.maxRows
          this.sized = null
          // deferred: while nvim waits for a key it is only sent
          if (stuck(await this.getMode())) this.nvim.notify('nvim_ui_try_resize', this.cols, this.uiRows)
          else await this.nvim.request('nvim_ui_try_resize', this.cols, this.uiRows)
          break
        }
        case 'enter': {
          if (!stuck(await this.getMode())) await this.call('enter', this.fresh)
          break
        }
      }
    }
    await flush()
  }

  private get left(): boolean { return !this.closing && !!this.exit && (this.quit || this.exit.code === 0) }

  private exited(info: ExitInfo): void {
    this.exit = info
    clearTimeout(this.timer)
    if (this.closing || !this.live) return
    const how = info.signal ?? `code ${info.code}`
    // after an input that is running, so its answer comes first
    void this.run(async () => {
      this.opts.onEvent({
        type: 'exit', left: this.left,
        message: this.left ? 'nvim was quit' : `nvim exited (${how})${info.stderr ? `: ${info.stderr.trim().slice(-500)}` : ''}`,
      })
    })
  }

  close(): Promise<void> {
    this.closing = true
    clearTimeout(this.timer)
    return this.nvim.close()
  }
}
