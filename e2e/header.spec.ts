// The header by default: a thin strip that opens on hover without moving the page; H or the pin keeps it open.
import { test, expect, type Page } from '@playwright/test'
import { asst, user } from './fixtures'
import { manyTurns } from './fixtures/big'
import { open, settle, setup, teardown, topOf, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const barShown = (page: Page) => page.evaluate(() => {
  const r = document.querySelector('.header-bar')!.getBoundingClientRect()
  return r.bottom > 20 && Number(getComputedStyle(document.querySelector('.header-bar')!).opacity) > 0.9
})
const stripH = (page: Page) => page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().height)

test('collapsed by default; hover opens it over the page; leaving closes it', async ({ page }) => {
  await open(page, c, manyTurns(30), '#turn-10')
  expect(await stripH(page)).toBeLessThanOrEqual(12)
  await expect.poll(() => barShown(page)).toBe(false)
  // the stuck prompt sits right under the strip
  await expect.poll(() => page.evaluate(() => {
    const s = [...document.querySelectorAll<HTMLElement>('.sticky-prompt')].map(e => e.getBoundingClientRect().top).filter(t => t >= 0)
    return Math.min(...s)
  })).toBeLessThan(40)

  await settle(page, 800)
  const y0 = await page.evaluate(() => window.scrollY)
  await page.mouse.move(640, 4)
  await expect.poll(() => barShown(page)).toBe(true)
  await expect(page.getByTestId('title')).toBeVisible()
  expect(await stripH(page)).toBeLessThanOrEqual(12) // overlays: layout unchanged
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)

  // moving onto the bar's buttons keeps it open, and they work
  await page.getByTestId('theme-btn').hover()
  await settle(page, 500)
  expect(await barShown(page)).toBe(true)

  await page.mouse.move(640, 500)
  await expect.poll(() => barShown(page), { timeout: 3000 }).toBe(false)
})

test('H pins the header open, remembered across reloads; the pin button collapses it again', async ({ page }) => {
  await open(page, c, manyTurns(30))
  await page.mouse.move(640, 500)
  await page.keyboard.press('H')
  await expect.poll(() => stripH(page)).toBeGreaterThan(30)
  expect(await barShown(page)).toBe(true)
  await page.reload()
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await expect.poll(() => stripH(page)).toBeGreaterThan(30)
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--header-h'))).not.toBe('10px')
  await page.getByTestId('header-pin').click()
  await page.mouse.move(640, 500)
  await expect.poll(() => stripH(page)).toBeLessThanOrEqual(12)
  await expect.poll(() => barShown(page), { timeout: 3000 }).toBe(false)
})

test('the ± button opens the review of changes, next to the files button, from the hover-open header', async ({ page }) => {
  await open(page, c, manyTurns(6), '#turn-3')
  await page.mouse.move(640, 4)
  await expect.poll(() => barShown(page)).toBe(true)
  const btn = page.getByTestId('review-btn')
  await expect(btn).toHaveAttribute('title', 'Review changes (c)')
  await expect(btn).toHaveAccessibleName('Review changes')
  // one button in the header: just before search (after the files button when Claude edited files)
  expect(await btn.evaluate(b => b.nextElementSibling?.getAttribute('data-testid'))).toBe('search-btn')
  await btn.click()
  await expect(page.getByTestId('review-view')).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Working tree')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('review-view')).toBeHidden()
})

// ---- the stuck prompt under a collapsed header: at the very top of the screen
const table = '| a | b |\n|---|---|\n' + Array.from({ length: 60 }, (_, i) => `| ${i} | x |`).join('\n')
const talk = () => Array.from({ length: 6 }, (_, i) => [
  user(`Prompt ${i + 1}`),
  asst(Array.from({ length: 24 }, (_, k) => `Line ${k} of ${i + 1}. ` + 'lorem ipsum dolor sit amet '.repeat(16)).join('\n\n') + (i === 2 ? `\n\n${table}` : '')),
]).flat()
const bar = (page: Page, n: number) => page.evaluate(n => {
  const r = document.querySelector(`section.turn[data-n="${n}"] .sticky-prompt`)!.getBoundingClientRect()
  return { top: r.top, bottom: r.bottom }
}, n)
const stuck = (page: Page, n: number) => page.locator(`section.turn[data-n="${n}"].stuck`)
const headerBottom = (page: Page) => page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().bottom)
async function reading(page: Page, n: number) {
  await open(page, c, talk(), `#turn-${n}`)
  await page.mouse.move(640, 500)
  await settle(page, 600)
  await page.mouse.wheel(0, 700)
  await expect(stuck(page, n)).toHaveCount(1)
  await settle(page, 400)
}

test('collapsed: the stuck prompt is at the top edge of the screen, nothing of the reply above it; the header opens over it', async ({ page }) => {
  await reading(page, 2)
  expect(Math.abs((await bar(page, 2)).top)).toBeLessThanOrEqual(0.5)
  // under the header's strip, what is painted at the very top is the bar
  const under = await page.evaluate(() => {
    const at = document.querySelector('section.turn[data-n="2"] .sticky-prompt')!.getBoundingClientRect()
    return [0.2, 0.5, 0.8].map(f => document.elementsFromPoint(at.left + at.width * f, 1).filter(e => !e.closest('header'))[0]?.closest('.sticky-prompt') !== null)
  })
  expect(under).toEqual([true, true, true])
  const y0 = await page.evaluate(() => window.scrollY)
  await page.mouse.move(640, 4)
  await expect.poll(() => barShown(page)).toBe(true)
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
  expect(Math.abs((await bar(page, 2)).top)).toBeLessThanOrEqual(0.5)
})

test('H while a prompt is stuck: it moves to the header\'s bottom edge and back to the top', async ({ page }) => {
  await reading(page, 2)
  await page.keyboard.press('H')
  await expect.poll(() => headerBottom(page)).toBeGreaterThan(30)
  await expect.poll(async () => Math.abs((await bar(page, 2)).top - (await headerBottom(page)))).toBeLessThanOrEqual(1)
  await page.keyboard.press('H')
  await expect.poll(async () => Math.abs((await bar(page, 2)).top)).toBeLessThanOrEqual(0.5)
})

test('collapsed: l, Space and a click on the stuck prompt measure from the top of the screen', async ({ page }) => {
  await reading(page, 2)
  // Space: the line at the bottom of the screen lands right under the bar
  const line = (k: number) => page.evaluate(k => [...document.querySelectorAll('.assistant-msg p')].find(p => p.textContent!.startsWith(`Line ${k} of 2.`))!.getBoundingClientRect().top, k)
  await page.evaluate(d => window.scrollBy(0, d), (await line(12)) - (800 - 24))
  await settle(page, 400)
  await page.keyboard.press('Space')
  await expect.poll(async () => Math.abs((await line(12)) - (await bar(page, 2)).bottom)).toBeLessThanOrEqual(4)
  // a click goes to the turn's start, the previous turn's bar out of sight
  await page.locator('section.turn[data-n="2"] .sticky-prompt').click({ position: { x: 200, y: 30 } })
  await expect.poll(async () => Math.abs((await topOf(page, 2)) - 6)).toBeLessThanOrEqual(1)
  await expect(stuck(page, 2)).toHaveCount(0)
  expect((await bar(page, 1)).bottom).toBeLessThanOrEqual(0)
  // l goes to the next turn's start
  await page.keyboard.press('l')
  await expect.poll(async () => Math.abs((await topOf(page, 3)) - 6)).toBeLessThanOrEqual(1)
  expect((await bar(page, 2)).bottom).toBeLessThanOrEqual(0)
})

test('collapsed: the next prompt pushes the stuck one off without overlap; a table header sticks right under the bar', async ({ page }) => {
  await reading(page, 2)
  await page.evaluate(() => window.scrollBy(0, document.querySelector('section.turn[data-n="3"]')!.getBoundingClientRect().top - 30))
  await settle(page, 500)
  const b = await bar(page, 2)
  expect(b.top).toBeLessThan(0)
  expect(b.bottom).toBeGreaterThan(0)
  expect(b.bottom).toBeLessThanOrEqual((await topOf(page, 3)) + 1)
  await page.evaluate(() => window.scrollBy(0, document.querySelector('section.turn[data-n="3"] table')!.getBoundingClientRect().top + 500))
  await expect(stuck(page, 3)).toHaveCount(1)
  await settle(page, 500)
  const th = await page.evaluate(() => document.querySelector('section.turn[data-n="3"] th')!.getBoundingClientRect().top)
  expect(Math.abs(th - (await bar(page, 3)).bottom)).toBeLessThanOrEqual(1)
})
