import { describe, expect, it } from 'vitest'
import { FIT, ZOOM_MAX, clampView, zoomAround } from './gestures'

const img = { w: 375, h: 250 }
const stage = { w: 375, h: 812 }

describe('clampView', () => {
  it('keeps a fitted image centred', () => {
    expect(clampView({ k: 1, x: 40, y: -30 }, img, stage)).toEqual(FIT)
  })
  it('caps the scale at 1×–5×', () => {
    expect(clampView({ k: 9, x: 0, y: 0 }, img, stage).k).toBe(ZOOM_MAX)
    expect(clampView({ k: 0.3, x: 0, y: 0 }, img, stage).k).toBe(1)
  })
  it('lets a zoomed image pan only as far as its edges', () => {
    // 2× → 750×500: 187.5 px of slack each side horizontally, none vertically (500 < 812)
    expect(clampView({ k: 2, x: 500, y: 100 }, img, stage)).toEqual({ k: 2, x: 187.5, y: 0 })
    expect(clampView({ k: 2, x: -500, y: 0 }, img, stage)).toEqual({ k: 2, x: -187.5, y: 0 })
  })
})

describe('zoomAround', () => {
  it('keeps the point under the fingers where it is', () => {
    const p = { x: 100, y: -50 }
    const v = zoomAround(FIT, 2.5, p)
    // the image point that was at p (q = p at fit) is at p again: x + k·q = p
    expect(v.x + 2.5 * p.x).toBeCloseTo(p.x)
    expect(v.y + 2.5 * p.y).toBeCloseTo(p.y)
  })
  it('follows a moving pinch centre', () => {
    const v = zoomAround({ k: 2, x: 10, y: 0 }, 3, { x: 0, y: 0 }, { x: 20, y: 5 })
    // q = (0 - 10) / 2 = -5 → x = 20 - 3·(-5) = 35
    expect(v).toEqual({ k: 3, x: 35, y: 5 })
  })
})
