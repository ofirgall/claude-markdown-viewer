// Session controls (composer-controls D1–D5, D8, D9): the shapes the mod, the daemon and the pages share, and the pure
// rules both ends apply. The mod enforces `modePathAllowed`; the page calls the same function to disable options with a reason.

/** Claude Code's permission modes. */
export type Mode = 'default' | 'acceptEdits' | 'plan' | 'bypassPermissions' | 'auto'

/** Shift+Tab order, as measured on Claude Code 2.1.353. `bypassPermissions` and `auto` may be missing from a session's cycle. */
export const CYCLE: readonly Mode[] = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto']
export const MODES: readonly Mode[] = CYCLE

/** Looseness, tightest first: plan, default, acceptEdits, auto, bypassPermissions. */
export const LOOSENESS: readonly Mode[] = ['plan', 'default', 'acceptEdits', 'auto', 'bypassPermissions']
export const looseness = (m: Mode): number => LOOSENESS.indexOf(m)
/** Modes that a request must confirm explicitly (`confirm: true`). */
export const needsConfirm = (m: Mode): boolean => m === 'bypassPermissions' || m === 'auto'
export const isMode = (v: unknown): v is Mode => typeof v === 'string' && (CYCLE as readonly string[]).includes(v)

export type Status = 'busy' | 'waiting' | 'idle'
export type Surface = 'desktop' | 'phone'
export type ControlKey = 'mode' | 'model' | 'effort' | 'thinking'
export const CONTROL_KEYS: readonly ControlKey[] = ['mode', 'model', 'effort', 'thinking']

/**
 * What the mod reports (`POST /controls {session, state}`) and the daemon serves.
 * `cwd` is absolute and only the daemon uses it: pages get `publicControls()`, which writes it in the `~` form.
 */
export interface ControlsState {
  /** increases with every change the mod reports; a page keeps the newer */
  rev: number
  status: Status
  /** a main turn is running (a background agent alone does not count) */
  turn: boolean
  mode: {
    value: Mode
    /** modes the cycle is known to include in this session: default, acceptEdits, plan, plus any seen */
    offered: Mode[]
    /** 'keys': Shift+Tab by agents-bridge; 'plan-only': only `/plan`; 'no': nothing */
    switchable: 'keys' | 'plan-only' | 'no'
  }
  model: { value: string; id: string; options: string[]; locked: boolean }
  effort: {
    value: string | number | null
    levels: string[]
    source: 'turn' | 'settings'
    /** a queued `/effort` waits for Claude to be idle: the level it will apply */
    pending?: string
  }
  /** null: the Thinking row is missing */
  thinking: { value: boolean; locked: boolean } | null
  cwd: string
}

/**
 * What pages get. `epoch` is set by the daemon: it names the control stream the state came from (a new value, larger than any
 * before it, each time a mod opens its stream). A restarted mod counts `rev` from 1 again, so a page compares revs within one epoch only.
 */
export type PublicControlsState = Omit<ControlsState, 'cwd'> & { cwd: string; epoch?: number }
/** `controls` on the index and the `controls` SSE event; `epoch` (with `available`) names the current control stream. */
export interface ControlsView { available: boolean; epoch?: number; state?: PublicControlsState }

/** `/Users/x/work/p` → `~/work/p` (the form `meta.workspace` uses). */
export function tildePath(abs: string, home: string): string {
  if (home && (abs === home || abs.startsWith(home.endsWith('/') ? home : home + '/'))) return '~' + abs.slice(home.length)
  return abs
}
/** The state as pages may see it: the absolute `cwd` never leaves the daemon. */
export function publicControls(s: ControlsState, home: string, epoch?: number): PublicControlsState {
  return { ...s, cwd: tildePath(s.cwd, home), ...(epoch !== undefined ? { epoch } : {}) }
}

// ---- requests

export type ControlOp = 'stop' | 'stop-agent' | 'mode' | 'model' | 'effort' | 'thinking' | 'commands'

/** `POST /api/s/<id>/stop` and `POST /api/s/<id>/agents/<agent>/stop` body. */
export interface StopBody { from?: Surface }
/** `POST /api/s/<id>/controls` body. */
export type ControlsBody =
  | { key: 'mode'; value: Mode; confirm?: true; from?: Surface }
  | { key: 'model'; value: string; from?: Surface }
  | { key: 'effort'; value: string; from?: Surface }
  | { key: 'thinking'; value: boolean; from?: Surface }
export type StopResult = 'stopped' | 'idle'
/** `stop-agent` (subagent-view D8): `POST /api/s/<id>/agents/<agent>/stop` answers `{ result }` */
export type StopAgentResult = 'stopped' | 'not-running'
export interface StopAgentAnswer { result: StopAgentResult }
export type ControlsResult = 'done' | 'queued'
export interface StopAnswer { result: StopResult }
export interface ControlsAnswer { result: ControlsResult; state: PublicControlsState }

/** One request on the control channel: a line of `GET /control/wait` (daemon → mod). `args` is the body's `{value, confirm?, from?}` for a key, `{from?}` for stop, `{agent, from?}` for stop-agent. */
export interface ControlRelay { id: string; op: ControlOp; args: Record<string, unknown> }
/** The mod's answer: `POST /control/<id>/result` (mod → daemon). */
export type ControlRelayResult =
  | { session: string; ok: true; result: StopResult | StopAgentResult | ControlsResult | 'listed'; state?: ControlsState }
  | { session: string; ok: false; error: { code: ControlErrorCode; message?: string }; state?: ControlsState }

export type ControlErrorCode = 'unavailable' | 'timeout' | 'bad_value' | 'busy' | 'confirm_required' | 'mode_unavailable' | 'locked' | 'unsupported' | 'not_found'
/** HTTP status per code (D2). The 409 ones carry the current `state`. */
export const CONTROL_ERROR_STATUS: Record<ControlErrorCode, number> = {
  unavailable: 503, timeout: 504, bad_value: 400,
  busy: 409, confirm_required: 409, mode_unavailable: 409, locked: 409, unsupported: 409, not_found: 404,
}
export interface ControlError { error: ControlErrorCode; message: string; state?: PublicControlsState }

const SURFACES: readonly string[] = ['desktop', 'phone']
/** Validate a `POST /controls` body. A bad shape is `bad_value`; the daemon checks `confirm_required` on the result. */
export function parseControlsBody(b: Record<string, unknown>): { ok: true; body: ControlsBody } | { ok: false; message: string } {
  const from = b.from === undefined ? undefined : SURFACES.includes(b.from as string) ? (b.from as Surface) : null
  if (from === null) return { ok: false, message: 'from must be desktop or phone' }
  const f = from ? { from } : {}
  switch (b.key) {
    case 'mode':
      if (!isMode(b.value)) return { ok: false, message: 'value is not a mode' }
      if (b.confirm !== undefined && b.confirm !== true) return { ok: false, message: 'confirm must be true when present' }
      return { ok: true, body: { key: 'mode', value: b.value, ...(b.confirm ? { confirm: true as const } : {}), ...f } }
    case 'model':
    case 'effort':
      if (typeof b.value !== 'string' || !b.value || b.value.length > 100) return { ok: false, message: 'value must be a non-empty string' }
      return { ok: true, body: { key: b.key, value: b.value, ...f } }
    case 'thinking':
      if (typeof b.value !== 'boolean') return { ok: false, message: 'value must be true or false' }
      return { ok: true, body: { key: 'thinking', value: b.value, ...f } }
    default:
      return { ok: false, message: 'key must be mode, model, effort or thinking' }
  }
}

// ---- the mode rule

export type ModePathResult =
  | { ok: true; /** modes the cycle passes between `from` and `to`, in order */ via: Mode[] }
  | { ok: false; reason: 'waiting' | 'busy' | 'mode_unavailable' }

/**
 * Whether a switch from `from` to `to` may be pressed now (D4).
 * - `waiting` (a dialog is open): refused, the keys would land on the dialog.
 * - `to` not in `offered` (only `auto` or `bypassPermissions` can be): tried only when idle; while busy it is `mode_unavailable`
 *   (the path through the unknown cycle can't be checked).
 * - idle: any path is allowed.
 * - busy: every mode passed must be no looser than the looser of `from` and `to`.
 * The path walks `CYCLE` restricted to `offered` (plus `from` and `to`), as the terminal's own cycle skips what the session lacks.
 */
export function modePathAllowed(from: Mode, to: Mode, status: Status, offered: readonly Mode[]): ModePathResult {
  if (status === 'waiting') return { ok: false, reason: 'waiting' }
  if (from === to) return { ok: true, via: [] }
  const unseen = !offered.includes(to)
  if (unseen && status !== 'idle') return { ok: false, reason: 'mode_unavailable' }
  const cycle = CYCLE.filter(m => m === from || m === to || offered.includes(m))
  const i = cycle.indexOf(from)
  const via: Mode[] = []
  for (let k = (i + 1) % cycle.length; cycle[k] !== to; k = (k + 1) % cycle.length) via.push(cycle[k]!)
  if (status === 'idle') return { ok: true, via }
  const cap = Math.max(looseness(from), looseness(to))
  return via.every(m => looseness(m) <= cap) ? { ok: true, via } : { ok: false, reason: 'busy' }
}

// ---- command catalogue (D8)

export type CommandSource = 'builtin' | 'plugin' | 'user' | 'mcp'
/** One slash command, in the terminal's typeahead order. `name` has no slash. */
export interface CommandEntry { name: string; description: string; source: CommandSource; plugin?: string }
/** `GET /api/s/<id>/commands` */
export interface CommandsAnswer { rev: string; commands: CommandEntry[] }

// ---- word completion (composer-sources D2)

/** `GET /api/s/<id>/words`: the session's identifiers, newest turn first; `rev` is a hash of them and the ETag. */
export interface WordsAnswer { rev: string; words: string[] }

// ---- path completion (D9)

/** One completion: relative to the workspace, `dir` ends with no slash (pages add it in the mention). */
export interface PathItem { path: string; dir: boolean; edited?: true }
/** `GET /api/s/<id>/paths?q=&limit=`; `root` is in the `~` form. */
export interface PathsAnswer { root: string; items: PathItem[]; truncated: boolean }
export const PATHS_DEFAULT_LIMIT = 50
export const PATHS_MAX_LIMIT = 100
export const PATHS_MAX_QUERY = 256
