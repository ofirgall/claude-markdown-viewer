import { describe, expect, test } from 'vitest'
import { placeFloat, pointToCell, runsOf, wheelSteps, type Around, type Box } from './geometry'

describe('runs of a row', () => {
  test('split at spans and around wide characters', () => {
    const runs = runsOf({ text: 'ab漢c', spans: [{ from: 1, to: 3, role: 'visual' }], cells: [0, 1, 2, 4, 5] })
    expect(runs.map(r => [r.text, r.span?.role, r.wide])).toEqual([['a', undefined, undefined], ['b', 'visual', undefined], ['漢', 'visual', 2], ['c', undefined, undefined]])
  })
  test('the units of one cell stay together', () => {
    // an emoji of two units in two cells, then an accent combining with its letter in one
    const runs = runsOf({ text: '🚀é', spans: [], cells: [0, 0, 2, 2, 3] })
    expect(runs.map(r => [r.text, r.wide])).toEqual([['🚀', 2], ['é', undefined]])
  })
  test('upright box drawing is apart', () => {
    expect(runsOf({ text: '│ a │', spans: [] }).map(r => [r.text, !!r.tall])).toEqual([['│', true], [' a ', false], ['│', true]])
  })
})

describe('the cell of a point', () => {
  const box = (cell: number, left: number, right: number, width = 1): Box => ({ cell, width, left, right })
  const row = [box(0, 0, 10), box(1, 10, 30, 2), box(3, 30, 40)]
  test('on a character, also a wide one', () => {
    expect([2, 12, 25, 35].map(x => pointToCell(x, row, 10))).toEqual([0, 1, 2, 3])
  })
  test('past the end, before the start, on an empty row', () => {
    expect(pointToCell(75, row, 10)).toBe(7)
    expect(pointToCell(-20, row, 10)).toBe(0)
    expect(pointToCell(25, [], 10)).toBe(2)
  })
  test('right-to-left text is found where it is drawn', () => {
    expect(pointToCell(5, [box(0, 20, 30), box(1, 10, 20), box(2, 0, 10)], 10)).toBe(2)
  })
})

test('the wheel collects travel into events of three lines', () => {
  let got = wheelSteps(0, 50, 20)
  expect(got).toEqual({ steps: 0, rest: 50 })
  got = wheelSteps(got.rest, 80, 20)
  expect(got).toEqual({ steps: 2, rest: 10 })
  expect(wheelSteps(got.rest, -70, 20)).toEqual({ steps: -1, rest: -10 })
})

describe('where a float goes', () => {
  const a: Around = { cell: 10, line: 20, origin: { x: 100, y: 500 }, composerTop: 480, top: 50, view: { w: 1000, h: 600 } }
  const at = (corner: 'NW' | 'NE' | 'SW' | 'SE', row: number, cell: number, lower?: boolean) => ({ to: 'prompt' as const, corner, row, cell, ...(lower && { lower }) })

  test('at its cell when there is room', () => {
    expect(placeFloat(at('SW', 0, 2), { w: 100, h: 40 }, a)).toMatchObject({ x: 120, y: 460 })
  })
  test('flipped above the row it was under, near the bottom', () => {
    // the cursor on row 2 (540..560), the float asked for under it: it goes above, ending at 540
    expect(placeFloat(at('NW', 3, 0), { w: 100, h: 100 }, a)).toMatchObject({ x: 100, y: 440 })
  })
  test('moved left off the right edge', () => {
    expect(placeFloat(at('SW', 0, 88), { w: 100, h: 40 }, a).x).toBe(1000 - 6 - 100)
  })
  test('lower editor floats sit on the composer, capped to the space', () => {
    const p = placeFloat({ to: 'editor', corner: 'SE', row: 39, cell: 72, lower: true }, { w: 200, h: 900 }, a)
    expect(p.maxH).toBe(480 - 50 - 12)
    expect(p.y + p.maxH).toBe(474)
    expect(p.x + 200).toBe(820)
  })
  test('upper editor floats at the top right, each at its row', () => {
    expect(placeFloat({ to: 'editor', corner: 'NE', row: 3, cell: 72 }, { w: 200, h: 20 }, a)).toMatchObject({ x: 794, y: 116 })
  })
  test('on another float, in its cells', () => {
    expect(placeFloat({ to: 'float', id: 1, corner: 'NW', row: 2, cell: 5 }, { w: 50, h: 20 }, a, { x: 300, y: 100 })).toMatchObject({ x: 350, y: 140 })
  })
})
