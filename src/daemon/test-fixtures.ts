import type { SessionMessage, ToolUseSummary } from '../shared/messages.ts'

export const user = (text: string): SessionMessage => ({ role: 'user', text, toolUses: [] })
export const asst = (text: string, ...toolUses: ToolUseSummary[]): SessionMessage => ({ role: 'assistant', text, toolUses })
export const tool = (id: string, name: string, input: Record<string, unknown>, text?: string, isError?: true): ToolUseSummary =>
  ({ tool_use_id: id, tool: name, input, ...(text !== undefined ? { text } : {}), ...(isError ? { isError } : {}) })
export const results = (...r: { id: string; text: string; isError?: boolean }[]): SessionMessage => ({
  role: 'user', text: '', toolUses: [],
  toolResults: r.map(x => ({ tool_use_id: x.id, text: x.text, isError: x.isError ?? false })),
})
