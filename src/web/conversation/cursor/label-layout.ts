// Where the labels sit so that none hides another: at the thing's start, else shifted sideways, else down. Pure.
export interface Box { left: number; top: number; width: number; height: number }

const overlaps = (a: Box, b: Box) => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height

/** Each box, in order, moved clear of those before it; `width` is the room to the right edge. */
export function layoutLabels(boxes: readonly Box[], width: number): Box[] {
  const out: Box[] = []
  for (const b of boxes) {
    const at = { ...b, left: Math.max(0, Math.min(b.left, width - b.width)) }
    for (let hit = out.find(o => overlaps(at, o)); hit; hit = out.find(o => overlaps(at, o))) {
      const right = hit.left + hit.width + 1
      if (right + at.width <= width) at.left = right
      else {
        at.left = Math.max(0, Math.min(b.left, width - b.width))
        at.top = hit.top + hit.height + 1
      }
    }
    out.push(at)
  }
  return out
}

/** The indices of the things, nearest the middle of the view first: who keeps a label when there are more things than labels. */
export const byCentre = (spots: readonly { left: number; top: number }[], x: number, y: number): number[] =>
  spots.map((s, i) => [i, (s.top - y) ** 2 + (s.left - x) ** 2 / 4] as const).sort((a, b) => a[1] - b[1]).map(([i]) => i)
