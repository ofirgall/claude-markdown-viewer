// Shared by the unit tests of the pure halves: lines from strings. A `---` entry starts a new block (and group).
import type { Lines, Pos } from './buffer'

export function lines(...rows: string[]): Lines {
  const text: string[] = [], block: number[] = []
  let b = 0
  for (const r of rows) {
    if (r === '---') b++
    else { text.push(r); block.push(b) }
  }
  return {
    count: text.length,
    text: i => text[i]!,
    group: i => block[i],
    blankBetween: i => i <= 0 || i >= text.length || block[i] !== block[i - 1],
  }
}
export const at = (line: number, col: number): Pos => ({ line, col })
