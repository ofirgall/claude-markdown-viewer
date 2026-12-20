// The slice of Claude Code's SessionMessage that the mod pushes and the daemon
// models (mirrors .claude-plugin/types/claude-code: SessionMessage,
// ToolUseSummary, ToolResultSummary). Only the fields the daemon reads.
export interface ToolUseSummary {
  tool_use_id: string
  tool: string
  input: Record<string, unknown>
  /** the tool's stored record; absent while in flight */
  result?: unknown
  /** the result as the model read it; absent while in flight */
  text?: string
  isError?: true
  /** the agent this call started (an Agent call) or resumed (SendMessage): the mod's spawn map, else the engine's own field (subagent-view D2) */
  agentId?: string
}

export interface ToolResultSummary {
  tool_use_id: string
  text: string
  isError: boolean
  result?: unknown
}

export interface SessionMessage {
  role: 'user' | 'assistant'
  text: string
  toolUses: ToolUseSummary[]
  toolResults?: ToolResultSummary[]
}

// ---- Agent pushes (subagent-view D4): POST /ingest/agent on the daemon's socket

/** The summary fields that changed since the mod's last push for this agent (it sends only those). */
export interface AgentInfoPush {
  call?: string
  parent?: string
  type?: string
  description?: string
  name?: string
  model?: string
  background?: boolean
  kind?: 'subagent' | 'teammate' | 'workflow'
  statusOnly?: true
  /** never `unknown`: the daemon derives that */
  status?: 'running' | 'waiting' | 'idle' | 'completed' | 'failed' | 'stopped'
  startedAt?: number
  /** `null` clears it (the agent runs again) */
  endedAt?: number | null
  /** the start of the run now going; `null` clears it (the run's turn completed) */
  runStartedAt?: number | null
  durationMs?: number
}

export interface AgentPushBody {
  session: string
  /** the engine's agent id */
  agent: string
  /** this agent's last acknowledged seq */
  base: number
  /** index into the agent's messages (after the mod's `offset`, which the daemon never sees) */
  from: number
  messages: SessionMessage[]
  info?: AgentInfoPush
  /** the agent's turn completed: seal its last run */
  ended?: true
}

/** The answer to `POST /ingest/agent`. */
export type AgentPushResult =
  | { status: 200; seq: number }
  | { status: 409; resync: true }
  | { status: 400 | 404; error: string }
