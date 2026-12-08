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
  id: number
  md: string
  opts: { demote: boolean }
}

export interface MdResponse {
  id: number
  blocks: Block[]
  error?: string
}
