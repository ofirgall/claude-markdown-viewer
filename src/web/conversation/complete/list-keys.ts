// What a key does to an open list (composer-controls U12; composer-sources D5). Pure.

/** `next`/`prev` move the highlight, `choose` takes the highlighted row, `close` closes the list only; null: the key is not the
 *  list's, and acts as if no list were open. Keys with Alt, Cmd or Ctrl are never asked about. */
export type ListKey = 'next' | 'prev' | 'choose' | 'close' | null

export function listKey(key: string, shift: boolean, passive: boolean, highlighted: boolean): ListKey {
  if (key === 'Escape') return 'close'
  // a passive list is entered with Tab alone: until then Enter is a newline and the arrows move the caret
  if (passive && !highlighted) return key === 'Tab' && !shift ? 'next' : null
  if (key === 'ArrowDown') return 'next'
  if (key === 'ArrowUp') return 'prev'
  if (key === 'Enter') return shift ? null : 'choose'
  if (key === 'Tab') {
    if (passive) return shift ? 'prev' : 'next'
    return shift ? null : 'choose'
  }
  return null
}
