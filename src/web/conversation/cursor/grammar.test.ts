import { describe, expect, it } from 'vitest'
import { AFTER_Y, createGrammar, type Command, type Mode } from './grammar'

/** type the keys; the result of the last, and what was pending before each */
function type(keys: string | string[], mode: Mode = 'cursor', g = createGrammar()) {
  const pending: string[] = []
  let r = g.key({ key: 'Shift' }, mode)
  for (const k of typeof keys === 'string' ? [...keys] : keys) { r = g.key({ key: k }, mode); pending.push(g.pending) }
  return { r, pending, g }
}
const command = (keys: string | string[], mode?: Mode): Command | string => {
  const { r } = type(keys, mode)
  return r.type === 'command' ? r.command : r.type
}

describe('grammar', () => {
  it.each<[string, Command]>([
    ['w', { type: 'motion', motion: 'w', yank: false }],
    ['3w', { type: 'motion', motion: 'w', count: 3, yank: false }],
    ['10l', { type: 'motion', motion: 'l', count: 10, yank: false }],
    ['ge', { type: 'motion', motion: 'ge', yank: false }],
    ['5gg', { type: 'motion', motion: 'gg', count: 5, yank: false }],
    ['fx', { type: 'motion', motion: 'f', char: 'x', yank: false }],
    ['2t3', { type: 'motion', motion: 't', char: '3', count: 2, yank: false }],
    ['2y3w', { type: 'motion', motion: 'w', count: 6, yank: true }],
    ['yge', { type: 'motion', motion: 'ge', yank: true }],
    ['yj', { type: 'row', motion: 'j', yank: true }],
    ['y$', { type: 'row', motion: '$', yank: true }],
    ['0', { type: 'row', motion: '0', yank: false }],
    ['4j', { type: 'row', motion: 'j', count: 4, yank: false }],
    ['yy', { type: 'yankLine', count: 1 }],
    ['3yy', { type: 'yankLine', count: 3 }],
    ['yi"', { type: 'object', object: '"', around: false, yank: true }],
    ['ya}', { type: 'object', object: '{', around: true, yank: true }],
    ['2yib', { type: 'object', object: '(', around: false, count: 2, yank: true }],
    ['v', { type: 'visual', kind: 'char' }],
    ['V', { type: 'visual', kind: 'line' }],
    ['gv', { type: 'reselect' }],
    ['/', { type: 'search' }],
    ['n', { type: 'searchStep', dir: 1 }],
    ['N', { type: 'searchStep', dir: -1 }],
    [']', { type: 'step', dir: 1 }],
    ['[', { type: 'step', dir: -1 }],
    ['i', { type: 'composer' }],
    ['a', { type: 'labels' }],
  ])('%s', (keys, want) => expect(command(keys)).toEqual(want))

  it('shows what is typed until the command completes', () => {
    expect(type('2yiw').pending).toEqual(['2', '2y', '2yi', ''])
    expect(type('20').pending).toEqual(['2', '20'])
  })
  it('Esc drops an unfinished command, then is escape', () => {
    const { g } = type('2y')
    expect(g.key({ key: 'Escape' }, 'cursor')).toEqual({ type: 'command', command: { type: 'cancel' } })
    expect(g.pending).toBe('')
    expect(g.key({ key: 'Escape' }, 'cursor')).toEqual({ type: 'command', command: { type: 'escape' } })
  })
  it('an unknown key ends the command', () => {
    for (const k of ['Q', 'yQ', 'gq', 'yiq', 'yn', 'yv', 'ygv', 'o', '2i', '2a']) {
      const { r, g } = type(k)
      expect([k, r.type, g.pending]).toEqual([k, 'none', ''])
    }
  })
  it('keeps what is pending over a modifier key', () => {
    const { g } = type('f')
    g.key({ key: 'Shift' }, 'cursor')
    expect(g.key({ key: '(' }, 'cursor')).toMatchObject({ command: { motion: 'f', char: '(' } })
  })
  it('; and , repeat the last find, either way', () => {
    const { g } = type('t(')
    expect(type(';', 'cursor', g).r).toMatchObject({ command: { motion: 't', char: '(', repeat: true } })
    expect(type('2,', 'cursor', g).r).toMatchObject({ command: { motion: 'T', char: '(', count: 2, repeat: true } })
    expect(command(';')).toBe('none')
  })
  it('with a selection: y yanks, o swaps, i and a take objects, aa and Enter annotate', () => {
    expect(command('y', 'visual')).toEqual({ type: 'yank' })
    expect(command('o', 'line')).toEqual({ type: 'swap' })
    expect(command('v', 'visual')).toEqual({ type: 'visual', kind: 'char' })
    expect(command('ap', 'visual')).toEqual({ type: 'object', object: 'p', around: true, yank: false })
    expect(command('iw', 'visual')).toEqual({ type: 'object', object: 'w', around: false, yank: false })
    expect(command('aa', 'visual')).toEqual({ type: 'annotate' })
    expect(command(['Enter'], 'visual')).toEqual({ type: 'annotate' })
    expect(command(['Enter'])).toEqual({ type: 'enter' })
    expect(command('a', 'visual')).toBe('pending')
  })
  it('reads arrows and the Ctrl scrolls', () => {
    expect(command(['ArrowLeft'])).toEqual({ type: 'motion', motion: 'h', yank: false })
    expect(command(['ArrowDown'])).toEqual({ type: 'row', motion: 'j', yank: false })
    const g = createGrammar()
    expect(g.key({ key: 'd', ctrlKey: true }, 'cursor')).toEqual({ type: 'command', command: { type: 'scroll', size: 'half', dir: 1 } })
    expect(g.key({ key: 'b', ctrlKey: true }, 'visual')).toEqual({ type: 'command', command: { type: 'scroll', size: 'page', dir: -1 } })
    expect(g.key({ key: 'w', ctrlKey: true }, 'cursor')).toEqual({ type: 'none' })
    expect(g.key({ key: 'w', metaKey: true }, 'cursor')).toEqual({ type: 'none' })
  })
  it('keeps the label letters out of what can follow y (D9)', () => {
    for (const k of 'cdmopqrsuvxz') {
      expect(AFTER_Y.has(k)).toBe(false)
      expect(type(`y${k}`).r.type).toBe('none')
    }
    // `;` and `,` need an earlier find
    for (const k of AFTER_Y) if (!['Escape', ';', ','].includes(k)) expect([k, type(['y', k]).r.type]).not.toEqual([k, 'none'])
  })
})
