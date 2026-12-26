// nvim's `redraw` notifications to the drawable part of NvimState (composer-nvim D2, D5). Pure and synchronous, no RPC.
//
//   const screen = new Screen(); screen.setPrompt(win)
//   screen.apply(params)        the params of one `redraw` notification; consistent only once `flushed` has grown
//   screen.view({ mode, recording, scroll })
//
// Grids are kept as cells with nvim's highlight ids and turned into rows only in view(), so a redefined highlight or a new
// default colour needs no repaint. Window borders are cells of the float's own grid, so win_viewport_margins is not needed.
import type { NvimAt, NvimCmdline, NvimFloat, NvimMessage, NvimMode, NvimRow, NvimState, NvimStyle } from '../shared/nvim-protocol.ts'

export type ScreenView = Pick<NvimState, 'mode' | 'recording' | 'pending' | 'rows' | 'scroll' | 'at' | 'cmdline' | 'messages' | 'floats'>
export interface ScreenCaller {
  /** `mode` of nvim_get_mode */
  mode?: string
  recording?: string
  /** from nvim_win_text_height; without it `scroll` is what win_viewport tells, exact once the last line is on screen */
  scroll?: { top: number; total: number }
}

export const MAX_MESSAGES = 50
export const MAX_MESSAGE_CHARS = 20_000
export const MAX_MENU_ITEMS = 500
const PUM_ROWS = 15
const PUM_Z = 100

export function modeOf(mode: string): NvimMode {
  if (mode.startsWith('no')) return 'operator'
  switch (mode[0]) {
    case 'i': case 't': return 'insert'
    case 'R': return 'replace'
    case 'v': return 'visual'
    case 'V': return 'visual-line'
    case '\x16': return 'visual-block'
    case 's': case 'S': case '\x13': return 'select'
    case 'c': return 'cmdline'
    case 'r': return 'prompt'
    default: return 'normal'
  }
}

interface Cell { t: string; h: number }
interface Grid { w: number; lines: Cell[][] }
type Corner = NvimFloat['anchor']['corner']
type Win =
  | { float: false; win: number; row: number; col: number; hidden: boolean }
  | { float: true; win: number; corner: Corner; anchor: number; row: number; col: number; z: number; order: number; screen?: [number, number]; hidden: boolean }
interface Attr { foreground?: number; background?: number; reverse?: boolean; bold?: boolean; italic?: boolean; underline?: boolean; undercurl?: boolean; underdouble?: boolean; underdotted?: boolean; underdashed?: boolean; strikethrough?: boolean; blend?: number }
interface Info { kind?: string; ui_name?: string; hi_name?: string }
interface Highlight { attr: Attr; info: Info[] }
interface Line { first: string; prompt: string; text: string; pos: number; indent: number; special?: { c: string; shift: boolean } }
interface Pum { items: string[][]; selected: number; row: number; col: number; grid: number }
type Message = NvimMessage & { from: unknown }

const blank = (): Cell => ({ t: ' ', h: 0 })
const handle = (w: unknown): number => typeof w === 'number' ? w : (w as { id: number }).id
const hex = (n: number) => '#' + (n & 0xffffff).toString(16).padStart(6, '0')

const ROLES: Record<string, NvimStyle['role']> = { Visual: 'visual', VisualNOS: 'visual', Search: 'search', Substitute: 'search', CurSearch: 'current-search', IncSearch: 'current-search' }
/** backgrounds a whole line or window gets: they are the colour scheme's, not a mark's */
const AMBIENT = ['Normal', 'NormalNC', 'CursorLine', 'CursorColumn', 'ColorColumn']

const fonts = (a: Attr): NvimStyle => ({
  ...(a.bold && { bold: true as const }), ...(a.italic && { italic: true as const }),
  ...((a.underline || a.underdouble || a.underdotted || a.underdashed) && { underline: true as const }),
  ...(a.undercurl && { undercurl: true as const }), ...(a.strikethrough && { strike: true as const }),
})

const sameStyle = (a: NvimStyle, b: NvimStyle) => a.role === b.role && a.fg === b.fg && a.bg === b.bg && a.bold === b.bold &&
  a.italic === b.italic && a.underline === b.underline && a.undercurl === b.undercurl && a.strike === b.strike

/** Cells to a row; `keep` is the cursor's cell, or -1. `at` is that cell as a range of the text. */
function toRow(line: Cell[], styleOf: (c: Cell) => NvimStyle, keep: number): { row: NvimRow; from: number; to: number } {
  const styles = line.map(styleOf)
  const styled = (i: number) => { for (const _ in styles[i]) return true; return false }
  let last = line.length - 1
  while (last >= 0 && last !== keep && (line[last]!.t === ' ' || line[last]!.t === '') && !styled(last)) last--
  let text = '', end = 0, from = -1, to = -1
  const cells: number[] = []
  const spans: NvimRow['spans'] = []
  for (let i = 0; i <= last; i++) {
    const t = line[i]!.t
    if (!t) continue // the second cell of a wide character
    const start = text.length, width = line[i + 1]?.t === '' ? 2 : 1
    text += t
    for (let k = start; k < text.length; k++) cells.push(i)
    end = i + width
    if (keep >= i && keep < end) { from = start; to = text.length }
    if (!styled(i)) continue
    const prev = spans.at(-1)
    if (prev && prev.to === start && sameStyle(prev, styles[i]!)) prev.to = text.length
    else spans.push({ from: start, to: text.length, ...styles[i] })
  }
  if (from < 0) from = to = text.length
  const plain = end === text.length && cells.every((c, k) => c === k)
  return { row: plain ? { text, spans } : { text, spans, cells: [...cells, end] }, from, to }
}

const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦\u{20000}-\u{3fffd}]|\p{Emoji_Presentation}|️/u
let segmenter: Intl.Segmenter | undefined
/** for text the screen makes itself (the popup menu); grid text arrives as cells */
function toCells(s: string, h: number): Cell[] {
  const out: Cell[] = []
  for (const { segment } of (segmenter ??= new Intl.Segmenter()).segment(s.replace(/[\x00-\x1f]/g, ' '))) {
    out.push({ t: segment, h })
    if (WIDE.test(segment)) out.push({ t: '', h })
  }
  return out
}

const utf16At = (s: string, bytes: number) => Buffer.from(s).subarray(0, Math.max(0, bytes)).toString().length
const chunks = (content: unknown): string => Array.isArray(content) ? content.map(c => String((c as unknown[])[1] ?? '')).join('') : ''
const bounded = (s: string) => s.length > MAX_MESSAGE_CHARS ? s.slice(0, MAX_MESSAGE_CHARS - 1) + '…' : s
const levelOf = (kind: string): NvimMessage['kind'] =>
  /^(emsg|echoerr|lua_error|rpc_error|shell_err)$/.test(kind) ? 'error' : kind === 'wmsg' ? 'warning' : 'info'

export class Screen {
  /** `flush` events seen */
  flushed = 0
  private prompt = -1
  private grids = new Map<number, Grid>()
  private wins = new Map<number, Win>()
  private hls = new Map<number, Highlight>()
  private groups = new Map<string, number>()
  private fg = 0x000000
  private bg = 0xffffff
  private cursor = { grid: 1, row: 0, col: 0 }
  /** per grid: screen rows above the first one (scroll_delta counts those) */
  private viewports = new Map<number, { topline: number; botline: number; lines: number; top: number }>()
  private lines = new Map<number, Line>()
  private block: string[] = []
  private pum: Pum | null = null
  private messages: Message[] = []
  private nextMessage = 1
  private pending = ''

  setPrompt(win: number | { id: number }): void { this.prompt = handle(win) }

  /** nvim says msg_clear rarely: the caller drops old messages when the person goes on */
  clearMessages(): void { this.messages = [] }

  apply(events: readonly unknown[]): void {
    const shows = events.reduce<number>((n, e) => n + ((e as unknown[])[0] === 'msg_show' ? (e as unknown[]).length - 1 : 0), 0)
    for (const event of events) {
      const [name, ...calls] = event as [string, ...any[][]]
      for (const a of calls) this.event(name, a, shows)
    }
  }

  private event(name: string, a: any[], shows: number): void {
    switch (name) {
      case 'flush': this.flushed++; break
      case 'grid_resize': this.resize(a[0], a[1], a[2]); break
      case 'grid_line': this.line(a[0], a[1], a[2], a[3]); break
      case 'grid_scroll': this.scroll(a[0], a[1], a[2], a[3], a[4], a[5]); break
      case 'grid_clear': for (const l of this.grids.get(a[0])?.lines ?? []) for (let i = 0; i < l.length; i++) l[i] = blank(); break
      case 'grid_destroy': this.grids.delete(a[0]); this.wins.delete(a[0]); this.viewports.delete(a[0]); break
      case 'grid_cursor_goto': this.cursor = { grid: a[0], row: a[1], col: a[2] }; break
      case 'default_colors_set': this.fg = a[0] < 0 ? this.fg : a[0]; this.bg = a[1] < 0 ? this.bg : a[1]; break
      case 'hl_attr_define': this.hls.set(a[0], { attr: a[1], info: a[3] ?? [] }); break
      case 'hl_group_set': this.groups.set(a[0], a[1]); break
      case 'win_pos': this.wins.set(a[0], { float: false, win: handle(a[1]), row: a[2], col: a[3], hidden: false }); break
      // 0.10 ends at zindex; later ones add compindex, screen_row, screen_col
      case 'win_float_pos': this.wins.set(a[0], {
        float: true, win: handle(a[1]), corner: a[2], anchor: a[3], row: a[4], col: a[5], z: a[7] ?? 50, order: a[8] ?? 0,
        screen: a[10] === undefined ? undefined : [a[9], a[10]], hidden: false,
      }); break
      case 'win_hide': { const w = this.wins.get(a[0]); if (w) w.hidden = true; break }
      case 'win_close': { const w = this.wins.get(a[0]); if (w) w.hidden = true; break }
      case 'win_viewport': {
        const before = this.viewports.get(a[0])
        this.viewports.set(a[0], { topline: a[2], botline: a[3], lines: a[6], top: Math.max(a[2], before ? before.top + (a[7] ?? a[2] - before.topline) : a[2]) })
        break
      }
      case 'cmdline_show': this.lines.set(a[5], { first: a[2], prompt: a[3], text: chunks(a[0]), pos: a[1], indent: a[4] }); break
      case 'cmdline_pos': { const l = this.lines.get(a[1]); if (l) { l.pos = a[0]; delete l.special } break }
      case 'cmdline_special_char': { const l = this.lines.get(a[2]); if (l) l.special = { c: a[0], shift: a[1] }; break }
      case 'cmdline_hide': {
        const level: number = a[0] ?? Math.max(0, ...this.lines.keys())
        for (const k of [...this.lines.keys()]) if (k >= level) this.lines.delete(k)
        if (this.pum?.grid === -1) this.pum = null
        break
      }
      case 'cmdline_block_show': this.block = (a[0] as unknown[]).map(chunks); break
      case 'cmdline_block_append': this.block = [...this.block, chunks(a[0])].slice(-200); break
      case 'cmdline_block_hide': this.block = []; break
      case 'popupmenu_show': this.pum = { items: a[0], selected: a[1], row: a[2], col: a[3], grid: a[4] }; break
      case 'popupmenu_select': if (this.pum) this.pum.selected = a[0]; break
      case 'popupmenu_hide': this.pum = null; break
      case 'msg_show': this.show(a, shows); break
      case 'msg_clear': this.messages = []; break
      case 'msg_showcmd': this.pending = chunks(a[0]); break
      case 'msg_history_show': {
        this.messages = []
        for (const [kind, content, append] of (a[0] as [string, unknown, boolean?][]).slice(-MAX_MESSAGES)) this.add(kind, chunks(content), append)
        break
      }
    }
  }

  private show([kind, content, replaceLast, , append, id]: any[], shows: number): void {
    if (kind === 'empty') { if (shows === 1) this.messages = []; return }
    const text = chunks(content)
    const same = id === undefined || id === -1 ? undefined : this.messages.find(m => m.from === id)
    const target = same ?? (replaceLast ? this.messages.at(-1) : undefined)
    if (!target) return this.add(kind, text, append, id)
    Object.assign(target, { kind: levelOf(kind), text: bounded(text.trimEnd()), from: id })
  }

  private add(kind: string, text: string, append?: boolean, from?: unknown): void {
    const last = this.messages.at(-1)
    if (append && last) { last.text = bounded(last.text + text); return }
    if (!text.trim()) return
    this.messages.push({ id: this.nextMessage++, kind: levelOf(kind), text: bounded(text.trimEnd()), from })
    if (this.messages.length > MAX_MESSAGES) this.messages.shift()
  }

  private resize(id: number, w: number, h: number): void {
    const old = this.grids.get(id)?.lines ?? []
    this.grids.set(id, { w, lines: Array.from({ length: h }, (_, r) => Array.from({ length: w }, (_, c) => old[r]?.[c] ?? blank())) })
  }

  private line(id: number, row: number, col: number, cells: [string, number?, number?][]): void {
    const g = this.grids.get(id), line = g?.lines[row]
    if (!line) return
    let h = 0
    for (const [t, hl, repeat = 1] of cells) {
      if (hl !== undefined) h = hl
      for (let k = 0; k < repeat && col < g!.w; k++) line[col++] = { t, h }
    }
  }

  private scroll(id: number, top: number, bot: number, left: number, right: number, rows: number): void {
    const lines = this.grids.get(id)?.lines
    if (!lines) return
    const src = lines.map(l => l.slice(left, right))
    for (let r = top; r < bot; r++) {
      if (r + rows < top || r + rows >= bot || !lines[r]) continue
      for (let c = left; c < right; c++) lines[r]![c] = src[r + rows]![c - left]!
    }
  }

  private has(h: number, ui: string): boolean { return !!this.hls.get(h)?.info.some(i => i.ui_name === ui) }

  private colors(a: Attr): { fg: number; bg: number } {
    const fg = a.foreground ?? this.fg, bg = a.background ?? this.bg
    return a.reverse ? { fg: bg, bg: fg } : { fg, bg }
  }

  /** D2's rule for the prompt's text */
  private promptStyle(): (c: Cell) => NvimStyle {
    const ambient = new Set([this.bg])
    for (const name of AMBIENT) {
      const bg = this.hls.get(this.groups.get(name) ?? -1)?.attr.background
      if (bg !== undefined) ambient.add(bg)
    }
    const seen = new Map<number, NvimStyle>()
    const make = (h: number): NvimStyle => {
      const hl = this.hls.get(h)
      if (!h || !hl) return {}
      const { attr, info } = hl
      // the last item of the stack is the one on top
      const role = ROLES[info.findLast(i => ROLES[i.ui_name ?? ''])?.ui_name ?? info.findLast(i => ROLES[i.hi_name ?? ''])?.hi_name ?? '']
      if (role) return { role, ...fonts(attr) }
      if (!attr.reverse && (attr.background === undefined || ambient.has(attr.background))) return fonts(attr)
      const { fg, bg } = this.colors(attr)
      return { fg: hex(fg), bg: hex(bg), ...fonts(attr) }
    }
    return c => seen.get(c.h) ?? (seen.set(c.h, make(c.h)), seen.get(c.h)!)
  }

  /** A float keeps its colours: the commonest pair is the float's, spans carry what differs. */
  private paint(lines: Cell[][], cursor: { row: number; col: number } | null) {
    const tally = { fg: new Map<number, number>(), bg: new Map<number, number>() }
    const count = (m: Map<number, number>, k: number) => m.set(k, (m.get(k) ?? 0) + 1)
    for (const l of lines) for (const c of l) {
      const { fg, bg } = this.colors(this.hls.get(c.h)?.attr ?? {})
      count(tally.bg, bg)
      if (c.t !== ' ' && c.t !== '') count(tally.fg, fg)
    }
    const top = (m: Map<number, number>, or: number) => [...m].reduce((best, e) => e[1] > best[1] ? e : best, [or, 0] as [number, number])[0]
    const fg = top(tally.fg, this.fg), bg = top(tally.bg, this.bg)
    const styleOf = (c: Cell): NvimStyle => {
      const attr = this.hls.get(c.h)?.attr ?? {}, own = this.colors(attr), font = fonts(attr)
      const inked = c.t !== ' ' || font.underline || font.undercurl || font.strike
      return { ...(inked && own.fg !== fg && { fg: hex(own.fg) }), ...(own.bg !== bg && { bg: hex(own.bg) }), ...font }
    }
    let at: NvimAt | undefined
    const rows = lines.map((l, r) => {
      const here = cursor?.row === r
      const made = toRow(l, styleOf, here ? cursor.col : -1)
      if (here) at = { row: r, from: made.from, to: made.to }
      return made.row
    })
    return { rows, fg: hex(fg), bg: hex(bg), at }
  }

  private promptGrid(): number {
    for (const [id, w] of this.wins) if (!w.float && w.win === this.prompt) return id
    return -1
  }

  /** Where a float sits, seen from the page: the prompt, nvim's screen, or a float that is shown. */
  private anchorOf(w: Win & { float: true }, grid: Grid, prompt: number): NvimFloat['anchor'] {
    let { anchor, row, col } = w
    const corner = w.corner
    // a hidden float cannot be drawn on: go on to what it is anchored to
    for (let hops = 0; hops < 16; hops++) {
      const on = this.wins.get(anchor), g = this.grids.get(anchor)
      if (!on?.float || !on.hidden || !g) break
      row += on.row - (on.corner[0] === 'S' ? g.lines.length : 0)
      col += on.col - (on.corner[1] === 'E' ? g.w : 0)
      anchor = on.anchor
    }
    const on = this.wins.get(anchor)
    if (anchor === prompt) return { to: 'prompt', corner, row, cell: col }
    if (on?.float && !on.hidden) return { to: 'float', id: anchor, corner, row, cell: col }
    if (on && !on.float) { row += on.row; col += on.col }
    else if (anchor !== 1 && w.screen) {
      const [r, c] = w.screen
      return this.onEditor('NW', r, c, grid)
    }
    return this.onEditor(corner, row, col, grid)
  }

  private onEditor(corner: Corner, row: number, cell: number, grid: Grid): NvimFloat['anchor'] {
    const height = grid.lines.length, screen = this.grids.get(1)?.lines.length ?? 0
    const middle = (corner[0] === 'S' ? row - height : row) + height / 2
    return { to: 'editor', corner, row, cell, ...(middle > screen / 2 && { lower: true }) }
  }

  private floats(prompt: number, inCmdline: boolean): NvimFloat[] {
    const out: (NvimFloat & { order: number })[] = []
    for (const [id, w] of this.wins) {
      const grid = this.grids.get(id)
      if (!w.float || w.hidden || !grid?.w || !grid.lines.length) continue
      // a backdrop: nothing on it and see-through, it only dims what is below in a terminal
      if (grid.lines.every(l => l.every(c => c.t === ' ')) && grid.lines.some(l => l.some(c => (this.hls.get(c.h)?.attr.blend ?? 0) > 0))) continue
      const cursor = !inCmdline && this.cursor.grid === id ? this.cursor : null
      const { rows, fg, bg, at } = this.paint(grid.lines, cursor)
      out.push({ id, rows, cols: grid.w, fg, bg, anchor: this.anchorOf(w, grid, prompt), z: w.z, order: w.order, ...(at && { at }) })
    }
    const menu = this.completionMenu(prompt)
    if (menu) out.push(menu)
    return out.sort((a, b) => a.z - b.z || a.order - b.order || a.id - b.id).map(({ order, ...f }) => f)
  }

  /** nvim's completion menu in a window, which ext_popupmenu leaves to us: a float below the word (id 0) */
  private completionMenu(prompt: number): (NvimFloat & { order: number }) | null {
    const p = this.pum
    if (!p || p.grid === -1 || !p.items.length) return null
    const first = Math.min(Math.max(0, p.selected - PUM_ROWS + 1), Math.max(0, p.items.length - PUM_ROWS))
    const group = (name: string) => this.groups.get(name) ?? 0
    const lines = p.items.slice(first, first + PUM_ROWS).map((item, i) =>
      toCells(item.slice(0, 3).filter(Boolean).join(' ').slice(0, 200), group(first + i === p.selected ? 'PmenuSel' : 'Pmenu')))
    const cols = Math.max(...lines.map(l => l.length))
    for (const l of lines) { const h = l[0]?.h ?? group('Pmenu'); while (l.length < cols) l.push({ t: ' ', h }) }
    const { rows, fg, bg } = this.paint(lines, null)
    const to = p.grid === prompt ? { to: 'prompt' as const } : this.wins.get(p.grid)?.float ? { to: 'float' as const, id: p.grid } : { to: 'editor' as const }
    return { id: 0, rows, cols, fg, bg, anchor: { ...to, corner: 'NW', row: p.row + 1, cell: p.col }, z: PUM_Z, order: Infinity }
  }

  private cmdline(): NvimCmdline | null {
    const level = Math.max(0, ...this.lines.keys()), l = this.lines.get(level)
    if (!l) return null
    let text = l.text, cursor = utf16At(l.text, l.pos)
    if (l.special) {
      const over = l.special.shift ? 0 : String.fromCodePoint(text.codePointAt(cursor) ?? 0).length
      text = text.slice(0, cursor) + l.special.c + text.slice(cursor + over)
    }
    // the lines of an unfinished :function or heredoc, then the one being typed
    const before = (this.block.length ? this.block.join('\n') + '\n' : '') + ' '.repeat(l.indent)
    const menu = this.pum?.grid === -1 ? this.pum : null
    const first = menu ? Math.min(Math.max(0, menu.selected - MAX_MENU_ITEMS + 1), Math.max(0, menu.items.length - MAX_MENU_ITEMS)) : 0
    return {
      first: l.first, prompt: l.prompt, text: before + text, cursor: before.length + cursor,
      ...(menu && { menu: { items: menu.items.slice(first, first + MAX_MENU_ITEMS).map(i => String(i[0])), selected: menu.selected < 0 ? -1 : menu.selected - first } }),
    }
  }

  view(caller: ScreenCaller = {}): ScreenView {
    const id = this.promptGrid(), grid = this.grids.get(id), cmdline = this.cmdline()
    const cursor = !cmdline && this.cursor.grid === id ? this.cursor : null
    const rows: NvimRow[] = []
    let at: NvimAt | null = null
    const styleOf = this.promptStyle()
    for (const [r, line] of (grid?.lines ?? []).entries()) {
      // past the end of the buffer
      if (line[0] && this.has(line[0].h, 'EndOfBuffer')) continue
      // the `>` where a wide character did not fit is not text
      const end = line.at(-1)
      const cells = end?.t === '>' && this.has(end.h, 'NonText') ? [...line.slice(0, -1), blank()] : line
      const here = cursor?.row === r
      const made = toRow(cells, styleOf, here ? cursor.col : -1)
      if (here) at = { row: rows.length, from: made.from, to: made.to }
      rows.push(made.row)
    }
    const v = this.viewports.get(id)
    const top = v?.top ?? 0
    return {
      mode: modeOf(caller.mode ?? 'n'), recording: caller.recording ?? '', pending: this.pending, rows,
      scroll: caller.scroll ?? { top, total: top + rows.length + Math.max(0, (v?.lines ?? 0) - (v?.botline ?? 0)) },
      at, cmdline, floats: this.floats(id, !!cmdline),
      messages: this.messages.map(({ from, ...m }) => m),
    }
  }
}
