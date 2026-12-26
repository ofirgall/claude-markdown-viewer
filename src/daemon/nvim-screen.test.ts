// Redraw events to state: hand-written events in the shapes nvim 0.10 to 0.12 and KoalaVim's recorded streams send, then
// the same against a real `nvim --clean`, rows compared with the buffer.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { startNvim, type Nvim } from './nvim-process.ts'
import { MAX_MESSAGE_CHARS, MAX_MESSAGES, modeOf, Screen } from './nvim-screen.ts'

const WIN = { ext: 1, id: 1000 }
const ev = (name: string, ...calls: unknown[][]) => [name, ...calls]
const ui = (name: string, hi = name) => ({ kind: 'ui', ui_name: name, hi_name: hi, id: 1 })
const syntax = (name: string) => ({ kind: 'syntax', hi_name: name, id: 1 })
const def = (id: number, rgb: object, ...info: object[]) => ev('hl_attr_define', [id, rgb, {}, info])

/** a grid line from runs of [text, hl]; a wide character gets its empty second cell */
const line = (grid: number, row: number, ...runs: [string, number?][]) => {
  const cells: unknown[][] = []
  for (const [text, hl = 0] of runs) for (const { segment } of new Intl.Segmenter().segment(text)) {
    cells.push([segment, hl])
    if (/[一-鿿]|\p{Emoji_Presentation}/u.test(segment)) cells.push([''])
  }
  return ev('grid_line', [grid, row, 0, cells, false])
}

const BG = 0x101010, FG = 0xd0d0d0
function screen(cols = 20, rows = 6, events: unknown[] = []): Screen {
  const s = new Screen()
  s.setPrompt(WIN.id)
  s.apply([
    ev('default_colors_set', [FG, BG, 0xff0000, 0, 0]),
    def(1, { foreground: 0x505050 }, ui('EndOfBuffer', 'NonText')),
    ev('grid_resize', [1, 100, 30], [2, cols, rows]),
    ev('win_pos', [2, WIN, 0, 0, cols, rows]),
    ev('grid_cursor_goto', [2, 0, 0]),
    ...events,
    ev('flush', []),
  ])
  return s
}
const texts = (rows: { text: string }[]) => rows.map(r => r.text)

describe('modes', () => {
  it('maps nvim_get_mode to the protocol', () => {
    const got = Object.fromEntries(['n', 'niI', 'no', 'nov', 'v', 'vs', 'V', '\x16', 's', '\x13', 'i', 'ic', 'R', 'Rv', 'c', 'cv', 'r', 'rm', 'r?', 't', '!'].map(m => [m, modeOf(m)]))
    expect(got).toEqual({
      n: 'normal', niI: 'normal', no: 'operator', nov: 'operator', v: 'visual', vs: 'visual', V: 'visual-line', '\x16': 'visual-block',
      s: 'select', '\x13': 'select', i: 'insert', ic: 'insert', R: 'replace', Rv: 'replace', c: 'cmdline', cv: 'cmdline',
      r: 'prompt', rm: 'prompt', 'r?': 'prompt', t: 'insert', '!': 'normal',
    })
  })
})

describe('rows', () => {
  it('maps UTF-16 units to cells for Hebrew, CJK and joined emoji, and leaves cells out when they are the index', () => {
    const family = '👨‍👩‍👧'
    const s = screen(20, 6, [
      line(2, 0, ['שָׁלוֹם abc']),
      line(2, 1, ['a世界b']),
      line(2, 2, [`x${family}y`]),
      line(2, 3, ['plain   ']),
      line(2, 4, ['~', 1]),
      line(2, 5, ['~', 1]),
      ev('grid_cursor_goto', [2, 1, 3]),
    ])
    const v = s.view()
    expect(texts(v.rows)).toEqual(['שָׁלוֹם abc', 'a世界b', `x${family}y`, 'plain'])
    // niqqud share their letter's cell
    expect(v.rows[0]!.cells!.slice(0, 4)).toEqual([0, 0, 0, 1])
    expect(v.rows[1]!.cells).toEqual([0, 1, 3, 5, 6])
    expect(v.rows[2]!.cells).toEqual([0, ...Array(family.length).fill(1), 3, 4])
    expect(v.rows[3]!.cells).toBeUndefined()
    // cell 3 is 界
    expect(v.at).toEqual({ row: 1, from: 2, to: 3 })
  })

  it('takes the right half of a wide character as that character', () => {
    const v = screen(10, 1, [line(2, 0, ['a世']), ev('grid_cursor_goto', [2, 0, 2])]).view()
    expect(v.at).toEqual({ row: 0, from: 1, to: 2 })
  })

  it('keeps blanks up to the cursor', () => {
    const v = screen(10, 1, [line(2, 0, ['ab        ']), ev('grid_cursor_goto', [2, 0, 4])]).view()
    expect(v.rows[0]!.text).toBe('ab   ')
    expect(v.at).toEqual({ row: 0, from: 4, to: 5 })
  })

  it('reads repeats, omitted highlight ids, partial lines, and drops the `>` before a wide character that did not fit', () => {
    const s = screen(8, 2, [
      def(2, {}, ui('NonText')),
      def(3, { bold: true }, syntax('B')),
      ev('grid_line', [2, 0, 0, [['a', 3], ['b'], ['-', 0, 3], ['c'], [' ', 0, 0], ['>', 2], ['x', 0]], true]),
      ev('grid_line', [2, 0, 7, [['>', 2]], true]),
      ev('grid_line', [2, 1, 2, [['z', 0]], false]),
    ])
    const v = s.view()
    expect(texts(v.rows)).toEqual(['ab---c>', '  z'])
    expect(v.rows[0]!.spans).toEqual([{ from: 0, to: 2, bold: true }])
  })

  it('follows grid_scroll both ways, a resize and a clear', () => {
    const s = screen(10, 4, [line(2, 0, ['one']), line(2, 1, ['two']), line(2, 2, ['three']), line(2, 3, ['four'])])
    s.apply([ev('grid_scroll', [2, 0, 4, 0, 10, 2, 0]), line(2, 2, ['five ']), line(2, 3, ['six  '])])
    expect(texts(s.view().rows)).toEqual(['three', 'four', 'five', 'six'])
    s.apply([ev('grid_scroll', [2, 0, 4, 0, 10, -1, 0]), line(2, 0, ['two  '])])
    expect(texts(s.view().rows)).toEqual(['two', 'three', 'four', 'five'])
    s.apply([ev('grid_resize', [2, 4, 2])])
    expect(texts(s.view().rows)).toEqual(['two', 'thre'])
    s.apply([ev('grid_clear', [2])])
    // the blank under the cursor stays
    expect(texts(s.view().rows)).toEqual([' ', ''])
  })

  it('counts scrolled rows from scroll_delta, or takes what the caller measured', () => {
    const s = screen(10, 2, [line(2, 0, ['a']), line(2, 1, ['b']), ev('win_viewport', [2, WIN, 0, 2, 0, 0, 5, 0])])
    expect(s.view().scroll).toEqual({ top: 0, total: 5 })
    // one buffer line that was two rows went out of sight
    s.apply([ev('win_viewport', [2, WIN, 1, 6, 4, 0, 5, 2])])
    expect(s.view().scroll).toEqual({ top: 2, total: 4 })
    expect(s.view({ scroll: { top: 3, total: 9 } }).scroll).toEqual({ top: 3, total: 9 })
  })

  it('counts flushes and passes the caller’s recording through', () => {
    const s = screen()
    expect(s.flushed).toBe(1)
    expect(s.view({ mode: 'i', recording: 'a' })).toMatchObject({ mode: 'insert', recording: 'a' })
  })
})

describe('highlights', () => {
  it('names Visual and the searches by role wherever they are in the stack, CurSearch apart from Search', () => {
    // stacks as KoalaVim sends them
    const s = screen(30, 1, [
      def(10, { background: 0x1436de }, ui('Search')),
      def(11, { background: 0x1436de, foreground: 0xd7d7d7 }, ui('CursorLine'), ui('CurSearch', 'Search')),
      def(12, { background: 0x652d67 }, ui('CursorLine'), syntax('Special'), syntax('ColorColumn'), ui('IncSearch')),
      def(13, { background: 0x1436de, bold: true }, syntax('Constant'), syntax('Substitute')),
      def(14, { background: 0x4f5258 }, ui('Search'), ui('Visual')),
      line(2, 0, ['aa', 10], ['bb', 11], ['cc', 12], ['dd', 13], ['ee', 14]),
    ])
    expect(s.view().rows[0]!.spans).toEqual([
      { from: 0, to: 2, role: 'search' }, { from: 2, to: 6, role: 'current-search' },
      { from: 6, to: 8, role: 'search', bold: true }, { from: 8, to: 10, role: 'visual' },
    ])
  })

  it('keeps a mark’s own background with its colours, and only the font of everything else', () => {
    const s = screen(30, 1, [
      ev('hl_group_set', ['CursorLine', 20], ['ColorColumn', 21]),
      def(20, { background: 0x222222 }, ui('CursorLine')),
      def(21, { background: 0x333333 }, ui('ColorColumn')),
      def(22, { foreground: 0xff0000, italic: true, underdouble: true }, syntax('@markup')),
      def(23, { background: 0xff007c, foreground: 0xffffff, bold: true }, syntax('FlashLabel')),
      def(24, { foreground: 0x00ff00, background: 0x222222 }, ui('CursorLine'), syntax('Title')),
      def(25, { foreground: 0x00ff00, background: 0x333333, strikethrough: true }, syntax('X'), syntax('ColorColumn')),
      def(26, { reverse: true }, syntax('Rev')),
      line(2, 0, ['a', 22], ['b', 23], ['c', 24], ['d', 25], ['e', 26], ['f', 20]),
    ])
    expect(s.view().rows[0]!.spans).toEqual([
      { from: 0, to: 1, italic: true, underline: true },
      { from: 1, to: 2, fg: '#ffffff', bg: '#ff007c', bold: true },
      { from: 3, to: 4, strike: true },
      { from: 4, to: 5, fg: '#101010', bg: '#d0d0d0' },
    ])
  })

  it('keeps marked blanks of a `$` block, each line to its own end', () => {
    const s = screen(20, 3, [
      def(10, { background: 0x505050 }, ui('Visual')),
      line(2, 0, ['a'], ['lpha ', 10]), line(2, 1, ['b'], ['e', 10]), line(2, 2, ['g'], ['amma', 10]),
    ])
    const rows = s.view({ mode: '\x16' }).rows
    expect(rows.map(r => [r.text, r.spans.map(x => [x.from, x.to])])).toEqual([['alpha ', [[1, 6]]], ['be', [[1, 2]]], ['gamma', [[1, 5]]]])
  })
})

describe('floats', () => {
  const float = (grid: number, anchor: string, on: number, row: number, col: number, z = 50, extra: unknown[] = [true, z, 1, 0, 0]) =>
    ev('win_float_pos', [grid, { ext: 1, id: 1000 + grid }, anchor, on, row, col, ...(extra.length ? extra : [])])
  const box = (grid: number, w: number, h: number) => ev('grid_resize', [grid, w, h])
  const base = [
    def(30, { background: 0x202030, foreground: 0xeeeeee }, ui('NormalFloat')),
    def(31, { background: 0x202030, foreground: 0x8888ff }, ui('FloatBorder')),
  ]

  it('draws a bordered float beside the prompt in its own colours, with the cursor when it has it', () => {
    const s = screen(20, 3, [
      ...base, box(4, 6, 3),
      line(4, 0, ['╭────╮', 31]), line(4, 1, ['│', 31], ['hi  ', 30], ['│', 31]), line(4, 2, ['╰────╯', 31]),
      float(4, 'SW', 2, 1, 3),
      ev('grid_cursor_goto', [4, 1, 2]),
    ])
    const v = s.view()
    expect(v.at).toBeNull()
    expect(v.floats).toEqual([{
      id: 4, cols: 6, fg: '#8888ff', bg: '#202030', z: 50, anchor: { to: 'prompt', corner: 'SW', row: 1, cell: 3 }, at: { row: 1, from: 2, to: 3 },
      rows: [{ text: '╭────╮', spans: [] }, { text: '│hi  │', spans: [{ from: 1, to: 3, fg: '#eeeeee' }] }, { text: '╰────╯', spans: [] }],
    }])
  })

  it('places which-key’s two windows: one on the editor’s lower half, one on that float, in z order', () => {
    const s = screen(100, 3, [
      ...base,
      box(9, 100, 1), line(9, 0, ['esc close', 30]), float(9, 'NW', 8, 20, 0, 1001, [false, 1001, 2, 29, 0]),
      box(8, 100, 21), line(8, 1, ['  g ➜ go', 30]), float(8, 'NW', 1, 9, 0, 1000, [false, 1000, 1, 9, 0]),
    ])
    const floats = s.view().floats
    expect(floats.map(f => [f.id, f.anchor])).toEqual([
      [8, { to: 'editor', corner: 'NW', row: 9, cell: 0, lower: true }],
      [9, { to: 'float', id: 8, corner: 'NW', row: 20, cell: 0 }],
    ])
  })

  it('keeps a notification in the upper half, reads the 0.10 shape, and follows hide and close', () => {
    const s = screen(20, 3, [...base, box(5, 10, 4), line(5, 0, ['note', 30]), float(5, 'NE', 1, 0, 100, 100, [true, 100])])
    expect(s.view().floats[0]!.anchor).toEqual({ to: 'editor', corner: 'NE', row: 0, cell: 100 })
    s.apply([ev('win_hide', [5])])
    expect(s.view().floats).toEqual([])
    s.apply([float(5, 'NE', 1, 0, 100)])
    expect(s.view().floats).toHaveLength(1)
    s.apply([ev('win_close', [5]), ev('grid_destroy', [5])])
    expect(s.view().floats).toEqual([])
  })

  it('goes through a hidden float to what that one is anchored to', () => {
    const s = screen(20, 3, [
      ...base, box(5, 8, 4), float(5, 'NW', 2, 2, 3), box(6, 4, 1), line(6, 0, ['x', 30]), float(6, 'NW', 5, 1, 1), ev('win_hide', [5]),
    ])
    expect(s.view().floats.map(f => f.anchor)).toEqual([{ to: 'prompt', corner: 'NW', row: 3, cell: 4 }])
  })

  it('leaves out an empty see-through backdrop', () => {
    const s = screen(20, 3, [def(32, { background: 0, blend: 60 }, syntax('Backdrop')), box(7, 100, 30), ev('grid_line', [7, 0, 0, [[' ', 32, 100]], false]), float(7, 'NW', 1, 0, 0)])
    expect(s.view().floats).toEqual([])
  })

  it('draws the completion menu as a float below its word, the chosen row apart', () => {
    const s = screen(20, 3, [
      ev('hl_group_set', ['Pmenu', 40], ['PmenuSel', 41]),
      def(40, { background: 0x111111 }, ui('Pmenu')), def(41, { background: 0x999999 }, ui('PmenuSel')),
      ev('popupmenu_show', [[['alpha', 'v', '', ''], ['世界', '', '', '']], 0, 1, 4, 2]),
      ev('popupmenu_select', [1]),
    ])
    expect(s.view().floats).toEqual([{
      id: 0, cols: 7, fg: '#d0d0d0', bg: '#111111', z: 100, anchor: { to: 'prompt', corner: 'NW', row: 2, cell: 4 },
      rows: [{ text: 'alpha v', spans: [] }, { text: '世界   ', spans: [{ from: 0, to: 5, bg: '#999999' }], cells: [0, 2, 4, 5, 6, 7] }],
    }])
    s.apply([ev('popupmenu_hide', [])])
    expect(s.view().floats).toEqual([])
  })
})

describe('command line', () => {
  const show = (text: string, pos: number, first = ':', prompt = '', indent = 0, level = 1) =>
    ev('cmdline_show', [[[0, text, 0]], pos, first, prompt, indent, level, 0])

  it('gives the cursor in UTF-16 units from nvim’s bytes, with indent and the special character', () => {
    const s = screen(20, 3, [show('אב😀c', 8)])
    expect(s.view().cmdline).toEqual({ first: ':', prompt: '', text: 'אב😀c', cursor: 4 })
    expect(s.view().at).toBeNull()
    s.apply([ev('cmdline_pos', [2, 1]), ev('cmdline_special_char', ['"', true, 1])])
    expect(s.view().cmdline).toMatchObject({ text: 'א"ב😀c', cursor: 1 })
    s.apply([show('ab', 1, '', 'Name: ', 2)])
    expect(s.view().cmdline).toEqual({ first: '', prompt: 'Name: ', text: '  ab', cursor: 3 })
    s.apply([ev('cmdline_hide', [1, false])])
    expect(s.view().cmdline).toBeNull()
  })

  it('shows the innermost level and the lines of a block', () => {
    const s = screen(20, 3, [show('one', 3), show('1+1', 3, '=', '', 0, 2)])
    expect(s.view().cmdline).toMatchObject({ first: '=', text: '1+1' })
    s.apply([ev('cmdline_hide', [2, true])])
    expect(s.view().cmdline).toMatchObject({ first: ':', text: 'one' })
    s.apply([ev('cmdline_block_show', [[[[0, 'function! F()', 0]]]]), ev('cmdline_block_append', [[[0, '  echo 1', 0]]]), show('end', 3)])
    expect(s.view().cmdline).toMatchObject({ text: 'function! F()\n  echo 1\nend', cursor: 26 })
    s.apply([ev('cmdline_block_hide', [])])
    expect(s.view().cmdline).toMatchObject({ text: 'end', cursor: 3 })
  })

  it('has the wildmenu as its menu, bounded around the chosen item', () => {
    const items = Array.from({ length: 900 }, (_, i) => [`item${i}`, '', '', ''])
    const s = screen(20, 3, [show('e ', 2), ev('popupmenu_show', [items, -1, 0, 2, -1])])
    expect(s.view().cmdline!.menu).toMatchObject({ selected: -1 })
    expect(s.view().floats).toEqual([])
    s.apply([ev('popupmenu_select', [700])])
    const menu = s.view().cmdline!.menu!
    expect([menu.items.length, menu.items[menu.selected]]).toEqual([500, 'item700'])
    s.apply([ev('cmdline_hide', [1, false])])
    s.apply([show('x', 1)])
    expect(s.view().cmdline!.menu).toBeUndefined()
  })
})

describe('messages', () => {
  const msg = (kind: string, text: string, replace = false, append = false, id?: number) =>
    ev('msg_show', [kind, [[0, text, 0]], replace, false, append, ...(id === undefined ? [] : [id, ''])])
  const got = (s: Screen) => s.view().messages.map(m => [m.kind, m.text])

  it('has kinds, several lines and chunks, append, replace_last and ids', () => {
    const s = screen(20, 3, [
      ev('msg_show', ['emsg', [[1, 'E5: one\n', 1], [0, 'two', 0]], false]),
      msg('wmsg', 'search hit BOTTOM'), msg('echo', 'a'), msg('echo', 'b', false, true), msg('search_cmd', '/x     '),
      msg('search_count', '/x [1/2]', true), msg('progress', '10%', false, false, 7), msg('confirm', 'Sure?'), msg('progress', '90%', false, false, 7),
    ])
    expect(got(s)).toEqual([['error', 'E5: one\ntwo'], ['warning', 'search hit BOTTOM'], ['info', 'ab'], ['info', '/x [1/2]'], ['info', '90%'], ['info', 'Sure?']])
    expect(new Set(s.view().messages.map(m => m.id)).size).toBe(6)
  })

  it('is cleared by msg_clear, a lone empty message and the caller, and takes the history', () => {
    const s = screen(20, 3, [msg('echo', 'x')])
    s.apply([ev('msg_show', ['empty', [], false], ['echo', [[0, 'y', 0]], false])])
    expect(got(s)).toEqual([['info', 'x'], ['info', 'y']])
    s.apply([ev('msg_show', ['empty', [], false, false, false, -1, ''])])
    expect(got(s)).toEqual([])
    s.apply([msg('echo', 'x'), ev('msg_clear', [])])
    expect(got(s)).toEqual([])
    s.apply([ev('msg_history_show', [[['emsg', [[0, 'E1', 0]], false], ['echo', [[0, 'hi', 0]], false]], false])])
    expect(got(s)).toEqual([['error', 'E1'], ['info', 'hi']])
    s.clearMessages()
    expect(got(s)).toEqual([])
  })

  it('stays bounded, and keeps the showcmd keys as pending', () => {
    const s = screen()
    for (let i = 0; i < MAX_MESSAGES + 5; i++) s.apply([msg('echo', `m${i}`)])
    s.apply([msg('echo', 'z'.repeat(MAX_MESSAGE_CHARS * 2)), ev('msg_showcmd', [[[0, '2d', 0]]]), ev('msg_showmode', [[[0, 'recording @a', 0]]])])
    const v = s.view()
    expect(v.messages).toHaveLength(MAX_MESSAGES)
    expect(v.messages.at(-1)!.text).toHaveLength(MAX_MESSAGE_CHARS)
    expect([v.pending, v.recording]).toEqual(['2d', ''])
  })
})

let version = ''
try { version = execFileSync('nvim', ['--version'], { encoding: 'utf8' }).split('\n')[0]! } catch {}

describe.skipIf(!version)(`against a real nvim (${version || 'skipped: nvim is not on PATH'})`, () => {
  let dir: string, nvim: Nvim
  const s = new Screen()
  const COLS = 20

  /** until what nvim sent for the last call is flushed */
  const settle = async () => {
    await nvim.request('nvim_get_mode')
    await nvim.request('nvim_exec_lua', 'vim.cmd.redraw()', [])
    await new Promise(r => setTimeout(r, 50))
  }
  const view = async () => s.view({ mode: (await nvim.request<{ mode: string }>('nvim_get_mode')).mode })
  const keys = async (k: string) => { await nvim.request('nvim_input', k); await settle() }
  const lua = (code: string, ...args: unknown[]) => nvim.request<any>('nvim_exec_lua', code, args)
  const reset = async (lines: string[]) => {
    await keys('<Esc><Esc>')
    await lua('vim.api.nvim_buf_set_lines(0, 0, -1, false, ...) vim.cmd("noh") vim.api.nvim_win_set_cursor(0, {1, 0})', lines)
    await settle()
    s.clearMessages()
  }

  beforeAll(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-screen-'))
    nvim = await startNvim({
      command: 'nvim --clean -i NONE', cwd: dir, runDir: dir, cols: COLS, rows: 12,
      onNotification: (m, a) => { if (m === 'redraw') s.apply(a) },
    })
    await lua('vim.o.laststatus=0 vim.o.showtabline=0 vim.wo.wrap=true vim.wo.linebreak=true vim.o.arabicshape=false')
    s.setPrompt(await nvim.request('nvim_get_current_win'))
    await settle()
  })
  afterAll(async () => { await nvim?.close(); fs.rmSync(dir, { recursive: true, force: true }) })

  it('wraps Hebrew, CJK and emoji into rows that add up to the buffer', async () => {
    const lines = ['שָׁלוֹם עולם, זה משפט ארוך שצריך להישבר לשורות', 'a'.repeat(COLS - 1) + '世界', 'fam 👨‍👩‍👧 done é', '', 'end']
    await reset(lines)
    const v = await view()
    const all = v.rows.map(r => r.text)
    expect(all.join('').replace(/ /g, '')).toBe(lines.join('').replace(/ /g, ''))
    expect(all.length).toBeGreaterThan(lines.length)
    // the wide character that did not fit leaves no `>` behind
    expect(all).toContain('a'.repeat(COLS - 1))
    const family = v.rows.find(r => r.text.startsWith('fam'))!
    expect(family.cells![family.text.indexOf('done')]).toBe('fam 👨‍👩‍👧 '.length - '👨‍👩‍👧'.length + 2)
    expect(v.at).toEqual({ row: 0, from: 0, to: 'שָׁ'.length })
  })

  it('marks a `$` block to each line’s own end, and CurSearch apart from Search', async () => {
    await reset(['alpha beta', 'ab', 'abcdef'])
    await keys('l<C-v>jj$')
    let v = await view()
    expect(v.mode).toBe('visual-block')
    const marked = v.rows.map(r => r.spans.filter(x => x.role === 'visual').map(x => r.text.slice(x.from, x.to).trimEnd()).join(''))
    expect(marked).toEqual(['lpha beta', 'b', 'bcdef'])

    await reset(['one two one'])
    await keys('/one<CR>')
    v = await view()
    expect(v.rows[0]!.spans.map(x => [x.from, x.role])).toEqual([[0, 'search'], [8, 'current-search']])
  })

  it('scrolls a prompt taller than its grid', async () => {
    await reset(['x'.repeat(45), ...Array.from({ length: 8 }, (_, i) => `line ${i}`)])
    const grid = 2
    await nvim.request('nvim_ui_try_resize_grid', grid, COLS, 3)
    await keys('G')
    let v = await view()
    expect(v.rows.map(r => r.text)).toEqual(['line 5', 'line 6', 'line 7'])
    // three rows of the long line and five short ones
    expect(v.scroll).toEqual({ top: 8, total: 11 })
    await keys('gg')
    v = await view()
    expect(v.scroll.top).toBe(0)
    expect(v.at).toMatchObject({ row: 0, from: 0 })
    await nvim.request('nvim_ui_try_resize_grid', grid, COLS, 12)
    await settle()
  })

  it('has the command line with its menu, errors, several lines and a confirm prompt', async () => {
    await reset(['x'])
    await keys(':set nu<Tab>')
    let v = await view()
    expect(v.mode).toBe('cmdline')
    expect(v.cmdline).toMatchObject({ first: ':' })
    expect(v.cmdline!.menu!.items.length).toBeGreaterThan(1)
    expect(v.cmdline!.menu!.items[v.cmdline!.menu!.selected]).toBe(v.cmdline!.text.slice(4))

    await keys('<C-u>Nope<CR>')
    v = await view()
    expect(v.cmdline).toBeNull()
    expect(v.messages).toContainEqual(expect.objectContaining({ kind: 'error', text: expect.stringContaining('E492') }))

    s.clearMessages()
    await keys(':echo "a\\nb"<CR>')
    expect((await view()).messages.map(m => m.text)).toEqual(['a\nb'])

    s.clearMessages()
    await nvim.request('nvim_input', ':call confirm("Sure?", "&Yes\\n&No")<CR>')
    await new Promise(r => setTimeout(r, 200))
    v = s.view()
    expect(v.messages.map(m => m.text)).toContain('Sure?')
    expect(v.cmdline!.prompt).toContain('[Y]es')
    await keys('n')
    expect((await view()).cmdline).toBeNull()
  })

  it('shows a bordered float, one anchored to it, and the completion menu', async () => {
    await reset(['abc abd', ''])
    await lua(`local b = vim.api.nvim_create_buf(false, true) vim.api.nvim_buf_set_lines(b, 0, -1, false, {'hi 世'})
      _G.f = vim.api.nvim_open_win(b, false, {relative='cursor', row=1, col=0, width=6, height=1, border='rounded'})
      local c = vim.api.nvim_create_buf(false, true) vim.api.nvim_buf_set_lines(c, 0, -1, false, {'on'})
      _G.g = vim.api.nvim_open_win(c, false, {relative='win', win=_G.f, row=0, col=8, width=3, height=1, style='minimal'})`)
    await settle()
    const [a, b] = (await view()).floats
    expect(a!.rows.map(r => r.text)).toEqual(['╭──────╮', '│hi 世 │', '╰──────╯'])
    expect(a!.anchor).toEqual({ to: 'prompt', corner: 'NW', row: 1, cell: 0 })
    expect(b!.anchor).toMatchObject({ to: 'float', id: a!.id })
    await lua('vim.api.nvim_win_close(_G.g, true) vim.api.nvim_win_close(_G.f, true)')
    await keys('GA ab<C-n>')
    const v = await view()
    expect(v.floats.map(f => f.rows.map(r => r.text.trim()))).toEqual([['abc', 'abd']])
    expect(v.floats[0]!.anchor).toMatchObject({ to: 'prompt', row: 2, cell: 1 })
    await keys('<Esc>')
    expect((await view()).floats).toEqual([])
  })
})
