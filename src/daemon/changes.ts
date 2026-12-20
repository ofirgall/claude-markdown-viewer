// Recording and computing the changes Claude's edit calls made (change-review D2, D4, D5, D8). Pure: no disk, no HTTP.
//
//   extractChange()   a call's input + Claude Code's result record -> an EditChange (and the snapshots it names)
//   diffText()        jsdiff structuredPatch with a timeout and an LRU keyed by the two content hashes
//   cutHunks()        a diff cut at a line limit, at a hunk boundary when possible
import { createHash } from 'node:crypto'
import { applyPatch, structuredPatch } from 'diff'
import type { EditChange, Hunk } from '../shared/model.ts'
import { editPath } from './files.ts'

const sha1 = (s: string) => createHash('sha1').update(s).digest('hex')

/** The size and time limits of the change routes (D8), in one place. */
export const LIMITS = {
  /** lines of one file diff, default */
  fileLines: 3_000,
  /** lines of one file diff with `full=1` or `ctx=all`: the hard cap */
  hardLines: 50_000,
  /** lines of hunks in one `changes/t/<n>` / `changes/file` answer */
  answerLines: 20_000,
  /** content kept as a snapshot, and diffed for a net diff */
  snapshot: 1_000_000,
  /** jsdiff gives up after this */
  diffMs: 2_000,
  /** entries of the (before, after, context) LRU */
  lru: 64,
}

export const EMPTY = sha1('')

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

/** Claude Code's `structuredPatch`, checked: undefined for anything that is not an array of well-formed hunks. */
export function validHunks(v: unknown): Hunk[] | undefined {
  if (!Array.isArray(v)) return undefined
  for (const h of v) {
    if (!isObj(h) || !isInt(h.oldStart) || !isInt(h.oldLines) || !isInt(h.newStart) || !isInt(h.newLines)) return undefined
    if (!Array.isArray(h.lines) || h.lines.some(l => typeof l !== 'string')) return undefined
  }
  return v as Hunk[]
}

export function countHunks(hunks: readonly Hunk[]): { add: number; del: number } {
  let add = 0, del = 0
  for (const h of hunks) for (const l of h.lines) { if (l.startsWith('+')) add++; else if (l.startsWith('-')) del++ }
  return { add, del }
}

export const hunkLines = (hunks: readonly Hunk[]) => hunks.reduce((n, h) => n + h.lines.length, 0)

/** The lines of a string, without the empty piece after a final newline. */
export const linesOf = (s: string): string[] => {
  if (!s) return []
  const a = s.split('\n')
  if (a.at(-1) === '') a.pop()
  return a
}

/** One unlocated hunk: the old lines removed, the new lines added (line numbers unknown: starts are 0). */
const unlocated = (oldS: string, newS: string): Hunk => {
  const o = linesOf(oldS), n = linesOf(newS)
  return { oldStart: 0, oldLines: o.length, newStart: 0, newLines: n.length, lines: [...o.map(l => `-${l}`), ...n.map(l => `+${l}`)] }
}

/** A new file's content as one hunk of additions. */
export const allAdded = (text: string): Hunk => {
  const l = linesOf(text)
  return { oldStart: 0, oldLines: 0, newStart: 1, newLines: l.length, lines: [...l.map(x => `+${x}`), ...(text.endsWith('\n') ? [] : ['\\ No newline at end of file'])] }
}

export interface Extracted {
  change: EditChange
  /** content-addressed snapshot texts the change names, by hash (never the empty string) */
  snaps: Map<string, string>
}

const MODES = new Set(['replace', 'insert', 'delete'])

function finish(c: Omit<EditChange, 'add' | 'del' | 'v'>, snaps = new Map<string, string>()): Extracted {
  return { change: { v: 1, ...c, ...countHunks(c.hunks) }, snaps }
}

/**
 * The change one successful edit call made, from its input and the result record Claude Code stored (D2).
 * `result` may be absent (a headless session, a turn stored before this feature): the change is then reconstructed from
 * the input and marked not located. Returns undefined for a call that changed nothing: staged for review, a Write that
 * wrote the same content, an input that holds nothing to show.
 */
/** How many times `extractChange` ran (tests: a re-push must not extract unchanged calls again). */
export const extractStats = { calls: 0 }

export function extractChange(tool: string, input: Record<string, unknown>, result: unknown, call: string): Extracted | undefined {
  extractStats.calls++
  const path = editPath(tool, input)
  if (!path || (tool !== 'Edit' && tool !== 'Write' && tool !== 'MultiEdit' && tool !== 'NotebookEdit')) return undefined
  const res = isObj(result) ? result : undefined
  const kind = tool as EditChange['tool']
  if (res?.staged === true) return undefined
  if (kind === 'NotebookEdit') return notebook(call, path, input, res)

  let patch = res ? validHunks(res.structuredPatch) : undefined
  const orig = res && 'originalFile' in res ? res.originalFile : undefined
  const created = res?.type === 'create'
  // Claude Code records a created file with an empty patch and its `content`: every line is an addition
  if (created && !patch?.length) {
    const text = typeof res?.content === 'string' ? res.content : typeof input.content === 'string' ? input.content : undefined
    if (text !== undefined) patch = text ? [allAdded(text)] : []
  }
  const flags = {
    ...(res?.replaceAll === true || input.replace_all === true ? { replaceAll: true as const } : {}),
    ...(res?.userModified === true ? { userModified: true as const } : {}),
  }

  if (patch && (patch.length > 0 || created)) {
    const added = created || (orig === null && patch.length > 0 && patch.every(h => h.oldLines === 0))
    const c = { call, tool: kind, path, status: added ? 'added' as const : 'modified' as const, hunks: patch, located: true, ...flags }
    return withSnapshots(c, kind === 'Write' && typeof res?.content === 'string' ? res.content : undefined, added ? '' : orig)
  }
  // a recorded patch with no hunk over known content: the call changed nothing
  if (patch && typeof orig === 'string') return undefined

  return reconstruct(kind, path, input, call, created, flags)
}

/** What the input alone says (no patch recorded): see D2.3. */
function reconstruct(
  tool: EditChange['tool'], path: string, input: Record<string, unknown>, call: string, created: boolean,
  flags: Pick<EditChange, 'replaceAll' | 'userModified'>,
): Extracted | undefined {
  const str = (k: string) => (typeof input[k] === 'string' ? input[k] as string : undefined)
  if (tool === 'Write') {
    const content = str('content')
    if (content === undefined) return undefined
    return finish({
      call, tool, path, status: created ? 'added' : 'modified', hunks: content ? [unlocated('', content)] : [], located: false, ...flags,
      ...(created ? {} : { note: 'previous-unknown' as const }),
    })
  }
  if (tool === 'MultiEdit') {
    const edits = Array.isArray(input.edits) ? input.edits : []
    const hunks = edits.flatMap((e): Hunk[] =>
      isObj(e) && typeof e.old_string === 'string' && typeof e.new_string === 'string' ? [unlocated(e.old_string, e.new_string)] : [])
    return hunks.length ? finish({ call, tool, path, status: 'modified', hunks, located: false, ...flags }) : undefined
  }
  const o = str('old_string'), n = str('new_string')
  if (o === undefined || n === undefined) return undefined
  return finish({ call, tool, path, status: o === '' ? 'added' : 'modified', hunks: [unlocated(o, n)], located: false, ...flags })
}

/** Snapshots (D4): `before`/`after` hashes when the file's content before the call is known and small enough. */
function withSnapshots(c: Omit<EditChange, 'add' | 'del' | 'v'>, content: string | undefined, orig: unknown): Extracted {
  if (typeof orig !== 'string') return finish(c)
  if (orig.length > LIMITS.snapshot) return finish({ ...c, noSnap: 'too-large' })
  const snaps = new Map<string, string>()
  const keep = (s: string) => { const h = s ? sha1(s) : EMPTY; if (s) snaps.set(h, s); return h }
  const before = keep(orig)
  let after: string | false = content ?? applyPatch(orig, { oldFileName: 'a', newFileName: 'b', oldHeader: undefined, newHeader: undefined, hunks: c.hunks })
  if (after === false) return finish({ ...c, before }, snaps)
  if (after.length > LIMITS.snapshot) return finish({ ...c, before, noSnap: 'too-large' }, snaps)
  return finish({ ...c, before, after: keep(after) }, snaps)
}

/** NotebookEdit: a line diff of the cell's old source against the new one; cell-relative line numbers, no file snapshot. */
function notebook(call: string, path: string, input: Record<string, unknown>, res: Record<string, unknown> | undefined): Extracted | undefined {
  const mode = input.edit_mode ?? res?.edit_mode ?? 'replace'
  if (typeof mode !== 'string' || !MODES.has(mode)) return undefined
  const m = mode as 'replace' | 'insert' | 'delete'
  const id = typeof input.cell_id === 'string' ? input.cell_id : typeof res?.cell_id === 'string' ? res.cell_id : undefined
  const cell = { ...(id ? { id } : {}), mode: m }
  const next = m === 'delete' ? '' : typeof input.new_source === 'string' ? input.new_source : typeof res?.new_source === 'string' ? res.new_source : undefined
  if (next === undefined) return undefined
  const prev = m === 'insert' ? '' : typeof res?.old_source === 'string' ? res.old_source : undefined
  const base = { call, tool: 'NotebookEdit' as const, path, status: 'modified' as const, cell }
  if (prev === undefined) {
    if (m === 'delete') return undefined
    return finish({ ...base, hunks: next ? [unlocated('', next)] : [], located: false, note: 'previous-unknown' })
  }
  const d = diffText(prev ? `${prev}\n` : '', next ? `${next}\n` : '', 3)
  return d === 'too-different' ? finish({ ...base, hunks: [unlocated(prev, next)], located: false }) : finish({ ...base, hunks: d, located: true })
}

// ---- diffs of two contents (net, session, full context)

export const stats = { computed: 0 }
const lru = new Map<string, Hunk[] | 'too-different'>()

/**
 * Line diff of two texts as hunks (`ctx` lines of context, or the whole file). 'too-different' when jsdiff gave up.
 * Results are pure functions of the two texts, so the cache is keyed by their hashes when the caller has them.
 */
export function diffText(a: string, b: string, ctx: number | 'all', keys?: [string, string]): Hunk[] | 'too-different' {
  const key = keys && `${keys[0]}:${keys[1]}:${ctx}`
  const hit = key && lru.get(key)
  if (hit) { lru.delete(key); lru.set(key, hit); return hit }
  stats.computed++
  const p = structuredPatch('a', 'b', a, b, undefined, undefined, { context: ctx === 'all' ? Infinity : ctx, timeout: LIMITS.diffMs })
  const out = p ? p.hunks as Hunk[] : 'too-different'
  if (key) {
    lru.set(key, out)
    while (lru.size > LIMITS.lru) lru.delete(lru.keys().next().value!)
  }
  return out
}

/** Hunks cut at `limit` lines: whole hunks while they fit, else the first hunk's first lines. `truncated.lines` is the total. */
export function cutHunks(hunks: Hunk[], limit: number): { hunks: Hunk[]; truncated?: { lines: number } } {
  const total = hunkLines(hunks)
  if (total <= limit) return { hunks }
  const kept: Hunk[] = []
  let n = 0
  for (const h of hunks) {
    if (n + h.lines.length > limit) break
    kept.push(h)
    n += h.lines.length
  }
  if (!kept.length && hunks[0] && limit > 0) {
    const lines = hunks[0].lines.slice(0, limit)
    const oldLines = lines.filter(l => l[0] === ' ' || l[0] === '-').length
    const newLines = lines.filter(l => l[0] === ' ' || l[0] === '+').length
    kept.push({ ...hunks[0], oldLines, newLines, lines })
  }
  return { hunks: kept, truncated: { lines: total } }
}
