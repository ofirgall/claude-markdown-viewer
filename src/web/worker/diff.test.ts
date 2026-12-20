// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import type { Hunk } from '../../shared/model'
import { highlightDiff, splitLines, wordRanges } from './diff'
import { markRanges } from './ranges'

const text = (html: string) => html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
/** Balanced: parsing the fragment as HTML and serializing it gives the same tags back. */
function balanced(html: string): boolean {
  const stack: string[] = []
  for (const m of html.matchAll(/<(\/?)(span|mark)\b[^>]*>/g)) {
    if (!m[1]) stack.push(m[2]!)
    else if (stack.pop() !== m[2]) return false
  }
  return stack.length === 0
}
const marks = (html: string) => [...html.matchAll(/<mark class="wd">(.*?)<\/mark>/g)].map(m => text(m[1]!)).join('')

describe('word ranges', () => {
  it('marks one changed identifier on both lines', () => {
    const h: Hunk = { oldStart: 1, oldLines: 1, newStart: 1, newLines: 1, lines: ['-const fooBar = compute(1, "a")', '+const fooBaz = compute(1, "a")'] }
    const [rows] = highlightDiff([h], 'typescript')
    expect(marks(rows![0]!)).toBe('fooBar')
    expect(marks(rows![1]!)).toBe('fooBaz')
    expect(text(rows![0]!)).toBe('const fooBar = compute(1, "a")')
    expect(rows!.every(r => balanced(r!))).toBe(true)
  })
  it('leaves a rewritten line without marks', () => {
    expect(wordRanges('return items.map(x => x.id)', 'throw new Error("unreachable state")')).toBeNull()
    const h: Hunk = { oldStart: 1, oldLines: 1, newStart: 1, newLines: 1, lines: ['-return items.map(x => x.id)', '+throw new Error("unreachable state")'] }
    const [rows] = highlightDiff([h], 'typescript')
    expect(rows!.some(r => r!.includes('<mark'))).toBe(false)
  })
  it('gives lines over 500 characters neither syntax nor marks', () => {
    const long = 'const x = "' + 'a'.repeat(600) + '"'
    const h: Hunk = { oldStart: 1, oldLines: 1, newStart: 1, newLines: 1, lines: ['-' + long, '+' + long + ';'] }
    const [rows] = highlightDiff([h], 'typescript')
    expect(rows![0]).not.toContain('<')
    expect(rows![1]).not.toContain('<span')
  })
})

describe('syntax', () => {
  it('colours a multi-line comment on every line and splits into balanced fragments', () => {
    const h: Hunk = { oldStart: 1, oldLines: 3, newStart: 1, newLines: 4, lines: [' /* a comment', ' that goes on', '+and on', ' */ const a = 1'] }
    const [rows] = highlightDiff([h], 'typescript')
    for (const r of rows!.slice(0, 3)) expect(r).toMatch(/^<span class="hljs-comment">/)
    expect(rows!.every(r => balanced(r!))).toBe(true)
    expect(rows!.map(r => text(r!))).toEqual(['/* a comment', 'that goes on', 'and on', '*/ const a = 1'])
  })
  it('gives a `\\` line null and stops at maxRows', () => {
    const h: Hunk = { oldStart: 1, oldLines: 2, newStart: 1, newLines: 2, lines: [' a', '-b', '\\ No newline at end of file', '+c'] }
    const [rows] = highlightDiff([h], undefined, 2)
    expect(rows).toEqual(['a', 'b', null, null])
  })
  it('splits nested spans per line', () => {
    const parts = splitLines('<span class="a">x\n<span class="b">y\nz</span></span>w')
    expect(parts).toEqual(['<span class="a">x</span>', '<span class="a"><span class="b">y</span></span>', '<span class="a"><span class="b">z</span></span>w'])
  })
})

describe('markRanges', () => {
  it('wraps ranges across token spans and entities, keeping fragments balanced', () => {
    const html = '<span class="k">if</span> (a &lt; <span class="n">10</span>)'
    const out = markRanges(html, [[3, 9]])
    expect(balanced(out)).toBe(true)
    expect(marks(out)).toBe('(a < 1')
    expect(text(out)).toBe('if (a < 10)')
    const div = document.createElement('div')
    div.innerHTML = out
    expect(div.textContent).toBe('if (a < 10)')
    expect(div.innerHTML).toBe(out)
  })
  it('returns the input when there is nothing to mark', () => {
    expect(markRanges('<b>x</b>', [])).toBe('<b>x</b>')
  })
})
