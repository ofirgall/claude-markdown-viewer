// Cursor mode across turns that are not rendered: gg, G, motions over the edge, an interrupted motion, and a long selection's held
// turns with their limit (cursor-copy-annotate 3.5).
import { test, expect, type Page } from './test'
import { manyTurns } from './fixtures/big'
import { atBottom, open, setup, settle, teardown, type Ctx } from './list-helpers'
import { at, box, clipboard, mode, press, type } from './cursor-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] })

/** the turn the cursor is in, 0 without a cursor */
const turn = (page: Page) => page.evaluate(() => {
  const b = document.querySelector('.cursor-box')?.getBoundingClientRect()
  if (!b) return 0
  return Number(document.elementFromPoint(b.left + 1, b.top + b.height / 2)?.closest<HTMLElement>('section.turn')?.dataset.n ?? 0)
})
const mountedOf = (page: Page) => page.evaluate(() => (window as any).__list.ctrl.mountedTurns() as number[])
const follow = (page: Page) => page.getByTestId('follow-btn').evaluate(b => b.classList.contains('active'))

test('gg goes to the first turn\'s prompt and G to the end of the newest, over 300 turns', async ({ page }) => {
  await open(page, c, manyTurns(300))
  await expect.poll(() => atBottom(page)).toBe(true)
  await settle(page, 600)
  await page.keyboard.press('v')
  await expect(box(page)).toBeVisible()
  await type(page, 'gg')
  await expect.poll(() => turn(page), { timeout: 10_000 }).toBe(1)
  await expect.poll(() => at(page)).toBe('question 1')
  expect(await follow(page)).toBe(false)
  await type(page, 'G')
  await expect.poll(() => turn(page), { timeout: 10_000 }).toBe(300)
  await expect.poll(() => at(page)).toContain('A second paragraph for turn 300')
  // 5G is turn 5
  await type(page, '5G')
  await expect.poll(() => turn(page), { timeout: 10_000 }).toBe(5)
})

test('motions cross into turns that are not rendered, by rows, words and counts', async ({ page }) => {
  await open(page, c, manyTurns(300), '#turn-150')
  await settle(page, 600)
  await page.keyboard.press('v')
  await expect.poll(() => turn(page)).toBeGreaterThan(148)
  const start = await turn(page)
  // 3 lines a turn: 120 rows down is 40 turns, far past what was mounted
  await type(page, '120j')
  await expect.poll(() => turn(page), { timeout: 20_000 }).toBeGreaterThan(start + 35)
  await type(page, '60k')
  await expect.poll(() => turn(page), { timeout: 20_000 }).toBeLessThan(start + 25)
  const mid = await turn(page)
  for (let i = 0; i < 90; i++) await page.keyboard.press('w')
  await expect.poll(() => turn(page), { timeout: 20_000 }).toBeGreaterThan(mid + 3)
})

test('a newer key drops a motion that is still on its way', async ({ page }) => {
  await open(page, c, manyTurns(300))
  await expect.poll(() => atBottom(page)).toBe(true)
  await settle(page, 600)
  await page.keyboard.press('v')
  await type(page, 'gg')
  await type(page, 'G')
  await settle(page, 2500)
  await expect.poll(() => turn(page), { timeout: 10_000 }).toBe(300)
})

test('a selection holds its turns, at most 30, and lets them go', async ({ page }) => {
  await open(page, c, manyTurns(200), '#turn-1')
  await settle(page, 600)
  await page.keyboard.press('v')
  await type(page, 'gg')
  await expect.poll(() => turn(page)).toBe(1)
  await type(page, 'V')
  await type(page, 'G')
  await expect(page.getByTestId('cursor-notice')).toHaveText('A selection holds at most 30 turns', { timeout: 20_000 })
  await expect.poll(() => turn(page), { timeout: 20_000 }).toBe(30)
  const held = await mountedOf(page)
  for (let n = 1; n <= 30; n++) expect(held).toContain(n)
  // and it stops growing
  await type(page, 'j')
  await settle(page, 600)
  expect(await turn(page)).toBe(30)
  await expect(mode(page)).toHaveText('Visual line')
  // the far end scrolled away: the first turns stay while selected
  await page.mouse.move(600, 400)
  await page.mouse.wheel(0, 30_000)
  await settle(page, 800)
  expect(await mountedOf(page)).toContain(1)
  await type(page, 'y')
  await expect.poll(() => clipboard(page)).toContain('question 30')
  const text = await clipboard(page)
  expect(text.startsWith('question 1\n\nAnswer 1.')).toBe(true)
  expect(text).toContain('question 17')
  expect(text).not.toContain('question 31')
  // released: scrolled far off again, the first turn goes
  await page.mouse.wheel(0, 30_000)
  await expect.poll(async () => (await mountedOf(page)).includes(10)).toBe(false)
  await press(page, 'Escape')
})

test('yG copies to the end, within the limit', async ({ page }) => {
  await open(page, c, manyTurns(60), '#turn-40')
  await settle(page, 600)
  await page.keyboard.press('v')
  await type(page, 'yG')
  await expect.poll(() => clipboard(page), { timeout: 20_000 }).toContain('question 60')
})
