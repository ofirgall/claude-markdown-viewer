// The text notes add to a prompt (cursor-copy-annotate D11). Pure: what a send, "Copy all" and the limit all read.
import type { Note, Place } from './state'

export type NoteText = Pick<Note, 'place' | 'quote' | 'text'>

export const MAX_QUOTE = 1500

const lineRange = ([a, b]: [number, number]): string => (a === b ? `line ${a}` : `lines ${a}-${b}`)

/** Where a note is, as the prompt and the list of notes say it. */
export function placeText(p: Place): string {
  switch (p.kind) {
    case 'conversation': return `Turn ${p.turn}, ${p.part === 'tool' ? `${p.tool} call` : p.part}`
    case 'agent': return p.description ? `Subagent "${p.description}" (agent ${p.agentId})` : `Subagent ${p.agentId}`
    case 'file': return p.path
    case 'diff': return `${p.path}${p.lines ? `, ${lineRange(p.lines)}` : ''}${p.side ? `, ${p.side} side` : ''} (${p.scope})`
  }
}

const HIGH = /[\ud800-\udbff]$/
const LOW = /^[\udc00-\udfff]/

/** A long quote keeps its start and its end, and says how much is missing between them. */
export function shortenQuote(q: string): string {
  if (q.length <= MAX_QUOTE) return q
  let head = q.slice(0, MAX_QUOTE / 2), tail = q.slice(-MAX_QUOTE / 2)
  if (HIGH.test(head)) head = head.slice(0, -1) // half an emoji is not a character
  if (LOW.test(tail)) tail = tail.slice(1)
  return `${head}\n[… ${(q.length - head.length - tail.length).toLocaleString('en-US')} characters left out …]\n${tail}`
}

/** `> ` on every line, blank ones too, so a quote that holds `>` or a fence stays one quote. */
const quoted = (q: string): string => shortenQuote(q.replace(/\r\n?/g, '\n').replace(/\n+$/, '')).split('\n').map(l => `> ${l}`).join('\n')

/** The notes as a send adds them, numbered in the order given; '' with none. Also what "Copy all" copies. */
export function notesText(notes: readonly NoteText[]): string {
  if (!notes.length) return ''
  return `Notes:\n\n${notes.map((n, i) => `${i + 1}. ${placeText(n.place)}\n${quoted(n.quote)}\n${n.text}`).join('\n\n')}`
}

export function withNotes(text: string, notes: readonly NoteText[]): string {
  const block = notesText(notes)
  if (!block) return text
  return text.trim() ? `${text.trimEnd()}\n\n${block}` : block
}
