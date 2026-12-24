// Word and skill completion, pure parts and state (composer-sources D1, D2, D4, D8; prompt-composer "Word completion", "Word
// ranking", "Words match without a round trip", "Word completion can be missing", "Skills in mid-text", "File results").
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createStore } from 'solid-js/store'
import type { CommandEntry, PathItem } from '../../../shared/controls-protocol'
import type { Session } from '../data/session'
import type { Transport } from '../data/transport'
import { initControls, resetControls } from '../controls/state'
import { activeRow, choose, commandHint, focusComplete, handleKey, highlight, initComplete, listKind, listOpen, listPassive, move, rows, turnChanged, update } from './state'
import { rowKey } from './source'
import { completionAt, trigger } from './trigger'
import { matchWords, prepare } from './words'
import { createWordSource, WORDS_RETRY_MS, WORDS_STALE_MS } from './word-source'

const at = (text: string, caret = text.length) => completionAt(text, caret)

describe('completionAt: words', () => {
  it('a run of identifier characters of at least three that ends at the caret', () => {
    expect(at('rename que')).toEqual({ kind: 'word', query: 'que', from: 7, to: 10 })
    expect(at('que')).toEqual({ kind: 'word', query: 'que', from: 0, to: 3 })
    expect(at('see (que')).toMatchObject({ kind: 'word', query: 'que', from: 5 })
    expect(at('see `que')).toMatchObject({ kind: 'word', query: 'que', from: 5 })
    expect(at('a\nsrc/que.ts')).toMatchObject({ kind: 'word', query: 'src/que.ts', from: 2 })
    expect(at('./src')).toMatchObject({ query: 'src', from: 2 })
    expect(at('$my_var')).toMatchObject({ query: '$my_var', from: 0 })
    expect(at('שלום')).toMatchObject({ query: 'שלום' })
    expect(at('x 𝑎𝑏𝑐')).toMatchObject({ query: '𝑎𝑏𝑐', from: 2 })
    expect(at('qu')).toBeNull()
    expect(at('𝑎𝑏')).toBeNull()
    expect(at('rename que ')).toBeNull()
    expect(at('que)')).toBeNull()
  })
  it('not while the word goes on after the caret; a full stop after it is not the word', () => {
    expect(at('queryIndex', 5)).toBeNull()
    expect(at('src/web', 3)).toBeNull()
    expect(at('foo.ts', 3)).toBeNull()
    expect(at('rename que.', 10)).toMatchObject({ query: 'que' })
    expect(at('(que)', 4)).toMatchObject({ query: 'que' })
  })
  it('not inside a `/` command\'s name or an `@` mention', () => {
    expect(at('/comp')).toMatchObject({ kind: 'command' })
    expect(at('@comp')).toMatchObject({ kind: 'file' })
    expect(at('see @src/comp')).toMatchObject({ kind: 'file' })
    expect(at('see @"docs/My Notes')).toMatchObject({ kind: 'file' })
    expect(at('see @"docs/My Notes.md"')).toBeNull()
    expect(at('/comp', 0)).toBeNull()
    // the arguments of a command are words
    expect(at('/compact keep')).toMatchObject({ kind: 'word', query: 'keep' })
    expect(at('see @"a b" next')).toMatchObject({ kind: 'word', query: 'next' })
  })
  it('stays quick on a long prompt', () => {
    const long = `${'word '.repeat(200_000)}que`
    const dots = `que${'.'.repeat(200_000)}`
    const t0 = performance.now()
    for (let i = 0; i < 20; i++) { at(long); at(dots) }
    expect(performance.now() - t0).toBeLessThan(2000)
  })
})

describe('completionAt: skills', () => {
  it('a `/` after whitespace that is not the text\'s first word', () => {
    expect(at('then use /prop')).toEqual({ kind: 'skill', query: 'prop', from: 9, to: 14 })
    expect(at('first\n/prop')).toMatchObject({ kind: 'skill', query: 'prop', from: 6 })
    expect(at('use /')).toMatchObject({ kind: 'skill', query: '' })
    expect(at('use /prop now', 7)).toEqual({ kind: 'skill', query: 'pr', from: 4, to: 9 })
    expect(at('/fix then /prop')).toMatchObject({ kind: 'skill' })
  })
  it('a path is not one, and neither is the first word', () => {
    expect(at('look in /usr/lo')?.kind).not.toBe('skill')
    expect(at('look in /usr/lo')).toEqual({ kind: 'word', query: 'usr/lo', from: 9, to: 15 }) // the word rule, after the slash
    expect(at('look in /usr/local', 12)).toBeNull()
    expect(at('  /prop')?.kind).not.toBe('skill')
    expect(at('\n\n/prop')?.kind).not.toBe('skill')
    expect(at('a/pro')?.kind).toBe('word')
    expect(trigger('then use /prop', 14)).toBeNull()
  })
})

const words = (list: string[], typed: string) => matchWords(prepare(list), typed).map(m => m.word)

describe('word ranking', () => {
  it('start, then part, then contains; shorter first', () => {
    expect(words(['reindexAll', 'buildIndex', 'indexCap'], 'ind')).toEqual(['indexCap', 'buildIndex', 'reindexAll'])
  })
  it('the fourth tier holds the characters in order from the same first one', () => {
    expect(words(['queryIndex', 'aqueIdx', 'xquidx'], 'qidx')).toEqual(['queryIndex'])
  })
  it('parts start after a separator or at an inner capital; equals go by length, then alphabet; case is ignored', () => {
    expect(words(['a_cap', 'b.cap', 'xxCap', 'CAPS', 'capb', 'capa', 'recap'], 'Cap')).toEqual(['capa', 'capb', 'CAPS', 'a_cap', 'b.cap', 'xxCap', 'recap'])
  })
  it('leaves the typed word out, gives at most ten, and nothing for no match', () => {
    expect(words(['queue', 'queued'], 'queue')).toEqual(['queued'])
    expect(words(['queryIndex'], 'queryindex')).toEqual(['queryIndex']) // another case is another word
    expect(words(Array.from({ length: 30 }, (_, i) => `item_${i}`), 'item')).toHaveLength(10)
    expect(words(['queryIndex'], 'zzz')).toEqual([])
  })
  it('marks the matched characters', () => {
    const marks = (w: string, q: string) => matchWords(prepare([w]), q)[0]!.marks
    expect(marks('queryIndex', 'que')).toEqual([0, 1, 2])
    expect(marks('queryIndex', 'ind')).toEqual([5, 6, 7])
    expect(marks('reindex', 'ind')).toEqual([2, 3, 4])
    expect(marks('queryIndex', 'qix')).toEqual([0, 5, 9])
  })
  it('matches 5,000 words in under 4 ms', () => {
    const PARTS = ['query', 'Index', 'build', 'Cap', 'session', 'Store', 'turn', 'Words', 'path', 'Item']
    const list = prepare(Array.from({ length: 5000 }, (_, i) => `${PARTS[i % 10]}${PARTS[(i / 10 | 0) % 10]}_${PARTS[(i / 100 | 0) % 10]}${i}`))
    // the worst query for each tier, and one that matches nothing (a full pass through every check)
    const queries = ['que', 'ind', 'ery', 'qx9', 'zzz', 'sessionStoreturnWords']
    for (let i = 0; i < 20; i++) for (const q of queries) matchWords(list, q) // warm
    const took = queries.map(q => Math.min(...Array.from({ length: 9 }, () => { const t0 = performance.now(); matchWords(list, q); return performance.now() - t0 })))
    console.log(`matchWords over 5,000 words, best of 9 per query (ms): ${queries.map((q, i) => `${q} ${took[i]!.toFixed(2)}`).join(', ')}`)
    expect(Math.max(...took)).toBeLessThan(4)
  })
})

// ---- the word source over a fake transport (D2, D4)

interface Req { path: string; inm: string | null }
const fakeWords = () => {
  const reqs: Req[] = []
  const f = {
    reqs,
    words: ['queryIndex', 'queueDepth'],
    status: 200 as number | 'network',
    hold: undefined as Promise<void> | undefined,
    transport: {
      events: () => () => {},
      fetch: async (path: string, init?: RequestInit) => {
        const inm = new Headers(init?.headers).get('if-none-match')
        reqs.push({ path, inm })
        const words = [...f.words]
        await f.hold
        if (f.status === 'network') throw new TypeError('offline')
        const etag = `"${words.join()}"`
        if (f.status !== 200) return new Response('no', { status: f.status })
        if (inm === etag) return new Response(null, { status: 304 })
        return new Response(JSON.stringify({ rev: words.join(), words }), { headers: { etag } })
      },
    } as Transport,
  }
  return f
}
const settle = () => new Promise(r => setTimeout(r, 0))
const word = (q: string) => ({ kind: 'word' as const, query: q, from: 0, to: q.length })

describe('the word source', () => {
  let f: ReturnType<typeof fakeWords>
  let now: number
  let s: ReturnType<typeof createWordSource>
  const found = (q = 'que') => s.rows(word(q)).map(rowKey)
  const type = async (...qs: string[]) => { for (const q of qs) { s.query(word(q), false); await settle() } }
  beforeEach(() => { f = fakeWords(); now = 1_000; s = createWordSource(() => f.transport, () => now) })

  it('loads on focus, then matches what is typed without a request', async () => {
    s.focus(); await settle()
    await type('que', 'quer', 'query')
    expect(f.reqs).toEqual([{ path: 'words', inm: null }])
    expect(found('query')).toEqual(['queryIndex'])
  })

  it('asks once while typing before any answer', async () => {
    let free!: () => void
    f.hold = new Promise<void>(r => { free = r })
    await type('que', 'quer', 'query')
    expect(f.reqs).toHaveLength(1)
    expect(found()).toEqual([])
    free(); await settle()
    expect(found()).toEqual(['queryIndex', 'queueDepth'])
  })

  it('asks again while typing only when a turn changed and the answer is over 30 s old, with If-None-Match', async () => {
    s.focus(); await settle()
    now += WORDS_STALE_MS + 1
    await type('que', 'quer')
    expect(f.reqs).toHaveLength(1) // old, but no turn changed
    s.changed()
    await type('que', 'quer', 'query')
    expect(f.reqs).toHaveLength(2)
    expect(f.reqs[1]!.inm).toBe('"queryIndex,queueDepth"')
    expect(found()).toEqual(['queryIndex', 'queueDepth']) // a 304 keeps them
    s.changed()
    await type('que') // changed, but the answer is fresh
    expect(f.reqs).toHaveLength(2)
    f.words = ['quench']
    now += WORDS_STALE_MS + 1
    await type('que')
    expect(found()).toEqual(['quench'])
    s.focus(); await settle() // focus always asks
    expect(f.reqs).toHaveLength(4)
  })

  it('never asks again after a 404, until reset', async () => {
    f.status = 404
    s.focus(); await settle()
    now += WORDS_RETRY_MS + WORDS_STALE_MS + 1
    s.changed()
    await type('que', 'quer')
    s.focus(); await settle()
    expect(f.reqs).toHaveLength(1)
    expect(found()).toEqual([])
    s.reset()
    f.status = 200
    s.focus(); await settle()
    expect(found()).toHaveLength(2)
  })

  it.each([503, 'network'] as const)('waits 30 s after a %s and keeps the words held', async status => {
    s.focus(); await settle()
    f.status = status
    s.focus(); await settle()
    expect(found()).toHaveLength(2)
    s.changed()
    now += WORDS_RETRY_MS - 1
    await type('que', 'quer')
    s.focus(); await settle()
    expect(f.reqs).toHaveLength(2)
    now += WORDS_STALE_MS
    await type('que', 'quer')
    expect(f.reqs).toHaveLength(3)
    expect(found()).toHaveLength(2)
  })

  it('with nothing loaded, a failure is retried after 30 s and not on each keystroke', async () => {
    f.status = 503
    await type('que', 'quer', 'query')
    expect(f.reqs).toHaveLength(1)
    now += WORDS_RETRY_MS
    f.status = 200
    await type('que')
    expect(found()).toHaveLength(2)
  })

  it('drops an answer that arrives after a reset', async () => {
    let free!: () => void
    f.hold = new Promise<void>(r => { free = r })
    s.focus()
    s.reset()
    free(); await settle()
    expect(found()).toEqual([])
  })
})

// ---- the three through the state: words, skills and narrowing files

const COMMANDS: CommandEntry[] = [
  { name: 'compact', description: 'Keep a summary', source: 'builtin' },
  { name: 'opsx:propose', description: 'Propose a change', source: 'plugin', plugin: 'opsx' },
  { name: 'review-pr', description: 'Compare and propose', source: 'user' },
  { name: 'github:compare', description: 'Compare', source: 'mcp' },
]

describe('through the state', () => {
  let items: Record<string, string[]>
  let gates: Record<string, () => void>
  let phone = false
  const asked: string[] = []
  const item = (path: string): PathItem => ({ path, dir: false })
  const transport: Transport = {
    events: () => () => {},
    fetch: async path => {
      asked.push(path)
      if (path === 'words') return Response.json({ rev: '1', words: ['queryIndex', 'queueDepth'] })
      if (path === 'commands') return Response.json({ rev: '1', commands: COMMANDS })
      const q = new URL(path, 'http://x/').searchParams.get('q')!
      if (!(q in items)) await new Promise<void>(r => { gates[q] = r })
      return Response.json({ items: (items[q] ?? []).map(item), truncated: false })
    },
  }
  beforeEach(() => {
    vi.useFakeTimers()
    items = {}; gates = {}; asked.length = 0; phone = false
    const [state] = createStore({ controls: { available: true, state: { turn: false } }, index: {} })
    initControls({ state } as unknown as Session, transport, 'desktop')
    initComplete(transport, () => phone)
  })
  afterEach(() => { resetControls(); vi.useRealTimers() })

  const tick = async () => { await vi.advanceTimersByTimeAsync(100) }
  const type = async (text: string) => { update(text, text.length); await tick() }
  const names = () => rows().map(rowKey)
  /** let the held answer for `q` go */
  const answer = async (q: string, paths: string[]) => { items[q] = paths; gates[q]!(); await tick() }

  it('words: a passive list, and choosing replaces the typed word with no space', async () => {
    focusComplete(); await tick()
    await type('rename que')
    expect(listOpen() && listPassive()).toBe(true)
    expect(listKind()).toBe('word')
    expect(activeRow()).toBeUndefined()
    expect(names()).toEqual(['queryIndex', 'queueDepth'])
    handleKey('Tab', false)
    expect(choose('rename que')).toEqual({ text: 'rename queryIndex', caret: 17 })
    await type('rename zzzz')
    expect(listOpen()).toBe(false)
    turnChanged()
    expect(asked).toEqual(['words'])
  })

  it('words: chips on the phone layout, the same passive list', async () => {
    phone = true
    focusComplete(); await tick()
    await type('rename que')
    expect(listOpen() && listPassive()).toBe(true)
    expect(names()).toEqual(['queryIndex', 'queueDepth'])
    expect(activeRow()).toBeUndefined()
    expect(handleKey('Tab', false)).toBe('next')
    expect(activeRow()).toBe(0)
  })

  it('skills: by name, without the built-ins, inserted as text with a space', async () => {
    await type('then use /prop')
    expect(listKind()).toBe('skill')
    expect(listPassive()).toBe(true)
    expect(names()).toEqual(['opsx:propose']) // review-pr only describes itself so
    handleKey('Tab', false)
    const ed = choose('then use /prop')!
    expect(ed).toEqual({ text: 'then use /opsx:propose ', caret: 23 })
    expect(commandHint(ed.text)).toBeNull()
    await type('please /comp')
    expect(names()).toEqual(['github:compare'])
    await type('look in /usr/lo')
    expect(listOpen()).toBe(false)
  })

  it('files: narrow while the answer is pending, and the highlight follows its row by path', async () => {
    items = { co: ['config.ts', 'Composer.tsx', 'compose.md'] }
    await type('@co')
    expect(names()).toEqual(['config.ts', 'Composer.tsx', 'compose.md'])
    await type('@com')
    expect(names()).toEqual(['Composer.tsx', 'compose.md'])
    move(1)
    expect(rowKey(rows()[highlight()]!)).toBe('compose.md')
    await answer('com', ['com.ts', 'Composer.tsx', 'compose.md'])
    expect(names()).toEqual(['com.ts', 'Composer.tsx', 'compose.md'])
    expect(highlight()).toBe(2)
  })

  it('files: a highlight the reader has not moved stays on the best match', async () => {
    items = { co: ['config.ts', 'Composer.tsx'] }
    await type('@co')
    await type('@com')
    expect(rowKey(rows()[highlight()]!)).toBe('Composer.tsx')
    await answer('com', ['com.ts', 'Composer.tsx'])
    expect(rowKey(rows()[highlight()]!)).toBe('com.ts')
  })

  it('files: a highlighted row that is gone gives the highlight to the first', async () => {
    items = { co: ['config.ts', 'cob.ts'] }
    await type('@co')
    await type('@com')
    move(1)
    await answer('com', ['com.ts'])
    expect(highlight()).toBe(0)
  })

  it('files: the rows stay when none survives, and a shortened query does not narrow', async () => {
    items = { co: ['config.ts', 'cob.ts'] }
    await type('@co')
    await type('@cozz')
    expect(names()).toEqual(['config.ts', 'cob.ts'])
    await type('@c')
    expect(names()).toEqual(['config.ts', 'cob.ts'])
    items.c = ['cab.ts', 'config.ts']
    gates.c!(); await tick()
    expect(names()).toEqual(['cab.ts', 'config.ts'])
  })
})
