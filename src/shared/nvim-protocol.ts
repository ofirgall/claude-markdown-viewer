// The composer's nvim between the daemon and the page (composer-nvim D5). Text positions are UTF-16 units, cells are nvim's.

/** Largest sizes a page may ask for */
export const NVIM_MAX_COLS = 500
export const NVIM_MAX_ROWS = 200

export type NvimMode = 'normal' | 'insert' | 'replace' | 'visual' | 'visual-line' | 'visual-block' | 'select' | 'operator' | 'cmdline' | 'prompt'

/** What a page sends, in the order it happened. */
export type NvimItem =
  /** nvim's key notation, as for nvim_input: `<Esc>`, `<C-r>`, `<lt>`, or characters typed on the keyboard */
  | { t: 'key'; keys: string }
  /** literal text (a committed composition, dictation): no mappings, part of the running insert */
  | { t: 'text'; text: string }
  | { t: 'paste'; text: string }
  /** completion: in the running insert, replace the text between two offsets around the cursor on its line */
  | { t: 'replace'; from: number; to: number; text: string }
  /** on the prompt's grid */
  | { t: 'mouse'; button: 'left' | 'middle' | 'right' | 'wheel'; action: 'press' | 'drag' | 'release' | 'up' | 'down'; mods: string; row: number; cell: number }
  /** the draft replaced the text: one undo step; `cursor` defaults to the nearest place */
  | { t: 'set'; text: string }
  /** the composer's width in cells and the most rows it may grow to */
  | { t: 'resize'; cols: number; maxRows: number }
  /** the composer got the focus by its page key: insert mode */
  | { t: 'enter' }

export interface NvimStart {
  cols: number
  maxRows: number
  text: string
  /** the page's random id (8-64 of `A-Za-z0-9_-`), also on its event stream as `?page=`; the start route requires it */
  page?: string
}
export interface NvimInput {
  /** 1, 2, 3 …; a repeated one gets the stored answer and applies nothing */
  seq: number
  items: NvimItem[]
  /** then write the draft, as POST draft does with this base (page close, D5) */
  save?: { base: number; force?: boolean }
}

/** How a run is drawn: a page colour by role, or the colours nvim gave (floats, and marks with a background of their own) */
export interface NvimStyle {
  role?: 'visual' | 'search' | 'current-search'
  fg?: string
  bg?: string
  bold?: true
  italic?: true
  underline?: true
  undercurl?: true
  strike?: true
}
export interface NvimSpan extends NvimStyle { from: number; to: number }
export interface NvimRow {
  /** trailing blanks removed, except under a span or the cursor */
  text: string
  spans: NvimSpan[]
  /** the cell of each UTF-16 unit of `text`, plus the end; left out when it equals the index */
  cells?: number[]
}
/** The cell the cursor is on, as a range of the row's text; `from === to` past the end of the text */
export interface NvimAt { row: number; from: number; to: number }

export interface NvimFloat {
  id: number
  rows: NvimRow[]
  cols: number
  /** colours of the float as a whole */
  fg?: string
  bg?: string
  /** `prompt`: beside a cell of the prompt; `editor`: a corner of nvim's screen; `float`: on another float, in its cells */
  anchor: { to: 'prompt' | 'editor' | 'float'; id?: number; corner: 'NW' | 'NE' | 'SW' | 'SE'; row: number; cell: number; lower?: boolean }
  z: number
  /** set when the float has the cursor */
  at?: NvimAt
}
export interface NvimCmdline {
  /** `:`, `/`, `?`, `=` or empty with a `prompt` */
  first: string
  prompt: string
  text: string
  /** offset in `text` */
  cursor: number
  /** wildmenu */
  menu?: { items: string[]; selected: number }
}
export interface NvimMessage { id: number; kind: 'info' | 'warning' | 'error'; text: string }

export interface NvimState {
  /** grows with every state; the page draws the highest it has seen */
  rev: number
  /** the whole buffer */
  text: string
  /** offsets in `text`; the selection is the text a characterwise reading of it covers, for the textarea and assistive technology */
  cursor: number
  selection: { from: number; to: number } | null
  /** a block's text as nvim would yank it, one line per row of the block: offsets cannot say it (nvim 0.10 and newer) */
  selected?: string
  mode: NvimMode
  /** nvim waits for one more character (after `f`, `"`, `r`) */
  blocking: boolean
  /** showcmd: the keys of an unfinished command */
  pending: string
  /** register of a macro being recorded */
  recording: string
  rows: NvimRow[]
  /** rows above the first drawn, and all rows the text covers */
  scroll: { top: number; total: number }
  /** null while the cursor is in a float or the command line */
  at: NvimAt | null
  cmdline: NvimCmdline | null
  messages: NvimMessage[]
  floats: NvimFloat[]
  /** `<M-…>` mappings per mode, as the key after `M-` */
  alt: { normal: string[]; insert: string[]; visual: string[] }
}

export interface NvimAnswer {
  seq: number
  state: NvimState
  /** nvim asked to leave the composer (`Esc`, `:q`) or to save (`:w`) while handling this input */
  leave?: true
  write?: true
  saved?: { rev: number } | { error: string; text?: string; rev?: number }
}
export type NvimEvent = { id: string } & (
  | { type: 'state'; state: NvimState; leave?: true; write?: true }
  /** it ended; `left` when the person quit it (`:qa`) */
  | { type: 'exit'; left: boolean; message: string }
)
