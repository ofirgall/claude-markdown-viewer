import { describe, expect, test } from 'vitest'
import { applyPatch } from 'diff'
import { EMPTY, LIMITS, cutHunks, diffText, extractChange, stats } from './changes.ts'
import { editCall, lines, patchOf, writeCall } from './changes-fixtures.ts'
import { sha1 } from './turns.ts'
import type { EditChange } from '../shared/model.ts'

const ex = (c: ReturnType<typeof editCall>, id = c.tool_use_id) => extractChange(c.tool, c.input, c.result, id)
const A = 'one\ntwo\nthree\nfour\nfive\n'

describe('a recorded patch (spec: Edit with a recorded patch)', () => {
  test('hunks as recorded, counts, located, snapshots of before and after', () => {
    const next = A.replace('three', 'THREE\nthree and a half')
    const e = ex(editCall('c1', '/w/a.ts', A, next))!
    expect(e.change).toMatchObject({ v: 1, call: 'c1', tool: 'Edit', path: '/w/a.ts', status: 'modified', located: true, add: 2, del: 1 })
    expect(e.change.hunks).toEqual(patchOf(A, next))
    expect(e.change.before).toBe(sha1(A))
    expect(e.change.after).toBe(sha1(next))
    expect([...e.snaps]).toEqual([[sha1(A), A], [sha1(next), next]])
  })

  test('userModified is carried: the change is what was written', () => {
    const e = ex(editCall('c1', '/w/a.ts', A, A.replace('two', 'TWO'), { userModified: true }))!
    expect(e.change.userModified).toBe(true)
    expect(e.change.hunks[0]!.lines).toContain('+TWO')
  })

  test('replace all: one hunk per changed place', () => {
    const orig = `x\n${'pad\n'.repeat(10)}x\n${'pad\n'.repeat(10)}x\n`
    const e = ex(editCall('c1', '/w/a.ts', orig, orig.replaceAll('x', 'y'), { replaceAll: true }))!
    expect(e.change.replaceAll).toBe(true)
    expect(e.change.hunks).toHaveLength(3)
    expect(e.change).toMatchObject({ add: 3, del: 3 })
  })

  test('Write creating a file: added, every line added (also though Claude Code records an empty patch), before is the empty file', () => {
    const e = ex(writeCall('c1', '/w/new.ts', null, 'a\nb\n'))!
    expect(e.change).toMatchObject({ status: 'added', located: true, add: 2, del: 0, before: EMPTY, after: sha1('a\nb\n') })
    expect(e.change.hunks).toEqual([{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 2, lines: ['+a', '+b'] }])
    expect([...e.snaps.keys()]).toEqual([sha1('a\nb\n')]) // the empty file needs no snapshot
  })

  test('a missing newline at the end is a "\\" line that is not counted', () => {
    const e = ex(writeCall('c1', '/w/n.txt', null, 'a\nb'))!
    expect(e.change.hunks[0]!.lines).toEqual(['+a', '+b', '\\ No newline at end of file'])
    expect(e.change.add).toBe(2)
  })

  test('Write updating a file: the patch, and the content as the after snapshot', () => {
    const e = ex(writeCall('c1', '/w/a.ts', A, 'one\nTWO\n'))!
    expect(e.change).toMatchObject({ status: 'modified', before: sha1(A), after: sha1('one\nTWO\n') })
  })

  test('a Write that changed nothing has no change', () => {
    expect(ex(writeCall('c1', '/w/a.ts', A, A))).toBeUndefined()
  })

  test('an edit held for review (staged) has no change', () => {
    expect(ex(editCall('c1', '/w/a.ts', A, 'x\n', { staged: true }))).toBeUndefined()
  })

  test('consecutive edits share a snapshot: call i\'s after is call i+1\'s before', () => {
    const b = A.replace('two', '2'), c = b.replace('four', '4')
    const e1 = ex(editCall('c1', '/w/a', A, b))!, e2 = ex(editCall('c2', '/w/a', b, c))!
    expect(e1.change.after).toBe(e2.change.before)
  })

  test('a patch that does not apply to the original leaves no after', () => {
    const c = editCall('c1', '/w/a', A, 'one\nTWO\nthree\nfour\nfive\n')
    ;(c.result as { originalFile: string }).originalFile = 'something\nelse\nentirely\n'
    const e = ex(c)!
    expect(e.change.before).toBe(sha1('something\nelse\nentirely\n'))
    expect(e.change.after).toBeUndefined()
    expect(e.change.hunks.length).toBe(1)
  })

  test('content over 1 MB gets no snapshot and says why', () => {
    const big = lines(120_000)
    expect(big.length).toBeGreaterThan(LIMITS.snapshot)
    const e = ex(editCall('c1', '/w/big', big, big.replace('line 5\n', 'five\n')))!
    expect(e.snaps.size).toBe(0)
    expect(e.change).toMatchObject({ noSnap: 'too-large', add: 1, del: 1 })
    expect(e.change.before).toBeUndefined()
  })

  test('a result of an unexpected shape falls back to the input instead of failing', () => {
    const c = editCall('c1', '/w/a', A, 'x\n')
    c.result = { structuredPatch: 'nonsense', originalFile: A }
    const e = ex(c)!
    expect(e.change).toMatchObject({ located: false, hunks: [{ oldStart: 0, newStart: 0, lines: ['-old', '+new'] }] })
  })
})

describe('reconstruction from input (spec: Changes are reconstructed when no patch was recorded)', () => {
  test('Edit without a result: old string removed, new string added, not located', () => {
    const e = extractChange('Edit', { file_path: '/w/a', old_string: 'a\nb', new_string: 'c' }, undefined, 'c1')!
    expect(e.change).toMatchObject({ status: 'modified', located: false, add: 1, del: 2, hunks: [{ oldStart: 0, oldLines: 2, newStart: 0, newLines: 1, lines: ['-a', '-b', '+c'] }] })
    expect(e.change.before).toBeUndefined()
    expect(e.snaps.size).toBe(0)
  })

  test('legacy MultiEdit: one unlocated hunk per entry', () => {
    const e = extractChange('MultiEdit', { file_path: '/w/a', edits: [{ old_string: 'a', new_string: 'b' }, { old_string: 'c', new_string: 'd' }] }, undefined, 'c1')!
    expect(e.change.hunks.map(h => h.lines)).toEqual([['-a', '+b'], ['-c', '+d']])
    expect(e.change.located).toBe(false)
  })

  test('Write: all lines added, previous content unknown unless the file was created', () => {
    const w = extractChange('Write', { file_path: '/w/a', content: 'x\ny\n' }, undefined, 'c1')!
    expect(w.change).toMatchObject({ add: 2, del: 0, note: 'previous-unknown', located: false })
    const c = extractChange('Write', { file_path: '/w/a', content: 'x\n' }, { type: 'create' }, 'c2')!
    expect(c.change.note).toBeUndefined()
  })

  test('a Write whose patch is empty over a null original (an update with no recorded content) is reconstructed', () => {
    const e = extractChange('Write', { file_path: '/w/a', content: 'x\n' }, { type: 'update', structuredPatch: [], originalFile: null }, 'c1')!
    expect(e.change).toMatchObject({ note: 'previous-unknown', located: false })
  })

  test('NotebookEdit: the cell\'s old and new source as lines, per mode', () => {
    const r = extractChange('NotebookEdit', { notebook_path: '/w/n.ipynb', cell_id: 'c9', new_source: 'x = 2' }, { edit_mode: 'replace', old_source: 'x = 1' }, 'c1')!
    expect(r.change).toMatchObject({ cell: { id: 'c9', mode: 'replace' }, add: 1, del: 1, located: true })
    expect(r.change.hunks[0]!.lines).toEqual(['-x = 1', '+x = 2'])
    const i = extractChange('NotebookEdit', { notebook_path: '/w/n.ipynb', edit_mode: 'insert', new_source: 'a\nb' }, undefined, 'c2')!
    expect(i.change).toMatchObject({ cell: { mode: 'insert' }, add: 2, del: 0 })
    const d = extractChange('NotebookEdit', { notebook_path: '/w/n.ipynb', cell_id: 'z', edit_mode: 'delete' }, { old_source: 'gone' }, 'c3')!
    expect(d.change).toMatchObject({ cell: { id: 'z', mode: 'delete' }, add: 0, del: 1 })
    expect(extractChange('NotebookEdit', { notebook_path: '/w/n.ipynb', edit_mode: 'delete' }, undefined, 'c4')).toBeUndefined()
  })

  test('not an edit call, or no path: nothing', () => {
    expect(extractChange('Bash', { command: 'ls' }, undefined, 'c')).toBeUndefined()
    expect(extractChange('Edit', { old_string: 'a', new_string: 'b' }, undefined, 'c')).toBeUndefined()
  })
})

describe('jsdiff in the bundle (D11)', () => {
  test('applyPatch applies a recorded patch', () => {
    const next = A.replace('two', 'TWO')
    expect(applyPatch(A, { oldFileName: 'a', newFileName: 'b', oldHeader: undefined, newHeader: undefined, hunks: patchOf(A, next) })).toBe(next)
  })
})

describe('diffText and cutHunks', () => {
  test('context 3 or the whole file; the cache returns the same answer without recomputing', () => {
    const a = lines(50), b = a.replace('line 25\n', 'x\n')
    const before = stats.computed
    const small = diffText(a, b, 3, ['k1', 'k2']) as ReturnType<typeof patchOf>
    expect(small).toHaveLength(1)
    expect(small[0]!.lines).toHaveLength(8)
    const whole = diffText(a, b, 'all', ['k1', 'k2']) as ReturnType<typeof patchOf>
    expect(whole[0]!.lines).toHaveLength(51)
    expect(stats.computed).toBe(before + 2)
    expect(diffText(a, b, 3, ['k1', 'k2'])).toBe(small)
    expect(stats.computed).toBe(before + 2)
  })

  test('cuts at a hunk boundary, else inside the first hunk; counts stay consistent', () => {
    const hunks = [
      { oldStart: 1, oldLines: 2, newStart: 1, newLines: 2, lines: [' a', '-b', '+c'] },
      { oldStart: 9, oldLines: 2, newStart: 9, newLines: 2, lines: [' d', '-e', '+f'] },
    ]
    expect(cutHunks(hunks, 10)).toEqual({ hunks })
    expect(cutHunks(hunks, 5)).toEqual({ hunks: [hunks[0]], truncated: { lines: 6 } })
    const inside = cutHunks(hunks, 2)
    expect(inside.truncated).toEqual({ lines: 6 })
    expect(inside.hunks).toEqual([{ oldStart: 1, oldLines: 2, newStart: 1, newLines: 1, lines: [' a', '-b'] }])
  })
})
