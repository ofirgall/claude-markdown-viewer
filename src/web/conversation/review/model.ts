// Pure diff helpers for the review (change-review U6, U7, U9, U10, U12): the line model of a hunk, the split view's
// pairing, the gaps between hunks and the context a full-context answer reveals in them, signatures for live updates,
// the copy texts and the start-collapsed rules. No DOM here: unit tested in node.
import type { DiffStatus, Hunk } from '../../../shared/model'
import { BIG_LINES, GENERATED } from './collapse'

export type Sign = ' ' | '-' | '+'
/** One line of a diff as the page shows it. `h`/`i`: its hunk and its index in the hunk's `lines` (for the worker's per-line HTML). */
export interface DLine {
  s: Sign
  text: string
  /** line numbers; absent when the hunk is not located or on the side the line is not on */
  old?: number
  new?: number
  h: number
  i: number
  /** a `\ No newline at end of file` follows this line */
  noNl?: boolean
}

/** The lines of hunk `hi`. A `\` line marks the line before it; it is not a line of its own. */
export function hunkLines(h: Hunk, hi: number, located = true): DLine[] {
  const out: DLine[] = []
  let o = h.oldStart, n = h.newStart
  h.lines.forEach((raw, i) => {
    const c = raw[0]
    if (c === '\\') { const last = out.at(-1); if (last) last.noNl = true; return }
    const s: Sign = c === '-' || c === '+' ? c : ' '
    const l: DLine = { s, text: raw.slice(1), h: hi, i }
    if (located) {
      if (s !== '+') l.old = o++
      if (s !== '-') l.new = n++
    }
    out.push(l)
  })
  return out
}

/** A row of the split view: the old side on the left, the new on the right (either may be empty). */
export interface SplitRow { l?: DLine; r?: DLine }

/** Context lines sit on both sides; a run of removed lines is paired in order with the run of added lines that follows it. */
export function pairSplit(lines: DLine[]): SplitRow[] {
  const rows: SplitRow[] = []
  let i = 0
  while (i < lines.length) {
    const l = lines[i]!
    if (l.s === ' ') { rows.push({ l, r: l }); i++; continue }
    const del: DLine[] = [], add: DLine[] = []
    while (i < lines.length && lines[i]!.s === '-') del.push(lines[i++]!)
    while (i < lines.length && lines[i]!.s === '+') add.push(lines[i++]!)
    for (let k = 0; k < Math.max(del.length, add.length); k++) rows.push({ ...(del[k] ? { l: del[k] } : {}), ...(add[k] ? { r: add[k] } : {}) })
  }
  return rows
}

export const hunkHeader = (h: Hunk): string => `@@ -${h.oldStart},${h.oldLines} +${h.newStart},${h.newLines} @@`

/** Unchanged lines hidden before hunk `before` (above the first hunk, or between two), or after the last hunk (`trailing`). */
export interface Gap {
  /** stable across updates while its bounding hunks are unchanged (U9) */
  key: string
  /** the hunk the gap sits above; `hunks.length` for the gap after the last hunk */
  before: number
  oldFrom: number
  newFrom: number
  /** Infinity: the lines after the last hunk before the file's length is known (before the full-context answer) */
  count: number
  /** the gap after the last hunk (the file's end) */
  trailing?: true
}

/** The new side of `h` ends the file: its last new line is marked `\ No newline at end of file`. */
export function endsFile(h: Hunk): boolean {
  let last: string | undefined
  for (const raw of h.lines) {
    if (raw[0] === '\\') { if (last === ' ' || last === '+') return true; continue }
    last = raw[0]
  }
  return false
}

/** The file's last new line number by a full-context answer (0 for an empty one). */
export function fileEnd(full: Hunk[]): number {
  const h = full.at(-1)
  return h ? h.newStart + h.newLines - 1 : 0
}

/**
 * The gaps of a located diff: above the first hunk when it does not start at line 1, between hunks, and (with `trailing`)
 * after the last hunk when the file may go on. `trailing.end` is the file's last new line when known (a full-context
 * answer); without it the gap after the last hunk has an unknown count (Infinity).
 */
export function gaps(hunks: Hunk[], trailing?: { end?: number }): Gap[] {
  const out: Gap[] = []
  hunks.forEach((h, i) => {
    const prev = hunks[i - 1]
    if (!prev) {
      const count = Math.max(0, Math.min(h.oldStart, h.newStart) - 1)
      if (count > 0) out.push({ key: `^>${hunkHeader(h)}`, before: 0, oldFrom: h.oldStart - count, newFrom: h.newStart - count, count })
      return
    }
    const oldFrom = prev.oldStart + prev.oldLines
    const newFrom = prev.newStart + prev.newLines
    const count = Math.max(0, h.oldStart - oldFrom)
    if (count > 0) out.push({ key: `${hunkHeader(prev)}>${hunkHeader(h)}`, before: i, oldFrom, newFrom, count })
  })
  const last = hunks.at(-1)
  if (trailing && last && !endsFile(last)) {
    const oldFrom = last.oldStart + last.oldLines
    const newFrom = last.newStart + last.newLines
    const count = trailing.end === undefined ? Infinity : Math.max(0, trailing.end - newFrom + 1)
    if (count > 0) out.push({ key: `${hunkHeader(last)}>$`, before: hunks.length, oldFrom, newFrom, count, trailing: true })
  }
  return out
}

/** The unchanged lines of a full-context answer by their new line number (U10). */
export function contextMap(full: Hunk[]): Map<number, string> {
  const m = new Map<number, string>()
  for (const h of full) {
    let n = h.newStart
    for (const raw of h.lines) {
      const c = raw[0]
      if (c === '\\' || c === '-') continue
      if (c === ' ') m.set(n, raw.slice(1))
      n++
    }
  }
  return m
}

/** Lines `from`..`from+count-1` of a gap (0-based within it) as context lines, from a full-context answer; null when it lacks one. */
export function revealLines(g: Gap, from: number, count: number, ctx: Map<number, string>): DLine[] | null {
  const out: DLine[] = []
  for (let k = from; k < from + count; k++) {
    const text = ctx.get(g.newFrom + k)
    if (text === undefined) return null
    out.push({ s: ' ', text, old: g.oldFrom + k, new: g.newFrom + k, h: -1, i: -1 })
  }
  return out
}

/** A file list's entry as the live announcement compares it (U9). */
interface ListEntry { path: string; status?: string; add?: number; del?: number; edits?: number; turns?: number[] }

/**
 * The paths whose list entry differs between two file lists (U9): added or removed files, and files whose status, counts,
 * edits or turns changed. A value one side does not have yet (a session file not fetched) is not a change.
 */
export function listChanges(prev: readonly ListEntry[], next: readonly ListEntry[]): string[] {
  const was = new Map(prev.map(f => [f.path, f]))
  const out: string[] = []
  const differs = <T>(a: T | undefined, b: T | undefined) => a !== undefined && b !== undefined && a !== b
  for (const f of next) {
    const p = was.get(f.path)
    was.delete(f.path)
    if (!p) { out.push(f.path); continue }
    if (differs(p.status, f.status) || differs(p.add, f.add) || differs(p.del, f.del) || differs(p.edits, f.edits) ||
      differs(p.turns?.join(), f.turns?.join())) out.push(f.path)
  }
  return [...out, ...was.keys()]
}

/** 32-bit FNV-1a, hex. */
export function hash32(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(16)
}

/** What decides whether a file's diff changed (U9): status, counts, each hunk's header and a hash of its lines. */
export function signature(d: { status?: string; add: number; del: number; hunks?: Hunk[] | null }): string {
  return [d.status ?? '', d.add, d.del, ...(d.hunks ?? []).map(h => `${hunkHeader(h)}#${hash32(h.lines.join('\n'))}`)].join('|')
}

/** "Copy new lines": context and added lines without their signs. */
export const copyNewLines = (h: Hunk): string => h.lines.filter(l => l[0] === ' ' || l[0] === '+').map(l => l.slice(1)).join('\n') + '\n'
/** "Copy as patch": the hunk's header and its lines with their signs; a hunk whose position is not known has a bare `@@ @@`. */
export const copyPatch = (h: Hunk, located = true): string => `${located ? hunkHeader(h) : '@@ @@'}\n${h.lines.join('\n')}\n`

export const isGenerated = (path: string): boolean => GENERATED.some(r => r.test(path))
/** Start collapsed: more than 400 changed lines, deleted files and generated files by name (U6). */
export function startCollapsed(f: { path: string; status?: DiffStatus; add: number; del: number }): boolean {
  return f.status === 'deleted' || Math.max(0, f.add) + Math.max(0, f.del) > BIG_LINES || isGenerated(f.path)
}

/** Rows a diff renders (the unified line rows; notes and headers not counted). */
export const rowCount = (hunks: Hunk[]): number => hunks.reduce((s, h) => s + h.lines.filter(l => l[0] !== '\\').length, 0)

/** `src/a/b.ts` → `['src/a/', 'b.ts']` (the list dims the directory and keeps the name). */
export function splitPath(p: string): [string, string] {
  const i = p.lastIndexOf('/')
  return i < 0 ? ['', p] : [p.slice(0, i + 1), p.slice(i + 1)]
}

export const STATUS_LETTER: Record<DiffStatus, string> = { added: 'A', modified: 'M', deleted: 'D', renamed: 'R', untracked: 'U' }
export const STATUS_WORD: Record<DiffStatus, string> = { added: 'added', modified: 'modified', deleted: 'deleted', renamed: 'renamed', untracked: 'untracked' }
