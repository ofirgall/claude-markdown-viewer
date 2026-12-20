// The header by default: a thin strip that opens on hover without moving the page; H or the pin keeps it open.
import { test, expect, type Page } from '@playwright/test'
import { manyTurns } from './fixtures/big'
import { open, settle, setup, teardown, type Ctx } from './list-helpers'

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
