// @vitest-environment jsdom
import { describe, expect, test } from 'vitest'
import { byCentre, layoutLabels, type Box } from './label-layout'
import { hunkNewLines, inputText } from './targets'

const box = (left: number, top: number, width = 14): Box => ({ left, top, width, height: 16 })
const clash = (a: Box, b: Box) => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height

describe('label layout', () => {
  test('labels at one spot shift sideways, then down, and none hides another', () => {
    const out = layoutLabels([box(10, 10), box(10, 10), box(12, 14), box(90, 10), box(90, 10)], 100)
    expect(out[0]).toEqual(box(10, 10))
    expect(out[1]).toEqual(box(25, 10))
    expect(out[4]!.top).toBeGreaterThan(10)
    out.forEach((a, i) => out.slice(i + 1).forEach(b => expect(clash(a, b)).toBe(false)))
    expect(out.every(b => b.left >= 0 && b.left + b.width <= 100)).toBe(true)
  })

  test('nearest the middle first', () => {
    expect(byCentre([{ left: 0, top: 0 }, { left: 0, top: 500 }, { left: 0, top: 380 }], 0, 400)).toEqual([2, 1, 0])
  })
})

describe('a call’s command or path', () => {
  const of = (v: object) => inputText(JSON.stringify(v, null, 2))
  test('each tool’s input', () => {
    expect(of({ command: 'a\nb', description: 'd' })).toBe('a\nb')
    expect(of({ file_path: '/x/y.ts', old_string: 'o' })).toBe('/x/y.ts')
    expect(of({ notebook_path: '/n.ipynb' })).toBe('/n.ipynb')
    expect(of({ pattern: 'foo.*', path: 'src' })).toBe('foo.*')
    expect(of({ path: '/dir' })).toBe('/dir')
    expect(of({ url: 'https://a/b', prompt: 'p' })).toBe('https://a/b')
    expect(of({ description: 'find', prompt: 'long task' })).toBe('find')
    expect(of({ to: 'x', message: 'continue' })).toBe('continue')
    expect(of({ todos: [] })).toBeUndefined()
    expect(inputText('{"command": "cut o')).toBeUndefined()
  })
})

describe('a hunk’s new lines', () => {
  const hunk = (header: string, rows: [string, string][], more = false) => {
    document.body.innerHTML = `<div><div class="diff-hunk"><div class="diff-hunk-head"><button class="diff-hunk-btn">${header}</button></div><table class="diff-table unified"><tbody>${rows.map(([s, t]) =>
      `<tr class="dl" data-s="${s}"><td class="dn"></td><td class="dc"><span class="sr-only">x: </span><span class="dt">${t}</span></td></tr>`).join('')}</tbody></table></div>${more ? '<button class="diff-more"></button>' : ''}</div>`
    return hunkNewLines(document.querySelector('.diff-hunk')!)
  }
  test('context and added lines', () => expect(hunk('@@ -1,2 +1,2 @@', [[' ', 'a'], ['-', 'b'], ['+', 'c']])).toBe('a\nc\n'))
  test('the new side of a split hunk', () => {
    document.body.innerHTML = `<div class="diff-hunk"><div class="diff-hunk-head"><button class="diff-hunk-btn">@@ -1,2 +1,2 @@</button></div><table class="diff-table split"><tbody>
      <tr class="dl"><td class="dc dl-l"><span class="dt">a</span></td><td class="dc dl-r"><span class="dt">a</span></td></tr>
      <tr class="dl"><td class="dc dl-l"><span class="dt">b</span></td><td class="dc dl-r"><span class="dt">c</span></td></tr>
      <tr class="dl"><td class="dc dl-l"><span class="dt">gone</span></td><td class="dc dl-r empty"></td></tr></tbody></table></div>`
    expect(hunkNewLines(document.querySelector('.diff-hunk')!)).toBe('a\nc\n')
  })
  test('nothing when rows are cut', () => {
    expect(hunk('@@ -1,2 +1,3 @@', [[' ', 'a']])).toBeNull()
    expect(hunk('Position in file not known', [['+', 'a']], true)).toBeNull()
    expect(hunk('Position in file not known', [['+', 'a']])).toBe('a\n')
  })
})
