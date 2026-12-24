import { describe, expect, it } from 'vitest'
import type { Lines, Pos } from './buffer'
import { textObject, type ObjectName } from './objects'
import type { Span } from './motions'
import { at, lines } from './testlines'

const take = (l: Lines, s: Span | null): string | null => {
  if (!s) return null
  const out: string[] = []
  for (let i = s.from.line; i <= s.to.line; i++) out.push(l.text(i).slice(i === s.from.line ? s.from.col : 0, i === s.to.line ? s.to.col : undefined))
  return out.join('\n')
}
const get = (l: Lines, p: Pos, object: ObjectName, around = false, count?: number) => take(l, textObject(l, p, { object, around, count }))
/** the object again over its own result, as in visual mode */
const grow = (l: Lines, p: Pos, object: ObjectName, around = false, times = 2) => {
  let s: Span | null = null
  const out: (string | null)[] = []
  for (let i = 0; i < times; i++) {
    s = textObject(l, s ? s.from : p, { object, around }, s ?? undefined)
    out.push(take(l, s))
  }
  return out
}

describe('words and sentences', () => {
  const L = lines('see foo.bar now', 'One two. Three (four)! Five', '', '  x')
  it.each<[number, number, ObjectName, boolean, string | null, number?]>([
    [0, 5, 'w', false, 'foo'], [0, 7, 'w', false, '.'], [0, 5, 'W', false, 'foo.bar'], [0, 3, 'w', false, ' '],
    [0, 5, 'w', true, ' foo'], [0, 0, 'w', true, 'see '], [0, 13, 'w', true, ' now'], [0, 3, 'w', true, ' foo'],
    [0, 0, 'w', false, 'see ', 2], [0, 0, 'W', true, 'see foo.bar ', 2], [2, 0, 'w', false, ''],
    [1, 0, 's', false, 'One two.'], [1, 0, 's', true, 'One two. '], [1, 10, 's', false, 'Three (four)!'], [1, 24, 's', true, ' Five'],
  ])('%i:%i %s around=%s → %j', (line, col, o, around, want, count) => expect(get(L, at(line, col), o, around, count)).toBe(want))
  it('grows', () => {
    expect(grow(L, at(0, 4), 'w', false, 3)).toEqual(['foo', 'foo.', 'foo.bar'])
    expect(grow(L, at(0, 0), 'w', true)).toEqual(['see ', 'see foo'])
  })
})

describe('paragraphs', () => {
  const L = lines('a', 'b', '', 'c', '---', 'd', 'e')
  it('takes the run of lines up to an empty line or another block', () => {
    expect(get(L, at(0, 0), 'p')).toBe('a\nb')
    expect(get(L, at(0, 0), 'p', true)).toBe('a\nb\n')
    expect(get(L, at(2, 0), 'p')).toBe('')
    expect(get(L, at(2, 0), 'p', true)).toBe('\nc')
    expect(get(L, at(3, 0), 'p', true)).toBe('\nc')
    expect(get(L, at(5, 0), 'p')).toBe('d\ne')
    expect(get(L, at(0, 0), 'p', false, 3)).toBe('a\nb\n\nc')
    expect(textObject(L, at(0, 0), { object: 'p', around: false })!.linewise).toBe(true)
  })
  it('grows', () => expect(grow(L, at(0, 0), 'p', false, 4)).toEqual(['a\nb', 'a\nb\n', 'a\nb\n\nc', 'a\nb\n\nc\nd\ne']))
})

describe('quotes', () => {
  const L = lines('import x from "src/app.ts" // \'q\' `b`', 'say "a \\" b" and "c" x', 'none')
  it.each<[number, number, ObjectName, boolean, string | null]>([
    [0, 18, '"', false, 'src/app.ts'], [0, 18, '"', true, '"src/app.ts" '], [0, 0, '"', false, 'src/app.ts'], [0, 14, '"', false, 'src/app.ts'],
    [0, 25, '"', false, 'src/app.ts'], [0, 0, "'", false, 'q'], [0, 0, '`', true, ' `b`'], [0, 27, '"', false, null],
    [1, 6, '"', false, 'a \\" b'], [1, 14, '"', false, ' and '], [1, 18, '"', false, 'c'], [2, 0, '"', false, null],
  ])('%i:%i %s around=%s → %j', (line, col, o, around, want) => expect(get(L, at(line, col), o, around)).toBe(want))
  it('grows to take the quotes', () => expect(grow(L, at(0, 18), '"')).toEqual(['src/app.ts', '"src/app.ts"']))
})

describe('brackets', () => {
  const L = lines('function f(a, g(b)) {', '  if (x) {', '    y([1])', '  }', '}', '---', 'a <b> ()')
  it.each<[number, number, ObjectName, boolean, string | null]>([
    [0, 11, '(', false, 'a, g(b)'], [0, 16, '(', false, 'b'], [0, 16, '(', true, '(b)'], [0, 10, '(', false, 'a, g(b)'], [0, 18, '(', false, 'a, g(b)'],
    [2, 7, '[', false, '1'], [2, 7, '[', true, '[1]'], [2, 7, '(', false, '[1]'],
    [2, 4, '{', false, '    y([1])'], [2, 4, '{', true, '{\n    y([1])\n  }'],
    [1, 0, '{', false, '  if (x) {\n    y([1])\n  }'],
    [5, 3, '<', false, 'b'], [5, 3, '<', true, '<b>'], [5, 6, '(', false, null], [5, 0, '(', false, null], [5, 0, '{', false, null],
  ])('%i:%i %s around=%s → %j', (line, col, o, around, want) => expect(get(L, at(line, col), o, around)).toBe(want))
  it('is linewise for a block on its own lines', () => expect(textObject(L, at(2, 4), { object: '{', around: false })!.linewise).toBe(true))
  it('counts and grows outwards', () => {
    expect(get(L, at(2, 4), '{', false, 2)).toBe('  if (x) {\n    y([1])\n  }')
    expect(grow(L, at(0, 11), '(', false)).toEqual(['a, g(b)', null])
    expect(grow(L, at(0, 16), '(', true)).toEqual(['(b)', '(a, g(b))'])
    expect(grow(L, at(2, 4), '{', true)).toEqual(['{\n    y([1])\n  }', '{\n  if (x) {\n    y([1])\n  }\n}'])
  })
  it('stays within its container', () => expect(get(lines('(', '---', 'x', ')'), at(1, 0), '(')).toBeNull())
})
