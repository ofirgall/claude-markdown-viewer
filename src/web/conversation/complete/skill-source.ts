// The source behind a `/` later in the text (composer-sources D1; prompt-composer "Skills in mid-text"): the same catalogue as a
// leading `/`, matched by name only and without the built-ins, inserted as text. The prompt is still sent as a prompt.
import { matchCommands, type Catalog } from './commands'
import { replaceWord } from './insert'
import type { Source } from './source'

export function createSkillSource(catalog: Catalog): Source {
  const match = (q: string) => {
    const lq = q.toLowerCase()
    // every entry left holds `q` in its name, so matchCommands ranks by name alone
    return matchCommands(catalog.list().filter(c => c.source !== 'builtin' && c.name.toLowerCase().includes(lq)), q)
  }
  return {
    kind: 'skill',
    passive: true,
    label: 'Skills',
    query: (_w, opening) => { void catalog.ensure(opening) },
    rows: w => match(w.query).map(c => ({ kind: 'command' as const, c })),
    open: w => match(w.query).length > 0,
    insert: (text, w, row) => replaceWord(text, w.from, w.to, `/${(row as { c: { name: string } }).c.name}`),
    announce: n => `${n} skill${n === 1 ? '' : 's'}`,
    cancel: () => {},
    reset: () => catalog.reset(),
  }
}
