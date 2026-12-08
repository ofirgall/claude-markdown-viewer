// Model types shared by the daemon and the pages (design D3, D4).
import type { SessionMessage } from './messages'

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
}

export type Item = { kind: 'text'; md: string } | { kind: 'tools'; calls: Call[] }

/** A turn as stored and served: raw Markdown, no heading demotion (page concern). */
export interface Turn {
  n: number
  /** the session seq at which this turn's content last changed; strictly increasing per session */
  rev: number
  sealed: boolean
  /** the cleaned prompt, whole */
  prompt: string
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
  /** one line, at most 400 chars */
  prompt: string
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
