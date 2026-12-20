// Read-only git for the workspace diff (change-review D7). One place runs git:
//
//   Limiter      one process per session, four overall; the rest wait
//   Git          summary(), file(): resolve root and base, run git, parse (git-parse.ts), cap (changes.ts LIMITS)
//
// Safety: execFile (no shell), a fresh environment (GIT_OPTIONAL_LOCKS=0 so nothing is written to the index), no fsmonitor, no
// external diff, no textconv, paths only after `--` and only from the daemon's own summary, timeouts killed with SIGKILL, output caps.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { FileDiff, GitFileDiff, Unavailable, WorktreeBase, WorktreeFile, WorktreeResult, WorktreeSummary } from '../shared/model.ts'
import { LIMITS, allAdded, cutHunks, hunkLines } from './changes.ts'
import { parseDiff, parseRaw } from './git-parse.ts'

export const GIT_LIMITS = {
  summaryMs: 5_000,
  fileMs: 10_000,
  summaryBytes: 16 * 1024 * 1024,
  fileBytes: 8 * 1024 * 1024,
  files: 1_000,
  untrackedRead: 1_000_000,
  /** untracked bytes read for one summary, all files together */
  untrackedBudget: 32 * 1024 * 1024,
  sniff: 8192,
  perSession: 1,
  overall: 4,
  /** a summary this young vouches for `git/file` paths */
  freshMs: 2_000,
}
export type GitLimits = typeof GIT_LIMITS

const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
const SAFE_OPTS = ['--no-pager', '-c', 'core.fsmonitor=false', '-c', 'core.quotepath=off', '-c', 'diff.external=', '-c', 'color.ui=false']

class Timeout extends Error {}
class GitFail extends Error {
  code: number | string | null
  stderr: string
  constructor(code: number | string | null, stderr: string) { super(stderr || `git exited ${code}`); this.code = code; this.stderr = stderr }
}

/** At most `perSession` tasks per key and `overall` in all; the rest queue in arrival order. */
export class Limiter {
  private running = 0
  private busy = new Set<string>()
  private waiting: { key: string; go: () => void }[] = []
  private overall: number
  private perSession: number
  constructor(overall: number, perSession = 1) { this.overall = overall; this.perSession = perSession }
  /** most tasks that ran at once (tests) */
  peak = 0
  run<T>(key: string, fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const go = () => {
        this.running++; this.busy.add(key); this.peak = Math.max(this.peak, this.running)
        fn().then(resolve, reject).finally(() => { this.running--; this.busy.delete(key); this.pump() })
      }
      this.waiting.push({ key, go })
      this.pump()
    })
  }
  private pump() {
    for (let i = 0; i < this.waiting.length && this.running < this.overall; i++) {
      const w = this.waiting[i]!
      if (this.busy.has(w.key)) continue // perSession is 1: the session's next task waits for its running one
      this.waiting.splice(i--, 1)
      w.go()
    }
  }
}

interface Run { stdout: Buffer; truncated: boolean }
type Exec = (args: string[], o?: { maxBuffer?: number; optional?: boolean }) => Promise<Run>

export interface GitOptions { bin?: string; limits?: Partial<GitLimits>; now?: () => number }
export type FileOpts = { full?: boolean; ctx?: 'all' }
/** A path the summary does not list: the route answers 404 and no `git diff` ran for it. */
export const NOT_LISTED = Symbol('not-listed')

interface Cached { at: number; value: WorktreeSummary; etag: string }

const un = (unavailable: Unavailable['unavailable'], message: string): Unavailable => ({ unavailable, message })
const short = (sha: string) => sha.slice(0, 7)
const refOk = (r: string) => /^[A-Za-z0-9._/@{}-]+$/.test(r) && !r.startsWith('-')

export class Git {
  readonly limiter: Limiter
  readonly lim: GitLimits
  /** git processes started (tests) */
  spawned = 0
  private bin: string
  private now: () => number
  private roots = new Map<string, { cwd: string; root: string }>()
  private cache = new Map<string, Cached>()
  private inflight = new Map<string, Promise<{ r: WorktreeResult; etag?: string }>>()

  constructor(o: GitOptions = {}) {
    this.lim = { ...GIT_LIMITS, ...o.limits }
    this.bin = o.bin ?? 'git'
    this.now = o.now ?? Date.now
    this.limiter = new Limiter(this.lim.overall, this.lim.perSession)
  }

  forget(sid: string) {
    this.roots.delete(sid)
    for (const k of [...this.cache.keys()]) if (k.startsWith(`${sid}\0`)) this.cache.delete(k)
  }

  private env(index?: string): NodeJS.ProcessEnv {
    const e: NodeJS.ProcessEnv = { ...(index ? { GIT_INDEX_FILE: index } : {}), GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0', GIT_LITERAL_PATHSPECS: '1', LC_ALL: 'C' }
    for (const k of ['PATH', 'HOME', 'TMPDIR', 'USER', 'LOGNAME', 'SYSTEMROOT']) if (process.env[k] !== undefined) e[k] = process.env[k]
    return e
  }

  /** One git process, killed at the deadline; output beyond `maxBuffer` is cut (truncated), not an error. */
  private exec(cwd: string, deadline: number, index?: string): Exec {
    return (args, o = {}) => new Promise<Run>((resolve, reject) => {
      const left = deadline - this.now()
      if (left <= 0) return reject(new Timeout())
      this.spawned++
      execFile(this.bin, [...SAFE_OPTS, ...args], {
        cwd, env: this.env(index), encoding: 'buffer', timeout: left, killSignal: 'SIGKILL', maxBuffer: o.maxBuffer ?? 1_000_000, windowsHide: true,
      }, (err, stdout, stderr) => {
        if (!err) return resolve({ stdout, truncated: false })
        const e = err as NodeJS.ErrnoException & { killed?: boolean; signal?: string; stdout?: Buffer }
        if (e.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') return resolve({ stdout: Buffer.from(e.stdout ?? stdout ?? ''), truncated: true })
        if (e.killed || e.signal === 'SIGKILL') return reject(new Timeout())
        reject(new GitFail(typeof e.code === 'number' ? e.code : e.code ?? null, Buffer.from(stderr ?? '').toString('utf8').trim()))
      })
    })
  }

  /** Run `fn` in the session's git slot; map the failures every operation shares to an `unavailable` answer. */
  private async guarded<T>(sid: string, cwd: string | undefined, ms: number, fn: (x: Exec, root: string) => Promise<T>): Promise<T | Unavailable> {
    if (!cwd || !path.isAbsolute(cwd)) return un('no-workspace', 'the session has no workspace')
    try { if (!fs.statSync(cwd).isDirectory()) return un('no-workspace', 'the workspace is not a directory') } catch { return un('no-workspace', 'the workspace no longer exists') }
    return this.limiter.run(sid, async () => {
      const deadline = this.now() + ms
      const x = this.exec(cwd, deadline)
      try {
        let known = this.roots.get(sid)
        if (known?.cwd !== cwd) known = undefined
        let root = known?.root
        if (!root) {
          root = (await x(['rev-parse', '--show-toplevel'])).stdout.toString('utf8').trim()
          this.roots.set(sid, { cwd, root })
        }
        // `git diff` refreshes stat data and rewrites the index even with GIT_OPTIONAL_LOCKS=0 (git 2.56): it works on a private copy
        // of the index instead, so nothing is written to the repository and no lock is taken in it.
        const priv = fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-git-'))
        try {
          const real = (await this.exec(root, deadline)(['rev-parse', '--git-path', 'index'])).stdout.toString('utf8').trim()
          const copy = path.join(priv, 'index')
          try {
            const src = path.resolve(root, real)
            fs.copyFileSync(src, copy)
            // Keep the index's mtime: git's racy-entry check compares it with each file's mtime, and a fresh one would hide a
            // same-size edit made in the same second as the last index write.
            const st = fs.statSync(src)
            fs.utimesSync(copy, st.atime, st.mtime)
          } catch { /* no index yet: an empty one */ }
          return await fn(this.exec(root, deadline, copy), root)
        } finally { fs.rmSync(priv, { recursive: true, force: true }) }
      } catch (e) {
        this.roots.delete(sid)
        if (e instanceof Timeout) return un('timeout', 'git took too long')
        if (e instanceof GitFail) return /not a git repository/i.test(e.stderr) ? un('not-a-repo', 'the workspace is not a git repository') : un('error', e.stderr.slice(0, 300) || 'git failed')
        return un('error', e instanceof Error ? e.message : 'git failed')
      }
    })
  }

  private async resolveBase(x: Exec, kind: WorktreeBase): Promise<{ sha: string; label: string }> {
    const out = async (args: string[]) => {
      try { return (await x(args)).stdout.toString('utf8').trim() || undefined } catch (e) { if (e instanceof GitFail) return undefined; throw e }
    }
    const commit = (ref: string) => (refOk(ref) ? out(['rev-parse', '--verify', '-q', `${ref}^{commit}`]) : Promise.resolve(undefined))
    const head = await commit('HEAD')
    const headBase = head ? { sha: head, label: `HEAD @ ${short(head)}` } : { sha: EMPTY_TREE, label: 'empty tree (no commits)' }
    if (kind === 'head' || !head) return headBase

    let def: string | undefined
    const remoteHead = await out(['symbolic-ref', '-q', '--short', 'refs/remotes/origin/HEAD'])
    if (remoteHead && (await commit(remoteHead))) def = remoteHead
    else for (const c of ['origin/main', 'origin/master', 'main', 'master']) if (await commit(c)) { def = c; break }
    if (!def) return { ...headBase, label: `${headBase.label} (no default branch)` }

    const current = await out(['symbolic-ref', '-q', '--short', 'HEAD'])
    if (current !== undefined && current === def.replace(/^origin\//, '')) {
      const up = await out(['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}'])
      const upSha = up ? await commit(up) : undefined
      return up && upSha ? { sha: upSha, label: `${up} @ ${short(upSha)}` } : headBase
    }
    const mb = await out(['merge-base', 'HEAD', def])
    return mb ? { sha: mb, label: `${def} @ ${short(mb)}` } : headBase
  }

  /** The summary of the workspace diff against `kind`, or why there is none. */
  async summary(sid: string, cwd: string | undefined, kind: WorktreeBase): Promise<{ r: WorktreeResult; etag?: string }> {
    const key = `${sid}\0${kind}`
    const p = this.inflight.get(key) ?? this.compute(sid, cwd, kind, key).finally(() => this.inflight.delete(key))
    this.inflight.set(key, p)
    return p
  }

  private async compute(sid: string, cwd: string | undefined, kind: WorktreeBase, key: string): Promise<{ r: WorktreeResult; etag?: string }> {
    const r = await this.guarded(sid, cwd, this.lim.summaryMs, async (x, root): Promise<WorktreeSummary> => {
      const base = await this.resolveBase(x, kind)
      const diff = await x(['diff', '--raw', '--numstat', '-z', '-M', '--no-ext-diff', '--no-textconv', '--no-color', base.sha, '--'], { maxBuffer: this.lim.summaryBytes })
      const tracked = parseRaw(diff.stdout.toString('utf8'), diff.truncated)
      const ls = await x(['ls-files', '--others', '--exclude-standard', '-z'], { maxBuffer: this.lim.summaryBytes })
      const names = ls.stdout.toString('utf8').split('\0')
      if (ls.truncated || names.at(-1) === '') names.pop()
      const total = tracked.length + names.length
      const room = Math.max(0, this.lim.files - tracked.length)
      const untracked = await this.untracked(root, names.slice(0, room))
      const files = [...tracked, ...untracked].slice(0, this.lim.files)
      return { root, base: { kind, sha: base.sha, label: base.label }, files, total, ...(total > files.length || diff.truncated || ls.truncated ? { truncated: true as const } : {}) }
    })
    if ('unavailable' in r) return { r }
    const etag = `"${createHash('sha1').update(JSON.stringify(r)).digest('hex').slice(0, 16)}"`
    this.cache.set(key, { at: this.now(), value: r, etag })
    return { r, etag }
  }

  /** Untracked files as added: lines counted from disk, never following a symlink; -1 when not counted. */
  private async untracked(root: string, names: string[]): Promise<WorktreeFile[]> {
    let budget = this.lim.untrackedBudget
    const out: WorktreeFile[] = []
    for (const p of names) {
      const f: WorktreeFile = { path: p, status: 'untracked', add: -1, del: 0 }
      out.push(f)
      const c = await readUntracked(root, p, Math.min(this.lim.untrackedRead, budget), this.lim.sniff)
      if (!c) continue
      budget -= c.read
      if (c.binary) { f.binary = true; f.add = 0 } else if (c.hunk) f.add = c.hunk.lines.filter(l => l[0] === '+').length
      else f.add = 0
    }
    return out
  }

  /** One file's diff. `NOT_LISTED` when the summary (at most `freshMs` old, else recomputed) does not list the path. */
  async file(sid: string, cwd: string | undefined, kind: WorktreeBase, p: string, o: FileOpts = {}): Promise<GitFileDiff | Unavailable | typeof NOT_LISTED> {
    const key = `${sid}\0${kind}`
    let c = this.cache.get(key)
    if (!c || this.now() - c.at > this.lim.freshMs) {
      const s = await this.summary(sid, cwd, kind)
      if ('unavailable' in s.r) return s.r
      c = this.cache.get(key)
      if (!c) return un('error', 'summary missing')
    }
    const entry = c.value.files.find(f => f.path === p)
    if (!entry) return NOT_LISTED
    const base = { sha: c.value.base.sha }
    const cap = o.full || o.ctx ? LIMITS.hardLines : LIMITS.fileLines
    const shape = (d: FileDiff, expandable: boolean): GitFileDiff => {
      const total = hunkLines(d.hunks)
      const cut = cutHunks(d.hunks, cap)
      return { ...d, hunks: cut.hunks, ...(cut.truncated ? { truncated: cut.truncated } : {}), expandable: expandable && !cut.truncated && total > 0, base }
    }
    if (entry.status === 'untracked') {
      const root = c.value.root
      const r = await readUntracked(root, p, this.lim.untrackedRead, this.lim.sniff)
      if (!r || r.binary || !r.hunk) {
        return { path: p, status: 'untracked', add: r?.binary || r ? 0 : -1, del: 0, ...(r?.binary ? { binary: true as const } : {}), hunks: [], expandable: false, base }
      }
      const add = r.hunk.lines.filter(l => l[0] === '+').length
      return shape({ path: p, status: 'untracked', add, del: 0, hunks: [r.hunk] }, false)
    }
    const r = await this.guarded(sid, cwd, this.lim.fileMs, async (x): Promise<GitFileDiff> => {
      const args = ['diff', o.ctx ? '-U1000000' : '-U3', '-M', '--no-ext-diff', '--no-textconv', '--no-color', c!.value.base.sha, '--', p, ...(entry.oldPath ? [entry.oldPath] : [])]
      const run = await x(args, { maxBuffer: this.lim.fileBytes })
      const d = parseDiff(run.stdout.toString('utf8')).find(s => s.path === p || s.oldPath === p) ?? { path: p, status: entry.status, add: 0, del: 0, hunks: [] }
      const counts = run.truncated ? { add: entry.add, del: entry.del } : { add: d.add, del: d.del }
      const whole = d.status === 'added' || d.status === 'deleted'
      return shape({ ...d, path: p, ...(entry.oldPath ? { oldPath: entry.oldPath } : {}), status: entry.status, ...counts }, !o.ctx && !whole && !d.binary)
    })
    return r
  }
}

/** An untracked file read for its counts and hunk: `lstat`, a symlink shown as its target, a NUL in the first bytes means binary. */
export async function readUntracked(root: string, rel: string, limit: number, sniff: number): Promise<{ binary: boolean; hunk?: ReturnType<typeof allAdded>; read: number } | undefined> {
  try {
    const abs = path.resolve(root, rel)
    const realRoot = await fs.promises.realpath(root)
    const dir = await fs.promises.realpath(path.dirname(abs))
    if (dir !== realRoot && !dir.startsWith(realRoot + path.sep)) return undefined
    const st = await fs.promises.lstat(path.join(dir, path.basename(abs)))
    if (st.isSymbolicLink()) {
      const target = await fs.promises.readlink(path.join(dir, path.basename(abs)))
      return { binary: false, hunk: { oldStart: 0, oldLines: 0, newStart: 1, newLines: 1, lines: [`+${target}`, '\\ No newline at end of file'] }, read: 0 }
    }
    if (!st.isFile() || st.size > limit) return undefined
    const buf = await fs.promises.readFile(path.join(dir, path.basename(abs)))
    if (buf.subarray(0, sniff).includes(0)) return { binary: true, read: buf.length }
    const text = buf.toString('utf8')
    return { binary: false, hunk: text ? allAdded(text) : undefined, read: buf.length }
  } catch { return undefined }
}
