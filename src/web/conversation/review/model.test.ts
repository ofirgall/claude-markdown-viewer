import { describe, expect, it } from 'vitest'
import { structuredPatch } from 'diff'
import type { Hunk } from '../../../shared/model'
import { contextMap, copyNewLines, copyPatch, endsFile, fileEnd, gaps, listChanges, hunkLines, pairSplit, revealLines, signature, splitPath, startCollapsed } from './model'
import { langOf } from './lang'

const lines = (n: number, tag = 'line') => Array.from({ length: n }, (_, i) => `${tag} ${i + 1}\n`).join('')
const patch = (a: string, b: string, context = 3): Hunk[] => structuredPatch('f', 'f', a, b, undefined, undefined, { context }).hunks

describe('line model', () => {
  it('numbers old and new lines and marks a missing newline on the line before it', () => {
    const h: Hunk = { oldStart: 4, oldLines: 2, newStart: 4, newLines: 2, lines: [' a', '-b', '\\ No newline at end of file', '+c', '\\ No newline at end of file'] }
    const ls = hunkLines(h, 0)
    expect(ls.map(l => [l.s, l.text, l.old, l.new, !!l.noNl])).toEqual([[' ', 'a', 4, 4, false], ['-', 'b', 5, undefined, true], ['+', 'c', undefined, 5, true]])
    expect(ls[2]!.i).toBe(3)
  })
  it('gives a not-located hunk no line numbers', () => {
    const h: Hunk = { oldStart: 0, oldLines: 1, newStart: 0, newLines: 1, lines: ['-old', '+new'] }
    expect(hunkLines(h, 0, false).every(l => l.old === undefined && l.new === undefined)).toBe(true)
  })
})

describe('split pairing', () => {
  it('pairs removed runs with the added run after them, padding the shorter side', () => {
    const h: Hunk = { oldStart: 1, oldLines: 4, newStart: 1, newLines: 3, lines: [' a', '-b', '-c', '+B', ' d', '+e'] }
    const rows = pairSplit(hunkLines(h, 0))
    expect(rows.map(r => [r.l?.text ?? null, r.r?.text ?? null])).toEqual([['a', 'a'], ['b', 'B'], ['c', null], ['d', 'd'], [null, 'e']])
  })
})

describe('gaps and context', () => {
  const a = lines(200)
  const b = a.replace('line 10\n', 'LINE 10\n').replace('line 150\n', 'LINE 150\n')
  const hunks = patch(a, b)
  it('finds the gap above the first hunk and between hunks', () => {
    expect(hunks).toHaveLength(2)
    const g = gaps(hunks)
    expect(g.map(x => [x.before, x.oldFrom, x.newFrom, x.count])).toEqual([[0, 1, 1, 6], [1, 14, 14, 133]])
    expect(new Set(g.map(x => x.key)).size).toBe(2)
  })
  it('reveals a gap\'s lines from a full-context answer', () => {
    const full = patch(a, b, Infinity)
    const ctx = contextMap(full)
    const g = gaps(hunks)[1]!
    const top = revealLines(g, 0, 3, ctx)!
    expect(top.map(l => [l.text, l.old, l.new])).toEqual([['line 14', 14, 14], ['line 15', 15, 15], ['line 16', 16, 16]])
    const bottom = revealLines(g, g.count - 1, 1, ctx)!
    expect(bottom[0]!.text).toBe('line 146')
    expect(revealLines(g, 0, 1, new Map())).toBeNull()
  })
  it('offers the lines after the last hunk: count unknown until the full answer, then exact', () => {
    // an 80-line file changed at line 40: the hunk shows 37-43, lines 44-80 follow it
    const a80 = lines(80), b80 = a80.replace('line 40\n', 'LINE 40\n')
    const h80 = patch(a80, b80)
    expect(gaps(h80).map(x => x.before)).toEqual([0]) // without `trailing`: only the gap above
    const open = gaps(h80, {})
    expect(open).toHaveLength(2)
    const tail = open[1]!
    expect([tail.before, tail.oldFrom, tail.newFrom, tail.count, tail.trailing]).toEqual([1, 44, 44, Infinity, true])
    expect(tail.key).not.toBe(open[0]!.key)
    const full = patch(a80, b80, Infinity)
    expect(fileEnd(full)).toBe(80)
    const known = gaps(h80, { end: fileEnd(full) })[1]!
    expect([known.key, known.count]).toEqual([tail.key, 37])
    const rev = revealLines(known, 0, known.count, contextMap(full))!
    expect(rev.map(l => [l.text, l.old, l.new]).at(0)).toEqual(['line 44', 44, 44])
    expect(rev.map(l => [l.text, l.old, l.new]).at(-1)).toEqual(['line 80', 80, 80])
  })
  it('has no gap after the last hunk when the file ends in it', () => {
    // the hunk reaches the end: known after the full answer (count 0)
    const a = lines(20), b = a.replace('line 19\n', 'LINE 19\n')
    const h = patch(a, b)
    expect(gaps(h, {}).filter(x => x.trailing)).toHaveLength(1) // unknown before the full answer
    expect(gaps(h, { end: fileEnd(patch(a, b, Infinity)) }).filter(x => x.trailing)).toHaveLength(0)
    // a last line without a newline marks the end at once
    const c = 'x 1\nx 2\nx 3\nx 4\nx 5\nx 6\nx 7\nx 8', d = c.replace('x 8', 'X 8')
    const hc = patch(c, d)
    expect(endsFile(hc.at(-1)!)).toBe(true)
    expect(gaps(hc, {}).filter(x => x.trailing)).toHaveLength(0)
    // a removed last line without a newline says nothing about the new side's end
    expect(endsFile({ oldStart: 5, oldLines: 1, newStart: 5, newLines: 2, lines: ['-x', '\\ No newline at end of file', '+x', '+y'] })).toBe(false)
  })
})

describe('list changes (live announcement)', () => {
  it('names added, removed and recounted files; a value not known on one side is no change', () => {
    const prev = [{ path: 'a', status: 'modified', add: 1, del: 0 }, { path: 'b', add: 2, del: 2 }, { path: 's', edits: 1, turns: [2] }, { path: 'gone', add: 1, del: 1 }]
    const next = [{ path: 'a', status: 'modified', add: 1, del: 0 }, { path: 'b', add: 3, del: 2 }, { path: 's', status: 'modified', add: 4, del: 0, edits: 1, turns: [2] }, { path: 'new', add: 5, del: 0 }]
    expect(listChanges(prev, next)).toEqual(['b', 'new', 'gone'])
    expect(listChanges(next, next)).toEqual([])
    expect(listChanges([{ path: 's', edits: 1, turns: [2] }], [{ path: 's', edits: 2, turns: [2, 5] }])).toEqual(['s'])
  })
})

describe('signature, copy, collapse, language', () => {
  const h: Hunk = { oldStart: 12, oldLines: 2, newStart: 12, newLines: 2, lines: [' keep', '-old', '+new', '\\ No newline at end of file'] }
  it('signature changes with a line and not otherwise', () => {
    const s = signature({ status: 'modified', add: 1, del: 1, hunks: [h] })
    expect(signature({ status: 'modified', add: 1, del: 1, hunks: [{ ...h }] })).toBe(s)
    expect(signature({ status: 'modified', add: 1, del: 1, hunks: [{ ...h, lines: [' keep', '-old', '+neW'] }] })).not.toBe(s)
  })
  it('copies new lines and the hunk as a patch', () => {
    expect(copyNewLines(h)).toBe('keep\nnew\n')
    expect(copyPatch(h)).toBe('@@ -12,2 +12,2 @@\n keep\n-old\n+new\n\\ No newline at end of file\n')
    expect(copyPatch(h, false).startsWith('@@ @@\n')).toBe(true)
  })
  it('starts big, deleted and generated files collapsed', () => {
    expect(startCollapsed({ path: 'src/a.ts', status: 'modified', add: 3, del: 1 })).toBe(false)
    expect(startCollapsed({ path: 'src/a.ts', status: 'modified', add: 300, del: 101 })).toBe(true)
    expect(startCollapsed({ path: 'src/a.ts', status: 'deleted', add: 0, del: 3 })).toBe(true)
    for (const p of ['package-lock.json', 'web/yarn.lock', 'a.min.js', 'b.js.map', 'dist/x.js', 'x/__snapshots__/a.snap']) expect(startCollapsed({ path: p, add: 1, del: 0 })).toBe(true)
    expect(startCollapsed({ path: 'u.bin', status: 'untracked', add: -1, del: -1 })).toBe(false)
  })
  it('maps extensions to registered languages', () => {
    expect(langOf('src/a.tsx')).toBe('typescript')
    expect(langOf('Dockerfile')).toBe('dockerfile')
    expect(langOf('x.weird')).toBeUndefined()
    expect(splitPath('src/a/b.ts')).toEqual(['src/a/', 'b.ts'])
  })
})
