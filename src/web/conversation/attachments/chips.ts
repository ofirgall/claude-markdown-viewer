// Image chips in a prompt's text (terminal-prompt-images D9): each `[Image #N]` whose image the turn lists is wrapped in a
// focusable span. The marker's characters stay as they are, so copying, search and note anchors read the same text.

const MARKER = /\[Image #(\d+)\]/g
/** a marker in code or a link stays text; so does one already in a chip */
const SKIP = 'code, pre, a, button, svg, .mermaid-block, .img-chip'

export interface Marker { start: number; end: number; mark: number }

export function findMarkers(text: string, has: (mark: number) => boolean): Marker[] {
  const out: Marker[] = []
  for (const m of text.matchAll(MARKER)) {
    const mark = Number(m[1])
    if (has(mark)) out.push({ start: m.index, end: m.index + m[0].length, mark })
  }
  return out
}

/** `images`: marker number to attachment id. Idempotent; a chip whose image is gone turns back into text. */
export function chipImages(root: Element, images: ReadonlyMap<number, string>): void {
  const doc = root.ownerDocument
  for (const c of root.querySelectorAll<HTMLElement>('.img-chip')) {
    const id = images.get(Number(c.dataset.mark))
    if (id === undefined) {
      const parent = c.parentNode!
      c.replaceWith(...c.childNodes)
      parent.normalize()
    } else if (c.dataset.chipId !== id) c.dataset.chipId = id
  }
  if (!images.size) return
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */)
  const texts: Text[] = []
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    if (n.data.includes('[Image #') && !n.parentElement?.closest(SKIP)) texts.push(n)
  }
  for (const node of texts) {
    // back to front: the offsets before a split stay valid
    for (const m of findMarkers(node.data, k => images.has(k)).reverse()) {
      if (m.end < node.length) node.splitText(m.end)
      const text = m.start ? node.splitText(m.start) : node
      const chip = doc.createElement('span')
      chip.className = 'img-chip'
      // a span, not a button: cursor mode, notes and search leave form controls out of the text (D9)
      chip.setAttribute('role', 'button')
      chip.setAttribute('tabindex', '0')
      chip.setAttribute('aria-label', `Image ${m.mark}, open`)
      chip.dataset.testid = 'img-chip'
      chip.dataset.mark = String(m.mark)
      chip.dataset.chipId = images.get(m.mark)!
      text.replaceWith(chip)
      chip.append(text)
    }
  }
}
