// Against a real nvim: `--clean`, or `-u` a small config for what a person's config may do.
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { startSession, type Session, type SessionEvent } from './nvim-session.ts'
import type { NvimAnswer, NvimItem, NvimState } from '../shared/nvim-protocol.ts'

const hasNvim = (() => { try { execFileSync('nvim', ['--version'], { stdio: 'ignore' }); return true } catch { return false } })()

let tmp: string
let open: Session[] = []
beforeEach(() => { tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-composer-'))) })
afterEach(async () => {
  await Promise.all(open.map(s => s.close()))
  open = []
  fs.rmSync(tmp, { recursive: true, force: true })
})

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const until = async (ok: () => unknown, ms = 5000) => {
  const end = Date.now() + ms
  while (!await ok()) { if (Date.now() > end) throw new Error('timed out waiting'); await sleep(20) }
}

interface Opts { text?: string; config?: string; cols?: number; maxRows?: number }
async function composer(o: Opts = {}) {
  let command = 'nvim --clean -i NONE'
  if (o.config !== undefined) {
    const file = path.join(tmp, 'init.lua')
    fs.writeFileSync(file, o.config)
    command = `nvim -u '${file}' -i NONE --noplugin`
  }
  const events: SessionEvent[] = []
  const logs: string[] = []
  const work = path.join(tmp, 'work')
  fs.mkdirSync(work, { recursive: true })
  const s = await startSession({
    command, cwd: work, runDir: path.join(tmp, 'run'), log: l => logs.push(l), onEvent: e => events.push(e),
    start: { cols: o.cols ?? 40, maxRows: o.maxRows ?? 8, text: o.text ?? '' },
  })
  open.push(s)
  let seq = 0
  const send = (...items: NvimItem[]) => s.input({ seq: ++seq, items })
  const k = (keys: string) => send({ t: 'key', keys })
  /** a look inside, for what the state does not carry */
  const lua = <R>(code: string) => (s as unknown as { nvim: { request(m: string, ...a: unknown[]): Promise<R> } }).nvim.request('nvim_exec_lua', code, [])
  return { s, send, k, lua, events, logs, work }
}
const text = (a: NvimAnswer) => a.state.text
const at = (t: NvimState) => t.text.slice(0, t.cursor)

describe.skipIf(!hasNvim)(`nvim session${hasNvim ? '' : ' (skipped: nvim is not installed)'}`, () => {
  test('starts with the text, cursor at its end, told it is the composer', async () => {
    const c = await composer({ text: 'one\ntwo', config: 'vim.g.seen = vim.g.mdp_composer' })
    const t = await c.s.state()
    expect(t).toMatchObject({ text: 'one\ntwo', mode: 'normal', blocking: false, cursor: 6, selection: null })
    expect(t.rows.map(r => r.text)).toEqual(['one', 'two'])
    expect(t.at).toEqual({ row: 1, from: 2, to: 3 })
    expect(await c.lua('return { vim.g.seen, vim.api.nvim_buf_get_name(0), vim.bo.buftype, vim.bo.filetype, vim.bo.swapfile, vim.o.cmdheight, vim.o.laststatus, vim.wo.wrap, vim.wo.conceallevel, vim.o.mouse }'))
      .toEqual([1, 'mdp://prompt', 'acwrite', 'markdown', false, 0, 0, true, 0, 'a'])
    // the initial text is not a change to undo
    expect(text(await c.k('u'))).toBe('one\ntwo')
    expect(c.s.pid).toBeGreaterThan(0)
  })

  test('a swap file another composer left does not stop the start', async () => {
    const config = `vim.o.directory = '${tmp}//'`
    const one = await composer({ text: 'one', config })
    await one.lua('vim.bo.swapfile = true; vim.cmd("preserve")')
    expect(fs.readdirSync(tmp).filter(f => f.endsWith('.swp'))).toHaveLength(1)
    const two = await composer({ text: 'two', config })
    expect(await two.s.state()).toMatchObject({ text: 'two', messages: [] })
  })

  describe('Entering the composer', () => {
    test('first focus: keys sent at once all arrive', async () => {
      const c = await composer()
      const a = await c.send({ t: 'enter' }, { t: 'key', keys: 'hello' })
      expect(a.state).toMatchObject({ text: 'hello', mode: 'insert', cursor: 5 })
    })
    test('first focus is at the end of the text; later ones where the cursor was', async () => {
      const c = await composer({ text: 'ab\ncd' })
      expect(text(await c.send({ t: 'enter' }, { t: 'key', keys: 'X' }))).toBe('ab\ncdX')
      await c.k('<Esc>')
      // unmoved since insert: on from there
      expect(text(await c.send({ t: 'enter' }, { t: 'key', keys: 'Y' }))).toBe('ab\ncdXY')
      await c.k('<Esc>gg0')
      expect(text(await c.send({ t: 'enter' }, { t: 'key', keys: 'Z' }))).toBe('Zab\ncdXY')
    })
    test('without the page key the mode stays (window switch)', async () => {
      const c = await composer({ text: 'ab' })
      await c.k('0')
      await sleep(50)
      expect((await c.s.state()).mode).toBe('normal')
    })
  })

  describe('Esc leaves from normal mode', () => {
    test('from insert mode: first to normal, then out', async () => {
      const c = await composer()
      await c.send({ t: 'enter' }, { t: 'key', keys: 'hi' })
      const first = await c.k('<Esc>')
      expect(first.state.mode).toBe('normal')
      expect(first.leave).toBeUndefined()
      const second = await c.k('<Esc>')
      expect(second.leave).toBe(true)
      expect(second.state.text).toBe('hi')
    })
    test.each(['2d', '2', '"a', 'd', 'f', 'r', 'g', 'z', '<C-w>', 'v', 'V', '<C-v>', ':abc', '/x'])('pending %s is dropped and the composer stays', async keys => {
      const c = await composer({ text: 'some words' })
      await c.k(keys)
      const a = await c.k('<Esc>')
      expect(a.leave).toBeUndefined()
      expect(a.state).toMatchObject({ text: 'some words', mode: 'normal', blocking: false, pending: '' })
      expect((await c.k('<Esc>')).leave).toBe(true)
    })
    test('not while a macro is recorded or played', async () => {
      const c = await composer({ text: 'x' })
      expect((await c.k('qa')).state.recording).toBe('a')
      expect((await c.k('<Esc>')).leave).toBeUndefined()
      expect((await c.k('q')).state.recording).toBe('')
      expect((await c.k('@a')).leave).toBeUndefined()
    })
    test('not while another window is current', async () => {
      const c = await composer()
      await c.k(':new<CR>')
      expect((await c.k('<Esc>')).leave).toBeUndefined()
    })

    const hl = `vim.o.hlsearch = true\n`
    test.each([
      ['a command string', `vim.cmd('nnoremap <Esc> :nohlsearch<CR>')`],
      ['<Cmd>', `vim.keymap.set('n', '<Esc>', '<Cmd>nohlsearch<CR>')`],
      ['a recursive mapping that starts with Esc', `vim.cmd('nmap <Esc> <Esc>:nohlsearch<CR>')`],
      ['an expr mapping', `vim.keymap.set('n', '<Esc>', function() return ':nohlsearch<CR>' end, { expr = true })`],
      ['a vimscript expr with a script function', `vim.cmd('source ' .. vim.fn.fnameescape(vim.fn.expand('<sfile>:h')) .. '/m.vim')`],
      ['a Lua callback', `vim.keymap.set('n', '<Esc>', function() vim.cmd.nohlsearch() end)`],
      ['a buffer-local mapping', `vim.api.nvim_create_autocmd('FileType', { pattern = 'markdown', callback = function() vim.keymap.set('n', '<Esc>', '<Cmd>nohlsearch<CR>', { buffer = true }) end })`],
      ['a mapping made after start', `vim.api.nvim_create_autocmd('VimEnter', { callback = function() vim.defer_fn(function() vim.keymap.set('n', '<Esc>', '<Cmd>nohlsearch<CR>') end, 30) end })`],
    ])('Esc mapped to clear the search (%s): it clears and the composer is left', async (_, config) => {
      fs.writeFileSync(path.join(tmp, 'm.vim'), `function! s:clear()\n  return ":nohlsearch\\<CR>"\nendfunction\nnnoremap <expr> <Esc> <SID>clear()\n`)
      const c = await composer({ text: 'word word', config: hl + config })
      await sleep(80)
      const found = await c.k('0/word<CR>')
      expect(found.state.rows[0]!.spans.some(x => x.role)).toBe(true)
      const a = await c.k('<Esc>')
      expect(a.leave).toBe(true)
      expect(a.state.rows[0]!.spans.filter(x => x.role)).toEqual([])
      expect(a.state.messages.filter(m => m.kind === 'error')).toEqual([])
    })
    test('a mapped Esc runs but does not leave with a count or a register', async () => {
      const c = await composer({ config: `vim.g.n = 0\nvim.keymap.set('n', '<Esc>', function() vim.g.n = vim.g.n + 1 end)` })
      expect((await c.k('3<Esc>')).leave).toBeUndefined()
      expect((await c.k('"a<Esc>')).leave).toBeUndefined()
      expect(await c.lua('return vim.g.n')).toBe(2)
      expect((await c.k('<Esc>')).leave).toBe(true)
      expect(await c.lua('return vim.g.n')).toBe(3)
    })
  })

  describe('Write and quit commands', () => {
    test(':w saves and stays', async () => {
      const c = await composer({ text: 'keep' })
      const a = await c.k(':w<CR>')
      expect(a.write).toBe(true)
      expect(a.leave).toBeUndefined()
      expect(text(a)).toBe('keep')
      expect(fs.readdirSync(c.work)).toEqual([])
    })
    test.each([':q<CR>', ':q!<CR>', ':wq<CR>', ':x<CR>', 'ZZ', 'ZQ', '<C-w>q', '<C-w><C-q>', '<C-w>c'])('%s leaves and keeps the text, again and again', async keys => {
      const c = await composer()
      await c.send({ t: 'enter' }, { t: 'key', keys: 'prompt<Esc>' })
      for (let i = 0; i < 2; i++) {
        const a = await c.k(keys)
        expect(a.leave).toBe(true)
        expect(a.state).toMatchObject({ text: 'prompt', mode: 'normal' })
        expect(a.state.rows.map(r => r.text)).toEqual(['prompt'])
        expect(a.state.messages.filter(m => m.kind === 'error')).toEqual([])
      }
      expect(await c.lua('return #vim.api.nvim_list_wins()')).toBe(1)
      expect(fs.readdirSync(c.work)).toEqual([])
      expect(c.events.filter(e => e.type === 'exit')).toEqual([])
      // the Esc of the window that took over
      expect((await c.k('<Esc>')).leave).toBe(true)
    })
    test('back again: the same text, undo history and registers', async () => {
      const c = await composer({ text: 'first' })
      await c.k('yiwA second<Esc>')
      await c.k(':q<CR>')
      expect(text(await c.k('$p'))).toBe('first secondfirst')
      expect(text(await c.k('uu'))).toBe('first')
      expect((await c.send({ t: 'enter' })).state.mode).toBe('insert')
    })
    test.each([':qa<CR>', ':qa!<CR>', ':wqa<CR>'])('%s with a modified buffer ends nvim as a quit, with the text', async keys => {
      const c = await composer()
      const a = await c.send({ t: 'enter' }, { t: 'key', keys: `typed<Esc>${keys}` })
      expect(a.leave).toBe(true)
      expect(a.state.text).toBe('typed')
      await until(() => c.events.some(e => e.type === 'exit'))
      expect(c.events.at(-1)).toEqual({ type: 'exit', left: true, message: 'nvim was quit' })
    })
    test('a killed nvim is not a quit', async () => {
      const c = await composer({ text: 'x' })
      process.kill(c.s.pid, 'SIGKILL')
      await until(() => c.events.some(e => e.type === 'exit'))
      expect(c.events.at(-1)).toMatchObject({ type: 'exit', left: false, message: expect.stringContaining('SIGKILL') })
      await expect(c.k('a')).rejects.toThrow()
      expect((await c.s.state()).text).toBe('x')
    })
  })

  describe('Paste', () => {
    const code = Array.from({ length: 20 }, (_, i) => `${'  '.repeat(i % 4)}line ${i} {`).join('\n')
    test('twenty indented lines keep their indentation and one undo removes them', async () => {
      const c = await composer({ config: 'vim.o.autoindent = true\nvim.o.smartindent = true\nvim.cmd("inoremap { {}")' })
      const a = await c.send({ t: 'enter' }, { t: 'paste', text: code.replaceAll('\n', '\r\n') })
      expect(a.state).toMatchObject({ text: code, mode: 'insert' })
      expect(text(await c.k('<Esc>u'))).toBe('')
    })
    test('in normal mode, after keys of the same input', async () => {
      const c = await composer()
      const a = await c.send({ t: 'key', keys: 'iab<Esc>' }, { t: 'paste', text: 'CD' }, { t: 'key', keys: 'aE' })
      expect(text(a)).toBe('abCDE')
    })
    test('large, in chunks, as one step', async () => {
      const c = await composer()
      const big = 'שלום 😀 word\n'.repeat(12000)
      expect(text(await c.send({ t: 'paste', text: big }))).toBe(big)
      expect(text(await c.k('u'))).toBe('')
    })
    test('while nvim waits for a key, the wait is dropped', async () => {
      const c = await composer({ text: 'a' })
      await c.k('f')
      expect(text(await c.send({ t: 'paste', text: 'b' }))).toBe('ab')
    })
  })

  describe('Mouse', () => {
    const click = (row: number, cell: number, action: 'press' | 'release' | 'drag' = 'press'): NvimItem => ({ t: 'mouse', button: 'left', action, mods: '', row, cell })
    test('a click in insert mode moves there and typing goes in', async () => {
      const c = await composer({ text: 'alpha\nbravo' })
      await c.send({ t: 'enter' })
      const a = await c.send(click(0, 2), click(0, 2, 'release'), { t: 'key', keys: 'X' })
      expect(a.state).toMatchObject({ text: 'alXpha\nbravo', mode: 'insert' })
    })
    test('a click in normal mode keeps it', async () => {
      const c = await composer({ text: 'alpha' })
      const a = await c.send(click(0, 1), click(0, 1, 'release'))
      expect(a.state).toMatchObject({ mode: 'normal', cursor: 1 })
    })
    test('a drag selects', async () => {
      const c = await composer({ text: 'alpha bravo' })
      const a = await c.send(click(0, 1), click(0, 3, 'drag'), click(0, 3, 'release'))
      expect(a.state).toMatchObject({ mode: 'visual', selection: { from: 1, to: 4 } })
      expect(a.state.rows[0]!.spans).toContainEqual(expect.objectContaining({ role: 'visual' }))
    })
    test('a double click selects the word', async () => {
      const c = await composer({ text: 'alpha bravo' })
      const a = await c.send(click(0, 8), click(0, 8, 'release'), click(0, 8), click(0, 8, 'release'))
      expect(a.state.selection).toEqual({ from: 6, to: 11 })
    })
    test('the wheel scrolls a prompt longer than the composer', async () => {
      const c = await composer({ text: Array.from({ length: 30 }, (_, i) => `l${i}`).join('\n'), maxRows: 5 })
      const before = await c.s.state()
      expect(before.scroll).toEqual({ top: 25, total: 30 })
      const a = await c.send({ t: 'mouse', button: 'wheel', action: 'up', mods: '', row: 2, cell: 0 })
      expect(a.state.scroll.top).toBeLessThan(25)
      expect(a.state.rows).toHaveLength(5)
    })
  })

  describe('rows', () => {
    test('the grid grows with the text up to maxRows, then scrolls, and follows the width', async () => {
      const c = await composer({ cols: 20, maxRows: 4 })
      const one = await c.send({ t: 'enter' })
      expect(one.state.rows).toHaveLength(1)
      const three = await c.send({ t: 'key', keys: 'a<CR>b<CR>c' })
      expect(three.state.rows.map(r => r.text.trim())).toEqual(['a', 'b', 'c'])
      expect(three.state.scroll).toEqual({ top: 0, total: 3 })
      const six = await c.k('<CR>d<CR>e<CR>f')
      expect(six.state.rows.map(r => r.text.trim())).toEqual(['c', 'd', 'e', 'f'])
      expect(six.state.scroll).toEqual({ top: 2, total: 6 })
      const tall = await c.send({ t: 'resize', cols: 30, maxRows: 10 })
      expect(tall.state.rows.map(r => r.text.trim())).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
      const wrapped = await c.send({ t: 'set', text: 'word '.repeat(10).trim() }, { t: 'resize', cols: 12, maxRows: 10 })
      expect(wrapped.state.rows.length).toBe(5)
    })
    test('gj in a macro moves by rows as drawn', async () => {
      const c = await composer({ text: 'aaaaaaaa bbbbbbbb cccccccc', cols: 10 })
      expect((await c.k('0qagjq')).state.cursor).toBe(9)
      const a = await c.k('@a')
      expect(a.state.cursor).toBe(18)
      expect(a.state.at).toEqual({ row: 2, from: 0, to: 1 })
    })
    test('blockwise I', async () => {
      const c = await composer({ text: 'one\ntwo\nten' })
      const sel = await c.k('gg0<C-v>jj')
      expect(sel.state.mode).toBe('visual-block')
      expect(text(await c.k('I- <Esc>'))).toBe('- one\n- two\n- ten')
    })
    test('forced options come back when something changes them', async () => {
      const c = await composer({ text: 'x' })
      await c.k(':set number cmdheight=2 laststatus=2 nowrap conceallevel=2<CR>')
      await sleep(50)
      await c.s.state()
      expect(await c.lua('return { vim.wo.number, vim.o.cmdheight, vim.o.laststatus, vim.wo.wrap, vim.wo.conceallevel }')).toEqual([false, 0, 0, true, 0])
    })
  })

  describe('waiting and batching', () => {
    test.each([['"', 'ayiw'], ['f', 'o'], ['r', 'Z']])('after %s nvim waits, and the answer says so', async (first, rest) => {
      const c = await composer({ text: 'hello world' })
      await c.k('0')
      const a = await c.k(first)
      expect(a.state).toMatchObject({ blocking: true, pending: first, text: 'hello world', cursor: 0 })
      const b = await c.k(rest)
      expect(b.state).toMatchObject({ blocking: false, pending: '' })
      if (first === 'f') expect(b.state.cursor).toBe(4)
      if (first === 'r') expect(b.state.text).toBe('Zello world')
    })
    test('keys before a wait in the same input are in the answer', async () => {
      const c = await composer()
      const a = await c.k('iabc def<Esc>0f')
      expect(a.state).toMatchObject({ blocking: true, text: 'abc def', cursor: 0 })
    })
    test('composed text is the character a wait is for', async () => {
      const c = await composer({ text: 'abc' })
      await c.k('0r')
      expect(text(await c.send({ t: 'text', text: 'ש' }))).toBe('שbc')
    })
    test('a mapping timeout: the answer does not wait, the result comes as one event', async () => {
      const c = await composer({ config: `vim.o.timeoutlen = 300\nvim.keymap.set('i', 'jk', '<Esc>')` })
      await c.send({ t: 'enter' }, { t: 'key', keys: 'ab' })
      const began = Date.now()
      const a = await c.k('j')
      expect(Date.now() - began).toBeLessThan(250)
      expect(a.state).toMatchObject({ text: 'ab', mode: 'insert', blocking: true })
      await until(() => c.events.length)
      await sleep(100)
      expect(c.events).toHaveLength(1)
      const e = c.events[0]!
      expect(e).toMatchObject({ type: 'state', state: { text: 'abj', mode: 'insert', blocking: false } })
      expect(e.type === 'state' && e.state.rev).toBeGreaterThan(a.state.rev)
      const jk = await c.k('jk')
      expect(jk.state).toMatchObject({ text: 'abj', mode: 'normal' })
    })
    test('a change by a timer comes as an event; nothing comes when nothing changed', async () => {
      const c = await composer({ text: 'x' })
      await c.k(':lua vim.defer_fn(function() vim.api.nvim_buf_set_lines(0, 0, -1, false, {"later"}) end, 100)<CR>')
      expect(c.events).toEqual([])
      await until(() => c.events.length)
      await sleep(150)
      expect(c.events).toEqual([expect.objectContaining({ type: 'state', state: expect.objectContaining({ text: 'later' }) })])
    })
    test('a late float is drawn; a leave from a timer is told', async () => {
      const c = await composer()
      await c.k(':lua vim.defer_fn(function() local b = vim.api.nvim_create_buf(false, true); vim.api.nvim_buf_set_lines(b, 0, -1, false, {"hint"}); vim.api.nvim_open_win(b, false, {relative="editor", row=30, col=0, width=6, height=1}) end, 50)<CR>')
      await until(() => c.events.length)
      expect(c.events.at(-1)).toMatchObject({ type: 'state', state: { floats: [expect.objectContaining({ cols: 6 })] } })
      await c.k(':lua vim.defer_fn(function() vim.cmd("write") end, 50)<CR>')
      await until(() => c.events.some(e => e.type === 'state' && e.write))
    })
    test('a repeated seq gets the stored answer and applies nothing', async () => {
      const c = await composer()
      const input = { seq: 1, items: [{ t: 'key' as const, keys: 'iab' }] }
      const [a, b] = await Promise.all([c.s.input(input), c.s.input(input)])
      expect(b).toBe(a)
      expect(await c.s.input(input)).toBe(a)
      expect((await c.s.state()).text).toBe('ab')
    })
    test('200 keys, one input each, arrive in order', async () => {
      const c = await composer({ cols: 80, maxRows: 40 })
      await c.send({ t: 'enter' })
      const typed = Array.from({ length: 200 }, (_, i) => 'abcdefghij '[i % 11]!).join('')
      const answers = await Promise.all([...typed].map(ch => c.k(ch)))
      expect(text(answers.at(-1)!)).toBe(typed)
      expect(answers.every((a, i) => !i || a.state.rev > answers[i - 1]!.state.rev)).toBe(true)
    })
    test('more keys than nvim takes at once', async () => {
      const c = await composer()
      const lines = 'abcdefghi\n'.repeat(3000)
      expect(text(await c.send({ t: 'enter' }, { t: 'key', keys: lines.replaceAll('\n', '<CR>') }))).toBe(lines)
    })
    test('line changes before a wait are in the answer', async () => {
      const c = await composer({ text: 'a\nb\nc' })
      expect((await c.k('ggddf')).state.text).toBe('b\nc')
      await c.k('x')
      expect((await c.k('Gddf')).state.text).toBe('b')
      await c.k('x')
      expect((await c.k('yyPPJ0r')).state.text).toBe('b b\nb')
    })
    test('neither keys nor text are logged', async () => {
      const c = await composer({ text: 'SECRET' })
      await c.k(':SECRET<CR>iSECRET<Esc>')
      expect(c.logs.join('\n')).not.toContain('SECRET')
    })
  })

  describe('text and completion', () => {
    test('literal text: no mappings, abbreviations or indentation, in the running insert', async () => {
      const c = await composer({ config: `vim.o.autoindent = true\nvim.cmd('inoremap jk <Esc>')\nvim.cmd('inoremap ( ()')\nvim.cmd('iabbrev teh the')` })
      await c.send({ t: 'enter' }, { t: 'key', keys: '  ' })
      const a = await c.send({ t: 'text', text: 'jk (teh <Esc> \tx\nnext' })
      expect(a.state).toMatchObject({ text: '  jk (teh <Esc> \tx\nnext', mode: 'insert' })
      expect(text(await c.k('<Esc>u'))).toBe('')
    })
    test('text in normal mode is ignored; in the command line it is typed', async () => {
      const c = await composer({ text: 'a' })
      expect(text(await c.send({ t: 'text', text: 'dd' }))).toBe('a')
      const a = await c.send({ t: 'key', keys: ':' }, { t: 'text', text: 'echo' })
      expect(a.state.cmdline).toMatchObject({ first: ':', text: 'echo', cursor: 4 })
    })
    const config = `vim.o.autoindent = true\nvim.cmd('inoremap ( ()')\nvim.cmd('iabbrev teh the')\nvim.cmd('inoremap <BS> nope')`
    test('replace is part of the insert: `.` repeats it and `u` removes it', async () => {
      const c = await composer({ text: 'x\n', config })
      await c.send({ t: 'enter' }, { t: 'key', keys: 'see @comp' })
      const a = await c.send({ t: 'replace', from: 6, to: 11, text: '@src/a(teh) ' })
      expect(a.state).toMatchObject({ text: 'x\nsee @src/a(teh) ', mode: 'insert', cursor: 18 })
      expect(await c.lua('return vim.o.paste')).toBe(false)
      expect(text(await c.k('<Esc>u'))).toBe('x\n')
      await c.k('<C-r>')
      expect(text(await c.k('o<Esc>.'))).toContain('\n')
    })
    test('`.` after replace inserts the same', async () => {
      const c = await composer({ config })
      await c.send({ t: 'enter' }, { t: 'key', keys: 'ab' })
      await c.send({ t: 'replace', from: 0, to: 2, text: 'teh word ' })
      await c.k('<Esc>')
      // the insert started with `a`, so it goes after the cursor again
      expect(text(await c.k('$.'))).toBe('teh word teh word ')
    })
    test('replace around the cursor, over multi-byte characters', async () => {
      const c = await composer()
      const t = 'é 👨‍👩‍👧 שָׁ中 tail'
      await c.send({ t: 'enter' }, { t: 'paste', text: t })
      await c.k('<Left><Left><Left><Left><Left>')
      const from = t.indexOf('👨')
      const a = await c.send({ t: 'replace', from, to: t.length, text: 'ok' })
      expect(a.state).toMatchObject({ text: 'é ok', cursor: 4 })
    })
    test('completion of nvim is off for the prompt; <C-Space> does nothing', async () => {
      const c = await composer({ config: `vim.o.complete = '.'` })
      await c.send({ t: 'enter' }, { t: 'key', keys: 'a<C-Space>b' })
      expect((await c.s.state()).text).toBe('ab')
      expect(await c.lua('return { vim.b.completion, vim.bo.complete, vim.bo.omnifunc, vim.bo.completefunc }')).toEqual([false, '', '', ''])
    })
    test('the keys that ask for its completion type nothing and open nothing', async () => {
      const c = await composer({ text: 'word ' })
      const a = await c.send({ t: 'enter' }, { t: 'key', keys: 'a<C-n>b<C-p>c<C-x>d' })
      expect(a.state).toMatchObject({ text: 'word abcd', mode: 'insert', floats: [] })
    })
    test('a mapped <C-Space> stays theirs', async () => {
      const c = await composer({ config: `vim.keymap.set('i', '<C-Space>', 'mine')` })
      expect(text(await c.send({ t: 'enter' }, { t: 'key', keys: '<C-Space>' }))).toBe('mine')
    })
  })

  describe('set', () => {
    test.each([['normal', ''], ['insert', 'i'], ['visual', 'v'], ['visual-line', 'V'], ['visual-block', '<C-v>']])('in %s mode: one step that `u` takes back', async (mode, keys) => {
      const c = await composer({ text: 'one two\nthree' })
      await c.k('gg0w' + keys)
      const a = await c.send({ t: 'set', text: 'one 2 two\nthree\nfour' })
      expect(a.state.text).toBe('one 2 two\nthree\nfour')
      expect(a.state.mode).toBe(mode === 'insert' ? 'insert' : 'normal')
      expect(a.state.cursor).toBe(4)
      expect(text(await c.k(mode === 'insert' ? '<Esc>u' : 'u'))).toBe('one two\nthree')
    })
    test('its own step between typing in one insert', async () => {
      const c = await composer()
      await c.send({ t: 'enter' }, { t: 'key', keys: 'abc' })
      await c.send({ t: 'set', text: 'draft' })
      expect(text(await c.k('!<Esc>'))).toContain('!')
      expect(text(await c.k('u'))).toBe('draft')
      expect(text(await c.k('u'))).toBe('abc')
    })
    test.each(['f', 'r', '"', 'd', ':'])('after %s', async keys => {
      const c = await composer({ text: 'old' })
      await c.k(keys)
      const a = await c.send({ t: 'set', text: 'new' })
      expect(a.state).toMatchObject({ text: 'new', blocking: false })
    })
    test('equal text is no step, and the cursor stays by its text', async () => {
      const c = await composer({ text: 'אבג 中 end' })
      await c.k('0fe')
      expect(at((await c.send({ t: 'set', text: 'אבג 中 end' })).state)).toBe('אבג 中 ')
      expect(at((await c.send({ t: 'set', text: '😀 אבג 中 end' })).state)).toBe('😀 אבג 中 ')
      expect(text(await c.k('u'))).toBe('אבג 中 end')
      expect(text(await c.k('u'))).toBe('אבג 中 end')
    })
  })

  describe('offsets, messages, mappings', () => {
    test('cursor and selection count UTF-16 units', async () => {
      const c = await composer({ text: 'שלום\n中文 😀x' })
      const t = await c.s.state()
      expect(t.cursor).toBe('שלום\n中文 😀'.length)
      const on = await c.k('h')
      expect(at(on.state)).toBe('שלום\n中文 ')
      expect(on.state.at!.to - on.state.at!.from).toBe(2)
      const sel = await c.k('vh')
      expect(sel.state.selection).toEqual({ from: 'שלום\n中文'.length, to: 'שלום\n中文 😀'.length })
      const line = await c.k('<Esc>ggVj')
      expect(line.state.selection).toEqual({ from: 0, to: 'שלום\n中文 😀x'.length })
    })
    test('an error and :messages can be read, and go when the person goes on', async () => {
      const c = await composer()
      const bad = await c.k(':nosuch<CR>')
      expect(bad.state.messages).toContainEqual(expect.objectContaining({ kind: 'error', text: expect.stringContaining('E492') }))
      await c.k(':echom "kept"<CR>')
      const history = await c.k(':messages<CR>')
      expect(history.state.messages.map(m => m.text).join('\n')).toContain('kept')
      expect((await c.k('h')).state.messages).toEqual([])
    })
    test('a config that raises an error: it can be read and editing works', async () => {
      const c = await composer({ config: `vim.keymap.set('i', 'jk', '<Esc>')\nerror('boom in config')` })
      const t = await c.s.state()
      expect(t.messages).toContainEqual(expect.objectContaining({ kind: 'error', text: expect.stringContaining('boom in config') }))
      const a = await c.send({ t: 'enter' }, { t: 'key', keys: 'works' })
      expect(a.state.text).toBe('works')
      expect(a.state.messages.map(m => m.text).join()).toContain('boom')
    })
    test('a config that stops at a prompt', async () => {
      const c = await composer({ config: `vim.fn.confirm('really?')` })
      expect(text(await c.send({ t: 'enter' }, { t: 'key', keys: 'ok' }))).toBe('ok')
    })
    test('alt mappings per mode', async () => {
      const c = await composer({ config: `vim.keymap.set('n', '<M-j>', 'j')\nvim.keymap.set('i', '<A-l>', 'x')\nvim.keymap.set('x', '<M-C-k>', 'k')` })
      const { alt } = await c.s.state()
      expect(alt.normal).toContain('j')
      expect(alt.insert).toEqual(['l'])
      expect(alt.visual).toContain('C-k')
    })
  describe('a block’s text', () => {
    test('a block taller than the composer is whole, also with its top scrolled away', async () => {
      const lines = Array.from({ length: 12 }, (_, i) => `${i % 10}-line`)
      const c = await composer({ text: lines.join('\n'), maxRows: 4 })
      const a = await c.k('gg0<C-v>Gl')
      expect(a.state.rows.length).toBe(4)
      expect(a.state.selected).toBe(lines.map(l => l.slice(0, 2)).join('\n'))
      expect((await c.k('<Esc>')).state.selected).toBeUndefined()
    })
    test('after $ every line goes to its own end, whichever line the cursor is on', async () => {
      const c = await composer({ text: 'ab-first line\nab\nab-third  ' })
      const down = await c.k('gg0ll<C-v>2j$')
      expect(down.state.selected).toBe('-first line\n\n-third  ')
      const short = await c.k('<Esc>G0<C-v>2k$')
      expect(short.state.selected).toBe('ab-first line\nab\nab-third  ')
    })
    test('a wrapped line stays one line', async () => {
      const long = 'word '.repeat(20).trim()
      const c = await composer({ text: `${long}\nshort`, cols: 20 })
      const a = await c.k('gg0<C-v>j$')
      expect(a.state.rows.length).toBeGreaterThan(3)
      expect(a.state.selected).toBe(`${long}\nshort`)
    })
  })
  })
})
