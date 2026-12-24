// Passive lists (composer-sources D5; prompt-composer "Passive lists"): the key table, and the state behind a fake passive source.
// The fake stands in for the command source, the one trigger() already gives a word for.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createStore } from 'solid-js/store'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { initControls, resetControls } from '../controls/state'
import { replaceWord } from './insert'
import { listKey } from './list-keys'
import { activeRow, announcement, arrowsMoveCaret, choose, handleKey, highlight, listOpen, listPassive, registerSource, rows, update, type Source } from './state'

const NAMES = ['queryIndex', 'queue', 'quench']
const asked: string[] = []
const fake: Source = {
  kind: 'command',
  passive: true,
  label: 'Words',
  query: w => { asked.push(w.query) },
  rows: w => NAMES.filter(n => n.startsWith(w.query)).map(name => ({ kind: 'command' as const, c: { name, description: '', source: 'user' as const } })),
  open: w => NAMES.some(n => n.startsWith(w.query)),
  insert: (text, w, row) => replaceWord(text, w.from, w.to, (row as { c: { name: string } }).c.name, false),
  announce: n => `${n} words`,
  cancel: () => {},
  reset: () => {},
}

let restore: () => void
beforeEach(() => {
  asked.length = 0
  const [state] = createStore({ controls: { available: true, state: { turn: false } }, index: {} })
  const t: Transport = { fetch: async () => new Response('{}', { status: 404 }), events: () => () => {} }
  initControls({ state } as unknown as Session, t, 'desktop')
  restore = registerSource(fake)
})
afterEach(() => { resetControls(); restore() })

const type = (text: string, caret = text.length) => update(text, caret)

describe('listKey', () => {
  it('a passive list with nothing highlighted takes only Tab and Esc', () => {
    for (const k of ['Enter', 'ArrowUp', 'ArrowDown', 'a']) expect(listKey(k, false, true, false), k).toBeNull()
    expect(listKey('Tab', true, true, false)).toBeNull()
    expect(listKey('Tab', false, true, false)).toBe('next')
    expect(listKey('Escape', false, true, false)).toBe('close')
  })
  it('a passive list once entered moves with Tab, Shift+Tab and the arrows, and Enter chooses', () => {
    expect(listKey('Tab', false, true, true)).toBe('next')
    expect(listKey('Tab', true, true, true)).toBe('prev')
    expect(listKey('ArrowDown', false, true, true)).toBe('next')
    expect(listKey('ArrowUp', false, true, true)).toBe('prev')
    expect(listKey('Enter', false, true, true)).toBe('choose')
    expect(listKey('Enter', true, true, true)).toBeNull()
  })
  it('the other lists are as before: Enter and Tab choose, Shift+Tab is not theirs', () => {
    for (const highlighted of [true, false]) {
      expect(listKey('Tab', false, false, highlighted)).toBe('choose')
      expect(listKey('Enter', false, false, highlighted)).toBe('choose')
      expect(listKey('Tab', true, false, highlighted)).toBeNull()
      expect(listKey('ArrowDown', false, false, highlighted)).toBe('next')
      expect(listKey('ArrowUp', false, false, highlighted)).toBe('prev')
      expect(listKey('Escape', false, false, highlighted)).toBe('close')
    }
  })
})

describe('a passive list', () => {
  it('opens with nothing highlighted and no active descendant', () => {
    type('/que')
    expect(listOpen()).toBe(true)
    expect(listPassive()).toBe(true)
    expect(rows()).toHaveLength(3)
    expect(highlight()).toBe(-1)
    expect(activeRow()).toBeUndefined()
    expect(announcement()).toBe('3 words')
    expect(asked).toEqual(['que'])
  })

  it('Enter is a newline: not the list\'s key, and nothing is chosen', () => {
    type('/que')
    expect(handleKey('Enter', false)).toBeNull()
    expect(choose('/que')).toBeUndefined()
    expect(highlight()).toBe(-1)
  })

  it('Tab then Enter inserts the first word', () => {
    type('/que')
    expect(handleKey('Tab', false)).toBe('next')
    expect(highlight()).toBe(0)
    expect(activeRow()).toBe(0)
    expect(handleKey('Enter', false)).toBe('choose')
    expect(choose('/que')).toEqual({ text: 'queryIndex', caret: 10 })
  })

  it('moving through lines: the arrows are the caret\'s until a row is highlighted, then the list\'s', () => {
    type('/que')
    expect(arrowsMoveCaret()).toBe(true)
    expect(handleKey('ArrowUp', false)).toBeNull()
    expect(handleKey('ArrowDown', false)).toBeNull()
    expect(handleKey('Tab', true)).toBeNull()
    expect(highlight()).toBe(-1)
    handleKey('Tab', false)
    expect(arrowsMoveCaret()).toBe(false)
    expect(handleKey('ArrowUp', false)).toBe('prev') // wraps
    expect(highlight()).toBe(2)
    expect(handleKey('Tab', false)).toBe('next')
    expect(highlight()).toBe(0)
    handleKey('Tab', false)
    expect(handleKey('Tab', true)).toBe('prev')
    expect(highlight()).toBe(0)
  })

  it('a click chooses its row with nothing highlighted', () => {
    type('/que')
    expect(choose('/que', 1)).toEqual({ text: 'queue', caret: 5 })
    expect(highlight()).toBe(-1)
  })

  it('typing on starts over with nothing highlighted', () => {
    type('/que')
    handleKey('Tab', false)
    type('/quer')
    expect(highlight()).toBe(-1)
    expect(activeRow()).toBeUndefined()
  })

  it('Esc closes the list only, and it stays closed for the word', () => {
    type('/que')
    expect(handleKey('Escape', false)).toBe('close')
    expect(listOpen()).toBe(false)
    type('/quer')
    expect(listOpen()).toBe(false)
    expect(asked).toEqual(['que'])
    expect(handleKey('Tab', false)).toBeNull() // no list: Tab leaves as usual
  })

  it('takes no key when nothing matches', () => {
    type('/zzz')
    expect(listOpen()).toBe(false)
    for (const k of ['Tab', 'Enter', 'Escape']) expect(handleKey(k, false), k).toBeNull()
  })
})
