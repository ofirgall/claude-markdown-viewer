import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Git, Limiter, NOT_LISTED } from './git'
import type { GitFileDiff, Unavailable, WorktreeSummary } from '../shared/model'

let tmp: string
beforeEach(() => { tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mdp-git-'))) })
afterEach(() => { fs.rmSync(tmp, { recursive: true, force: true }) })

const ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' }
const g = (cwd: string, ...a: string[]) => execFileSync('git', a, { cwd, env: ENV, encoding: 'utf8' })
const w = (root: string, rel: string, s: string | Buffer) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), s) }
const repo = (name = 'r', branch = 'main') => {
  const dir = path.join(tmp, name)
  fs.mkdirSync(dir)
  g(dir, 'init', '-q', '-b', branch)
  return dir
}
const commit = (dir: string, msg = 'c') => { g(dir, 'add', '-A'); g(dir, 'commit', '-q', '-m', msg) }
const sum = async (git: Git, dir: string, base: 'head' | 'branch' = 'head', sid = 's') => {
  const { r } = await git.summary(sid, dir, base)
  if ('unavailable' in r) throw new Error(r.unavailable)
  return r as WorktreeSummary
}
const by = (s: WorktreeSummary) => Object.fromEntries(s.files.map(f => [f.path, f]))

describe('summary: head', () => {
  test('uncommitted: modified, staged add, deleted, renamed, untracked, binary', async () => {
    const d = repo()
    w(d, 'a.txt', 'one\ntwo\n'); w(d, 'gone.txt', 'x\ny\n'); w(d, 'old.txt', Array.from({ length: 20 }, (_, i) => `line ${i}\n`).join('')); w(d, 'img.bin', Buffer.from([1, 2, 3]))
    commit(d)
    w(d, 'a.txt', 'one\nTWO\nthree\n')
    fs.rmSync(path.join(d, 'gone.txt'))
    g(d, 'mv', 'old.txt', 'moved.txt')
    w(d, 'staged.txt', 's\n'); g(d, 'add', 'staged.txt')
    w(d, 'img.bin', Buffer.from([0, 9, 9, 9]))
    w(d, 'sub/new.txt', 'n1\nn2\n')
    w(d, 'bin.dat', Buffer.from([0, 1, 2]))
    const s = await sum(new Git(), d)
    const f = by(s)
    expect(s.root).toBe(d)
    expect(s.base).toMatchObject({ kind: 'head', label: expect.stringMatching(/^HEAD @ [0-9a-f]{7}$/) })
    expect(f['a.txt']).toMatchObject({ status: 'modified', add: 2, del: 1 })
    expect(f['gone.txt']).toMatchObject({ status: 'deleted', add: 0, del: 2 })
    expect(f['moved.txt']).toMatchObject({ status: 'renamed', oldPath: 'old.txt', add: 0, del: 0 })
    expect(f['staged.txt']).toMatchObject({ status: 'added', add: 1 })
    expect(f['img.bin']).toMatchObject({ binary: true })
    expect(f['sub/new.txt']).toMatchObject({ status: 'untracked', add: 2, del: 0 })
    expect(f['bin.dat']).toMatchObject({ status: 'untracked', binary: true })
    expect(s.total).toBe(s.files.length)
    expect(s.truncated).toBeUndefined()
  })

  test('a file changed by a shell command shows; a clean repo is empty', async () => {
    const d = repo()
    w(d, 'a.txt', 'a\n'); commit(d)
    expect((await sum(new Git(), d)).files).toEqual([])
    execFileSync('sh', ['-c', 'echo b >> a.txt'], { cwd: d })
    expect((await sum(new Git(), d)).files).toMatchObject([{ path: 'a.txt', status: 'modified', add: 1, del: 0 }])
  })

  test('a repository without commits uses the empty tree', async () => {
    const d = repo()
    w(d, 'a.txt', 'a\nb\n'); g(d, 'add', 'a.txt'); w(d, 'u.txt', 'u\n')
    const s = await sum(new Git(), d)
    expect(s.base.label).toMatch(/empty tree/)
    expect(by(s)['a.txt']).toMatchObject({ status: 'added', add: 2 })
    expect(by(s)['u.txt']).toMatchObject({ status: 'untracked', add: 1 })
  })

  test('from a subdirectory the whole repository is covered and root is named', async () => {
    const d = repo()
    w(d, 'x/a.txt', 'a\n'); w(d, 'b.txt', 'b\n'); commit(d)
    w(d, 'b.txt', 'B\n')
    const s = await sum(new Git(), path.join(d, 'x'))
    expect(s.root).toBe(d)
    expect(s.files.map(f => f.path)).toEqual(['b.txt'])
  })
})

describe('summary: branch', () => {
  test('feature branch: commits and uncommitted edits together, label names the default branch', async () => {
    const d = repo()
    w(d, 'a.txt', 'a\n'); commit(d)
    g(d, 'checkout', '-q', '-b', 'feature')
    w(d, 'c1.txt', '1\n'); commit(d); w(d, 'c2.txt', '2\n'); commit(d)
    w(d, 'a.txt', 'A\n')
    const git = new Git()
    const s = await sum(git, d, 'branch')
    expect(s.base.kind).toBe('branch')
    expect(s.base.label).toMatch(/^main @ [0-9a-f]{7}$/)
    expect(s.files.map(f => f.path).sort()).toEqual(['a.txt', 'c1.txt', 'c2.txt'])
    expect((await sum(git, d, 'head')).files.map(f => f.path)).toEqual(['a.txt'])
  })

  test('default branch: HEAD without an upstream, the upstream when it has one', async () => {
    const remote = path.join(tmp, 'remote.git')
    execFileSync('git', ['init', '-q', '--bare', '-b', 'main', remote], { env: ENV })
    const d = repo()
    w(d, 'a.txt', 'a\n'); commit(d)
    let s = await sum(new Git(), d, 'branch')
    expect(s.base.label).toMatch(/^HEAD @/)
    g(d, 'remote', 'add', 'origin', remote); g(d, 'push', '-q', '-u', 'origin', 'main')
    w(d, 'b.txt', 'b\n'); commit(d, 'unpushed')
    s = await sum(new Git(), d, 'branch')
    expect(s.base.label).toMatch(/^origin\/main @/)
    expect(s.files.map(f => f.path)).toEqual(['b.txt'])
  })
})

describe('summary: limits and unavailable', () => {
  test('more files than the limit: files cut, total given', async () => {
    const d = repo()
    w(d, 'a.txt', 'a\n'); commit(d)
    for (let i = 0; i < 12; i++) w(d, `u/${i}.txt`, `${i}\n`)
    w(d, 'a.txt', 'b\n')
    const s = await sum(new Git({ limits: { files: 5 } }), d)
    expect(s.files).toHaveLength(5)
    expect(s.total).toBe(13)
    expect(s.truncated).toBe(true)
    expect(s.files[0]!.path).toBe('a.txt') // tracked first
  })

  test('untracked: symlink never followed, over the read limit not counted', async () => {
    const d = repo()
    w(d, 'a.txt', 'a\n'); commit(d)
    w(tmp, 'secret.txt', 'top secret\n')
    fs.symlinkSync(path.join(tmp, 'secret.txt'), path.join(d, 'link'))
    w(d, 'big.txt', 'x'.repeat(5000))
    const git = new Git({ limits: { untrackedRead: 1000 } })
    const s = await sum(git, d)
    expect(by(s)['link']).toMatchObject({ status: 'untracked', add: 1 })
    expect(by(s)['big.txt']).toMatchObject({ status: 'untracked', add: -1 })
    const link = await git.file('s', d, 'head', 'link') as GitFileDiff
    expect(link.hunks[0]!.lines[0]).toBe(`+${path.join(tmp, 'secret.txt')}`) // the target as a line, not the content
    expect(JSON.stringify(link)).not.toContain('top secret')
    const big = await git.file('s', d, 'head', 'big.txt') as GitFileDiff
    expect(big).toMatchObject({ add: -1, hunks: [] })
  })

  test('not a repository, no workspace, workspace gone', async () => {
    const plain = path.join(tmp, 'plain'); fs.mkdirSync(plain)
    const git = new Git()
    expect((await git.summary('s', plain, 'head')).r).toMatchObject({ unavailable: 'not-a-repo' })
    expect((await git.summary('s', undefined, 'head')).r).toMatchObject({ unavailable: 'no-workspace' })
    expect((await git.summary('s', path.join(tmp, 'nope'), 'head')).r).toMatchObject({ unavailable: 'no-workspace' })
  })
})

describe('file diff', () => {
  test('modified file: hunks, expandable, ctx=all gives the whole file, a path outside the summary spawns nothing', async () => {
    const d = repo()
    w(d, 'a.txt', Array.from({ length: 30 }, (_, i) => `l${i}\n`).join('')); commit(d)
    w(d, 'a.txt', Array.from({ length: 30 }, (_, i) => (i === 15 ? 'CHANGED\n' : `l${i}\n`)).join(''))
    const git = new Git()
    await sum(git, d)
    const before = git.spawned
    const f = await git.file('s', d, 'head', 'a.txt') as GitFileDiff
    expect(f).toMatchObject({ path: 'a.txt', status: 'modified', add: 1, del: 1, expandable: true, base: { sha: expect.stringMatching(/^[0-9a-f]{40}$/) } })
    expect(f.hunks).toHaveLength(1)
    expect(f.hunks[0]!.lines).toHaveLength(8)
    const all = await git.file('s', d, 'head', 'a.txt', { ctx: 'all' }) as GitFileDiff
    expect(all.hunks[0]!.lines).toHaveLength(31)
    expect(all.expandable).toBe(false)
    const spawned = git.spawned
    expect(await git.file('s', d, 'head', '../x')).toBe(NOT_LISTED)
    expect(await git.file('s', d, 'head', '--output=/tmp/x')).toBe(NOT_LISTED)
    expect(git.spawned).toBe(spawned)
    expect(spawned).toBeGreaterThan(before)
  })

  test('rename with a change, delete, untracked, binary', async () => {
    const d = repo()
    w(d, 'old.txt', Array.from({ length: 20 }, (_, i) => `line ${i}\n`).join('')); w(d, 'gone.txt', 'x\n'); commit(d)
    g(d, 'mv', 'old.txt', 'new.txt'); w(d, 'new.txt', Array.from({ length: 20 }, (_, i) => (i === 3 ? 'edited\n' : `line ${i}\n`)).join(''))
    fs.rmSync(path.join(d, 'gone.txt')); w(d, 'u.txt', 'no newline')
    const git = new Git()
    await sum(git, d)
    expect(await git.file('s', d, 'head', 'new.txt')).toMatchObject({ status: 'renamed', oldPath: 'old.txt', add: 1, del: 1 })
    expect(await git.file('s', d, 'head', 'gone.txt')).toMatchObject({ status: 'deleted', add: 0, del: 1 })
    const u = await git.file('s', d, 'head', 'u.txt') as GitFileDiff
    expect(u).toMatchObject({ status: 'untracked', add: 1 })
    expect(u.hunks[0]!.lines).toEqual(['+no newline', '\\ No newline at end of file'])
  })

  test('hunks cut at the line limit; full gives more', async () => {
    const d = repo()
    w(d, 'big.txt', 'x\n'); commit(d)
    w(d, 'big.txt', Array.from({ length: 3500 }, (_, i) => `n${i}\n`).join(''))
    const git = new Git()
    await sum(git, d)
    const f = await git.file('s', d, 'head', 'big.txt') as GitFileDiff
    expect(f.truncated?.lines).toBe(3501)
    expect(f.add).toBe(3500)
    expect(f.hunks.reduce((n, h) => n + h.lines.length, 0)).toBeLessThanOrEqual(3000)
    const full = await git.file('s', d, 'head', 'big.txt', { full: true }) as GitFileDiff
    expect(full.truncated).toBeUndefined()
  })
})

describe('git runs read-only and confined', () => {
  test('external diff and textconv are not run', async () => {
    const d = repo()
    const marker = path.join(tmp, 'ran')
    const evil = path.join(tmp, 'evil.sh')
    fs.writeFileSync(evil, `#!/bin/sh\ntouch ${marker}\n`, { mode: 0o755 })
    w(d, '.gitattributes', '*.dat diff=evil\n'); w(d, 'a.dat', 'one\n'); w(d, 'b.txt', 'one\n'); commit(d)
    g(d, 'config', 'diff.external', evil); g(d, 'config', 'diff.evil.textconv', evil); g(d, 'config', 'core.fsmonitor', evil)
    w(d, 'a.dat', 'two\n'); w(d, 'b.txt', 'two\n')
    const git = new Git()
    const s = await sum(git, d)
    expect(s.files).toHaveLength(2)
    expect(await git.file('s', d, 'head', 'a.dat')).toMatchObject({ add: 1, del: 1 })
    await git.file('s', d, 'head', 'b.txt')
    expect(fs.existsSync(marker)).toBe(false)
  })

  test('the index is neither rewritten nor locked', async () => {
    const d = repo()
    w(d, 'a.txt', 'same\n'); commit(d)
    const t = new Date(Date.now() + 5000)
    fs.utimesSync(path.join(d, 'a.txt'), t, t) // stat-dirty: a plain `git diff` would refresh and rewrite the index
    w(d, 'b.txt', 'b\n')
    const idx = path.join(d, '.git', 'index')
    const bytes = fs.readFileSync(idx), mtime = fs.statSync(idx).mtimeMs
    const lock = path.join(d, '.git', 'index.lock')
    fs.writeFileSync(lock, 'held by another process') // another git process holds the index
    const git = new Git()
    const s = await sum(git, d)
    expect(s.files.map(f => f.path)).toEqual(['b.txt'])
    expect(fs.readFileSync(idx).equals(bytes), 'with lock held').toBe(true)
    expect(fs.readFileSync(lock, 'utf8')).toBe('held by another process')
    fs.rmSync(lock)
    await sum(new Git(), d)
    await new Git().file('s', d, 'head', 'b.txt')
    expect(fs.readFileSync(idx).equals(bytes)).toBe(true)
    expect(fs.statSync(idx).mtimeMs).toBe(mtime)
    expect(fs.existsSync(lock)).toBe(false)
  })

  test('a slow command is killed and reported as timeout without delaying another session', async () => {
    const fast = repo('fast'); w(fast, 'a.txt', 'a\n'); commit(fast); w(fast, 'a.txt', 'b\n')
    const slowDir = repo('slow'); w(slowDir, 'a.txt', 'a\n'); commit(slowDir)
    const bin = path.join(tmp, 'git-stub.sh')
    fs.writeFileSync(bin, '#!/bin/sh\ncase "$PWD" in *slow*) exec sleep 30;; esac\nexec git "$@"\n', { mode: 0o755 })
    const git = new Git({ bin, limits: { summaryMs: 600 } })
    const t0 = Date.now()
    const slow = git.summary('slow', slowDir, 'head')
    const f = await git.summary('fast', fast, 'head')
    const fastMs = Date.now() - t0
    expect('unavailable' in f.r).toBe(false)
    expect(fastMs).toBeLessThan(500)
    expect((await slow).r).toMatchObject({ unavailable: 'timeout' } satisfies Partial<Unavailable>)
    expect(Date.now() - t0).toBeLessThan(3000)
  })
})

describe('Limiter', () => {
  test('one task per session, four overall, the rest wait', async () => {
    const lim = new Limiter(4, 1)
    let running = 0, peak = 0
    const perSession = new Map<string, number>()
    let samePeak = 0
    const task = (s: string) => lim.run(s, async () => {
      running++; peak = Math.max(peak, running)
      perSession.set(s, (perSession.get(s) ?? 0) + 1); samePeak = Math.max(samePeak, perSession.get(s)!)
      await new Promise(r => setTimeout(r, 20))
      running--; perSession.set(s, perSession.get(s)! - 1)
    })
    await Promise.all([...Array(6).keys()].flatMap(i => [task(`s${i}`), task(`s${i}`)]))
    expect(peak).toBe(4)
    expect(samePeak).toBe(1)
  })
})
