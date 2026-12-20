// Diff highlighting in the worker (change-review U8): syntax colours for both sides of each hunk, highlighted as two texts
// (so a multi-line comment or string is coloured on every line) and split into balanced per-line fragments; word marks
// (`diffWordsWithSpace`) on removed/added pairs that are similar enough. The answer is per row: the code cell's inner HTML.
import { diffWordsWithSpace } from 'diff'
import type { Hunk } from '../../shared/model'
import { escapeHtml, highlightCode } from './blocks'
import { markRanges } from './ranges'

/** lines longer than this get neither syntax nor word marks */
export const LONG_LINE = 500
/** rows past this in a file get nothing (they show as plain text) */
export const MAX_ROWS = 2000
/** a removed/added pair is marked only when it shares at least this share of its characters */
export const SIMILAR = 0.4

/** Split HTML of several lines into one balanced fragment per line (open spans closed at each line end and reopened). */
export function splitLines(html: string): string[] {
  const out: string[] = []
  const open: string[] = []
  let cur = ''
  const tag = /<(\/?)span\b[^>]*>|\n/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = tag.exec(html))) {
    cur += html.slice(last, m.index)
    last = m.index + m[0].length
    if (m[0] === '\n') {
      out.push(cur + '</span>'.repeat(open.length))
      cur = open.join('')
    } else if (m[1]) { open.pop(); cur += m[0] } else { open.push(m[0]); cur += m[0] }
  }
  cur += html.slice(last)
  out.push(cur + '</span>'.repeat(open.length))
  return out
}

function highlightSide(texts: string[], lang: string | undefined): string[] {
  // long lines are left out of the text (they would cost the most and get nothing); their rows are escaped plain text
  const src = texts.map(t => (t.length > LONG_LINE ? '' : t)).join('\n')
  const html = lang ? highlightCode(src, lang) : escapeHtml(src)
  const parts = splitLines(html)
  return texts.map((t, k) => (t.length > LONG_LINE ? escapeHtml(t) : parts[k] ?? escapeHtml(t)))
}

/** Character ranges that differ in `a` (removed parts) and `b` (added parts), or null when the pair is not similar enough. */
export function wordRanges(a: string, b: string): { a: [number, number][]; b: [number, number][] } | null {
  if (a.length > LONG_LINE || b.length > LONG_LINE || a === b) return null
  const parts = diffWordsWithSpace(a, b)
  let common = 0, pa = 0, pb = 0
  const ra: [number, number][] = [], rb: [number, number][] = []
  for (const p of parts) {
    const n = p.value.length
    if (p.added) { rb.push([pb, pb + n]); pb += n } else if (p.removed) { ra.push([pa, pa + n]); pa += n } else { common += n; pa += n; pb += n }
  }
  if (common / Math.max(a.length, b.length, 1) < SIMILAR) return null
  return { a: ra, b: rb }
}

/** Per hunk, per line of `hunk.lines`: the code cell's HTML, or null (a `\` line, or a row past `maxRows`). */
export function highlightDiff(hunks: Hunk[], lang: string | undefined, maxRows = MAX_ROWS): (string | null)[][] {
  let rows = 0
  return hunks.map(h => {
    const oldIdx: number[] = [], newIdx: number[] = []
    const oldT: string[] = [], newT: string[] = []
    const within: boolean[] = []
    h.lines.forEach((l, i) => {
      const c = l[0]
      if (c === '\\') { within.push(false); return }
      within.push(rows++ < maxRows)
      if (!within[i]) return
      if (c !== '+') { oldIdx.push(i); oldT.push(l.slice(1)) }
      if (c !== '-') { newIdx.push(i); newT.push(l.slice(1)) }
    })
    const out: (string | null)[] = h.lines.map(() => null)
    const oldH = highlightSide(oldT, lang), newH = highlightSide(newT, lang)
    const ranges = new Map<number, [number, number][]>()
    // pairs: a run of removed lines and the run of added lines after it, in order up to the shorter run
    for (let i = 0; i < h.lines.length;) {
      if (h.lines[i]![0] !== '-') { i++; continue }
      const del: number[] = [], add: number[] = []
      while (i < h.lines.length && (h.lines[i]![0] === '-' || h.lines[i]![0] === '\\')) { if (h.lines[i]![0] === '-') del.push(i); i++ }
      while (i < h.lines.length && (h.lines[i]![0] === '+' || h.lines[i]![0] === '\\')) { if (h.lines[i]![0] === '+') add.push(i); i++ }
      for (let k = 0; k < Math.min(del.length, add.length); k++) {
        const w = wordRanges(h.lines[del[k]!]!.slice(1), h.lines[add[k]!]!.slice(1))
        if (w) { ranges.set(del[k]!, w.a); ranges.set(add[k]!, w.b) }
      }
    }
    // a context line takes the new side's tokens; a removed line the old side's
    newIdx.forEach((li, k) => { out[li] = newH[k]! })
    oldIdx.forEach((li, k) => { if (h.lines[li]![0] === '-') out[li] = oldH[k]! })
    for (const [li, r] of ranges) if (out[li] !== null && r.length) out[li] = markRanges(out[li]!, r)
    return h.lines.map((_, i) => (within[i] ? out[i]! : null))
  })
}
