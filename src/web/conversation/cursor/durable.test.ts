import { describe, expect, it } from 'vitest'
import { capture, locate, type Anchored } from './durable'

const view = (...containers: [string, string[]][]): Anchored => {
  const rows = containers.flatMap(([k, ls]) => ls.map(t => [k, t] as const))
  return { count: rows.length, text: i => rows[i]![1], container: i => rows[i]![0] }
}
const REPLY = ['I will look at the routes first.', 'Then the handlers, one by one.']

describe('durable positions (D8)', () => {
  const v = view(['t:1', ['hello there']], ['t:2', REPLY])
  const d = capture(v, { line: 2, col: 9 })
  it('captures the container, the line in it and the context', () => {
    expect(d).toEqual({ container: 't:2', line: 1, col: 9, before: 'k at the routes first.\nThen the ', after: 'handlers, one by one.' })
  })
  it('finds the same character when text is added around it', () => {
    expect(locate(view(['t:1', ['hello there', 'more']], ['t:2', REPLY]), d)).toEqual({ pos: { line: 3, col: 9 }, exact: true })
    expect(locate(view(['t:2', [REPLY[0]!, `${REPLY[1]} And more.`, 'New paragraph.']]), d)).toEqual({ pos: { line: 1, col: 9 }, exact: true })
    expect(locate(view(['t:2', ['A new first paragraph.', ...REPLY]]), d)).toEqual({ pos: { line: 2, col: 9 }, exact: true })
  })
  it('holds on to one side when the other changed', () => {
    expect(locate(view(['t:2', ['All new above.', 'Now handlers, one by one.']]), d)).toEqual({ pos: { line: 1, col: 4 }, exact: true })
    expect(locate(view(['t:2', [REPLY[0]!, 'Then the tests.']]), d)).toEqual({ pos: { line: 1, col: 9 }, exact: true })
  })
  it('breaks ties between repeats by the old line', () => {
    const r = view(['doc', ['x = 1', 'y', 'x = 1', 'y', 'x = 1']])
    const c = capture(view(['doc', ['x = 1']]), { line: 0, col: 2 })
    expect(locate(r, { ...c, line: 3 })!.pos.line).toBe(2)
    expect(locate(r, { ...c, line: 4 })!.pos.line).toBe(4)
  })
  it('gives the nearest line when the text is gone', () => {
    expect(locate(view(['t:2', ['Something else entirely']]), d)).toEqual({ pos: { line: 0, col: 9 }, exact: false })
    expect(locate(view(['t:2', ['abc', 'de', 'f']]), d)).toEqual({ pos: { line: 1, col: 1 }, exact: false })
  })
  it('is null when the container is not there', () => expect(locate(view(['t:1', ['hello there']]), d)).toBeNull())
})
