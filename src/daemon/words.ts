// The word catalogue behind composer word completion (composer-sources D2, D3): the identifiers in a session's prompts, Claude's
// replies and the code in them, and the base names of the files it edited, newest turn first. Tool input and output, subagents'
// text and task notifications are never a source. Words are never logged.
//
// Extraction reads the turn's raw Markdown, not `TurnText`: `plain()` drops the backticks, and the hyphen rule needs to know what
// was in an inline code span. Turns can be megabytes, so every regex and scan here is linear.
import type { Turn } from '../shared/model.ts'
import type { WordsAnswer } from '../shared/controls-protocol.ts'
import { scanFences } from './text.ts'
import { sha1 } from './turns.ts'
import type { SessionStore } from './store.ts'

export const WORDS_MAX = 5_000
const WORD_MIN = 4
const WORD_MAX = 80

/** A run of word characters (D1's word); what surrounds and trails it is trimmed below. */
const RUN = /[\p{L}\p{N}_$./-]+/gu
const LETTER = /\p{L}/u
const INNER_CAPITAL = /(?!^)\p{Lu}/u
const DIGIT_BY_LETTER = /\p{L}\p{N}|\p{N}\p{L}/u
const HASH = /^(?:0x)?(?=[a-f]*\d)[0-9a-f]{7,}$/i
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const bounded = (w: string) => w.length >= WORD_MIN && w.length <= WORD_MAX && !HASH.test(w) && !UUID.test(w)

/** Whether a trimmed run has an identifier's shape. A hyphenated word that is not a path or a name with `_ $ . /` counts only in code. */
function identifier(w: string, inCode: boolean): boolean {
  if (!bounded(w) || !LETTER.test(w)) return false
  if (/[_$./]/.test(w)) return true
  if (w.includes('-')) return inCode
  return INNER_CAPITAL.test(w) || DIGIT_BY_LETTER.test(w)
}

// trimmed by index: an anchored `[./-]+$` rescans a long run of dots from each of them
const punct = (c: string) => c === '.' || c === '/' || c === '-'
function trim(run: string, inCode: boolean): string {
  let a = 0, b = run.length
  for (;;) {
    while (a < b && punct(run[a]!)) a++
    while (b > a && punct(run[b - 1]!)) b--
    // `_word_` and `__word__` in prose are emphasis; in code the underscores are the name's (`__init__`)
    if (inCode || b - a < 2 || run[a] !== '_' || run[b - 1] !== '_') return run.slice(a, b)
    a++; b--
  }
}

function scan(text: string, inCode: boolean, out: Set<string>) {
  for (const m of text.matchAll(RUN)) {
    if (out.size >= WORDS_MAX) return
    const w = trim(m[0], inCode)
    if (identifier(w, inCode)) out.add(w)
  }
}

/**
 * Prose with its inline code spans: a run of backticks closes at the next run of the same length in the same paragraph. Each
 * run's partner is found in one backward pass, so unmatched backticks cost nothing extra.
 */
function prose(md: string, out: Set<string>) {
  for (const paragraph of md.split(/\n[ \t]*\n/)) {
    const bits = paragraph.split(/(`+)/) // text, run, text, run, …, text
    const close: number[] = []
    const next = new Map<number, number>()
    for (let i = bits.length - 2; i > 0; i -= 2) {
      close[i] = next.get(bits[i]!.length) ?? 0
      next.set(bits[i]!.length, i)
    }
    for (let i = 0; i < bits.length;) {
      scan(bits[i]!, false, out)
      const end = close[i + 1]
      if (end) { scan(bits.slice(i + 2, end).join(''), true, out); i = end + 1 } else i += 2
    }
  }
}

function markdown(md: string, out: Set<string>) {
  const { fences, outside } = scanFences(md)
  prose(outside, out)
  for (const f of fences) scan(f.body, true, out)
}

/** Blocks in a prompt that the person did not write. */
const NOT_WRITTEN = [
  ['<task-notification>', '</task-notification>'],
  ['<teammate-message', '</teammate-message>'],
  ['<bash-stdout>', '</bash-stdout>'],
  ['<bash-stderr>', '</bash-stderr>'],
] as const

/** `s` without its `open … close` blocks. */
function without(s: string, open: string, close: string): string {
  let out = '', at = 0
  for (;;) {
    const a = s.indexOf(open, at)
    const b = a < 0 ? -1 : s.indexOf(close, a + open.length)
    if (b < 0) return out + s.slice(at)
    out += `${s.slice(at, a)} `
    at = b + close.length
  }
}

/**
 * The distinct identifiers of one turn, in order of appearance, at most `WORDS_MAX`. A notice turn's prompt is left out (it names
 * the agent by its call's input), and so are the blocks that carry a subagent's text into a prompt: a task notification that was
 * not recognized as a notice, and a teammate's message. What a command printed is tool output in all but name: the output blocks of
 * a `!` command, and a turn whose prompt is a local slash command's output, are left out too.
 */
export function wordsOf(turn: Pick<Turn, 'prompt' | 'items' | 'attachments' | 'notice' | 'localOutput'>): string[] {
  const out = new Set<string>()
  if (!turn.notice && !turn.localOutput) {
    let prompt = turn.prompt
    for (const [open, close] of NOT_WRITTEN) prompt = without(prompt, open, close)
    markdown(prompt, out)
    // attachment names go with the prompt, as they do in search
    for (const a of turn.attachments ?? []) scan(a.name, false, out)
  }
  for (const it of turn.items) if (it.kind === 'text') markdown(it.md, out)
  return [...out]
}

export interface WordCatalogOptions {
  /** words kept in memory for sealed turns, across sessions (a turn costs its words plus one) */
  held?: number
}

export class WordCatalog {
  private sealed = new Map<string, string[]>()
  private size = 0
  private max: number
  private store: SessionStore

  constructor(store: SessionStore, o: WordCatalogOptions = {}) {
    this.store = store
    this.max = o.held ?? 200_000
  }

  /** The session's catalogue; undefined for an unknown session. `rev` is a hash of the words, so a change that adds none keeps it. */
  async get(id: string): Promise<WordsAnswer | undefined> {
    const idx = await this.store.index(id)
    if (!idx) return undefined
    // each edited file's base name joins the newest turn that edited it
    const names = new Map<number, string[]>()
    for (const f of idx.files) {
      const name = f.path.slice(f.path.lastIndexOf('/') + 1)
      if (!bounded(name)) continue
      const n = f.turns.reduce((a, b) => Math.max(a, b), 0)
      const at = names.get(n)
      if (at) at.push(name); else names.set(n, [name])
    }
    const words = new Set<string>()
    const add = (list: readonly string[]) => { for (const w of list) { if (words.size >= WORDS_MAX) return; words.add(w) } }
    // newest first, and no turn is read once the cap is reached: it also bounds the first read of a long session
    for (let i = idx.turns.length - 1; i >= 0 && words.size < WORDS_MAX; i--) {
      const { n, rev, sealed } = idx.turns[i]!
      add(names.get(n) ?? [])
      if (words.size < WORDS_MAX) add(await this.turnWords(id, n, rev, sealed))
    }
    const list = [...words]
    return { rev: sha1(JSON.stringify(list)), words: list }
  }

  /** A sealed turn's words from the LRU or its file; the live turn's computed now. */
  private async turnWords(id: string, n: number, rev: number, sealed: boolean): Promise<string[]> {
    const key = `${id}/${n}.${rev}`
    const hit = sealed ? this.sealed.get(key) : undefined
    if (hit) {
      this.sealed.delete(key)
      this.sealed.set(key, hit)
      return hit
    }
    const turn = sealed ? await this.store.peekTurn(id, n, rev) : await this.store.turn(id, n)
    if (!turn) return []
    const words = wordsOf(turn)
    if (sealed && !this.sealed.has(key)) {
      this.sealed.set(key, words)
      this.size += words.length + 1
      for (const [k, v] of this.sealed) {
        if (this.size <= this.max) break
        this.sealed.delete(k)
        this.size -= v.length + 1
      }
    }
    return words
  }
}
