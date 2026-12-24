// The source behind a leading `/` (composer-controls U10; composer-sources D1): the session's catalogue, matched in the page.
import { matchCommands, type Catalog } from './commands'
import { insertCommand } from './insert'
import type { Source } from './source'

export function createCommandSource(catalog: Catalog): Source {
  return {
    kind: 'command',
    passive: false,
    label: 'Commands',
    query: (_w, opening) => { void catalog.ensure(opening) },
    rows: w => matchCommands(catalog.list(), w.query).map(c => ({ kind: 'command' as const, c })),
    open: w => matchCommands(catalog.list(), w.query, 1).length > 0,
    insert: (text, w, row) => insertCommand(text, w.to, (row as { c: { name: string } }).c.name),
    announce: n => `${n} command${n === 1 ? '' : 's'}`,
    cancel: () => {},
    reset: () => catalog.reset(),
  }
}
