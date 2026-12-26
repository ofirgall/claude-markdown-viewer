// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import type { NvimItem, NvimMode, NvimState } from '../../../shared/nvim-protocol'
import { copyText, nvimField, replaceFor } from './field'

let el: HTMLTextAreaElement
let sent: NvimItem[]
let shown: string
let state: NvimState | null
let mode: NvimMode
beforeEach(() => {
  document.body.innerHTML = '<textarea></textarea>'
  el = document.querySelector('textarea')!
  sent = []; shown = ''; state = null; mode = 'insert'
})
const make = () => nvimField(el, { state: () => state, mode: () => mode, push: i => sent.push(i), settle: () => {}, text: () => shown, show: s => { shown = s }, isAttachment: () => false }, true)
const st = (text: string, cursor: number, o: Partial<NvimState> = {}): NvimState => ({ text, cursor, selection: null, mode: 'insert', blocking: false, rows: [], alt: { normal: [], insert: [], visual: [] }, ...o }) as NvimState

const input = (inputType: string, data: string | null) => {
  const e = new InputEvent('beforeinput', { inputType, data, cancelable: true })
  el.dispatchEvent(e)
  return e.defaultPrevented
}
const compose = (type: string, data: string) => el.dispatchEvent(new CompositionEvent(type, { data }))

describe('nvim field', () => {
  it('sends typed characters as keys and leaves the textarea alone', () => {
    make()
    expect(input('insertText', 'a<b')).toBe(true)
    expect(sent).toEqual([{ t: 'key', keys: 'a<lt>b' }])
    expect(el.value).toBe('')
  })

  it('waits out a composition, then sends its text once', () => {
    const f = make()
    compose('compositionstart', '')
    el.value = 'に'
    expect(input('insertCompositionText', 'に')).toBe(false)
    f.apply((state = st('old', 3)))
    expect([el.value, shown]).toEqual(['に', '']) // an answer meanwhile writes nothing
    compose('compositionend', '日本')
    expect(sent).toEqual([{ t: 'text', text: '日本' }])
    f.apply((state = st('old日本', 5)))
    expect([el.value, el.selectionStart, shown]).toEqual(['old日本', 5, 'old日本'])
  })

  it('takes a dead key’s character in normal mode as the command it is', () => {
    make()
    mode = 'normal'
    compose('compositionstart', '')
    compose('compositionend', "'")
    compose('compositionstart', '')
    compose('compositionend', 'é')
    expect(sent).toEqual([{ t: 'key', keys: "'" }, { t: 'text', text: 'é' }])
  })

  it('replaces the character before the cursor on insertReplacementText', () => {
    const f = make()
    f.apply((state = st('cafe', 4)))
    input('insertReplacementText', 'é')
    expect(sent).toEqual([{ t: 'replace', from: 3, to: 4, text: 'é' }])
  })

  it('has a caret only in insert or replace mode with no selection', () => {
    const f = make()
    el.focus()
    sent = []
    expect(f.caret()).toBeNull()
    state = st('ab', 1)
    expect(f.caret()).toBe(1)
    state = st('ab', 1, { mode: 'normal' })
    expect(f.caret()).toBeNull()
  })

  it('enters insert mode on the page key only, and sets a draft that differs', () => {
    const f = make()
    el.focus()
    expect(sent).toEqual([])
    f.focus()
    state = st('same', 0)
    f.setAll('same')
    f.setAll('other')
    expect(sent).toEqual([{ t: 'enter' }, { t: 'set', text: 'other' }])
  })

  it('stops listening once swapped out', () => {
    make().detach()
    expect(input('insertText', 'a')).toBe(false)
    expect(sent).toEqual([])
  })
})

it('writes a completion as the least replace around the cursor', () => {
  const run = (old: string, cursor: number, text: string, caret: number) => replaceFor(old, cursor, { text, caret })
  expect(run('see @comp', 9, 'see @src/Composer.tsx ', 22)).toEqual({ from: 5, to: 9, text: 'src/Composer.tsx ' })
  expect(run('/com', 4, '/commit ', 8)).toEqual({ from: 4, to: 4, text: 'mit ' })
  // the caret steps over a space already there
  expect(run('@a x', 2, '@ab x', 4)).toEqual({ from: 2, to: 3, text: 'b ' })
  // but not over a line's end
  expect(run('@a\nx', 2, '@ab\nx', 4)).toEqual({ from: 2, to: 2, text: 'b' })
})

it('copies the selection, a line with its end and a block by its marks', () => {
  const s = (o: Partial<NvimState>) => st('one\ntwo', 0, { selection: { from: 0, to: 3 }, ...o })
  expect(copyText(s({ mode: 'visual' }))).toBe('one')
  expect(copyText(s({ mode: 'visual-line' }))).toBe('one\n')
  expect(copyText(s({ mode: 'visual-block', rows: [{ text: 'one', spans: [{ from: 0, to: 1, role: 'visual' }] }, { text: 'two', spans: [{ from: 0, to: 1, role: 'visual' }] }] }))).toBe('o\nt')
  // nvim's own word wins over what is drawn: rows above the composer and wraps are not in the rows
  expect(copyText(s({ mode: 'visual-block', selected: 'o\nt\nmore', rows: [] }))).toBe('o\nt\nmore')
})
