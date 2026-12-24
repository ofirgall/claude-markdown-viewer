import { describe, expect, it } from 'vitest'
import { assignLabels, capacity, narrow, typeKey, type Alphabet } from './labels'

const given = (l: (string | null)[]) => l.filter((x): x is string => x !== null)
const prefixFree = (l: string[]) => l.every(a => l.every(b => a === b || !b.startsWith(a)))

describe('assignLabels', () => {
  it.each([
    ['page', 1, 1, 1], ['page', 12, 12, 1], ['page', 13, 13, 1], ['page', 26, 26, 1], ['page', 27, 27, 2],
    ['page', 312, 312, 2], ['page', 700, 676, 2],
    ['cursor', 1, 1, 1], ['cursor', 12, 12, 1], ['cursor', 13, 13, 2], ['cursor', 26, 26, 2], ['cursor', 27, 27, 2],
    ['cursor', 312, 312, 2], ['cursor', 700, 312, 2],
  ] as [Alphabet, number, number, number][])('%s, %i things: %i labels of %i letters', (a, count, labelled, len) => {
    const l = assignLabels(count, a)
    expect(l).toHaveLength(count)
    const g = given(l)
    expect(g).toHaveLength(labelled)
    expect(new Set(g).size).toBe(labelled)
    expect(g.every(x => x.length === len)).toBe(true)
    expect(prefixFree(g)).toBe(true)
    if (a === 'cursor') expect(g.every(x => 'cdmopqrsuvxz'.includes(x[0]!))).toBe(true)
  })

  it('uses the home row first, and twelve first letters in cursor mode', () => {
    expect(assignLabels(9, 'page').join('')).toBe('asdfghjkl')
    expect([...assignLabels(12, 'cursor')].sort().join('')).toBe('cdmopqrsuvxz')
    expect([capacity('page'), capacity('cursor')]).toEqual([676, 312])
  })

  it('leaves out the least important when there are too many, keeping reading order', () => {
    // the middle of the list is nearest the centre
    const rank = Array.from({ length: 700 }, (_, i) => i).sort((a, b) => Math.abs(a - 350) - Math.abs(b - 350))
    const l = assignLabels(700, 'cursor', rank)
    expect(given(l)).toHaveLength(312)
    expect(l[0]).toBeNull()
    expect(l[699]).toBeNull()
    expect(l[350]).not.toBeNull()
    expect(given(l)).toEqual(given(assignLabels(312, 'cursor')))
    expect(assignLabels(700, 'cursor')[311]).not.toBeNull()
    expect(assignLabels(700, 'cursor')[312]).toBeNull()
  })

  it('has nothing for nothing', () => expect(assignLabels(0, 'page')).toEqual([]))
})

describe('typing', () => {
  const labels = assignLabels(60, 'page')

  it('keeps the labels that start with what was typed, and takes a letter back', () => {
    const t = typeKey(labels, '', 'S')!
    expect(t).toBe('s')
    const n = narrow(labels, t)
    expect(n.match).toBeUndefined()
    expect(n.shown).toHaveLength(26)
    expect(n.shown.every(s => s.rest.length === 1 && labels[s.index] === t + s.rest)).toBe(true)
    expect(typeKey(labels, t, 'Backspace')).toBe('')
    expect(typeKey(labels, '', 'Backspace')).toBe('')
    expect(narrow(labels, '').shown).toHaveLength(60)
  })

  it('matches a whole label', () => {
    const t = typeKey(labels, typeKey(labels, '', labels[41]![0]!)!, labels[41]![1]!)!
    expect(narrow(labels, t).match).toBe(41)
  })

  it('says when a key is no label', () => {
    for (const k of ['p', '1', '/', 'Escape', 'Enter', 'ArrowDown']) expect(typeKey(labels, '', k)).toBeNull()
  })
})
