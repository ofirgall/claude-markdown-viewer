import { describe, expect, test } from 'vitest'
import { parseDiff, parseRaw, unquote } from './git-parse'

const Z = (...p: string[]) => p.join('\0') + '\0'

describe('parseRaw', () => {
  test('modified, added, deleted, rename with and without content change, binary, mode-only', () => {
    const raw = Z(':100644 100644 aaa bbb M', 'a.ts') + Z(':000000 100644 000 ccc A', 'new.ts') + Z(':100644 000000 ddd 000 D', 'gone.ts') +
      Z(':100644 100644 eee fff R090', 'old.ts', 'moved.ts') + Z(':100644 100644 111 111 R100', 'p.ts', 'q.ts') +
      Z(':100644 100644 222 333 M', 'img.png') + Z(':100644 100755 444 444 M', 'run.sh')
    const num = Z('3\t1\ta.ts') + Z('5\t0\tnew.ts') + Z('0\t7\tgone.ts') + '2\t2\t\0old.ts\0moved.ts\0' + '0\t0\t\0p.ts\0q.ts\0' + Z('-\t-\timg.png') + Z('0\t0\trun.sh')
    expect(parseRaw(raw + num)).toEqual([
      { path: 'a.ts', status: 'modified', add: 3, del: 1 },
      { path: 'new.ts', status: 'added', add: 5, del: 0 },
      { path: 'gone.ts', status: 'deleted', add: 0, del: 7 },
      { path: 'moved.ts', oldPath: 'old.ts', status: 'renamed', add: 2, del: 2 },
      { path: 'q.ts', oldPath: 'p.ts', status: 'renamed', add: 0, del: 0 },
      { path: 'img.png', status: 'modified', add: 0, del: 0, binary: true },
      { path: 'run.sh', status: 'modified', add: 0, del: 0 },
    ])
  })
  test('empty output and a record cut by a limit', () => {
    expect(parseRaw('')).toEqual([])
    expect(parseRaw(Z(':100644 100644 a b M', 'x.ts') + ':100644 100644 a b M\0y.', true).map(f => f.path)).toEqual(['x.ts'])
  })
})

const PATCH = `diff --git a/f.txt b/f.txt
index 111..222 100644
--- a/f.txt
+++ b/f.txt
@@ -1,3 +1,3 @@ title
 one
-two
+TWO
 three
@@ -10 +10,2 @@
-last
\\ No newline at end of file
+last
+more
\\ No newline at end of file
`

describe('parseDiff', () => {
  test('hunks, header omitting counts, "\\ No newline" lines', () => {
    const [d] = parseDiff(PATCH)
    expect(d).toMatchObject({ path: 'f.txt', status: 'modified', add: 3, del: 2 })
    expect(d!.hunks[0]).toEqual({ oldStart: 1, oldLines: 3, newStart: 1, newLines: 3, lines: [' one', '-two', '+TWO', ' three'] })
    expect(d!.hunks[1]).toEqual({ oldStart: 10, oldLines: 1, newStart: 10, newLines: 2, lines: ['-last', '\\ No newline at end of file', '+last', '+more', '\\ No newline at end of file'] })
  })
  test('rename with changes, pure rename, new, deleted, binary, mode-only', () => {
    const out = parseDiff(`diff --git a/o.txt b/n.txt
similarity index 80%
rename from o.txt
rename to n.txt
index 1..2 100644
--- a/o.txt
+++ b/n.txt
@@ -1 +1 @@
-a
+b
diff --git a/p.txt b/q.txt
similarity index 100%
rename from p.txt
rename to q.txt
diff --git a/new.txt b/new.txt
new file mode 100644
index 0..1
--- /dev/null
+++ b/new.txt
@@ -0,0 +1 @@
+x
diff --git a/del.txt b/del.txt
deleted file mode 100644
index 1..0
--- a/del.txt
+++ /dev/null
@@ -1,2 +0,0 @@
-x
-y
diff --git a/i.png b/i.png
index 1..2 100644
Binary files a/i.png and b/i.png differ
diff --git a/run.sh b/run.sh
old mode 100644
new mode 100755
`)
    expect(out.map(d => [d.path, d.oldPath, d.status, d.add, d.del, d.binary, d.hunks.length])).toEqual([
      ['n.txt', 'o.txt', 'renamed', 1, 1, undefined, 1],
      ['q.txt', 'p.txt', 'renamed', 0, 0, undefined, 0],
      ['new.txt', undefined, 'added', 1, 0, undefined, 1],
      ['del.txt', undefined, 'deleted', 0, 2, undefined, 1],
      ['i.png', undefined, 'modified', 0, 0, true, 0],
      ['run.sh', undefined, 'modified', 0, 0, undefined, 0],
    ])
  })
  test('a blank context line whose prefix was stripped stays context; no output gives no files', () => {
    const [d] = parseDiff('diff --git a/a b/a\n--- a/a\n+++ b/a\n@@ -1,3 +1,3 @@\n x\n\n-y\n+z\n')
    expect(d!.hunks[0]!.lines).toEqual([' x', ' ', '-y', '+z'])
    expect(parseDiff('')).toEqual([])
  })
  test('quoted paths', () => {
    expect(unquote('"a\\tb\\"c\\\\d"')).toBe('a\tb"c\\d')
    expect(unquote('"\\303\\251"')).toBe('é')
    expect(unquote('plain')).toBe('plain')
  })
})
