import type { Turn, TurnCounts, TurnText, TextPart } from '../shared/model.ts'

export interface Fence {
  lang: string
  body: string
  mermaid: boolean
}

// An opening fence, allowing blockquote and list prefixes (a fence inside a list
// item or quote is still code on the page).
const OPEN = /^[ \t]*(?:>[ \t]*)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?(`{3,}|~{3,})(.*)$/
const CLOSE = /^[ \t]*(?:>[ \t]*)*(`{3,}|~{3,})[ \t]*$/

/**
 * Fence-aware scan: the fenced blocks (``` or ~~~, any length; a closing fence
 * has the same character, at least as long, and no info string; an unclosed one
 * runs to the end) and the Markdown outside them.
 */
export function scanFences(md: string): { fences: Fence[]; outside: string } {
  const fences: Fence[] = []
  const outside: string[] = []
  let open: { ch: string; len: number; lang: string; body: string[] } | undefined
  const finish = () => {
    if (!open) return
    fences.push({ lang: open.lang, body: open.body.join('\n'), mermaid: open.lang.toLowerCase() === 'mermaid' })
    open = undefined
  }
  for (const line of md.split('\n')) {
    if (open) {
      const c = CLOSE.exec(line)?.[1]
      if (c && c[0] === open.ch && c.length >= open.len) finish()
      else open.body.push(line)
      continue
    }
    const m = OPEN.exec(line)
    if (m && !(m[1]![0] === '`' && m[2]!.includes('`'))) {
      open = { ch: m[1]![0]!, len: m[1]!.length, lang: m[2]!.trim().split(/\s+/)[0] ?? '', body: [] }
      continue
    }
    outside.push(line)
  }
  finish()
  return { fences, outside: outside.join('\n') }
}

/** Markdown to searchable plain text: links, emphasis, headings, quotes and inline code marks dropped. */
export function plain(md: string): string {
  return md
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>\n]+>/g, '')
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, '')
    .replace(/^[ \t]*(?:>[ \t]*)+/gm, '')
    .replace(/(\*\*|__|~~)/g, '')
    .replace(/`+/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

function parts(md: string, item: number, text: TurnText, counts: TurnCounts) {
  const { fences, outside } = scanFences(md)
  for (const f of fences) {
    if (f.mermaid) {
      counts.diagrams++
      text.diagrams.push({ item, text: f.body })
    } else {
      counts.code++
      text.code.push({ item, text: f.body })
    }
  }
  return plain(outside)
}

/** Counts and plain text of a turn (prompt and assistant text; tool text is in blobs). */
export function analyzeTurn(turn: Pick<Turn, 'prompt' | 'items' | 'attachments'>): { counts: TurnCounts; text: TurnText } {
  const counts: TurnCounts = { code: 0, diagrams: 0 }
  const text: TurnText = { prompts: '', responses: [], code: [], diagrams: [] }
  // a turn's attachment names are searchable with its prompt; the block's paths are not in the prompt any more
  text.prompts = parts(turn.attachments?.length ? `${turn.prompt}\n${turn.attachments.map(a => a.name).join('\n')}` : turn.prompt, -1, text, counts)
  turn.items.forEach((it, i) => {
    if (it.kind !== 'text') return
    const p = parts(it.md, i, text, counts)
    if (p) text.responses.push({ item: i, text: p } satisfies TextPart)
  })
  return { counts, text }
}
