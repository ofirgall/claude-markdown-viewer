// Worker protocol shared by the worker and the main-thread client.
export type BlockKind =
  | 'text'
  | 'heading'
  | 'code'
  | 'mermaid'
  | 'html'
  | 'table'
  | 'list'
  | 'quote'
  | 'hr'

export interface Block {
  /** stable hash of the block's raw source (+ occurrence index for repeats) */
  key: string
  html: string
  kind: BlockKind
  /** Long code blocks only: `html` holds the first lines; these are further balanced fragments of
   * the `<code>` element's inner HTML, to be appended in order (so no single insertion is a long task). */
  more?: string[]
}

export interface MdRequest {
  kind?: 'md'
  id: number
  md: string
  opts: { demote: boolean }
}

export interface MdResponse {
  kind?: 'md'
  id: number
  blocks: Block[]
  error?: string
}

/** Diff highlighting (change-review U8): per hunk, per line of its `lines`, the code cell's HTML or null. */
export interface DiffRequest {
  kind: 'diff'
  id: number
  lang?: string
  hunks: { oldStart: number; oldLines: number; newStart: number; newLines: number; lines: string[] }[]
  maxRows?: number
}
export interface DiffResponse {
  kind: 'diff'
  id: number
  rows: (string | null)[][]
  error?: string
}
export type WorkerRequest = MdRequest | DiffRequest
export type WorkerResponse = MdResponse | DiffResponse
