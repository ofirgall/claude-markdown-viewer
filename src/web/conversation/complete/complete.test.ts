// The composer's completion, pure parts (composer-controls 14.1, 15.1): the triggers, the insertion, the command match and
// catalogue, the path query's ordering and abort, and the marks of a file row.
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommandEntry } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'
import { commandName, createCatalog, matchCommands, sourceTag } from './commands'
import { insertCommand, insertPath, mention, replaceWord } from './insert'
import { marks, subsequence } from './marks'
import { createPathQuery, DEBOUNCE_MS } from './paths'
import { sameWord, trigger } from './trigger'

describe('trigger: commands', () => {
  it('opens on the first word of a text that starts with /, at every caret position of `/comp arg`', () => {
    const t = '/comp arg'
    const got = Array.from({ length: t.length + 1 }, (_, c) => trigger(t, c))
    expect(got[0]).toBeNull() // before the slash
    for (let c = 1; c <= 5; c++) expect(got[c], `caret ${c}`).toEqual({ kind: 'command', query: t.slice(1, c), from: 0, to: 5 })
    for (let c = 6; c <= t.length; c++) expect(got[c], `caret ${c}`).toBeNull() // in the arguments
    expect(trigger('/', 1)).toEqual({ kind: 'command', query: '', from: 0, to: 1 })
  })
  it('never opens on a slash later in the text', () => {
    const t = 'see src/web'
    for (let c = 0; c <= t.length; c++) expect(trigger(t, c), `caret ${c}`).toBeNull()
    expect(trigger(' /x', 3)).toBeNull()
  })
})

describe('trigger: files', () => {
  it('opens on `@` at the start of the text and after whitespace, with the query up to the caret', () => {
    expect(trigger('@', 1)).toEqual({ kind: 'file', query: '', from: 0, to: 1 })
    expect(trigger('look at @comp', 13)).toEqual({ kind: 'file', query: 'comp', from: 8, to: 13 })
    expect(trigger('look at @comp more', 11)).toEqual({ kind: 'file', query: 'co', from: 8, to: 13 })
    expect(trigger('a\n@src', 6)).toEqual({ kind: 'file', query: 'src', from: 2, to: 6 })
    expect(trigger('/fix @src/w', 11)).toEqual({ kind: 'file', query: 'src/w', from: 5, to: 11 })
  })
  it('is not a mention inside a word (`me@example`) or before the `@`', () => {
    expect(trigger('mail me@example', 15)).toBeNull()
    expect(trigger('look at @comp', 8)).toBeNull()
    expect(trigger('look at @comp ', 14)).toBeNull()
  })
  it('follows an open `@"`, spaces included, and replaces up to a closing quote', () => {
    expect(trigger('see @"docs/My N', 15)).toEqual({ kind: 'file', query: 'docs/My N', from: 4, to: 15, quoted: true })
    expect(trigger('see @"docs/My N" x', 13)).toEqual({ kind: 'file', query: 'docs/My', from: 4, to: 16, quoted: true })
    expect(trigger('see @"docs/My Notes.md" next', 28)).toBeNull() // closed before the caret
    expect(trigger('me@"x', 5)).toBeNull()
  })
  it('sameWord: one word while the caret moves in it, not across words or kinds', () => {
    expect(sameWord(trigger('@co', 2), trigger('@comp', 5))).toBe(true)
    expect(sameWord(trigger('@co @x', 2), trigger('@co @x', 6))).toBe(false)
    expect(sameWord(trigger('/co', 2), null)).toBe(false)
  })
})

describe('insert', () => {
  it('a command: `/name ` with the caret after the space, the arguments kept', () => {
    expect(insertCommand('/comp', 5, 'compact')).toEqual({ text: '/compact ', caret: 9 })
    expect(insertCommand('/co keep', 3, 'compact')).toEqual({ text: '/compact keep', caret: 9 })
    expect(insertCommand('/', 1, 'opsx:propose')).toEqual({ text: '/opsx:propose ', caret: 14 })
  })
  it('the mention form: @path, @dir/, @"path" for whitespace or quotes', () => {
    expect(mention('src/web/conversation/Composer.tsx')).toBe('@src/web/conversation/Composer.tsx')
    expect(mention('src/web', true)).toBe('@src/web/')
    expect(mention('docs/My Notes.md')).toBe('@"docs/My Notes.md"')
    expect(mention("it's.md")).toBe('@"it\'s.md"')
    expect(mention('docs/My Dir', true, true)).toBe('@"docs/My Dir/')
  })
  it('a file replaces the word with the mention and a space; a directory keeps the caret in it with no space', () => {
    expect(insertPath('look at @comp', 8, 13, 'src/web/conversation/Composer.tsx', false))
      .toEqual({ text: 'look at @src/web/conversation/Composer.tsx ', caret: 43 })
    expect(insertPath('look at @sr now', 8, 11, 'src', true)).toEqual({ text: 'look at @src/ now', caret: 13 })
    expect(insertPath('@"docs/My', 0, 9, 'docs/My Notes.md', false)).toEqual({ text: '@"docs/My Notes.md" ', caret: 20 })
    expect(replaceWord('ab', 0, 1, 'X')).toEqual({ text: 'X b', caret: 2 })
  })
})

const cmd = (name: string, description = '', source: CommandEntry['source'] = 'builtin', plugin?: string): CommandEntry => ({ name, description, source, ...(plugin ? { plugin } : {}) })
const CATALOG: CommandEntry[] = [
  cmd('clear', 'Clear the conversation'),
  cmd('compact', 'Compact the conversation, keeping a summary'),
  cmd('config', 'Open the settings'),
  cmd('opsx:propose', 'Propose a change', 'plugin', 'opsx'),
  cmd('propose-later', 'A user command', 'user'),
  cmd('my-proposal', 'Something', 'user'),
  cmd('apropos', 'Look up', 'mcp'),
  cmd('effort', 'Set the effort for proper reasoning'),
]

describe('matchCommands', () => {
  it('an empty query lists the catalogue in the terminal\'s order', () => {
    expect(matchCommands(CATALOG, '').map(c => c.name)).toEqual(CATALOG.map(c => c.name))
  })
  it('ranks in tiers: name start, then a part after : or -, then contains, then the description; order kept in a tier', () => {
    expect(matchCommands(CATALOG, 'prop').map(c => c.name)).toEqual(['propose-later', 'opsx:propose', 'my-proposal', 'apropos', 'effort'])
    expect(matchCommands(CATALOG, 'co').map(c => c.name)).toEqual(['compact', 'config', 'clear', 'propose-later'])
    expect(matchCommands(CATALOG, 'COMP').map(c => c.name)).toEqual(['compact'])
  })
  it('caps the rows', () => {
    const many = Array.from({ length: 80 }, (_, i) => cmd(`c${i}`))
    expect(matchCommands(many, 'c')).toHaveLength(50)
  })
  it('names the source and reads the command a text names', () => {
    expect(CATALOG.map(sourceTag)).toEqual(['', '', '', 'opsx', 'user', 'user', 'MCP', ''])
    expect(commandName('/compact keep the plan')).toBe('compact')
    expect(commandName('/nosuch')).toBe('nosuch')
    expect(commandName('/usr/bin/foo')).toBeNull()
    expect(commandName('hello')).toBeNull()
  })
})

function fakeTransport(answer: (path: string, init: RequestInit) => Promise<Response> | Response) {
  const calls: { path: string; init: RequestInit }[] = []
  const t: Transport = { async fetch(path, init = {}) { calls.push({ path, init }); return answer(path, init) }, events: () => () => {} }
  return { t, calls }
}
const json = (status: number, body: unknown, headers: Record<string, string> = {}) => new Response(status === 304 ? null : JSON.stringify(body), { status, headers })

describe('the catalogue', () => {
  it('fetches once, then with If-None-Match only when the list opens more than 30 s later; a 304 keeps the list', async () => {
    let t0 = 1000
    const { t, calls } = fakeTransport((_p, init) => new Headers(init.headers).get('if-none-match') ? json(304, null) : json(200, { rev: 'abc', commands: CATALOG }, { etag: '"abc"' }))
    const c = createCatalog(() => t, () => t0)
    await c.ensure()
    expect(c.loaded()).toBe(true)
    expect(c.list()).toHaveLength(CATALOG.length)
    await c.ensure(true)
    expect(calls).toHaveLength(1)
    t0 += 31_000
    await c.ensure()
    expect(calls).toHaveLength(1) // not opening: no refetch
    await c.ensure(true)
    expect(calls).toHaveLength(2)
    expect(new Headers(calls[1]!.init.headers).get('if-none-match')).toBe('"abc"')
    expect(c.find('compact')?.description).toMatch(/Compact/)
  })
  it('a 404 or 503 leaves it empty, and it is not asked again for 30 s', async () => {
    let t0 = 0
    const { t, calls } = fakeTransport(() => json(404, {}))
    const c = createCatalog(() => t, () => t0)
    await c.ensure()
    await c.ensure(true)
    expect(calls).toHaveLength(1)
    expect(c.loaded()).toBe(false)
    t0 = 31_000
    await c.ensure()
    expect(calls).toHaveLength(2)
  })
})

describe('the path query', () => {
  afterEach(() => { vi.useRealTimers() })
  const answer = (items: string[]) => json(200, { root: '~/w', items: items.map(path => ({ path, dir: false })), truncated: false })
  const tick = async (ms: number) => { await vi.advanceTimersByTimeAsync(ms) }

  it('debounces: one request 80 ms after the last keystroke', async () => {
    vi.useFakeTimers()
    const { t, calls } = fakeTransport(() => answer(['a']))
    const q = createPathQuery({ transport: () => t })
    q.query('c'); await tick(30); q.query('co'); await tick(30); q.query('com')
    await tick(DEBOUNCE_MS - 1)
    expect(calls).toHaveLength(0)
    await tick(1)
    expect(calls.map(c => c.path)).toEqual(['paths?q=com&limit=50'])
  })

  it('aborts the request in flight when the next query goes out, and its late answer never shows', async () => {
    vi.useFakeTimers()
    const slow: { resolve: (r: Response) => void; signal: AbortSignal }[] = []
    const { t, calls } = fakeTransport((path, init) => new Promise<Response>((resolve, reject) => {
      const signal = init.signal!
      signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))
      slow.push({ resolve: r => { if (!signal.aborted) resolve(r) }, signal })
      void path
    }))
    const q = createPathQuery({ transport: () => t })
    q.query('co'); await tick(DEBOUNCE_MS)
    q.query('comp'); await tick(DEBOUNCE_MS)
    expect(calls).toHaveLength(2)
    expect(slow[0]!.signal.aborted).toBe(true)
    slow[1]!.resolve(answer(['src/Composer.tsx']))
    await tick(0)
    expect(q.result()).toMatchObject({ q: 'comp', items: [{ path: 'src/Composer.tsx' }] })
  })

  it('an older answer that arrives after a newer one does not replace it (no abort support in the transport)', async () => {
    vi.useFakeTimers()
    const pend: ((r: Response) => void)[] = []
    const { t } = fakeTransport(() => new Promise<Response>(r => pend.push(r))) // ignores the signal
    const q = createPathQuery({ transport: () => t })
    q.query('co'); await tick(DEBOUNCE_MS)
    q.query('comp'); await tick(DEBOUNCE_MS)
    pend[1]!(answer(['src/Composer.tsx']))
    await tick(0)
    pend[0]!(answer(['config/a.ts', 'src/Composer.tsx']))
    await tick(0)
    expect(q.result()).toMatchObject({ q: 'comp', items: [{ path: 'src/Composer.tsx' }] })
  })

  it('cancel aborts the request in flight; a 503 makes completion unavailable for 30 s', async () => {
    vi.useFakeTimers()
    let t0 = 0
    let signal: AbortSignal | undefined
    const { t, calls } = fakeTransport((_p, init) => { signal = init.signal!; return new Promise<Response>(() => {}) })
    const q = createPathQuery({ transport: () => t, now: () => t0 })
    q.query('x'); await tick(DEBOUNCE_MS)
    q.cancel()
    expect(signal!.aborted).toBe(true)

    const down = fakeTransport(() => json(503, { error: 'unavailable' }))
    const q2 = createPathQuery({ transport: () => down.t, now: () => t0 })
    q2.query('x'); await tick(DEBOUNCE_MS)
    expect(q2.unavailable()).toBe(true)
    q2.query('y'); await tick(DEBOUNCE_MS)
    expect(down.calls).toHaveLength(1)
    t0 = 30_001
    expect(q2.unavailable()).toBe(false)
    q2.query('y'); await tick(DEBOUNCE_MS)
    expect(down.calls).toHaveLength(2)
    void calls
  })
})

describe('marks', () => {
  it('marks `comp` in the base name of src/web/conversation/Composer.tsx', () => {
    expect(marks('src/web/conversation/Composer.tsx', 'comp')).toEqual({ name: 'Composer.tsx', dir: 'src/web/conversation/', nameMarks: [0, 1, 2, 3], dirMarks: [] })
  })
  it('falls back to the whole path when the base name does not hold the query', () => {
    const m = marks('src/web/conversation/Composer.tsx', 'swcomp')
    expect(m.dirMarks).toEqual([0, 4, 8, 9])
    expect(m.nameMarks).toEqual([2, 3])
  })
  it('a directory shows its trailing slash; a scattered match is a subsequence; none is no marks', () => {
    expect(marks('src/web', 'we', true)).toEqual({ name: 'web/', dir: 'src/', nameMarks: [0, 1], dirMarks: [] })
    expect(subsequence('Composer.tsx', 'cmr')).toEqual([0, 2, 7])
    expect(subsequence('abc', 'x')).toBeNull()
    expect(marks('README.md', '')).toEqual({ name: 'README.md', dir: '', nameMarks: [], dirMarks: [] })
  })
})
