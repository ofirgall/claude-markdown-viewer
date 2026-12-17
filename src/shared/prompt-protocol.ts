// agents-bridge protocol 1.0, the parts the viewer and the mod use (openspec change
// prompt-bridge, design D6). Types, constants and pure helpers only (no Node or DOM
// APIs). The source of truth is agents-bridge's SPEC.md; "SPEC n.n" below cites it.

/** SPEC 8.2: a different major is refused at hello; minors are additive. */
export const PROTOCOL = { major: 1, minor: 0 } as const
export interface ProtocolVersion { major: number; minor: number }

// ---- messages (SPEC 8.1) --------------------------------------------------

export type MsgId = string | number
export interface Req<A = unknown> { t: 'req'; id: MsgId; op: string; args: A }
export interface ProtoError { code: ErrorCode; message: string; data?: unknown }
export type Res<R = unknown> =
  | { t: 'res'; id: MsgId | null; ok: true; result: R }
  | { t: 'res'; id: MsgId | null; ok: false; error: ProtoError }
/** `agent` is always the canonical key (SPEC 5.3). */
export interface Evt<D = unknown> { t: 'evt'; ev: EventName; agent: AgentKey; data: D }
export type Msg = Req | Res | Evt

// ---- hello and roles (SPEC 8.2, 8.3) --------------------------------------

export type Role = 'editor' | 'plugin' | 'driver' | 'ui' | 'editor-call'
export interface HelloArgs { version: ProtocolVersion; role: Role; name: string; token: string }
export interface HelloResult { version: ProtocolVersion; session: string }

// ---- error codes (SPEC 8.4) -----------------------------------------------

export type ErrorCode =
  | 'unauthorized' | 'version' | 'bad_request' | 'conflict' | 'unsupported'
  | 'no_driver' | 'not_applied' | 'expired' | 'unavailable'

// ---- agent keys (SPEC 5) --------------------------------------------------

/** `<host>:<id>[@<scope>]` or `session:<id>` (SPEC 5.1). */
export type AgentKey = string
export interface ParsedAgentKey { host: string; id: string; scope?: string }

/** SPEC 5.1: `session:` keys take no scope; an empty scope is no scope. */
export function agentKey(host: string, id: string, scope?: string): AgentKey {
  return `${host}:${id}${scope && host !== 'session' ? `@${scope}` : ''}`
}

/** Undefined for a malformed key (SPEC 5.1; the bridge answers `bad_request` for those). */
export function parseAgentKey(key: string): ParsedAgentKey | undefined {
  const m = /^([a-z][a-z0-9-]{0,31}):(.+)$/s.exec(key)
  if (!m) return undefined
  const host = m[1]!
  const rest = m[2]!
  if (host === 'session') return { host, id: rest }
  const at = rest.indexOf('@')
  const id = at < 0 ? rest : rest.slice(0, at)
  if (!id) return undefined
  return at < 0 || at === rest.length - 1 ? { host, id } : { host, id, scope: rest.slice(at + 1) }
}

/** The alias the viewer addresses a session by (SPEC 5.3). */
export const sessionKey = (id: string): AgentKey => agentKey('session', id)

// ---- operations (SPEC 8.5, 8.8, 9.2) --------------------------------------

/** What a plugin can do (`plugin.register`'s `ops`, and the daemon-to-plugin request names, SPEC 8.8). */
export type Op = 'read' | 'fill' | 'submit' | 'steer'
export const OPS: readonly Op[] = ['read', 'fill', 'submit', 'steer']
/** SPEC 9.2: which adapter performs an op, or neither. */
export type OpPath = 'plugin' | 'editor' | null
export type OpsInfo = Record<Op, OpPath>

/** Client-to-daemon op names the viewer and the mod send (SPEC 8.5). */
export const REQ = {
  hello: 'hello',
  subscribe: 'subscribe',
  draftGet: 'draft.get',
  draftPut: 'draft.put',
  historyList: 'history.list',
  agentSubmit: 'agent.submit',
  agentSteer: 'agent.steer',
  pluginRegister: 'plugin.register',
} as const

/** Daemon-to-driver request and its keys (SPEC 8.8): "editor" is Ctrl-G, "enter" sends the prompt. */
export const DRIVER_PRESS = 'driver.press'
export type PressKey = 'editor' | 'enter'

// ---- events (SPEC 8.6) ----------------------------------------------------

export type EventName = 'draft.changed' | 'editor.open' | 'editor.released' | 'delivered' | 'expired'

// ---- payloads (SPEC 6, 8.5, 8.6) ------------------------------------------

export interface DraftState { text: string; rev: number }
/** `draft.get` result (SPEC 8.5). */
export interface DraftGetResult extends DraftState { agent: AgentKey; ops: OpsInfo }
/** `draft.changed` data; `by` is the hello `name` of the session whose request caused it. */
export interface DraftChanged extends DraftState { ops?: OpsInfo; by?: string }
export interface DraftPutArgs { agent: AgentKey; text: string; base: number; force?: boolean }
/** A `conflict` error's `data` (SPEC 6.2). */
export type ConflictData = DraftState

/** SPEC 6.4. */
export type HistoryReason = 'forced' | 'fill' | 'expired' | 'replaced' | 'restored'
export interface HistoryEntry { id: number; text: string; at: number; reason: HistoryReason }

/** `plugin.register` args and result (SPEC 8.5): at least one of `agent` or `session`. */
export interface PluginRegisterArgs { agent?: AgentKey; session?: string; ops: Op[] }
/** What a plugin answers (SPEC 8.8). */
export interface PluginReadResult { text: string; cursor?: number }
export interface PluginApplyResult { applied: boolean; reason?: string }

/** `bridge.json` (SPEC 4.3). */
export interface BridgeFile {
  pid: number
  port: number
  token: string
  version: string
  protocol: ProtocolVersion
  editor: string
}

/** SPEC 8.2: the version check a client applies to the bridge's `hello` result or `version` error. */
export const versionOk = (v: unknown): v is ProtocolVersion =>
  typeof v === 'object' && v !== null && (v as ProtocolVersion).major === PROTOCOL.major

// ---- agent.keys (protocol minor >= 1): a client presses keys in an agent's terminal, for the ask dialogs (mobile-viewer D5).
export const AGENT_KEYS = 'agent.keys'
/** protocol minor from which `agent.keys` exists; with minor 0 a client treats keys as unavailable without calling it */
export const AGENT_KEYS_MINOR = 1
/** abstract key names: up down left right enter tab escape space backspace, and the digits 0-9 */
export type AgentKeyStep = { key: string } | { text: string }
export interface AgentKeysArgs { agent: AgentKey; keys: AgentKeyStep[]; gap_ms?: number }
/** errors: `no_driver` (no driver reaches the agent), `unsupported` (the driver can't press these keys), `unavailable`, `bad_request` */
export type AgentKeysResult = Record<string, never>
