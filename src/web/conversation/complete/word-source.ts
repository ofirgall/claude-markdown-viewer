// The source behind a word (composer-sources D1, D2, D4): the session's identifiers, one list with an ETag, matched in the page,
// so suggestions follow typing whatever the connection does. Asked for when the composer gets focus, and while typing only when
// a turn changed and the last answer is over 30 s old; never once per keystroke. A 404 (an older daemon, or a host that does not
// forward the route) means no words until reset; a 503 or a network error waits 30 s and keeps the words held.
import { createSignal } from 'solid-js'
import type { WordsAnswer } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'
import { replaceWord } from './insert'
import type { Row, Source } from './source'
import { matchWords, prepare, type Prepared } from './words'
import type { Trigger } from './trigger'

export const WORDS_STALE_MS = 30_000
export const WORDS_RETRY_MS = 30_000

export interface WordSource extends Source {
  focus(): void
  /** a turn changed: the words may have */
  changed(): void
}

export function createWordSource(transport: () => Transport | undefined, now: () => number = Date.now): WordSource {
  const [list, setList] = createSignal<readonly Prepared[]>([])
  let etag = ''
  let at = -Infinity // the last answer's time
  let failedAt = -Infinity
  let missing = false
  let loaded = false
  let inflight = false
  let turns = 0 // turn changes seen, and how many there were when the last request went out
  let asked = 0
  let gen = 0

  async function load(): Promise<void> {
    const t = transport()
    if (!t || inflight || missing || now() - failedAt < WORDS_RETRY_MS) return
    const g = gen
    const before = turns
    inflight = true
    try {
      const r = await t.fetch('words', { headers: etag ? { 'x-mdp': '1', 'if-none-match': etag } : { 'x-mdp': '1' } })
      if (g !== gen) return
      if (r.status === 404) { missing = true; setList([]); return }
      if (r.status !== 304) {
        if (!r.ok) { failedAt = now(); return }
        const d = (await r.json()) as WordsAnswer
        if (g !== gen) return
        etag = r.headers.get('etag') ?? (d.rev ? `"${d.rev}"` : '')
        setList(prepare(Array.isArray(d.words) ? d.words : []))
      }
      loaded = true
      asked = before
      at = now()
    } catch { if (g === gen) failedAt = now() } finally { if (g === gen) inflight = false }
  }

  // one match per typed word and catalogue: state.ts asks for the rows and then whether to open
  let cache: { list: readonly Prepared[]; typed: string; rows: Row[] } | undefined
  const rows = (w: Trigger): Row[] => {
    const l = list() // read first: an open list follows the catalogue
    if (cache?.list !== l || cache.typed !== w.query) cache = { list: l, typed: w.query, rows: matchWords(l, w.query).map(m => ({ kind: 'word' as const, ...m })) }
    return cache.rows
  }

  return {
    kind: 'word',
    passive: true,
    label: 'Words',
    focus: () => { void load() },
    changed: () => { turns++ },
    query() { if (!loaded || (turns !== asked && now() - at > WORDS_STALE_MS)) void load() },
    rows,
    open: w => rows(w).length > 0,
    insert: (text, w, row) => replaceWord(text, w.from, w.to, (row as { word: string }).word, false),
    announce: n => `${n} word${n === 1 ? '' : 's'}`,
    cancel: () => {}, // the catalogue is for the session, not for the open list
    reset() { gen++; etag = ''; at = -Infinity; failedAt = -Infinity; missing = false; loaded = false; inflight = false; turns = 0; asked = 0; setList([]) },
  }
}
