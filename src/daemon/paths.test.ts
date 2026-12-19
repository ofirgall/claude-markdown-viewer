import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { INDEX_CAP, PathCache, buildIndex, clampLimit, queryIndex, relativeEdited, type PathIndex } from './paths.ts'

let dir: string
beforeEach(() => { dir = fs.realpathSync(fs.mkdtempSync('/tmp/mdp-paths-')) })
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

const put = (rel: string, body = 'x') => { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body) }
const git = (...a: string[]) => execFileSync('git', ['-C', dir, '-c', 'user.email=t@t', '-c', 'user.name=t', ...a], { stdio: 'pipe' })
const names = (ix: PathIndex) => ix.paths
const synth = (n: number): PathIndex => {
  const paths: string[] = [], dirs: boolean[] = []
  for (let i = 0; i < n; i++) { paths.push(`pkg${i % 500}/src/mod${i % 97}/file${i}.ts`); dirs.push(false) }
  return { paths, lower: paths.map(p => p.toLowerCase()), dir: dirs, base: paths.map(p => p.lastIndexOf('/') + 1), truncated: false }
}
const fromList = (ps: string[], truncated = false): PathIndex => ({ paths: ps, lower: ps.map(p => p.toLowerCase()), dir: ps.map(() => false), base: ps.map(p => p.lastIndexOf('/') + 1), truncated })

describe('the listing', () => {
  it('git tree: tracked and untracked files, ignored ones left out, directories derived', async () => {
    git('init', '-q')
    put('.gitignore', 'dist/\n')
    put('src/web/Composer.tsx'); put('README.md'); put('dist/bundle.js')
    git('add', '.gitignore', 'src', 'README.md'); git('commit', '-qm', 'x')
    put('notes/plan.md') // untracked, not ignored
    const ix = await buildIndex(dir)
    expect(names(ix)).toEqual(expect.arrayContaining(['src/web/Composer.tsx', 'README.md', 'notes/plan.md', 'src', 'src/web', 'notes', '.gitignore']))
    expect(names(ix).some(p => p.startsWith('dist'))).toBe(false)
    expect(ix.dir[ix.paths.indexOf('src/web')]).toBe(true)
    expect(ix.dir[ix.paths.indexOf('README.md')]).toBe(false)
    expect(ix.truncated).toBe(false)
  })

  it('a git subdirectory lists paths relative to it', async () => {
    git('init', '-q'); put('a/b/c.ts'); put('top.ts'); git('add', '.')
    const ix = await buildIndex(path.join(dir, 'a'))
    expect(names(ix).sort()).toEqual(['b', 'b/c.ts'])
  })

  it('a new untracked file appears after a rebuild (the stale index is served meanwhile)', async () => {
    git('init', '-q'); put('a.ts'); git('add', '.')
    let t = 1000
    const cache = new PathCache({ now: () => t })
    expect(names(await cache.get(dir))).toEqual(['a.ts'])
    put('notes/plan.md')
    expect(names(await cache.get(dir))).toEqual(['a.ts']) // fresh: from the cache
    t += 11_000
    expect(names(await cache.get(dir))).toEqual(['a.ts']) // stale: served while rebuilding
    await cache.whenIdle()
    expect(names(await cache.get(dir))).toContain('notes/plan.md')
  })

  it('outside git: a bounded walk skips .git and node_modules, and follows no symlink', async () => {
    put('src/a.ts'); put('node_modules/x/index.js'); put('.git/config'); put('real/inner.txt')
    fs.symlinkSync(path.join(dir, 'real'), path.join(dir, 'link'))
    fs.symlinkSync('/etc', path.join(dir, 'etc-link'))
    const ix = await buildIndex(dir)
    expect(names(ix).sort()).toEqual(['etc-link', 'link', 'real', 'real/inner.txt', 'src', 'src/a.ts'])
    expect(ix.dir[ix.paths.indexOf('link')]).toBe(false)
    expect(names(ix).some(p => p.startsWith('link/') || p.startsWith('etc-link/'))).toBe(false)
  })

  it('the walk stops at depth 12', async () => {
    const deep = Array.from({ length: 15 }, (_, i) => `d${i}`).join('/')
    put(`${deep}/leaf.txt`)
    const ix = await buildIndex(dir)
    expect(names(ix)).toContain('d0/d1/d2/d3/d4/d5/d6/d7/d8/d9/d10/d11')
    expect(names(ix).some(p => p.endsWith('leaf.txt'))).toBe(false)
  })

  it('an unreadable root is an error, not an empty index', async () => {
    await expect(buildIndex(path.join(dir, 'nope'))).rejects.toThrow()
  })

  it('the cap: 100,000 entries and truncated (git listing)', async () => {
    git('init', '-q')
    const list = Array.from({ length: INDEX_CAP + 500 }, (_, i) => `d${i % 100}/f${i}.txt`)
    // a hundred thousand empty files is slow to create: put them in the index only
    const empty = execFileSync('git', ['-C', dir, 'hash-object', '-w', '--stdin'], { input: '' }).toString().trim()
    const info = list.map(p => `100644 ${empty}\t${p}`).join('\n') + '\n'
    execFileSync('git', ['-C', dir, 'update-index', '--add', '--index-info'], { input: info })
    const ix = await buildIndex(dir)
    expect(ix.paths.length).toBe(INDEX_CAP)
    expect(ix.truncated).toBe(true)
  }, 30000)

  it('the cache answers a second query without listing again, and shares a build between concurrent queries', async () => {
    let builds = 0
    const cache = new PathCache({ build: async () => { builds++; await new Promise(r => setTimeout(r, 20)); return fromList(['a.ts']) } })
    await Promise.all([cache.get('/r'), cache.get('/r'), cache.get('/r')])
    await cache.get('/r')
    expect(builds).toBe(1)
  })

  it('is dropped on an edited-files change and after 10 minutes unused', async () => {
    let builds = 0, t = 0
    const cache = new PathCache({ now: () => t, build: async () => { builds++; return fromList(['a.ts']) } })
    await cache.get('/r', 'k1'); await cache.get('/r', 'k1')
    expect(builds).toBe(1)
    await cache.get('/r', 'k2') // edited files changed: rebuilt, and awaited
    expect(builds).toBe(2)
    t += 10 * 60_000 + 1
    cache.sweep()
    expect(cache.has('/r')).toBe(false)
    await cache.get('/r', 'k2')
    expect(builds).toBe(3)
  })

  it('a failing rebuild keeps serving the older index', async () => {
    let fail = false, t = 0
    const cache = new PathCache({ now: () => t, build: async () => { if (fail) throw new Error('boom'); return fromList(['a.ts']) } })
    await cache.get('/r')
    fail = true; t += 11_000
    expect(names(await cache.get('/r'))).toEqual(['a.ts'])
    await cache.whenIdle()
    expect(names(await cache.get('/r'))).toEqual(['a.ts'])
  })
})

describe('the match', () => {
  const first = (ix: PathIndex, q: string, edited: string[] = []) => queryIndex(ix, q, 50, edited).items.map(i => i.path)

  it('a base-name match ranks above one spread over directories', () => {
    expect(first(fromList(['config/mapping.ts', 'src/web/Composer.tsx']), 'comp')).toEqual(['src/web/Composer.tsx', 'config/mapping.ts'])
  })
  it('a base-name match ranks above a directory name match', () => {
    expect(first(fromList(['components/index.ts', 'lib/compat.ts']), 'comp')).toEqual(['lib/compat.ts', 'components/index.ts'])
  })
  it('contiguous ranks above scattered; shorter first among equals', () => {
    const r = first(fromList(['a-b-c.ts', 'abc.ts']), 'abc')
    expect(r).toEqual(['abc.ts', 'a-b-c.ts'])
    // equal scores: the shorter path first
    expect(first(fromList(['x/readme-long.md', 'y/readme.md']), 'readme').indexOf('y/readme.md')).toBe(0)
    expect(first(fromList(['pkg/a/zz.ts', 'pkg/zz.ts']), 'zz')).toEqual(['pkg/zz.ts', 'pkg/a/zz.ts'])
  })
  it('is case-insensitive and needs the characters in order', () => {
    const ix = fromList(['src/Composer.tsx', 'src/rxxmp.ts'])
    expect(first(ix, 'COMP')).toEqual(['src/Composer.tsx'])
    expect(first(ix, 'xyz')).toEqual([])
  })
  it('edited files rank first among equals, and carry the mark', () => {
    const ix = fromList(['a/note.md', 'b/note.md'])
    const r = queryIndex(ix, 'note', 50, ['b/note.md'])
    expect(r.items).toEqual([{ path: 'b/note.md', dir: false, edited: true }, { path: 'a/note.md', dir: false }])
  })
  it('an empty query: edited files (newest first), then top-level entries, directories first', () => {
    const ix: PathIndex = {
      paths: ['src', 'src/a.ts', 'README.md', 'docs', 'docs/g.md', 'zeta.txt'], lower: [], dir: [true, false, false, true, false, false], base: [], truncated: false,
    }
    ix.lower = ix.paths.map(p => p.toLowerCase()); ix.base = ix.paths.map(p => p.lastIndexOf('/') + 1)
    const r = queryIndex(ix, '', 50, ['docs/g.md', 'README.md'].reverse())
    expect(r.items.map(i => i.path)).toEqual(['README.md', 'docs/g.md', 'docs', 'src', 'zeta.txt'])
    expect(r.items[0]).toEqual({ path: 'README.md', dir: false, edited: true })
    expect(r.items.find(i => i.path === 'docs')).toEqual({ path: 'docs', dir: true })
  })
  it('a directory is marked dir and never edited', () => {
    const ix: PathIndex = { paths: ['notes', 'notes/plan.md'], lower: ['notes', 'notes/plan.md'], dir: [true, false], base: [0, 6], truncated: false }
    expect(queryIndex(ix, 'notes', 5, ['notes']).items[0]).toEqual({ path: 'notes', dir: true })
  })
  it('a traversal query is only a pattern: workspace paths that fuzzily match, nothing else', () => {
    const ix = fromList(['etc/passwd.md', 'a/b.ts', 'src/x.ts', 'p/e/t/c/p/a/s/s/w/d'])
    expect(first(ix, '../../etc/passwd')).toEqual([]) // '.' and '/' and every char in order: no workspace path has them
    expect(first(ix, '~')).toEqual([])
    // whatever matches is an index entry: the query is never resolved as a path
    for (const q of ['etc/passwd', '/etc/passwd', '../../etc/passwd'.slice(6)]) for (const p of first(ix, q)) expect(ix.paths).toContain(p)
    expect(first(ix, '/etc/passwd')).toEqual(['p/e/t/c/p/a/s/s/w/d'])
  })
  it('limit: default 50, clamped to 1..100', () => {
    expect(clampLimit(undefined)).toBe(50)
    expect(clampLimit('abc')).toBe(50)
    expect(clampLimit('1000')).toBe(100)
    expect(clampLimit('0')).toBe(1)
    expect(clampLimit('7')).toBe(7)
    const ix = synth(300)
    expect(queryIndex(ix, 'file', 100).items).toHaveLength(100)
    expect(queryIndex(ix, 'file', 5).items).toHaveLength(5)
  })
  it('relativeEdited keeps workspace files only, newest edit first', () => {
    expect(relativeEdited('/w', [{ path: '/w/a.md' }, { path: '/elsewhere/b.md' }, { path: '/w/s/c.ts' }, { path: '/w/../x' }])).toEqual(['s/c.ts', 'a.md'])
  })
  it('matches 100,000 synthetic paths in under 50 ms', () => {
    const ix = synth(100_000)
    queryIndex(ix, 'warm', 50) // JIT
    for (const q of ['file99', 'modfile', 'pk4src', 'tsx']) {
      const t = performance.now()
      const r = queryIndex(ix, q, 50)
      const ms = performance.now() - t
      expect(ms, `${q}: ${ms.toFixed(1)} ms`).toBeLessThan(50)
      void r
    }
  })
})
