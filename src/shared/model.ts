// Model types shared by the daemon and the pages (design D3, D4).
import type { SessionMessage } from './messages.ts'
import type { Ask, AskDone, Protocol } from './ask-protocol.ts'
import type { ControlsView } from './controls-protocol.ts'
import type { QueueEvent, QueuedSend } from './queue-protocol.ts'
import type { SessionStatus } from './status-protocol.ts'
import type { NvimEvent } from './nvim-protocol.ts'

export type CallStatus = 'running' | 'done' | 'failed'

export interface Call {
  id: string
  name: string
  label: string
  status: CallStatus
  /** sha1 hex of JSON.stringify(input, null, 2); the blob holds that text */
  inRef: string
  /** sha1 hex of the output text; absent while the call runs */
  outRef?: string
  inBytes: number
  outBytes: number
  /** a `Read` of one of its turn's attachments (prompt-attachments U13): that attachment's id; the label then names the file, not its storage path */
  attachment?: string
  /** a successful edit call's recorded change (change-review D2): the blob `ref` holds an `EditChange`; `add`/`del` are its line counts */
  change?: { ref: string; add: number; del: number }
  /** an Agent call that started an agent, or a SendMessage call that resumed one: that agent's id (subagent-view D1, D2) */
  agent?: string
}

/** A file attached to a prompt (prompt-attachments): what a turn, a queued send and an upload answer carry. */
export interface Attachment {
  /** first 32 hex chars of the SHA-256 of the stored bytes; meaningful only inside its session */
  id: string
  /** sanitized original name: no path segments, control characters, quotes or angle brackets */
  name: string
  kind: 'image' | 'pdf' | 'text'
  mediaType: string
  size: number
  /** the N of the `[Image #N]` marker in the prompt this image was pasted as in the terminal (terminal-prompt-images D3, D7); absent when unknown and on files attached from the page */
  mark?: number
}

export type Item = { kind: 'text'; md: string } | { kind: 'tools'; calls: Call[] }

/** A turn as stored and served: raw Markdown, no heading demotion (page concern). */
export interface Turn {
  n: number
  /** the session seq at which this turn's content last changed; strictly increasing per session */
  rev: number
  sealed: boolean
  /** the cleaned prompt, whole; without the daemon's attachment block (see `attachments`) */
  prompt: string
  /** the files the prompt was sent with, from its attachment block; absent when none */
  attachments?: Attachment[]
  items: Item[]
  failed: boolean
  /**
   * Set on a turn built with edit calls once changes are recorded (change-review D3): an edit call without `change` then
   * has none (failed, staged, wrote nothing). Absent on turns stored before: their edit calls are reconstructed from input.
   */
  recorded?: true
  /**
   * Set on a turn a finished background agent opened: its prompt is one `<task-notification>` for an agent of the session (subagent-view D12).
   * `prompt` is then the daemon's label; the raw block is never served. Absent on every other turn.
   */
  notice?: { agent: string; status: 'completed' | 'failed' | 'stopped'; text?: string }
  /** The prompt is what a local slash command printed, not what the person wrote, so it gives no words to complete (composer-sources D3). */
  localOutput?: true
}

export interface TurnCounts {
  /** fenced code blocks that are not Mermaid */
  code: number
  diagrams: number
}

export interface IndexTurn {
  n: number
  rev: number
  sealed: boolean
  /** one line, at most 400 chars; for a prompt with attachments and no text, a label from their names (`a.jpg`, `a.jpg + 2 more`) */
  prompt: string
  /** how many attachments the prompt carries; absent when none */
  attachments?: number
  failed: boolean
  counts: TurnCounts
  /** number of items in the turn */
  items: number
  /** set on a notice turn (`Turn.notice`): the agent it is about */
  agent?: string
}

export interface EditedFile {
  path: string
  turns: number[]
  edits: number
  isMarkdown: boolean
  /** the agents whose runs edited it (subagent-view D9); absent when only the main conversation did */
  agents?: string[]
}

// ---- Agents (subagent-view D1, D4, D5, D7)

export type AgentStatus = 'running' | 'waiting' | 'idle' | 'completed' | 'failed' | 'stopped' | 'unknown'

/** One agent of a session: a subagent, a background agent, a teammate or a workflow-script agent. */
export interface AgentSummary {
  /** the engine's id (a teammate in a pane of its own: its address, with an `@`) */
  id: string
  /** tool_use_id of the call that started it (a workflow agent: the Workflow call, shared by its run) */
  call: string
  /** the agent whose run holds that call; absent: the main conversation */
  parent?: string
  /** the main turn holding the outermost Agent call; absent until known */
  turn?: number
  /** subagentType (general-purpose, Explore, a plugin's) */
  type: string
  description: string
  name?: string
  /** the resolved id, e.g. claude-haiku-5-5 */
  model?: string
  background: boolean
  kind: 'subagent' | 'teammate' | 'workflow'
  /** no runs are recorded: a workflow-script agent, or a teammate in its own pane (D3) */
  statusOnly?: true
  status: AgentStatus
  /** ms epoch */
  startedAt: number
  endedAt?: number
  /** start of the unsealed run (a resume or a wake): the page's elapsed time counts from here */
  runStartedAt?: number
  /** sum of its runs' turn durations */
  durationMs?: number
  runs: number
  /** the agent's own seq (D4) */
  rev: number
  /** the last run is sealed and the status is an ended one */
  sealed: boolean
  /** the unsealed run, if any */
  live?: { k: number; rev: number }
  /** successful edit calls over its runs */
  edits?: number
}

/** `GET a/<id>`: the summary and one index line per run (`IndexTurn`, `n` = the run's number k). */
export interface AgentIndex extends AgentSummary { runList: IndexTurn[] }

/** `index.agents`: the counts the chip and the header button show before the first `agents` event. */
export interface AgentCounts { total: number; running: number }

export interface SessionMeta {
  title: string | null
  id: string
  workspace: string
  branch: string | null
  repoUrl: string | null
  pr: { number: number; title: string; url: string; state: string } | null
}

export type SessionOptions = Record<string, unknown>

export interface SessionIndex {
  id: string
  seq: number
  title: string
  meta: SessionMeta | null
  options: SessionOptions
  turnCount: number
  turns: IndexTurn[]
  files: EditedFile[]
  /** the prompt bridge's view of the agent linked to this session (GET index only) */
  prompt?: { reachable: boolean; ops: Record<'read' | 'fill' | 'submit' | 'steer', 'plugin' | 'editor' | null> }
  /** the session's open asks (GET index only; the daemon's registry, not persisted) */
  asks?: Ask[]
  /** the sends the mod submitted that Claude has not taken yet, oldest first (GET index only; in memory) */
  queued?: QueuedSend[]
  /** the daemon's data protocol (GET index only) */
  protocol?: Protocol
  /**
   * Claude is in a turn: the newest turn is unsealed and the session's mod pushed since this daemon started.
   * Set only on served copies (GET index, `index` events, the fresh replay); never stored. Absent: not working.
   */
  working?: boolean
  /** the session's controls (GET index only; the daemon's memory, not persisted): composer-controls D2 */
  controls?: ControlsView
  /** the session's status (GET index only; the daemon's last report with the derived figures): session-status D5. Absent when the session never reported one */
  status?: SessionStatus
  /**
   * How many agents the session started and how many run now (subagent-view D5, D11). Served copies only, like `working`; never stored.
   * Present on every served index once the daemon speaks agents: a page detects the feature by its presence, never by the protocol number.
   */
  agents?: AgentCounts
  /** vim mode is on for this session (composer-nvim D9). Served copies only, like `working` */
  vim?: true
}

/** A piece of a turn's text; item is the index into Turn.items, -1 for the prompt. */
export interface TextPart {
  item: number
  text: string
}

/** Per-kind plain text of a turn, for search. Tool text lives in blobs. */
export interface TurnText {
  prompts: string
  responses: TextPart[]
  code: TextPart[]
  diagrams: TextPart[]
}

export interface IngestBody {
  session: string
  /** the seq the mod last saw acknowledged */
  base: number
  /** index of the first message in `messages` */
  from: number
  messages: SessionMessage[]
  meta?: SessionMeta
  options?: SessionOptions
  /** plugin version */
  version?: string
  /** absolute path of the session's Claude Code transcript file, sent when new or changed; the daemon checks it before reading (terminal-prompt-images D2) */
  transcript?: string
  /** the live turn is complete: seal it */
  ended?: boolean
  /** the session's agents-bridge agent key (`app:<id>[@scope]`, `herdr:<id>[@scope]`), when it runs in a host pane (prompt-bridge D4) */
  agent?: string
}

export interface ChangeSummary {
  /** structural change: turn count, seal flags, a sealed turn, prompt/failed/counts, files, meta, options */
  index: boolean
  /** sealed turns whose resource changed or was just sealed (fetch t/<n>?rev=<rev>) */
  turns: number[]
  /** the unsealed turn changed: items from `fromItem` on are new or different */
  live?: { n: number; rev: number; fromItem: number }
  /** an edit or Bash call became done or failed: the workspace may have changed (the `worktree` hint, change-review D9) */
  touched?: true
}

export type IngestResult =
  | { status: 200; seq: number; changed: ChangeSummary }
  | { status: 409; resync: true }
  | { status: 400; error: string }

// ---- SSE events: GET /api/s/<id>/events?since=<seq> (daemon/sse.ts). `id:` is the session seq.
export interface SseEvents {
  /** the full new index (small) */
  index: SessionIndex
  /** a sealed turn changed or was just sealed: fetch t/<n>?rev=<rev> */
  turn: { n: number; rev: number }
  /** the live turn changed: items from `fromItem` on replace the page's items from there on */
  live: { n: number; rev: number; fromItem: number; items: Item[] }
  /** an edited Markdown file changed on disk */
  file: { path: string; hash: string }
  /** sent first on every connect: a hash of the page assets; the page reloads when it differs from the one it loaded with */
  version: { assets: string }
  /** the draft of the agent linked to this session changed */
  draft: { text: string; rev: number; ops?: Record<'read' | 'fill' | 'submit' | 'steer', 'plugin' | 'editor' | null>; changedBy?: string }
  /** the session's agent became reachable or unreachable (the bridge went away, or the push named an agent) */
  prompt: { reachable: boolean; ops: Record<'read' | 'fill' | 'submit' | 'steer', 'plugin' | 'editor' | null> }
  /** a document page's file changed on disk (GET /api/f/<hash>) */
  doc: { hash: string }
  /** a document's file was removed */
  gone: { hash: string }
  /** an ask opened (or is republished): the page upserts it by id */
  ask: Ask
  /** an ask closed: answered on `by`, or ended with `outcome` */
  'ask-done': AskDone
  /** the session's queued sends changed (queue-protocol.ts) */
  queue: QueueEvent
  /** the session's controls changed, or became (un)available (controls-protocol.ts) */
  controls: ControlsView
  /** the session's status changed (status-protocol.ts); sticky, so a reconnect gets the current one */
  status: SessionStatus
  /** one agent's summary changed (subagent-view D7); broadcast, not buffered, no `id:` */
  agent: AgentSummary
  /** every agent of the session, sent on each subscribe right after `version` (subagent-view D7) */
  agents: { agents: AgentSummary[]; truncated?: true }
  /** the session's workspace may have changed (an edit or Bash call completed); at most one per second per session (change-review D9) */
  worktree: Record<string, never>
  /** the composer's nvim changed by itself or ended (composer-nvim D5); to that page's stream only, not buffered, no `id:` */
  nvim: NvimEvent
  /** theme options or the custom CSS changed: re-link theme.css/custom.css */
  style: Record<string, never>
}

// ---- Search: GET /api/s/<id>/search?q=&in=prompts,responses,tools,code,diagrams
export type SearchKind = 'prompts' | 'responses' | 'tools' | 'code' | 'diagrams'
export interface SearchHit {
  turn: number
  count: number
  kinds: Partial<Record<SearchKind, number>>
}
export interface SearchResult {
  total: number
  hits: SearchHit[]
}

// ---- Change review (change-review D2, D5, D6, D12). One diff shape for every source.

/** One hunk, exactly Claude Code's `structuredPatch` element and jsdiff's. Lines are prefixed ' ', '-', '+' or '\\' (`\ No newline at end of file`). */
export interface Hunk { oldStart: number; oldLines: number; newStart: number; newLines: number; lines: string[] }

export type DiffStatus = 'added' | 'modified' | 'deleted' | 'renamed' | 'untracked'

export interface FileDiff {
  path: string
  oldPath?: string
  status: DiffStatus
  add: number
  del: number
  binary?: true
  hunks: Hunk[]
  /** hunks were cut at the line limit: `lines` is the total number of lines the diff holds (add/del are always the full counts) */
  truncated?: { lines: number }
  /** the answer's line budget was spent: counts are given, hunks are not (ask again with `path`) */
  omitted?: true
  /** `ctx=all` would give more context (the file's content is known and the answer is not already whole) */
  expandable?: boolean
}

/** Why a net diff is not given. */
export type NetWhy = 'unknown' | 'too-large' | 'too-different'

/** The blob behind `Call.change`. */
export interface EditChange {
  v: 1
  /** tool_use_id */
  call: string
  tool: 'Edit' | 'Write' | 'MultiEdit' | 'NotebookEdit'
  path: string
  status: 'added' | 'modified'
  hunks: Hunk[]
  add: number
  del: number
  /** false: reconstructed from input, line numbers unknown (oldStart/newStart = 0) */
  located: boolean
  /** snapshot hashes (`snap/<sha1>.gz`, never served); sha1('') for a created file's before */
  before?: string
  after?: string
  /** content was too large to snapshot (> 1 MB) */
  noSnap?: 'too-large'
  replaceAll?: true
  userModified?: true
  cell?: { id?: string; mode: 'replace' | 'insert' | 'delete' }
  /** a Write update whose previous content is not known */
  note?: 'previous-unknown'
}

/** One edit inside `changes/t/<n>` and `changes/file`: an `EditChange` without its blob-only fields, with hunks while the budget lasts. */
export interface EditEntry {
  call: string
  tool: EditChange['tool']
  status: EditChange['status']
  add: number
  del: number
  located: boolean
  cell?: EditChange['cell']
  note?: 'previous-unknown'
  replaceAll?: true
  userModified?: true
  hunks?: Hunk[]
  truncated?: { lines: number }
  omitted?: true
  /** `ctx=all` would give this edit with full context (its before and after content is known) */
  expandable?: boolean
  /** the agent whose run made this edit (`changes/file` only, subagent-view D9); absent for the main conversation's */
  agent?: string
}

/** One file's changes in one turn. `add`/`del` are the net counts when `net` is given, else the sum over `edits`. */
export interface TurnFileChanges {
  path: string
  status: 'added' | 'modified'
  add: number
  del: number
  net: FileDiff | null
  netWhy?: NetWhy
  /** the file also changed between Claude's edits (Bash, a formatter, the person); the net diff includes that */
  outside?: true
  edits: EditEntry[]
}

/** `GET changes/t/<n>`: files in first-edit order, edits in call order. */
export interface TurnChanges { n: number; rev: number; files: TurnFileChanges[] }

/** `GET changes/a/<id>`: one agent's changes, per run that changed files (subagent-view D9). `rev` is the agent's rev. */
export interface AgentChanges { id: string; rev: number; runs: { k: number; rev: number; files: TurnFileChanges[] }[] }

/** `GET changes/file?path=`: each touching turn in order, and the session net. */
export interface FileChanges {
  path: string
  turns: (Omit<TurnFileChanges, 'path' | 'status'> & { n: number; rev: number; status: 'added' | 'modified' })[]
  session: FileDiff | null
  sessionWhy?: NetWhy
  /** the file changed between turns' edits outside Claude's edit calls */
  outside?: true
}

export type WorktreeBase = 'head' | 'branch'
export interface WorktreeFile { path: string; oldPath?: string; status: DiffStatus; add: number; del: number; binary?: true }
/** `GET git?base=`; `add`/`del` of -1: not counted (an untracked file over the read limit). */
export interface WorktreeSummary {
  root: string
  base: { kind: WorktreeBase; sha: string; label: string }
  files: WorktreeFile[]
  /** number of changed files in all, also when `files` was cut */
  total: number
  truncated?: true
}
/** The 200 answer of `git` and `git/file` when the workspace diff can't be given. */
export interface Unavailable { unavailable: 'no-workspace' | 'not-a-repo' | 'timeout' | 'error'; message: string }
export type WorktreeResult = WorktreeSummary | Unavailable
/** `GET git/file?base=&path=`: the file's diff and the commit it was taken against. */
export type GitFileDiff = FileDiff & { base: { sha: string } }
