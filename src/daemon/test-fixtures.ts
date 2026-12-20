import type { SessionMessage, ToolUseSummary } from '../shared/messages.ts'

export const user = (text: string): SessionMessage => ({ role: 'user', text, toolUses: [] })
export const asst = (text: string, ...toolUses: ToolUseSummary[]): SessionMessage => ({ role: 'assistant', text, toolUses })
export const tool = (id: string, name: string, input: Record<string, unknown>, text?: string, isError?: true): ToolUseSummary =>
  ({ tool_use_id: id, tool: name, input, ...(text !== undefined ? { text } : {}), ...(isError ? { isError } : {}) })
export const results = (...r: { id: string; text: string; isError?: boolean }[]): SessionMessage => ({
  role: 'user', text: '', toolUses: [],
  toolResults: r.map(x => ({ tool_use_id: x.id, text: x.text, isError: x.isError ?? false })),
})

// ---- Task notifications (subagent-view task 1.4): the exact first user message of the turn each ending opens, captured from
// Claude Code 2.1.353 in isolated sessions. Fields: task-id (the agent's id, or a command's `b…`), tool-use-id, output-file, status
// (completed | killed | failed), summary, note (agents only), result and usage (completed agents only). Design D12 "Recognition".

/** a background agent that completed: agent `ad0fc96011231b37d`, description "bg long", result BG-FINISHED */
export const NOTICE_COMPLETED = "<task-notification>\n<task-id>ad0fc96011231b37d</task-id>\n<tool-use-id>toolu_01815kt22wFQg8bFBQxZWEav</tool-use-id>\n<output-file>/private/tmp/claude-501/-private-tmp-claude-501-s-059002734234-scratchpad-sv-spike-ws/c1a4aae4-a447-4d8e-9b64-da573ac921fa/tasks/ad0fc96011231b37d.output</output-file>\n<status>completed</status>\n<summary>Agent \"bg long\" finished</summary>\n<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>\n<result>BG-FINISHED</result>\n<usage><subagent_tokens>20976</subagent_tokens><tool_uses>1</tool_uses><duration_ms>23097</duration_ms></usage>\n</task-notification>"
/** a background agent stopped with TaskStop: status `killed`, agent `a86f8a3bd679415f3`, description "bg stop probe" */
export const NOTICE_STOPPED = "<task-notification>\n<task-id>a86f8a3bd679415f3</task-id>\n<tool-use-id>toolu_01SJmt6GkyQriztqHC7eTwQR</tool-use-id>\n<output-file>/private/tmp/claude-501/-private-tmp-claude-501-s-059002734234-scratchpad-sv-spike-ws/e2d9d509-fa2b-4150-bb77-f55469cb1d4b/tasks/a86f8a3bd679415f3.output</output-file>\n<status>killed</status>\n<summary>Agent \"bg stop probe\" was stopped by Claude</summary>\n<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>\n</task-notification>"
/** a background agent whose model request failed: status `failed`, agent `ab2be17125bef4925`, description "bg fail probe" */
export const NOTICE_FAILED = "<task-notification>\n<task-id>ab2be17125bef4925</task-id>\n<tool-use-id>toolu_01KUxkZFUTHXyeRf1NaAZD13</tool-use-id>\n<output-file>/private/tmp/claude-501/-private-tmp-claude-501-s-059002734234-scratchpad-sv-spike-ws/ae145619-faec-48ad-a6a3-2c5e476daaa1/tasks/ab2be17125bef4925.output</output-file>\n<status>failed</status>\n<summary>Agent \"bg fail probe\" failed: Agent terminated early due to an API error: There's an issue with the selected model (claude-nonexistent-9-9). It may not exist or you may not have access to it. Run --model to pick a different model. (error type model_not_found, HTTP 404, request id req_011CiCuK9X6GkHk2CKgrNEzM, model sent to the API: claude-nonexistent-9-9)</summary>\n<note>A task-notification fires each time this agent stops with no live background children of its own. The user can send it another message and resume it, so the same task-id may notify more than once.</note>\n</task-notification>"
/** a background shell command that ended: task id `btzqrvglq` (not an agent), no note, result or usage */
export const NOTICE_SHELL = "<task-notification>\n<task-id>btzqrvglq</task-id>\n<tool-use-id>toolu_01A3Xftt3cLCW1kMxJ4KDcKG</tool-use-id>\n<output-file>/private/tmp/claude-501/-private-tmp-claude-501-s-059002734234-scratchpad-sv-spike-ws/c1a4aae4-a447-4d8e-9b64-da573ac921fa/tasks/btzqrvglq.output</output-file>\n<status>completed</status>\n<summary>Background command \"Sleep 40 seconds in foreground\" completed (exit code 0)</summary>\n</task-notification>"
