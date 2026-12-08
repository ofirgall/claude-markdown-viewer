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
