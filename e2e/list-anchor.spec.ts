import { test, expect, type Page } from './test'
import { Pusher } from './fixtures'
import { bigSession, pushAll } from './fixtures/big'
import { headerH, SESSION, setup, settle, teardown, topOf, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

/** Open the session at `hash` while recording turn `n`'s viewport top after each layout change has been corrected by the
 * list (same frame, before paint): these are the states the reader can see. (A second ResizeObserver cannot be used: the
 * order observers are called in differs between Chromium and WebKit.) */
async function openRecording(page: Page, turns: number, hash: string, n: number, standIns: number[] = [], claimPx = 0): Promise<void> {
  const p = new Pusher(c.d, SESSION)
  await pushAll(p, bigSession(turns), 40)
  if (claimPx) {
    // an earlier visit left a height cache saying every turn is `claimPx` tall, so each render grows its stand-in by thousands
    const res = await fetch(`http://127.0.0.1:${c.d.port}/api/s/${SESSION}/index?k=${c.d.token}`)
    const idx = (await res.json()) as { turns: { n: number; rev: number }[] }
    // the content box is 832 px wide at 1280 x 800 (70% minus padding), so the width bucket is 840
    const cache = JSON.stringify(Object.fromEntries(idx.turns.map(t => [`${t.n}:${t.rev}:840`, claimPx])))
    await page.addInitScript(([key, value]) => { if (!sessionStorage.getItem(key)) sessionStorage.setItem(key, value) }, [`mdp:h:${SESSION}`, cache] as const)
  }
  await page.addInitScript(([n, standIns]) => {
    const w = window as any
    w.__tops = []
    w.__standIn = {}
    const iv = setInterval(() => {
      const el = document.querySelector(`section.turn[data-n=\"${n}\"]`)
      if (!el || !w.__list) return
      clearInterval(iv)
      for (const k of standIns) w.__standIn[k] = document.querySelector(`section.turn[data-n=\"${k}\"]`)!.getBoundingClientRect().height
      // only once the list has put the page where it opens: the layout before that is not what the reader sees
      w.__list.ctrl.onLayout(() => { if (w.__list.ctrl.started()) w.__tops.push(el.getBoundingClientRect().top) })
    }, 0)
  }, [n, standIns] as const)
  // Hold the stand-ins' bodies until the list has opened, so they always render (and grow) while the test records,
  // however fast or slow the machine is: on a slow runner they could otherwise land before the first recorded layout.
  let opened!: () => void
  const ready = new Promise<void>(r => { opened = r })
  const held = new RegExp(`/api/s/${SESSION}/t/(${standIns.join('|')})(\\?|$)`)
  await page.route(u => held.test(u.pathname + u.search), async route => { await ready; await route.continue() })
  await page.goto(c.d.url(SESSION, hash))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.waitForTimeout(150)
  opened()
}
const tops = (page: Page) => page.evaluate(() => (window as any).__tops as number[])

test('an older turn renders taller than its stand-in: the content in view stays put', async ({ page }) => {
  await openRecording(page, 16, '#turn-9', 9, [7, 8], 400)
  await settle(page, 2000)
  const want = (await headerH(page)) + 6
  const samples = await tops(page)
  const dev = Math.max(...samples.map(t => Math.abs(t - want)))
  const r = await page.evaluate(() => ({ s: (window as any).__standIn, h: [7, 8].map(n => document.querySelector(`section.turn[data-n=\"${n}\"]`)!.getBoundingClientRect().height), m: [7, 8].map(n => document.querySelector(`section.turn[data-n=\"${n}\"]`)!.dataset.mounted) }))
  console.log('turn 9 top deviation (px):', dev.toFixed(2), 'over', samples.length, 'layout changes; stand-in vs rendered height of turn 8:', Math.round(r.s[8]), Math.round(r.h[1]!))
  expect(r.m[1]).toBe('true')
  expect(r.h[1]!).toBeGreaterThan(r.s[8] + 500) // it really was a lot taller than its stand-in
  expect(samples.length).toBeGreaterThan(1)
  // The turn above grew by thousands of px; a miss of the correction would show as hundreds. What is left is sub-pixel
  // layout rounding that adds up over the several layout changes while it renders (measured under CPU load: up to 1 px
  // in Chromium, 3.5 px in WebKit, which also opens 1 px off). 5 px is what a reader cannot see on a shift this size.
  expect(dev).toBeLessThanOrEqual(5)
})

test('scrolling up through turns that render taller than their stand-ins keeps the scroll distance exact', async ({ page }) => {
  await openRecording(page, 16, '#turn-12', 12)
  await settle(page, 1000)
  const before = await topOf(page, 12)
  await page.mouse.move(640, 400)
  let moved = 0
  for (let i = 0; i < 40; i++) {
    await page.mouse.wheel(0, -250)
    moved += 250
    await page.waitForTimeout(50)
  }
  await settle(page, 800)
  const after = await topOf(page, 12)
  console.log('drift after scrolling up', (after - before - moved).toFixed(1), 'px over', moved, 'px')
  // turn 12 moved down by exactly what the wheel scrolled, however much the turns above changed height meanwhile
  // (sub-pixel rounding of many corrections may add up to a few px over 10000 px)
  expect(Math.abs(after - before - moved)).toBeLessThanOrEqual(4)
})

test('a poisoned height cache (tiny stand-ins) is corrected while the reader looks at the turn below', async ({ page }) => {
  await openRecording(page, 8, '#turn-6', 6, [], 120)
  await settle(page, 2000)
  const samples = await tops(page)
  // 8 stand-ins of 120 px are too short to scroll turn 6 to the top, so it opens lower; then turns 1-5 grow by thousands of px
  expect(samples.length).toBeGreaterThan(1)
  if (process.env.DBG) console.log(samples.map(t => t.toFixed(0)).join(' '))
  console.log('samples', samples.map(t => t.toFixed(0)).join(' '))
  const dev = Math.max(...samples.map(t => Math.abs(t - samples[0]!)))
  const grown = await page.evaluate(() => document.querySelector('section.turn[data-n="5"]')!.getBoundingClientRect().height)
  expect(grown).toBeGreaterThan(1000)
  expect(dev).toBeLessThanOrEqual(2)
})
