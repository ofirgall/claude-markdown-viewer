// Model types shared by the daemon and the pages (design D3, D4).
import type { SessionMessage } from './messages.ts'
import type { Ask, AskDone, Protocol } from './ask-protocol.ts'
import type { ControlsView } from './controls-protocol.ts'
import type { QueueEvent, QueuedSend } from './queue-protocol.ts'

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
}

export interface EditedFile {
  path: string
  turns: number[]
  edits: number
  isMarkdown: boolean
}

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
