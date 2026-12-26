// Asks (mobile-viewer D4, D6) and the data protocol version (D9). Shared by the daemon and the pages.

/**
 * The data protocol the daemon speaks to pages and proxies. Fields are only ever added within a major version;
 * a client that supports one major shows its "update" notice on another. Carried by the session index,
 * `/health` and the output of `mdp daemon --ensure`.
 */
export interface Protocol { major: number; minor: number }
export const PROTOCOL: Protocol = { major: 1, minor: 7 }
/** protocol minor from which the change routes (`changes/t/<n>`, `changes/file`, `git`, `git/file`) and the `worktree` event exist (change-review D10) */
export const CHANGES_MINOR = 3
/** protocol minor from which the index carries `status` and the `status` event exists (session-status D6) */
export const STATUS_MINOR = 4
/** protocol minor from which the index carries `agents`, the agent routes (`agents`, `a/<id>`, `a/<id>/r/<k>`, `agents/<id>/stop`) and the `agent` / `agents` events exist (subagent-view D11). A page detects the feature by `index.agents`, not by this number */
export const AGENTS_MINOR = 5
// 1.6: `Attachment.mark`, a terminal prompt's image numbers (terminal-prompt-images D11). Nothing checks for this minor: a page shows chips when attachments carry `mark`
/** protocol minor from which the composer's nvim routes (`nvim`, `nvim/<id>`) and the `nvim` event exist (composer-nvim D5). A page detects vim mode by `index.vim` */
export const NVIM_MINOR = 7

export type AskKind = 'question' | 'plan' | 'permission' | 'elicitation'
/** open: waiting; delivering: an answer was handed to the mod (the mod will report done); closed: ended. */
export type AskState = 'open' | 'delivering' | 'closed'
/** Who closed or answered an ask. `terminal`: the dialog in the terminal; `cancelled`/`session`-style ends are an `outcome`. */
export type AskBy = 'terminal' | 'desktop' | 'phone'

export interface Ask {
  id: string
  kind: AskKind
  /** what the terminal would show; its shape is the mod's (question list, plan Markdown, tool and input summary, elicitation fields) */
  payload: unknown
  /** false: the surfaces show the ask with "answer on the computer" and no controls */
  answerable: boolean
  openedAt: number
  state: AskState
  by?: AskBy
  outcome?: string
}

/** One line per ask for alerts: the all-sessions stream carries this, not the payload. */
export interface AskSummary { id: string; kind: AskKind; answerable: boolean; openedAt: number; summary: string }

/** SSE `ask-done` and what the mod posts to /ask/<id>/done, plus the id. */
export interface AskDone { id: string; by: AskBy; outcome?: string }

/** Events of GET /api/asks/events: `ask` when one opens (and for each open ask on connect), `ask-done` when one closes. */
export interface AskStreamEvents {
  ask: { session: string; ask: AskSummary }
  'ask-done': { session: string } & AskDone
}

export const ASK_KINDS: readonly AskKind[] = ['question', 'plan', 'permission', 'elicitation']
export const ASK_BYS: readonly AskBy[] = ['terminal', 'desktop', 'phone']

// ---- Payload and answer shapes the forms use (mobile-viewer 5.1). The payload stays the mod's (`unknown` on `Ask`);
// these are what the forms read from it, tolerantly: a missing field falls back to the terminal's default.

/** A choice with a stable id (what the answer carries) and the label the terminal shows. */
export interface AskChoice { id: string; label: string; description?: string }
export interface QuestionOption { label: string; description?: string }
export interface QuestionItem { question: string; header?: string; options: (string | QuestionOption)[]; multiSelect?: boolean }
/** kind `question` */
export interface QuestionPayload { questions: QuestionItem[] }
/** kind `plan`: the plan's Markdown; `choices` are the approval choices the terminal offers (default: one "Approve") */
export interface PlanPayload { plan: string; choices?: AskChoice[] }
/** kind `permission`: the tool and the input summary the terminal shows; `choices` default to allow once / deny and interrupt */
export interface PermissionPayload { tool: string; summary?: string; input?: string; choices?: AskChoice[] }
export interface ElicitationField {
  name: string
  label?: string
  description?: string
  type?: 'string' | 'number' | 'boolean' | 'enum'
  required?: boolean
  options?: (string | QuestionOption)[]
  default?: unknown
}
/** kind `elicitation` */
export interface ElicitationPayload { message?: string; fields?: ElicitationField[] }

/** The `answer` of POST asks/<id>/answer, per kind. */
export interface QuestionAnswer {
  /** one entry per question, in order: the labels picked (one for a single-select) and the free text typed under "Other" */
  answers: { question: string; labels: string[]; other?: string }[]
}
export interface PlanAnswer { decision: 'approve' | 'reject'; /** the approval choice's id, when the payload listed several */ choice?: string; feedback?: string }
export interface PermissionAnswer { choice: string }
export interface ElicitationAnswer { action: 'accept' | 'decline' | 'cancel'; values?: Record<string, string | number | boolean> }

export const DEFAULT_PERMISSION_CHOICES: readonly AskChoice[] = [
  { id: 'allow_once', label: 'Allow once' },
  { id: 'deny', label: 'Deny and interrupt' },
]
