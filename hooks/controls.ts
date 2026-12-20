// The session's controls on the mod's side (composer-controls D3, D4, D5, D8): builds `ControlsState` from the engine,
// pushes it to the daemon when something changes (debounced to 100 ms), and answers the daemon's relayed requests: Stop,
// the permission mode, the model, the effort level and thinking, and the command list. Pure: the engine is a small
// interface that register.tsx fills from `$`, so everything runs under test with fakes.
import {
  CYCLE, isMode, modePathAllowed, needsConfirm,
  type CommandEntry, type ControlErrorCode, type ControlRelay, type ControlsState, type Mode, type Status,
} from '../src/shared/controls-protocol'
import type { ControlReply } from './control-client'
import type { ModeKeys } from './mode-keys'

/** the levels `ModelEffort` names, as `/effort <level>` takes them */
export const EFFORT_LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'] as const
/** state pushes are coalesced inside this window (D5) */
export const PUSH_DEBOUNCE_MS = 100
/** a push the engine refused (right after an interrupt it briefly does) is tried again after these */
export const PUSH_RETRY_MS = [500, 1500, 4000] as const
/** commands whose run changes what the controls show (D5): typed in the terminal, they push the state */
const STATE_COMMANDS = new Set(['model', 'effort', 'fast', 'plan', 'config'])

export interface ConfigRowLike { key: string; value: unknown; options?: readonly string[]; isLocked: boolean }
export interface CommandInfoLike { name: string; description: string; source: CommandEntry['source']; plugin?: string }

/** What the controls read and do in the engine (register.tsx maps `$` onto this). */
export interface ControlsEngine {
  sessionInfo(): Promise<{ status: Status; waitingFor?: string }>
  model(): Promise<string>
  cwd(): Promise<string>
  /** `$.state.get({plugin:'engine', key:'mode'})` */
  mode(): Promise<string | undefined>
  configList(): Promise<ConfigRowLike[]>
  configSet(a: { key: string; value: string | boolean }): Promise<{ value?: unknown; deny?: string }>
  commandRun(a: { command: string; args?: string }): Promise<unknown>
  commandList(): Promise<CommandInfoLike[]>
  abort(turnId: string): Promise<void>
  /** `$.agent.list()`: the agents of this session and where each stands (stop-agent, subagent-view D8) */
  agentList(): Promise<{ id: string; status: string }[]>
  /** `$.tool.call({ tool: 'TaskStop', task_id })`: the flat input; resolves `{ deny }` on a refusal, rejects when the tool cannot run */
  taskStop(taskId: string): Promise<{ deny?: string } | undefined>
  /** `$.settings.read()`, the merge */
  settings(): Promise<Record<string, unknown>>
}

export interface ControlsDeps {
  engine: ControlsEngine
  keys: ModeKeys
  /** the session the mod is bound to now */
  session: () => string
  /** `POST /controls` and `POST /commands` (control-client.ts); resolve whether the daemon took it */
  reportState: (session: string, state: ControlsState) => Promise<boolean>
  reportCommands: (session: string, commands: CommandEntry[]) => Promise<boolean>
  /** run `f` after `ms`; returns the cancel */
  after: (f: () => void, ms: number) => () => void
  /** the mod's agent table (agent-push.ts): how an id is held, and a refresh after a stop; absent: no agent is tracked */
  agents?: { tracked(id: string): 'runs' | 'status-only' | undefined; afterStop(id: string): Promise<void> }
  /** Stop ended the turn: close the session's asks too, as turn.complete will (spike 1.1, belt and braces) */
  closeAsks?: (session: string) => void
  log: (line: string) => void
}

class ControlFail extends Error {
  constructor(public code: ControlErrorCode, message: string) { super(message) }
}
const fail = (code: ControlErrorCode, message: string): never => { throw new ControlFail(code, message) }

export function createControls(deps: ControlsDeps) {
  const { engine } = deps
  const log = (line: string) => deps.log(`controls: ${line}`)

  let rev = 0
  /** the main loop's running turn (a background agent's turn never sets it) */
  let mainTurn: string | undefined
  /** the effort the last main turn step reported, or the level a queued `/effort` applied */
  let effort: { value: string | number; source: 'turn' | 'settings' } | undefined
  let pending: string | undefined
  let effortSeq = 0
  /** modes the cycle is known to hold in this session: default, acceptEdits and plan, plus any seen (D4) */
  const offered = new Set<Mode>(['default', 'acceptEdits', 'plan'])
  let lastMode: Mode | undefined
  let lastSent: string | undefined
  let cancelPush: (() => void) | undefined
  let forceNext = false
  let pushing = false

  const sighted = (m: unknown): Mode | undefined => {
    if (!isMode(m)) return undefined
    offered.add(m)
    lastMode = m
    return m
  }

  async function status(): Promise<Status> {
    return (await engine.sessionInfo()).status
  }

  // ---- the state

  async function snapshot(): Promise<ControlsState> {
    const [info, modeRaw, rows, id, cwd] = await Promise.all([
      engine.sessionInfo(), engine.mode().catch(() => undefined), engine.configList().catch(() => [] as ConfigRowLike[]),
      engine.model().catch(() => ''), engine.cwd().catch(() => ''),
    ])
    const mode = sighted(modeRaw) ?? lastMode ?? 'default'
    const modelRow = rows.find(r => r.key === 'model')
    const thinkingRow = rows.find(r => r.key === 'thinking')
    const model = { value: String(modelRow?.value ?? ''), id, options: [...(modelRow?.options ?? [])], locked: modelRow?.isLocked ?? true }
    let level: { value: string | number | null; source: 'turn' | 'settings' }
    if (effort) level = effort
    else level = { value: await effortFromSettings(model.value, id), source: 'settings' }
    return {
      rev: ++rev,
      status: info.status,
      turn: mainTurn !== undefined,
      mode: { value: mode, offered: CYCLE.filter(m => offered.has(m)), switchable: deps.keys.supported() ? 'keys' : mode !== 'plan' ? 'plan-only' : 'no' },
      model,
      effort: { value: level.value, levels: [...EFFORT_LEVELS], source: level.source, ...(pending ? { pending } : {}) },
      thinking: thinkingRow ? { value: thinkingRow.value === true, locked: thinkingRow.isLocked } : null,
      cwd,
    }
  }

  /** Before any turn: `modelSettings[<model>].effortLevel ?? effortLevel` (D5). */
  async function effortFromSettings(model: string, id: string): Promise<string | number | null> {
    try {
      const s = await engine.settings()
      const per = (s.modelSettings ?? {}) as Record<string, { effortLevel?: unknown } | undefined>
      const v = per[model]?.effortLevel ?? per[id]?.effortLevel ?? s.effortLevel
      return typeof v === 'string' || typeof v === 'number' ? v : null
    } catch { return null }
  }

  /** push the state after a change (debounced); `force` also sends an unchanged state (the daemon lost it) */
  function schedule(force = false): void {
    if (force) forceNext = true
    if (cancelPush) return
    cancelPush = deps.after(() => { cancelPush = undefined; void flush() }, PUSH_DEBOUNCE_MS)
  }

  async function flush(): Promise<void> {
    if (pushing) { schedule(); return } // one push at a time; the next one carries the newer state
    pushing = true
    const force = forceNext
    forceNext = false
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          const session = deps.session()
          if (!session) return
          const state = await snapshot()
          const key = JSON.stringify({ ...state, rev: 0 })
          if (!force && key === lastSent) return
          if (await deps.reportState(session, state)) { lastSent = key; return }
          lastSent = undefined // the daemon did not take it: the next change sends again
          return
        } catch (e) {
          const wait = PUSH_RETRY_MS[attempt]
          if (wait === undefined) { log(`state push failed: ${String(e)}`); return }
          await new Promise<void>(r => { deps.after(r, wait) })
        }
      }
    } finally { pushing = false }
  }

  // ---- the command list (D8)

  let commandsBusy: Promise<void> | undefined
  async function sendCommands(): Promise<void> {
    if (commandsBusy) return commandsBusy
    commandsBusy = (async () => {
      try {
        const session = deps.session()
        if (!session) return
        const list = await engine.commandList()
        const commands = list.map((c): CommandEntry => ({ name: c.name, description: c.description, source: c.source, ...(c.plugin ? { plugin: c.plugin } : {}) }))
        await deps.reportCommands(session, commands)
      } catch (e) { log(`command list not sent: ${String((e as Error)?.message ?? e)}`) }
    })().finally(() => { commandsBusy = undefined })
    return commandsBusy
  }

  // ---- Stop (D3)

  async function stop(): Promise<ControlReply> {
    const turnId = mainTurn
    if (turnId === undefined) return { ok: true, result: 'idle', state: await snapshot() }
    try { await engine.abort(turnId) } catch (e) {
      if (mainTurn !== turnId) return { ok: true, result: 'idle', state: await snapshot() } // it ended on its own meanwhile
      fail('unavailable', `the engine refused the abort: ${String((e as Error)?.message ?? e)}`)
    }
    try { deps.closeAsks?.(deps.session()) } catch (e) { log(`closing asks failed: ${String(e)}`) }
    schedule()
    return { ok: true, result: 'stopped', state: await snapshot() }
  }

  // ---- stop one agent (subagent-view D8)

  /** list statuses that are an end: nothing to stop */
  const ENDED_ON_LIST = new Set(['completed', 'failed', 'killed'])

  /**
   * `TaskStop` with the agent's engine id, through the engine's own tool: it stops that agent and nothing else, and presses no key.
   * Only an id this mod tracks for this session is acted on, and only an id: a name is never passed, since two agents can share one.
   */
  async function stopAgent(args: Record<string, unknown>): Promise<ControlReply> {
    const id = args.agent
    if (typeof id !== 'string' || !id) return fail('bad_value', 'agent must be an agent id')
    const held = deps.agents?.tracked(id)
    if (!held) return fail('not_found', 'this session has no such agent')
    // spike 1.3: TaskStop works on these, but a workflow goes on and gets null, and a pane teammate's pane closes: no Stop for them
    if (held === 'status-only') return fail('unsupported', 'steps are not recorded for this agent, and it cannot be stopped from here')
    const row = (await engine.agentList().catch(e => fail('unavailable', `the agent list is not readable: ${String((e as Error)?.message ?? e)}`))).find(r => r.id === id)
    if (!row || ENDED_ON_LIST.has(row.status)) return { ok: true, result: 'not-running' }
    let r: { deny?: string } | undefined
    try { r = await engine.taskStop(id) } catch (e) { return fail('unavailable', `the engine refused the stop: ${String((e as Error)?.message ?? e)}`) }
    if (r && typeof r.deny === 'string') return fail('unavailable', `the engine refused the stop: ${r.deny}`)
    void deps.agents?.afterStop(id).catch(e => log(`agent status after stop: ${String(e)}`))
    return { ok: true, result: 'stopped' }
  }

  // ---- the permission mode (D4)

  /** mode requests wait for each other (two press sequences must not interleave); nothing else waits behind them */
  let modeLock: Promise<unknown> = Promise.resolve()
  function setMode(args: Record<string, unknown>): Promise<ControlReply> {
    const run = modeLock.then(() => setModeNow(args))
    modeLock = run.catch(() => {})
    return run
  }

  async function setModeNow(args: Record<string, unknown>): Promise<ControlReply> {
    const target = args.value
    if (!isMode(target)) return fail('bad_value', 'value is not a permission mode')
    if (needsConfirm(target) && args.confirm !== true) return fail('confirm_required', `${target} needs the confirmation`)
    const [st, raw] = await Promise.all([status(), engine.mode().catch(() => undefined)])
    const from = sighted(raw) ?? lastMode ?? 'default'
    if (st === 'waiting') return fail('busy', 'Claude is waiting on a dialog in the terminal; answer it first')
    if (from === target) return { ok: true, result: 'done', state: await snapshot() }

    if (!deps.keys.supported()) {
      // keys cannot be pressed: only `/plan`, which waits for idle
      if (target !== 'plan' || from === 'plan') return fail('unsupported', 'this session cannot switch the permission mode from here (agents-bridge cannot press Shift+Tab)')
      const run = engine.commandRun({ command: 'plan' })
      if (st === 'idle') {
        await run.catch(e => fail('unavailable', `/plan failed: ${String((e as Error)?.message ?? e)}`))
        schedule()
        return { ok: true, result: 'done', state: await snapshot() }
      }
      run.then(() => schedule(), e => log(`/plan failed: ${String(e)}`))
      return { ok: true, result: 'queued', state: await snapshot() }
    }

    const path = modePathAllowed(from, target, st, [...offered])
    if (!path.ok) {
      if (path.reason === 'busy') return fail('busy', `leaving ${from} for ${target} passes a looser mode while Claude works`)
      if (path.reason === 'waiting') return fail('busy', 'Claude is waiting on a dialog in the terminal; answer it first')
      return fail('mode_unavailable', `${target} is not offered in this session`)
    }
    const r = await deps.keys.switchTo(from, target)
    log(`mode ${from} -> ${target}: ${r.ok ? `ok after ${r.presses} presses` : `${r.code} (${r.message}), now ${r.mode}`}`)
    if (!r.ok) {
      sighted(r.mode)
      schedule()
      return fail(r.code, r.message)
    }
    sighted(r.mode)
    schedule()
    return { ok: true, result: 'done', state: await snapshot() }
  }

  // ---- model, effort, thinking (D5)

  async function configRow(key: 'model' | 'thinking'): Promise<ConfigRowLike> {
    const row = (await engine.configList()).find(r => r.key === key)
    if (!row) return fail('unsupported', `the /config ${key} row is not there`)
    if (row.isLocked) return fail('locked', `the ${key} setting is locked (by the current model or by settings)`)
    return row
  }

  async function setConfig(key: 'model' | 'thinking', value: string | boolean): Promise<ControlReply> {
    const r = await engine.configSet({ key, value }).catch(e => fail('unavailable', `/config refused: ${String((e as Error)?.message ?? e)}`))
    if (r.deny !== undefined) return fail('locked', r.deny)
    schedule()
    return { ok: true, result: 'done', state: await snapshot() }
  }

  async function setModel(args: Record<string, unknown>): Promise<ControlReply> {
    const value = args.value
    if (typeof value !== 'string' || !value) return fail('bad_value', 'value must be a model name')
    const row = await configRow('model')
    if (!(row.options ?? []).includes(value)) return fail('bad_value', `${value} is not one of the model options`)
    return setConfig('model', value)
  }

  async function setThinking(args: Record<string, unknown>): Promise<ControlReply> {
    if (typeof args.value !== 'boolean') return fail('bad_value', 'value must be true or false')
    await configRow('thinking')
    return setConfig('thinking', args.value)
  }

  async function setEffort(args: Record<string, unknown>): Promise<ControlReply> {
    const level = args.value
    if (typeof level !== 'string' || !(EFFORT_LEVELS as readonly string[]).includes(level)) return fail('bad_value', 'value is not an effort level')
    const st = await status()
    const seq = ++effortSeq
    const applied = () => {
      if (seq !== effortSeq) return // a newer request replaced it
      pending = undefined
      effort = { value: level, source: 'settings' } // /effort saves the level; the next turn step reports what applied
      schedule()
    }
    if (st === 'idle') {
      await engine.commandRun({ command: 'effort', args: level }).catch(e => fail('unavailable', `/effort failed: ${String((e as Error)?.message ?? e)}`))
      applied()
      return { ok: true, result: 'done', state: await snapshot() }
    }
    // busy or waiting: `command.run` resolves only when the turn ends (queued to idle): do not wait for it
    pending = level
    engine.commandRun({ command: 'effort', args: level }).then(applied, e => {
      log(`queued /effort ${level} failed: ${String((e as Error)?.message ?? e)}`)
      if (seq === effortSeq) { pending = undefined; schedule() }
    })
    schedule()
    return { ok: true, result: 'queued', state: await snapshot() }
  }

  // ---- the relay

  async function handle(relay: ControlRelay): Promise<ControlReply> {
    try {
      switch (relay.op) {
        case 'stop': return await stop()
        case 'stop-agent': return await stopAgent(relay.args)
        case 'mode': return await setMode(relay.args)
        case 'model': return await setModel(relay.args)
        case 'effort': return await setEffort(relay.args)
        case 'thinking': return await setThinking(relay.args)
        case 'commands': await sendCommands(); return { ok: true, result: 'listed' }
        default: return { ok: false, error: { code: 'unsupported', message: `unknown op ${String(relay.op)}` } }
      }
    } catch (e) {
      const state = await snapshot().catch(() => undefined)
      if (e instanceof ControlFail) return { ok: false, error: { code: e.code, message: e.message }, ...(state ? { state } : {}) }
      return { ok: false, error: { code: 'unavailable', message: String((e as Error)?.message ?? e).slice(0, 200) }, ...(state ? { state } : {}) }
    }
  }

  return {
    handle,
    /** state pushes (see D5 for the hooks that call these) */
    schedule,
    sendCommands,
    snapshot,
    /** `turn.start`: only the main loop's turn counts */
    turnStart(e: { turnId: string; agentId?: string }): void {
      if (e.agentId !== undefined) return
      mainTurn = e.turnId
      schedule()
    },
    turnComplete(e: { turnId?: string; agentId?: string }): void {
      if (e.agentId !== undefined) return
      mainTurn = undefined
      schedule()
    },
    /** the first main step of a turn reports the effort in force */
    turnStep(e: { agentId?: string; index: number; effort?: string | number }): void {
      if (e.agentId !== undefined) return
      if (e.effort !== undefined && (!effort || effort.value !== e.effort || effort.source !== 'turn')) { effort = { value: e.effort, source: 'turn' }; schedule() }
      else if (e.index === 0) schedule()
    },
    /** `state.set` of `engine/mode` */
    noteMode(value: unknown): void {
      const m = sighted(value)
      if (m) deps.keys.noteMode(m)
      schedule()
    },
    /** `config.set` (the person's `/config`), `classic.PostModelSwitch` */
    configChanged(): void { schedule() },
    /** after any `command.run`: the list may have changed (/reload-plugins); some commands change the controls */
    commandRan(name: string): void {
      void sendCommands()
      if (STATE_COMMANDS.has(name)) schedule()
    },
    /** `session.start` / `session.load`: a new conversation: nothing carries over but the cycle's sightings */
    reset(): void {
      mainTurn = undefined
      effort = undefined
      pending = undefined
      effortSeq++
      lastSent = undefined
      lastMode = undefined
    },
    /** the control stream (re)connected: send everything again */
    reconnected(): void {
      lastSent = undefined
      schedule(true)
      void sendCommands()
    },
    mainTurnId: () => mainTurn,
  }
}

export type Controls = ReturnType<typeof createControls>
