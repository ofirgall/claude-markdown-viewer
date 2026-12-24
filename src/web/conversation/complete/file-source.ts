// The source behind `@` (composer-controls U11; composer-sources D1): the daemon's path completion, one request per typing pause.
import type { PathItem } from '../../../shared/controls-protocol'
import type { Transport } from '../data/transport'
import { insertPath } from './insert'
import { subsequence } from './marks'
import { createPathQuery } from './paths'
import type { Source } from './source'
import { sameWord, type Trigger } from './trigger'

export function createFileSource(transport: () => Transport | undefined): Source {
  const paths = createPathQuery({ transport })
  /** the word last asked about */
  let last: Trigger | null = null
  /** While the answer for `q` is pending, the rows shown narrow to those it still matches (D8); if none does they stay, since
   *  they may be only the top 50 and an empty list would say "no match" too early. */
  const narrowed = (q: string): PathItem[] => {
    const res = paths.result()
    if (!res) return []
    if (q === res.q || !q.startsWith(res.q)) return res.items
    const still = res.items.filter(i => subsequence(i.path, q))
    return still.length ? still : res.items
  }
  return {
    kind: 'file',
    passive: false,
    label: 'Files',
    empty: 'No files match',
    query(w, opening) {
      const prev = opening ? null : last
      last = w
      if (!sameWord(prev, w)) paths.clear()
      if (!prev || prev.query !== w.query || prev.from !== w.from) paths.query(w.query)
    },
    rows: w => narrowed(w.query).map(item => ({ kind: 'file' as const, item })),
    open: () => !!paths.result() && !paths.unavailable(), // "No files match" is a list too
    insert(text, w, row) {
      const { item } = row as { item: PathItem }
      return insertPath(text, w.from, w.to, item.path, item.dir)
    },
    announce: n => (n ? `${n} file${n === 1 ? '' : 's'}` : 'No files match'),
    foot: () => (paths.result()?.truncated ? 'Not every file is indexed in this workspace' : undefined),
    cancel: () => paths.cancel(),
    reset() { last = null; paths.reset() },
  }
}
