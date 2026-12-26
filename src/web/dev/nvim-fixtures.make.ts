// Rebuilds nvim-fixtures.json, the states the nvim harness draws, from a real `nvim --clean` through the daemon's session:
//   node src/web/dev/nvim-fixtures.make.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { startSession } from '../../daemon/nvim-session.ts'
import type { NvimItem, NvimState } from '../../shared/nvim-protocol.ts'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-fixtures-'))
const out: Record<string, NvimState> = {}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

const PROMPT = ['Refactor the parser so that errors carry a position.', '', '- keep the public API', '- add a test per error', '- no new dependencies'].join('\n')
const WIDE = ['emoji 🚀 and 👩‍👩‍👧 joined, then text', 'CJK 漢字かな mixed with latin', 'Hebrew: שלום עולם and back', 'tab\there'].join('\n')
const LONG = 'This paragraph is one line that goes on for long enough to be wrapped by nvim at word boundaries, so that motions by screen row have something to act on and the page draws the very same rows that nvim counts, including the last one.'
const MANY = Array.from({ length: 40 }, (_, i) => `line ${String(i + 1).padStart(2, '0')}: some words to scroll past`).join('\n')

const FLOATS = `
local function float(lines, cfg, enter, hl)
  local b = vim.api.nvim_create_buf(false, true)
  vim.api.nvim_buf_set_lines(b, 0, -1, false, lines)
  local w = vim.api.nvim_open_win(b, enter or false, vim.tbl_extend('force', { style = 'minimal', border = 'rounded' }, cfg))
  if hl then for _, h in ipairs(hl) do vim.api.nvim_buf_add_highlight(b, -1, h[1], h[2], h[3], h[4]) end end
  return w
end
_G.float = float
vim.keymap.set('n', ' k', function()
  float({ ' f  find file      g  +git ', ' w  write          q  quit ', ' b  +buffers       s  search ' },
    { relative = 'editor', anchor = 'SE', row = vim.o.lines - 1, col = vim.o.columns, width = 29, height = 3, title = ' <Space> ' },
    false, { { 'Function', 0, 1, 2 }, { 'Function', 0, 19, 20 }, { 'Function', 1, 1, 2 }, { 'Function', 1, 19, 20 }, { 'Function', 2, 1, 2 }, { 'Function', 2, 19, 20 } })
end)
vim.keymap.set('n', ' h', function()
  float({ 'parse(input: string): Ast', 'Throws ParseError with a position.' }, { relative = 'cursor', row = 1, col = 0, width = 36, height = 2 })
end)
vim.keymap.set('n', ' n', function()
  float({ 'Saved 3 files' }, { relative = 'editor', anchor = 'NE', row = 0, col = vim.o.columns, width = 20, height = 1 })
end)
vim.keymap.set('n', ' e', function()
  local w = float({ 'Pick one:', '  alpha', '  beta' }, { relative = 'cursor', row = 1, col = 2, width = 18, height = 3 }, true)
  vim.api.nvim_win_set_cursor(w, { 2, 2 })
end)
vim.keymap.set('n', ' s', function()
  local w = float({ 'outer', '', '', '' }, { relative = 'cursor', row = 1, col = 0, width = 30, height = 4 })
  float({ 'on the outer one' }, { relative = 'win', win = w, row = 1, col = 4, width = 18, height = 1, zindex = 60 })
end)
`
const config = path.join(tmp, 'floats.lua')
fs.writeFileSync(config, FLOATS)

async function scene(name: string, text: string, items: (NvimItem | string)[], o: { cols?: number; maxRows?: number; config?: boolean } = {}) {
  const s = await startSession({
    command: `nvim --clean -i NONE${o.config ? ` -u ${config}` : ''}`, cwd: tmp, runDir: tmp,
    start: { cols: o.cols ?? 72, maxRows: o.maxRows ?? 12, text }, onEvent: () => {},
  })
  let seq = 0, state = await s.state()
  for (const i of items) {
    const item: NvimItem = typeof i === 'string' ? { t: 'key', keys: i } : i
    state = (await s.input({ seq: ++seq, items: [item] })).state
    await sleep(30)
  }
  await sleep(60)
  state = await s.state()
  out[name] = state
  await s.close()
  return state
}

await scene('normal', PROMPT, ['gg', 'w'])
await scene('insert', PROMPT, ['gg', 'A', ' Thanks'])
await scene('empty', '', [])
await scene('replace', PROMPT, ['gg', 'R'])
await scene('operator', PROMPT, ['gg', 'd'])
await scene('visual', PROMPT, ['gg', 'w', 'v', 'jj', 'e'])
await scene('linewise', PROMPT, ['gg', 'jj', 'V', 'j'])
await scene('block', PROMPT, ['gg', 'jj', '0', '<C-v>', 'jj', '$'])
await scene('search', PROMPT, [':set hlsearch incsearch<CR>', 'gg', '/error<CR>'])
await scene('substitute', PROMPT, ['gg', ':%s/keep/drop'])
await scene('wrapped', LONG + '\n\nA second paragraph.', ['gg', 'gj', 'w'])
await scene('wide', WIDE, ['gg', '0', 'f🚀'])
await scene('wide-cjk', WIDE, ['gg', 'j', 'f漢'])
await scene('wide-block', WIDE, ['gg', '0', '<C-v>', '2j', '7l'])
await scene('scrolled', MANY, ['gg', '20j', 'zt'])
await scene('wildmenu', PROMPT, [':set nu<Tab>'])
await scene('wildmenu-late', PROMPT, [':set <Tab>', '<Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab><Tab>'])
await scene('error', PROMPT, [':nosuchcommand<CR>'])
await scene('messages', PROMPT, [':echo "first"<CR>', ':echoerr "second, an error"<CR>', ':echomsg "third"<CR>', ':messages<CR>'])
await scene('long-output', PROMPT, [':set all<CR>'])
await scene('pending', PROMPT, ['gg', 'qa', '2d'])
await scene('float-keys', PROMPT, ['gg', ' k'], { config: true })
await scene('float-cursor', PROMPT, ['G', '$', ' h'], { config: true })
await scene('float-notify', PROMPT, ['gg', ' n'], { config: true })
await scene('float-focus', PROMPT, ['gg', ' e'], { config: true })
await scene('float-nested', PROMPT, ['gg', ' s'], { config: true })

// what the mouse needs of nvim: repeated presses, and a drag past the box
const press = (row: number, cell: number): NvimItem => ({ t: 'mouse', button: 'left', action: 'press', mods: '', row, cell })
const release = (row: number, cell: number): NvimItem => ({ t: 'mouse', button: 'left', action: 'release', mods: '', row, cell })
const drag = (row: number, cell: number): NvimItem => ({ t: 'mouse', button: 'left', action: 'drag', mods: '', row, cell })
const word = await scene('tmp', PROMPT, [press(0, 2), release(0, 2), press(0, 2), release(0, 2)])
console.log('double click:', word.mode, word.selection && word.text.slice(word.selection.from, word.selection.to))
const up = await scene('tmp', MANY, ['gg', '20j', 'zt', press(2, 0), drag(1, 0), drag(-1, 0)], { maxRows: 6 })
console.log('drag above: top', up.scroll.top, up.mode)
const down = await scene('tmp', MANY, ['gg', press(2, 0), drag(5, 0), drag(6, 0)], { maxRows: 6 })
console.log('drag below: top', down.scroll.top, down.mode)
delete out.tmp

fs.writeFileSync(path.join(import.meta.dirname, 'nvim-fixtures.json'), JSON.stringify(out, null, 1).replace(/\n {3,}/g, ' ') + '\n')
fs.rmSync(tmp, { recursive: true, force: true })
for (const [k, v] of Object.entries(out)) console.log(k, v.mode, v.rows.length, v.floats.length ? 'floats ' + v.floats.map(f => JSON.stringify(f.anchor)).join(' ') : '', v.messages.length ? 'msgs ' + v.messages.length : '', v.cmdline ? 'cmd ' + v.cmdline.text + (v.cmdline.menu ? ` menu ${v.cmdline.menu.items.length}@${v.cmdline.menu.selected}` : '') : '')
process.exit(0)
