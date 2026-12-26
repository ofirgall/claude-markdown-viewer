import { describe, expect, it } from 'vitest'
import { MARGIN, MAX_H, MAX_W, previewBox } from './place'

const VW = 1280, VH = 800
const at = (left: number, top: number) => ({ left, top, right: left + 80, bottom: top + 20 })
const inside = (b: { left: number; top: number; w: number; h: number }, vw = VW, vh = VH) => {
  expect(b.left).toBeGreaterThanOrEqual(MARGIN)
  expect(b.top).toBeGreaterThanOrEqual(MARGIN)
  expect(b.left + b.w).toBeLessThanOrEqual(vw - MARGIN)
  expect(b.top + b.h).toBeLessThanOrEqual(vh - MARGIN)
}
const overlaps = (b: { top: number; h: number }, a: { top: number; bottom: number }) => b.top < a.bottom && b.top + b.h > a.top
const BIG = { w: 2000, h: 1500 }

describe('previewBox', () => {
  it('goes below an element near the top and limits a big image to 480 by 360', () => {
    const a = at(500, 40)
    const b = previewBox(a, BIG, VW, VH)
    expect([b.w, b.h]).toEqual([MAX_W + 2, MAX_H + 2])
    expect(b.top).toBe(a.bottom + 8)
    expect(b.left).toBe(500 + 40 - (MAX_W + 2) / 2)
    inside(b)
  })
  it.each([['left', 0, 300], ['right', VW - 80, 300], ['top', 500, 0], ['bottom', 500, VH - 20], ['bottom right', VW - 80, VH - 20]])('stays in the window at the %s edge', (_, x, y) => {
    const a = at(x, y)
    const b = previewBox(a, BIG, VW, VH)
    inside(b)
    expect(overlaps(b, a)).toBe(false)
  })
  it('goes above when there is no room below', () => {
    const a = at(500, 700)
    expect(previewBox(a, BIG, VW, VH).top).toBeLessThan(a.top)
  })
  it('never enlarges a tiny image', () => {
    const b = previewBox(at(500, 40), { w: 20, h: 10 }, VW, VH)
    expect([b.w, b.h]).toEqual([22, 12])
  })
  it('keeps the shape, and fits a window smaller than the limit', () => {
    const a = at(100, 90)
    const b = previewBox(a, BIG, 320, 240)
    inside(b, 320, 240)
    expect(overlaps(b, a)).toBe(false)
    expect((b.w - 2) / (b.h - 2)).toBeCloseTo(BIG.w / BIG.h, 1)
  })
  it('is the size limit while loading', () => {
    expect(previewBox(at(500, 40), null, VW, VH)).toMatchObject({ w: MAX_W + 2, h: MAX_H + 2 })
    inside(previewBox(at(10, 10), null, 320, 480), 320, 480)
  })
})
