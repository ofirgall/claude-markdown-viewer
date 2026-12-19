// Workspace path completion (composer-controls D9): the listing of a session's working directory, its cache and the match.
// Results come only from the index; the query is a match pattern and never joined to a path, and no file is opened.
import { execFile } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { PATHS_DEFAULT_LIMIT, PATHS_MAX_LIMIT, type PathItem } from '../shared/controls-protocol.ts'

export const INDEX_CAP = 100_000
export const GIT_TIMEOUT_MS = 5_000
export const GIT_MAX_BUFFER = 64 * 1024 * 1024
export const WALK_DEPTH = 12
export const WALK_SKIP: ReadonlySet<string> = new Set(['.git', 'node_modules'])
/** an index older than this is served while a rebuild runs */
export const STALE_MS = 10_000
/** an index nobody asked about for this long is dropped */
export const IDLE_MS = 10 * 60_000

/** Parallel arrays: cheap to build and to scan. Files and their derived directories together, at most INDEX_CAP. */
export interface PathIndex {
  paths: string[]
  lower: string[]
  dir: boolean[]
  /** offset of the last segment (the base name) in `paths[i]` */
  base: number[]
  /** the listing was cut at INDEX_CAP */
  truncated: boolean
}

class IndexBuilder {
  readonly idx: PathIndex = { paths: [], lower: [], dir: [], base: [], truncated: false }
  private readonly dirs = new Set<string>()
  get full(): boolean { return this.idx.paths.length >= INDEX_CAP }
  private push(p: string, dir: boolean) {
    this.idx.paths.push(p); this.idx.lower.push(p.toLowerCase()); this.idx.dir.push(dir); this.idx.base.push(p.lastIndexOf('/') + 1)
  }
  private cut(): false { this.idx.truncated = true; return false }
  /** Adds the directories above `p` (not yet seen), then `p`. False when the cap stopped it. */
  add(p: string, dir: boolean): boolean {
    if (!p || p.startsWith('/') || p.split('/').some(s => s === '..')) return true // confinement: never an index entry
    for (let i = p.indexOf('/'); i !== -1; i = p.indexOf('/', i + 1)) {
      const d = p.slice(0, i)
      if (!this.dirs.has(d)) { if (this.full) return this.cut(); this.dirs.add(d); this.push(d, true) }
    }
    if (dir) { if (this.dirs.has(p)) return true; this.dirs.add(p) }
    if (this.full) return this.cut()
    this.push(p, dir)
    return true
  }
}

interface GitResult { out: string; partial: boolean }
function gitList(cwd: string): Promise<GitResult | undefined> {
  return new Promise(resolve => {
    execFile('git', ['-C', cwd, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'],
      { timeout: GIT_TIMEOUT_MS, maxBuffer: GIT_MAX_BUFFER, encoding: 'utf8', windowsHide: true }, (err, stdout) => {
        if (!err) return resolve({ out: stdout, partial: false })
        if ((err as NodeJS.ErrnoException).code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER' && stdout) return resolve({ out: stdout, partial: true })
        resolve(undefined) // not a work tree, no git, a timeout: fall back to the walk
      })
  })
}

/** A breadth-first walk that follows no symlink, skips `.git` and `node_modules`, and stops at depth 12 and at the cap. */
async function walk(root: string): Promise<PathIndex> {
  const b = new IndexBuilder()
  let level = ['']
  for (let depth = 0; level.length && depth < WALK_DEPTH; depth++) {
    const next: string[] = []
    for (const rel of level) {
      let ents
      try { ents = await readdir(path.join(root, rel), { withFileTypes: true }) } catch (e) { if (depth === 0) throw e; continue }
      ents.sort((x, y) => (x.name < y.name ? -1 : x.name > y.name ? 1 : 0))
      for (const e of ents) {
        if (WALK_SKIP.has(e.name)) continue
        const p = rel ? `${rel}/${e.name}` : e.name
        const r = path.relative(root, path.join(root, p))
        if (r.startsWith('..') || path.isAbsolute(r)) continue
        const isDir = e.isDirectory() // a symlink is a leaf, never followed
        if (!b.add(p, isDir)) return b.idx
        if (isDir) next.push(p)
      }
    }
    level = next
  }
  return b.idx
}

/** Lists a workspace: git first (tracked plus untracked-not-ignored), the bounded walk otherwise. Throws when `root` can't be read at all. */
export async function buildIndex(root: string): Promise<PathIndex> {
  const g = await gitList(root)
  if (!g) return walk(root)
  const b = new IndexBuilder()
  if (g.partial) b.idx.truncated = true
  const out = g.out
  let start = 0
  while (start < out.length) {
    let end = out.indexOf('\0', start)
    if (end === -1) { if (g.partial) break; end = out.length } // a partial listing's last entry may be cut
    if (!b.add(out.slice(start, end), false)) break
    start = end + 1
  }
  return b.idx
}

// ---- cache

interface Entry { index?: PathIndex; builtAt: number; lastUsed: number; building?: Promise<void>; editedKey: string }
export interface PathCacheOptions {
  now?: () => number
  staleMs?: number
  idleMs?: number
  build?: (root: string) => Promise<PathIndex>
}

/**
 * One index per root, built once and shared by concurrent queries. An index older than `staleMs` is served while a rebuild
 * runs, so typing never waits on git. It is dropped when the session's edited files change (`editedKey`) and after `idleMs`
 * unused.
 */
export class PathCache {
  private readonly m = new Map<string, Entry>()
  private readonly now: () => number
  private readonly staleMs: number
  private readonly idleMs: number
  private readonly build: (root: string) => Promise<PathIndex>
  constructor(o: PathCacheOptions = {}) {
    this.now = o.now ?? Date.now
    this.staleMs = o.staleMs ?? STALE_MS
    this.idleMs = o.idleMs ?? IDLE_MS
    this.build = o.build ?? buildIndex
  }

  /** Throws when the root can't be listed and there is no older index. */
  async get(root: string, editedKey = ''): Promise<PathIndex> {
    const t = this.now()
    this.sweep(t)
    let e = this.m.get(root)
    if (e && e.editedKey !== editedKey) { this.m.delete(root); e = undefined } // an edit may have created a file
    if (!e) { e = { builtAt: 0, lastUsed: t, editedKey }; this.m.set(root, e) }
    e.lastUsed = t
    if (!e.index) {
      await this.start(root, e)
      if (!e.index) { this.m.delete(root); return this.build(root) } // the build failed: report its error
    } else if (t - e.builtAt > this.staleMs && !e.building) {
      void this.start(root, e)
    }
    return e.index
  }

  private start(root: string, e: Entry): Promise<void> {
    e.building ??= this.build(root).then(i => { e.index = i; e.builtAt = this.now() }, () => { e.builtAt = this.now() }).finally(() => { e.building = undefined })
    return e.building
  }

  drop(root: string): void { this.m.delete(root) }
  sweep(t = this.now()): void { for (const [k, e] of this.m) if (t - e.lastUsed > this.idleMs) this.m.delete(k) }
  has(root: string): boolean { return this.m.has(root) }
  /** every build in flight has finished */
  async whenIdle(): Promise<void> { await Promise.all([...this.m.values()].map(e => e.building)) }
}

// ---- match

const SEP = new Set(['/', '_', '-', '.', ' '])

function subsequence(s: string, from: number, q: string): number[] | undefined {
  const pos: number[] = []
  let at = from
  for (let i = 0; i < q.length; i++) {
    at = s.indexOf(q[i]!, at)
    if (at === -1) return undefined
    pos.push(at++)
  }
  return pos
}
const run = (at: number, n: number): number[] => Array.from({ length: n }, (_, i) => at + i)

/** Score a path for a lowercase query; undefined when the query's characters don't occur in order. */
export function scorePath(p: string, lower: string, base: number, q: string): number | undefined {
  let inBase = true
  let pos: number[] | undefined
  const sub = lower.indexOf(q, base)
  if (sub !== -1) pos = run(sub, q.length)
  else if (!(pos = subsequence(lower, base, q))) {
    inBase = false
    const whole = lower.indexOf(q)
    pos = whole !== -1 ? run(whole, q.length) : subsequence(lower, 0, q)
    if (!pos) return undefined
  }
  let score = inBase ? 4000 : 0
  if (pos.length > 1 && pos[pos.length - 1]! - pos[0]! === pos.length - 1) score += 1000
  for (let i = 0; i < pos.length; i++) {
    const at = pos[i]!
    if (i > 0 && at === pos[i - 1]! + 1) score += 40
    const prev = at > 0 ? p[at - 1]! : '/'
    const c = p[at]!
    if (SEP.has(prev) || (c !== c.toLowerCase() && prev === prev.toLowerCase())) score += 25
  }
  if (pos[0] === base) score += 100
  return score
}

export interface PathQueryResult { items: PathItem[]; truncated: boolean }

export function clampLimit(raw: string | null | undefined): number {
  const n = raw === null || raw === undefined || raw === '' ? NaN : Number(raw)
  if (!Number.isFinite(n)) return PATHS_DEFAULT_LIMIT
  return Math.min(PATHS_MAX_LIMIT, Math.max(1, Math.floor(n)))
}

/**
 * The session's edited files as paths relative to `root`, the newest-edited first; anything outside the root is dropped.
 * (`files` is in first-edit order, so the last entry leads.)
 */
export function relativeEdited(root: string, files: readonly { path: string }[]): string[] {
  const out: string[] = []
  for (const f of files) {
    const rel = path.isAbsolute(f.path) ? path.relative(root, f.path) : path.normalize(f.path)
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) continue
    out.push(rel.split(path.sep).join('/'))
  }
  return out.reverse()
}

/**
 * Rank the index for `q`. Order: score (base-name over directory matches, contiguous over scattered), then edited files, then
 * shorter paths, then alphabetical. An empty query gives the edited files (newest first), then the top-level entries,
 * directories first. `edited` is relative paths, newest first.
 */
export function queryIndex(ix: PathIndex, qRaw: string, limit: number, edited: readonly string[] = []): PathQueryResult {
  const editedSet = new Set(edited)
  const item = (i: number): PathItem => ({ path: ix.paths[i]!, dir: ix.dir[i]!, ...(!ix.dir[i] && editedSet.has(ix.paths[i]!) ? { edited: true as const } : {}) })
  const q = qRaw.toLowerCase()
  if (!q) {
    const at = new Map<string, number>()
    for (let i = 0; i < ix.paths.length; i++) if (!ix.dir[i] && editedSet.has(ix.paths[i]!)) at.set(ix.paths[i]!, i)
    const items: PathItem[] = []
    const shown = new Set<number>()
    for (const p of edited) {
      const i = at.get(p)
      if (i !== undefined && items.length < limit) { items.push(item(i)); shown.add(i) }
    }
    const top: number[] = []
    for (let i = 0; i < ix.paths.length; i++) if (ix.base[i] === 0 && !shown.has(i)) top.push(i)
    top.sort((a, b) => (ix.dir[a] === ix.dir[b] ? (ix.paths[a]! < ix.paths[b]! ? -1 : 1) : ix.dir[a] ? -1 : 1))
    for (const i of top) { if (items.length >= limit) break; items.push(item(i)) }
    return { items, truncated: ix.truncated }
  }
  // a bounded, sorted list of the best `limit` so far
  interface Best { i: number; score: number; edited: boolean; len: number }
  const better = (a: Best, b: Best): boolean =>
    a.score !== b.score ? a.score > b.score
      : a.edited !== b.edited ? a.edited
        : a.len !== b.len ? a.len < b.len
          : ix.paths[a.i]! < ix.paths[b.i]!
  const best: Best[] = []
  const last = q[q.length - 1]!
  for (let i = 0; i < ix.paths.length; i++) {
    const lower = ix.lower[i]!
    if (!lower.includes(last)) continue // cheap reject before scoring
    const score = scorePath(ix.paths[i]!, lower, ix.base[i]!, q)
    if (score === undefined) continue
    const c: Best = { i, score, edited: !ix.dir[i] && editedSet.has(ix.paths[i]!), len: ix.paths[i]!.length }
    if (best.length === limit && !better(c, best[limit - 1]!)) continue
    let lo = 0, hi = best.length
    while (lo < hi) { const mid = (lo + hi) >> 1; if (better(best[mid]!, c)) lo = mid + 1; else hi = mid }
    best.splice(lo, 0, c)
    if (best.length > limit) best.pop()
  }
  return { items: best.map(b => item(b.i)), truncated: ix.truncated }
}
