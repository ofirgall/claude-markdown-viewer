import { describe, expect, it } from 'vitest'
import type { NvimMode } from '../../../shared/nvim-protocol'
import { keyAction, type KeyIn } from './keys'

const none = { normal: [], insert: [], visual: [] }
const run = (e: Partial<KeyIn> & { key: string }, o: { mac?: boolean; mode?: NvimMode; blocking?: boolean; alt?: typeof none | Record<'normal' | 'insert' | 'visual', string[]> } = {}) => {
  const a = keyAction({ code: '', ...e }, { mac: o.mac ?? true, mode: o.mode ?? 'normal', blocking: o.blocking ?? false, alt: o.alt ?? none })
  return a.do === 'send' ? a.keys : a.do === 'command' ? `!${a.name}` : a.do
}

describe.each([true, false])('keys, mac %s', mac => {
  const on = (e: Partial<KeyIn> & { key: string }, mode: NvimMode = 'normal') => run(e, { mac, mode })

  it('spells characters and named keys as nvim does', () => {
    expect(on({ key: 'd' })).toBe('d')
    expect(on({ key: '<', shiftKey: true })).toBe('<lt>')
    expect(on({ key: 'Escape' }, 'insert')).toBe('<Esc>')
    expect(on({ key: 'Enter', shiftKey: true }, 'insert')).toBe('<S-CR>')
    expect(on({ key: 'Tab', shiftKey: true })).toBe('<S-Tab>')
    expect(on({ key: 'ArrowLeft', ctrlKey: true })).toBe('<C-Left>')
    expect(on({ key: 'F5' })).toBe('<F5>')
    expect(on({ key: 'r', code: 'KeyR', ctrlKey: true })).toBe('<C-r>')
    expect(on({ key: 'R', code: 'KeyR', ctrlKey: true, shiftKey: true }, 'insert')).toBe(mac ? '<C-S-r>' : '<C-S-r>')
    expect(on({ key: ' ', code: 'Space', ctrlKey: true }, 'insert')).toBe('<C-Space>')
    expect(on({ key: '[', code: 'BracketLeft', ctrlKey: true })).toBe('<C-[>')
    expect(on({ key: 'ר', code: 'KeyR', ctrlKey: true })).toBe('<C-r>')
    expect(on({ key: '5', code: 'Numpad5' })).toBe('<k5>')
    expect(on({ key: 'Enter', code: 'NumpadEnter' })).toBe('<CR>')
    expect(on({ key: '+', code: 'NumpadAdd' })).toBe('<kPlus>')
  })

  it('takes typed characters by beforeinput in insert and replace mode only', () => {
    for (const mode of ['insert', 'replace'] as const) {
      expect(on({ key: 'a' }, mode)).toBe('browser')
      expect(on({ key: 'Dead' }, mode)).toBe('browser')
      expect(on({ key: 'Backspace' }, mode)).toBe('<BS>')
    }
    for (const mode of ['normal', 'visual', 'operator', 'cmdline'] as const) expect(on({ key: 'a' }, mode)).toBe('a')
    expect(run({ key: 'a' }, { mac, mode: 'insert', blocking: true })).toBe('a')
  })

  it('leaves composing keys alone', () => {
    expect(on({ key: 'Enter', isComposing: true }, 'insert')).toBe('browser')
    expect(on({ key: 'Enter', keyCode: 229 }, 'insert')).toBe('browser')
  })

  it('never takes the page keys', () => {
    for (const mode of ['insert', 'normal', 'visual', 'cmdline'] as const) {
      for (const k of [{ key: 'Enter', metaKey: true }, { key: 'Enter', ctrlKey: true }, { key: 'Enter', altKey: true }, { key: '.', metaKey: true }, { key: '.', ctrlKey: true }])
        expect(on(k, mode)).toBe('page')
    }
  })

  it('sends a mapped Alt key and types an unmapped one', () => {
    const alt = { normal: ['j', 'C-x'], insert: ['b'], visual: [] }
    const go = (e: Partial<KeyIn> & { key: string }, mode: NvimMode) => run(e, { mac, mode, alt })
    expect(go({ key: '∆', code: 'KeyJ', altKey: true }, 'normal')).toBe('<M-j>')
    expect(go({ key: '∫', code: 'KeyB', altKey: true }, 'insert')).toBe('<M-b>')
    expect(go({ key: '∆', code: 'KeyJ', altKey: true }, 'insert')).toBe('browser')
    expect(go({ key: '∆', code: 'KeyJ', altKey: true }, 'visual')).toBe('∆')
    expect(go({ key: 'x', code: 'KeyX', altKey: true, ctrlKey: true }, 'normal')).toBe('<C-M-x>')
    expect(go({ key: 'Backspace', altKey: true }, 'insert')).toBe('<BS>')
  })
})

it('macOS Command keys are the field’s or the browser’s', () => {
  const cmd = (key: string, extra = {}) => run({ key, code: `Key${key.toUpperCase()}`, metaKey: true, ...extra })
  expect([cmd('c'), cmd('x'), cmd('v')]).toEqual(['browser', 'browser', 'browser'])
  expect(cmd('a')).toBe('!selectAll')
  expect(cmd('z')).toBe('!undo')
  expect(cmd('Z', { shiftKey: true })).toBe('!redo')
  expect(cmd('r')).toBe('browser')
  expect(run({ key: 'v', code: 'KeyV', ctrlKey: true })).toBe('<C-v>')
})

it('elsewhere Ctrl is nvim’s, and Ctrl+Shift+C/V copy and paste', () => {
  const go = (e: Partial<KeyIn> & { key: string }) => run(e, { mac: false })
  expect(go({ key: 'v', code: 'KeyV', ctrlKey: true })).toBe('<C-v>')
  expect(go({ key: 'a', code: 'KeyA', ctrlKey: true })).toBe('<C-a>')
  expect(go({ key: 'C', code: 'KeyC', ctrlKey: true, shiftKey: true })).toBe('!copy')
  expect(go({ key: 'V', code: 'KeyV', ctrlKey: true, shiftKey: true })).toBe('browser')
  expect(run({ key: '@', code: 'KeyQ', ctrlKey: true, altKey: true, getModifierState: k => k === 'AltGraph' }, { mac: false })).toBe('@')
})
