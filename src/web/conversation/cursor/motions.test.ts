import { describe, expect, it } from 'vitest'
import { motion, motionSpan, selectionSpan, type Motion, type MotionSpec } from './motions'
import { at, lines } from './testlines'

const L = lines('const foo = bar(1, [2]);', '', '  return foo.baz', '---', 'café 👍🏽 ok-then', 'last')
const EMOJI = 'café 👍🏽 '.length // where "ok" starts
type Case = [Motion, [number, number], [number, number] | null, Partial<MotionSpec>?]

describe('motion', () => {
  it.each<Case>([
    ['l', [0, 0], [0, 1]], ['l', [0, 0], [0, 3], { count: 3 }], ['l', [0, 23], null], ['h', [0, 0], null], ['h', [0, 5], [0, 4]],
    // graphemes: the emoji and its skin tone are one step
    ['l', [3, 5], [3, 9]], ['h', [3, 9], [3, 5]],
    // w: punctuation is a word of its own, an empty line is a word
    ['w', [0, 0], [0, 6]], ['w', [0, 6], [0, 10]], ['w', [0, 0], [0, 12], { count: 3 }], ['w', [0, 12], [0, 15]],
    ['w', [0, 22], [1, 0]], ['w', [1, 0], [2, 2]], ['w', [2, 9], [2, 12]], ['w', [2, 13], [3, 0]], ['w', [3, 0], [3, 5]], ['w', [3, 5], [3, EMOJI]],
    ['w', [4, 0], [4, 3]], ['w', [4, 3], null],
    ['W', [0, 0], [0, 6]], ['W', [0, 12], [0, 19]], ['W', [2, 9], [3, 0]],
    ['b', [0, 6], [0, 0]], ['b', [0, 0], null], ['b', [2, 2], [1, 0]], ['b', [1, 0], [0, 21]], ['b', [0, 12], [0, 6], { count: 2 }], ['b', [0, 3], [0, 0]],
    ['B', [0, 19], [0, 12]],
    ['e', [0, 0], [0, 4]], ['e', [0, 4], [0, 8]], ['e', [0, 23], [2, 7]], ['e', [4, 3], null],
    ['E', [0, 12], [0, 17]],
    ['ge', [0, 6], [0, 4]], ['ge', [0, 8], [0, 4]], ['ge', [2, 2], [1, 0]], ['ge', [0, 0], null], ['ge', [0, 2], null],
    // find, within the line
    ['f', [0, 0], [0, 15], { char: '(' }], ['f', [0, 0], null, { char: 'z' }], ['f', [0, 0], [0, 7], { char: 'o', count: 2 }],
    ['f', [0, 0], [0, 8], { char: 'o', count: 3 }], ['f', [0, 0], null, { char: 'o', count: 4 }], ['F', [0, 9], [0, 8], { char: 'o' }],
    ['t', [0, 0], [0, 14], { char: '(' }], ['T', [0, 20], [0, 16], { char: '(' }],
    ['t', [0, 5], null, { char: 'o', count: 3 }],
    // a repeated t does not stick
    ['t', [0, 6], [0, 6], { char: 'o' }], ['t', [0, 6], [0, 7], { char: 'o', repeat: true }], ['f', [3, 0], [3, 5], { char: '👍🏽' }],
    // %
    ['%', [0, 15], [0, 22]], ['%', [0, 22], [0, 15]], ['%', [0, 0], [0, 22]], ['%', [0, 19], [0, 21]], ['%', [2, 0], null],
    // paragraphs: empty lines and changes of block
    ['}', [0, 3], [1, 0]], ['}', [1, 0], [3, 0]], ['}', [3, 0], [4, 3]], ['}', [0, 0], [3, 0], { count: 2 }], ['}', [4, 3], null],
    ['{', [4, 2], [3, 0]], ['{', [3, 3], [3, 0]], ['{', [3, 0], [1, 0]], ['{', [2, 5], [1, 0]], ['{', [0, 0], null],
    // lines
    ['gg', [4, 2], [0, 0]], ['gg', [0, 0], [2, 2], { count: 3 }], ['G', [0, 0], [4, 0]], ['G', [4, 0], [0, 0], { count: 1 }], ['G', [0, 0], [4, 0], { count: 99 }],
  ])('%s from %j → %j %j', (m, from, to, spec) => {
    const r = motion(L, at(...from), { motion: m, ...spec })
    expect(r).toEqual(to && at(...to))
  })
  it('is null in an empty text', () => expect(motion(lines(), at(0, 0), { motion: 'w' })).toBeNull())
})

describe('motionSpan (what y{motion} takes)', () => {
  const take = (from: [number, number], spec: MotionSpec) => {
    const s = motionSpan(L, at(...from), spec)
    return s && [s.from.line, s.from.col, s.to.line, s.to.col, s.linewise]
  }
  it('w stops before the next word', () => expect(take([0, 0], { motion: 'w' })).toEqual([0, 0, 0, 6, false]))
  it('w on the last word of a line leaves the line break', () => {
    expect(take([2, 13], { motion: 'w' })).toEqual([2, 13, 2, 16, false])
    expect(take([2, 9], { motion: 'w', count: 3 })).toEqual([2, 9, 2, 16, false])
    expect(take([4, 0], { motion: 'w', count: 5 })).toEqual([4, 0, 4, 4, false])
  })
  it('e, f, t and % are inclusive; F, T, b and h exclusive', () => {
    expect(take([0, 0], { motion: 'e' })).toEqual([0, 0, 0, 5, false])
    expect(take([0, 0], { motion: 'f', char: '=' })).toEqual([0, 0, 0, 11, false])
    expect(take([0, 0], { motion: 't', char: '=' })).toEqual([0, 0, 0, 10, false])
    expect(take([0, 15], { motion: '%' })).toEqual([0, 15, 0, 23, false])
    expect(take([0, 10], { motion: 'F', char: 'f' })).toEqual([0, 6, 0, 10, false])
    expect(take([0, 6], { motion: 'b' })).toEqual([0, 0, 0, 6, false])
    expect(take([0, 6], { motion: 'h', count: 2 })).toEqual([0, 4, 0, 6, false])
  })
  it('l takes the last character', () => {
    expect(take([0, 23], { motion: 'l' })).toEqual([0, 23, 0, 24, false])
    expect(take([0, 22], { motion: 'l', count: 5 })).toEqual([0, 22, 0, 24, false])
  })
  it('gg and G are linewise', () => {
    expect(take([2, 5], { motion: 'gg' })).toEqual([0, 0, 2, 16, true])
    expect(take([3, 2], { motion: 'G' })).toEqual([3, 0, 4, 4, true])
  })
  it('} from a paragraph start takes it whole, from inside to its end', () => {
    expect(take([3, 0], { motion: 'w', count: 1 })).toEqual([3, 0, 3, 5, false])
    expect(take([2, 2], { motion: '}' })).toEqual([2, 0, 2, 16, true])
    expect(take([2, 9], { motion: '}' })).toEqual([2, 9, 2, 16, false])
    expect(take([4, 1], { motion: '}' })).toEqual([4, 1, 4, 4, false])
  })
  it('a motion with no target takes nothing', () => expect(take([0, 0], { motion: 'f', char: 'z' })).toBeNull())
  it('a visual selection has both ends, V whole lines', () => {
    expect(selectionSpan(L, at(0, 8), at(0, 2), 'char')).toEqual({ from: at(0, 2), to: at(0, 9), linewise: false })
    expect(selectionSpan(L, at(2, 3), at(0, 3), 'line')).toEqual({ from: at(0, 0), to: at(2, 16), linewise: true })
  })
})
