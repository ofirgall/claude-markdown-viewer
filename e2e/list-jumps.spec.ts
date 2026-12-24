// Two jumps close together: the unmount observer then reports a turn as far away and as near in one batch, and only the last
// word counts. Chromium delivers between frames when it is idle, so the test holds that observer's reports back as a busy
// page does.
import { test, expect } from './test'
import { manyTurns } from './fixtures/big'
import { atBottom, open, setup, settle, teardown, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

test('G followed at once by a jump back leaves every turn on screen mounted', async ({ page }) => {
  await page.addInitScript(() => {
    const Real = window.IntersectionObserver
    window.IntersectionObserver = class extends Real {
      constructor(cb: IntersectionObserverCallback, o?: IntersectionObserverInit) {
        let queued: IntersectionObserverEntry[] = []
        // the list's unmount observer: four screens of margin
        super(!o?.rootMargin?.startsWith('400%') ? cb : es => {
          if (!queued.length) setTimeout(() => { const all = queued; queued = []; cb(all, this) }, 300)
          queued.push(...es)
        }, o)
      }
    }
  })
  await open(page, c, manyTurns(200))
  await expect.poll(() => atBottom(page)).toBe(true)
  await page.evaluate(() => (window as any).__list.ctrl.scrollToTurn(2))
  await settle(page, 900)
  // G, and before the observer has spoken, back to turn 2
  await page.keyboard.press('G')
  await settle(page, 60)
  await page.evaluate(() => (window as any).__list.ctrl.scrollToTurn(2))
  await settle(page, 900)
  const onScreen = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('section.turn')]
    .filter(s => { const r = s.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight })
    .map(s => `${s.dataset.n}:${s.dataset.mounted}`))
  expect(onScreen.length).toBeGreaterThan(1)
  expect(onScreen.filter(s => !s.endsWith(':true'))).toEqual([])
})
