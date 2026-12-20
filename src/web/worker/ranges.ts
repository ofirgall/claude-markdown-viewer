// Word marks merged into highlighted HTML (change-review U8): wrap text ranges in `<mark class="wd">` across highlight.js'
// token spans. A mark never straddles a tag: it is closed before each tag inside it and opened again after, so every
// fragment stays balanced HTML. Offsets count text characters (an entity such as `&lt;` is one).

/** Sorted, merged, non-empty ranges. */
export function normalizeRanges(ranges: readonly (readonly [number, number])[]): [number, number][] {
  const rs = ranges.filter(([a, b]) => b > a).map(([a, b]) => [a, b] as [number, number]).sort((x, y) => x[0] - y[0])
  const out: [number, number][] = []
  for (const r of rs) {
    const last = out.at(-1)
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else out.push(r)
  }
  return out
}

export function markRanges(html: string, ranges: readonly (readonly [number, number])[], open = '<mark class="wd">', close = '</mark>'): string {
  const rs = normalizeRanges(ranges)
  if (!rs.length) return html
  let out = ''
  let pos = 0
  let ri = 0
  let inMark = false
  let i = 0
  while (i < html.length) {
    const c = html[i]!
    if (c === '<') {
      const j = html.indexOf('>', i)
      const tag = html.slice(i, j < 0 ? html.length : j + 1)
      out += inMark ? close + tag + open : tag
      i += tag.length
      continue
    }
    while (ri < rs.length && pos >= rs[ri]![1]) ri++
    if (!inMark && ri < rs.length && pos >= rs[ri]![0]) { out += open; inMark = true }
    let ch = c
    if (c === '&') {
      const j = html.indexOf(';', i)
      if (j > i && j - i <= 10) ch = html.slice(i, j + 1)
    }
    out += ch
    i += ch.length
    pos++
    if (inMark && pos >= rs[ri]![1]) { out += close; inMark = false; ri++ }
  }
  if (inMark) out += close
  return out.replaceAll(open + close, '')
}
