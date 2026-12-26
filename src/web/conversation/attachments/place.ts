// Where the image preview goes (terminal-prompt-images D10): at most 480 by 360, never larger than the image, inside the
// window less a margin, above or below its element, whichever has room, then moved sideways to fit.

export const MAX_W = 480
export const MAX_H = 360
export const MARGIN = 12
const GAP = 8
/** the preview's border, both sides */
const EDGE = 2

export interface Size { w: number; h: number }
export interface Anchor { left: number; right: number; top: number; bottom: number }
export interface Box extends Size { left: number; top: number }

/** The room over and under the element. */
const rooms = (a: Anchor, vh: number) => ({ below: vh - MARGIN - a.bottom - GAP, above: a.top - GAP - MARGIN })

/** The box's size in a window of `vw` whose height allows `maxH`. `natural` null: still loading, the size limit itself. */
function sizeIn(natural: Size | null, vw: number, maxH: number): Size {
  const w = Math.max(1, Math.min(MAX_W, vw - 2 * MARGIN - EDGE))
  const h = Math.max(1, Math.min(MAX_H, maxH - EDGE))
  if (!natural) return { w: w + EDGE, h: h + EDGE }
  const k = Math.min(1, w / natural.w, h / natural.h)
  return { w: Math.max(1, Math.round(natural.w * k)) + EDGE, h: Math.max(1, Math.round(natural.h * k)) + EDGE }
}

export function placeAt(a: Anchor, s: Size, vw: number, vh: number): Box {
  const { below, above } = rooms(a, vh)
  const under = s.h <= below || (s.h > above && below >= above)
  const clamp = (v: number, max: number) => Math.round(Math.max(MARGIN, Math.min(v, max)))
  return {
    ...s,
    left: clamp((a.left + a.right - s.w) / 2, vw - MARGIN - s.w),
    top: clamp(under ? a.bottom + GAP : a.top - GAP - s.h, vh - MARGIN - s.h),
  }
}

export function previewBox(a: Anchor, natural: Size | null, vw: number, vh: number): Box {
  const { below, above } = rooms(a, vh)
  let s = sizeIn(natural, vw, vh - 2 * MARGIN)
  // neither side takes it: the larger side, and the image shrinks to it rather than cover its element
  if (s.h > below && s.h > above) s = sizeIn(natural, vw, Math.max(below, above))
  return placeAt(a, s, vw, vh)
}
