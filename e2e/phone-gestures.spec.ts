// Touch on the phone layout (mobile-viewer 6.2): swipe between turns, code that scrolls on its own, full-screen diagrams.
import { test, expect, type Page } from './test'
import { openPhone, pinch, setup, swipe, teardown, type Ctx } from './phone-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const goTo = async (page: Page, n: number) => {
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(n - 1).tap()
  await expect.poll(() => cur(page)).toBe(n)
  await page.waitForTimeout(500)
}
/** a point on plain text of the turn on screen (not in code, a table or a diagram) */
const textPoint = (page: Page) => page.evaluate(() => {
  const ps = [...document.querySelectorAll<HTMLElement>('#content .assistant-msg p')]
  const p = ps.find(e => { const r = e.getBoundingClientRect(); return r.top > 150 && r.bottom < innerHeight - 100 && r.height > 60 })!
  const r = p.getBoundingClientRect()
  return { x: r.left + 40, y: r.top + r.height / 2 }
})

test('a swipe changes the turn: right goes to the previous, left to the next', async ({ page }) => {
  await openPhone(page, c)
  await goTo(page, 5)
  let p = await textPoint(page)
  await swipe(page, p, { x: p.x + 220, y: p.y + 6 })
  await expect.poll(() => cur(page)).toBe(4)
  await page.waitForTimeout(500)
  p = await textPoint(page)
  await swipe(page, p, { x: p.x - 220, y: p.y - 4 })
  await expect.poll(() => cur(page)).toBe(5)
  // a mostly vertical drag is a scroll, not a swipe
  await page.waitForTimeout(500)
  p = await textPoint(page)
  await swipe(page, p, { x: p.x + 80, y: p.y - 200 })
  await page.waitForTimeout(400)
  expect(await cur(page)).toBe(5)
})

test('a swipe that starts inside an overflowing code block scrolls the code and keeps the turn', async ({ page }) => {
  await openPhone(page, c)
  await goTo(page, 5)
  const pre = page.locator('section.turn[data-n="5"] .md .code-wrap pre').first()
  await pre.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const r = (await pre.boundingBox())!
  expect(await pre.evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true)
  await page.waitForTimeout(300)
  const before = await cur(page)
  await swipe(page, { x: r.x + r.width - 80, y: r.y + r.height / 2 }, { x: r.x + 20, y: r.y + r.height / 2 })
  await page.waitForTimeout(400)
  expect(await pre.evaluate(e => e.scrollLeft)).toBeGreaterThan(20)
  expect(await cur(page)).toBe(before)
  // also from the code block's copy button, which sits on top of it
  const y = await page.evaluate(() => window.scrollY)
  const cb = (await pre.locator('xpath=..').locator('.copy-btn').boundingBox())!
  await swipe(page, { x: cb.x + cb.width / 2, y: cb.y + cb.height / 2 }, { x: 40, y: cb.y + cb.height / 2 })
  await page.waitForTimeout(400)
  expect(await cur(page)).toBe(before)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(2)
})

test('a tap opens a diagram full screen; pinch zooms, a drag pans, a swipe steps to the turn\'s next diagram, and closing keeps the scroll position', async ({ page }) => {
  await openPhone(page, c, { diagrams: true })
  await goTo(page, 3)
  const inline = page.locator('section.turn[data-n="3"] .mermaid-block.mmd-pz').first()
  await expect(inline).toBeVisible({ timeout: 15000 })
  await inline.scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  const y0 = await page.evaluate(() => window.scrollY)
  const b = (await inline.boundingBox())!
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  const full = page.locator('.mmd-overlay .mmd-full')
  await expect(full).toBeVisible()
  await expect(page.getByTestId('mmd-count')).toContainText('Diagram 1 / 2')
  const pct = () => full.locator('.mmd-pct').innerText()
  const stage = full.locator('.mmd-stage')
  const tf = () => stage.evaluate(e => (e as HTMLElement).style.transform)
  expect(await pct()).toBe('100%')
  // pinch out around the middle of the screen
  await pinch(page, { x: 175, y: 420 }, { x: 215, y: 420 }, { x: 115, y: 420 }, { x: 275, y: 420 })
  await expect.poll(async () => parseInt(await pct())).toBeGreaterThan(150)
  // a drag pans
  const t1 = await tf()
  await swipe(page, { x: 200, y: 400 }, { x: 150, y: 450 })
  await expect.poll(tf).not.toBe(t1)
  // reset, then swipe left: the next diagram
  await full.getByRole('button', { name: '⟲' }).tap()
  expect(await pct()).toBe('100%')
  await swipe(page, { x: 300, y: 420 }, { x: 60, y: 430 })
  await expect(page.getByTestId('mmd-count')).toContainText('Diagram 2 / 2')
  // and right: back to the first
  await swipe(page, { x: 60, y: 420 }, { x: 300, y: 425 })
  await expect(page.getByTestId('mmd-count')).toContainText('Diagram 1 / 2')
  await full.getByRole('button', { name: '✕' }).tap()
  await expect(page.locator('.mmd-overlay')).toHaveCount(0)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y0)).toBeLessThan(2)
  expect(await cur(page)).toBe(3)
})
