// Parsers for git's output (change-review D5, D7). Pure: strings in, model out.
//
//   parseRaw()   `git diff --raw --numstat -z -M` -> the changed files of the summary
//   parseDiff()  `git diff -U<n>` output -> FileDiff (one per `diff --git` section)
import type { DiffStatus, FileDiff, Hunk, WorktreeFile } from '../shared/model.ts'
import { countHunks } from './changes.ts'

const RAW = /^:\d+ \d+ [0-9a-f]+ [0-9a-f]+ ([A-Z])\d*$/
const NUM = /^(\d+|-)\t(\d+|-)\t([\s\S]*)$/

const STATUS: Record<string, DiffStatus> = { A: 'added', D: 'deleted', M: 'modified', T: 'modified', U: 'modified', R: 'renamed', C: 'added' }

/**
 * The tracked part of the summary from `git diff --raw --numstat -z -M <base>`: raw records first (`:<modes> <shas> <status>\0path\0`,
 * two paths for a rename), then numstat records (`add\tdel\tpath\0`, or `add\tdel\t\0old\0new\0` for a rename). `partial` drops a
 * record cut by an output limit.
 */
export function parseRaw(out: string, partial = false): WorktreeFile[] {
  const tok = out.split('\0')
  if (partial || tok.at(-1) === '') tok.pop() // the piece after the last NUL: empty, or a record cut by the limit
  const files: WorktreeFile[] = []
  const byPath = new Map<string, WorktreeFile>()
  let i = 0
  while (i < tok.length) {
    const t = tok[i]!
    const raw = RAW.exec(t)
    if (raw) {
      const letter = raw[1]!
      const two = letter === 'R' || letter === 'C'
      const a = tok[i + 1], b = two ? tok[i + 2] : undefined
      i += two ? 3 : 2
      if (a === undefined || (two && b === undefined)) break
      const f: WorktreeFile = { path: two ? b! : a, ...(two && letter === 'R' ? { oldPath: a } : {}), status: STATUS[letter] ?? 'modified', add: 0, del: 0 }
      files.push(f)
      byPath.set(f.path, f)
      continue
    }
    const num = NUM.exec(t)
    if (num) {
      let path = num[3]!
      i++
      if (path === '') { path = tok[i + 1] ?? ''; i += 2 } // rename: the old and new path follow as their own records
      const f = byPath.get(path)
      if (f) {
        if (num[1] === '-') f.binary = true
        else { f.add = Number(num[1]); f.del = Number(num[2]) }
      }
      continue
    }
    i++
  }
  return files
}

/** A C-quoted path as git writes it with core.quotepath off (`"a\tb"`, `"a\"b"`, `"a\\b"`, octal escapes). */
export function unquote(s: string): string {
  if (!(s.length >= 2 && s.startsWith('"') && s.endsWith('"'))) return s
  const bytes: number[] = []
  const body = s.slice(1, -1)
  for (let i = 0; i < body.length; i++) {
    const c = body[i]!
    if (c !== '\\') { bytes.push(...Buffer.from(c)); continue }
    const n = body[++i]!
    const oct = /^[0-7]{3}/.exec(body.slice(i, i + 3))
    if (oct) { bytes.push(parseInt(oct[0], 8)); i += 2 }
    else bytes.push(...Buffer.from({ t: '\t', n: '\n', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v' }[n] ?? n))
  }
  return Buffer.from(bytes).toString('utf8')
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/

/** The path of a `--- a/x` / `+++ b/x` line, `undefined` for /dev/null. */
function side(line: string): string | undefined {
  let p = unquote(line.slice(4).replace(/\t$/, ''))
  if (p === '/dev/null') return undefined
  if (/^[ab]\//.test(p)) p = p.slice(2)
  return p
}

/** `diff --git a/x b/y`: both paths when no rename/---/+++ lines name them (unquoted, no space in either). */
function gitLine(line: string): { a: string; b: string } {
  const rest = line.slice('diff --git '.length)
  const q = /^("(?:[^"\\]|\\.)*"|\S+) ("(?:[^"\\]|\\.)*"|\S+)$/.exec(rest)
  if (q) return { a: unquote(q[1]!).replace(/^a\//, ''), b: unquote(q[2]!).replace(/^b\//, '') }
  const mid = Math.floor((rest.length - 1) / 2) // same path on both sides, spaces and all
  return { a: rest.slice(2, mid), b: rest.slice(mid + 3) }
}

/** The sections of `git diff` output (-U<n>, no color) as FileDiffs, hunks in full: the caller cuts. */
export function parseDiff(text: string): FileDiff[] {
  const L = text.split('\n')
  const out: FileDiff[] = []
  let i = 0
  while (i < L.length) {
    if (!L[i]!.startsWith('diff --git ')) { i++; continue }
    const names = gitLine(L[i]!)
    i++
    let status: DiffStatus = 'modified'
    let oldPath: string | undefined, path = names.b
    let binary = false
    let renamed = false
    const hunks: Hunk[] = []
    while (i < L.length && !L[i]!.startsWith('diff --git ')) {
      const l = L[i]!
      const h = HUNK.exec(l)
      if (h) {
        let o = h[2] === undefined ? 1 : Number(h[2]), n = h[4] === undefined ? 1 : Number(h[4])
        const hunk: Hunk = { oldStart: Number(h[1]), oldLines: o, newStart: Number(h[3]), newLines: n, lines: [] }
        i++
        while (i < L.length && (o > 0 || n > 0)) {
          const b = L[i]!
          const c = b[0]
          if (c === '\\') { hunk.lines.push(b); i++; continue } // \ No newline at end of file belongs to the line before
          if (c === '-') o--
          else if (c === '+') n--
          else { o--; n-- } // ' ' (git always writes the prefix; a stripped blank line is context too)
          hunk.lines.push(c === ' ' || c === '-' || c === '+' ? b : ` ${b}`)
          i++
        }
        while (i < L.length && L[i]![0] === '\\') hunk.lines.push(L[i++]!) // \ No newline at end of file
        hunks.push(hunk)
        continue
      }
      if (l.startsWith('new file mode')) status = 'added'
      else if (l.startsWith('deleted file mode')) status = 'deleted'
      else if (l.startsWith('rename from ')) { renamed = true; oldPath = unquote(l.slice('rename from '.length)) }
      else if (l.startsWith('rename to ')) path = unquote(l.slice('rename to '.length))
      else if (l.startsWith('--- ')) { const p = side(l); if (p !== undefined && !renamed) oldPath = undefined; if (p === undefined) status = 'added' }
      else if (l.startsWith('+++ ')) { const p = side(l); if (p === undefined) status = 'deleted'; else path = p }
      else if (l.startsWith('Binary files ') || l.startsWith('GIT binary patch')) binary = true
      i++
    }
    if (renamed) status = 'renamed'
    if (status === 'deleted') path = names.a
    out.push({ path, ...(oldPath !== undefined && renamed ? { oldPath } : {}), status, ...countHunks(hunks), ...(binary ? { binary: true as const } : {}), hunks })
  }
  return out
}
