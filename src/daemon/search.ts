// Search across a session's turns (design D11).
import type { Call, SearchHit, SearchKind, SearchResult, TextPart } from '../shared/model.ts'
import type { SessionStore } from './store.ts'

export const KINDS: SearchKind[] = ['prompts', 'responses', 'tools', 'code', 'diagrams']

export function parseKinds(s: string | null): SearchKind[] {
  if (!s) return KINDS
  const k = s.split(',').map(x => x.trim()).filter((x): x is SearchKind => (KINDS as string[]).includes(x))
  return k.length ? [...new Set(k)] : KINDS
}

/** Non-overlapping occurrences of `needle` (already lower-cased) in the lower-cased text. */
export function countIn(hay: string, needle: string): number {
  if (!needle || hay.length < needle.length) return 0
  const h = hay.toLowerCase()
  let n = 0
  for (let i = h.indexOf(needle); i >= 0; i = h.indexOf(needle, i + needle.length)) n++
  return n
}
const countParts = (ps: TextPart[], q: string) => ps.reduce((a, p) => a + countIn(p.text, q), 0)

async function toolCount(store: SessionStore, id: string, calls: Call[], q: string): Promise<number> {
  let n = 0
  for (const c of calls) {
    n += countIn(`${c.name} ${c.label}`, q)
    for (const ref of [c.inRef, c.outRef]) {
      if (!ref) continue
      const b = await store.blob(id, ref)
      if (b) n += countIn(b.toString('utf8'), q)
    }
  }
  return n
}

export async function search(store: SessionStore, id: string, query: string, kinds: SearchKind[]): Promise<SearchResult | undefined> {
  const idx = await store.index(id)
  if (!idx) return undefined
  const q = query.slice(0, 200).toLowerCase()
  if (!q) return { total: 0, hits: [] }
  const want = new Set(kinds)
  const turns = idx.turns.map(t => t.n)
  const hits: SearchHit[] = []
  let next = 0
  const results = new Map<number, SearchHit>()
  const one = async (n: number) => {
    const k: Partial<Record<SearchKind, number>> = {}
    const text = want.has('prompts') || want.has('responses') || want.has('code') || want.has('diagrams') ? await store.turnText(id, n) : undefined
    if (text) {
      if (want.has('prompts')) k.prompts = countIn(text.prompts, q)
      if (want.has('responses')) k.responses = countParts(text.responses, q)
      if (want.has('code')) k.code = countParts(text.code, q)
      if (want.has('diagrams')) k.diagrams = countParts(text.diagrams, q)
    }
    if (want.has('tools')) {
      const turn = await store.turn(id, n)
      if (turn) k.tools = await toolCount(store, id, turn.items.flatMap(it => (it.kind === 'tools' ? it.calls : [])), q)
    }
    let count = 0
    for (const key of Object.keys(k) as SearchKind[]) { if (!k[key]) delete k[key]; else count += k[key]! }
    if (count) results.set(n, { turn: n, count, kinds: k })
  }
  // a few turns at a time: blobs and text files are on disk
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < turns.length) await one(turns[next++]!) }))
  for (const n of turns) { const h = results.get(n); if (h) hits.push(h) }
  return { total: hits.reduce((a, h) => a + h.count, 0), hits }
}
