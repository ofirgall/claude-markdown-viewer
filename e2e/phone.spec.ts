// The phone layout's shell (mobile-viewer 6.1): compact header, turns drawer, files and search sheets, the follow pill.
import path from 'node:path'
import { test, expect } from './test'
import { hOverflow, openPhone, setup, teardown, type Ctx } from './phone-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

test('fills a 390 px screen with no horizontal page scroll, wide code and tables scrolling on their own', async ({ page }) => {
  await openPhone(page, c, { ws: path.join(c.dirs.base, 'ws') })
  await page.waitForTimeout(500)
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  // compact header: title, branch and PR chips, no desktop-only controls
  const head = page.getByTestId('header')
  await expect(head).toContainText('Fixture conversation')
  await expect(head.locator('.meta-branch')).toContainText('feature/header-test')
  await expect(head.locator('.meta-pr')).toContainText('#42')
  await expect(page.getByTestId('width-btn')).toHaveCount(0)
  expect((await head.boundingBox())!.height).toBeLessThan(100)
  // the wide code block scrolls inside itself
  const code = page.locator('.md .code-wrap pre').first()
  await expect(code).toBeAttached()
  expect(await code.evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true)
  expect(await code.evaluate(e => e.getBoundingClientRect().right)).toBeLessThanOrEqual(390)
  // the content uses the width
  const col = (await page.locator('#content').boundingBox())!
  expect(col.width).toBeGreaterThan(380)
})

test('the desktop page stays desktop on a narrow window', async ({ page }) => {
  const { SESSION } = await import('./phone-helpers')
  const { Pusher, META, asst, user } = await import('./fixtures')
  await new Pusher(c.d, SESSION).push([user('hi'), asst('hello')], { meta: META })
  await page.goto(c.d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await expect(page.getByTestId('width-btn')).toBeAttached()
  await expect(page.locator('.phone-header')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.classList.contains('layout-phone'))).toBe(false)
})

test('the turns drawer opens from the header, closes by its backdrop or by choosing a turn', async ({ page }) => {
  await openPhone(page, c)
  const drawer = page.getByTestId('turns-panel')
  await expect(drawer).toHaveCount(0)
  await page.getByTestId('turns-btn').tap()
  await expect(drawer).toBeVisible()
  const b = (await drawer.boundingBox())!
  expect(b.x).toBe(0)
  expect(b.width).toBeLessThanOrEqual(340)
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  await page.getByTestId('sheet-backdrop').tap({ position: { x: 380, y: 400 } })
  await expect(drawer).toHaveCount(0)
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(4).tap()
  await expect(drawer).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))).toBe(5)
})

test('the files sheet opens from the header; a Markdown file opens rendered and Back returns to the conversation where it was', async ({ page }) => {
  await openPhone(page, c, { ws: path.join(c.dirs.base, 'ws') })
  const sheet = page.getByTestId('files-panel')
  await expect(sheet).not.toHaveClass(/open/)
  await page.getByTestId('files-btn').tap()
  await expect(sheet).toHaveClass(/open/)
  await expect(sheet).toBeVisible()
  const b = (await sheet.boundingBox())!
  expect(b.x).toBe(0)
  expect(b.width).toBe(390)
  await page.getByTestId('sheet-backdrop').tap({ position: { x: 200, y: 100 } })
  await expect(sheet).not.toHaveClass(/open/)
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(1).tap()
  await expect.poll(() => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))).toBe(2)
  await page.waitForTimeout(400)
  const y = await page.evaluate(() => window.scrollY)
  await page.getByTestId('files-btn').tap()
  await page.getByTestId('files-all').tap()
  await page.getByTestId('files-item').first().tap()
  await expect(page.getByTestId('file-view')).toBeVisible()
  await expect(page.getByTestId('file-doc')).toContainText('First version.')
  await expect(sheet).not.toHaveClass(/open/)
  await page.getByTestId('file-back').tap()
  await expect(page.getByTestId('file-view')).toBeHidden()
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(2)
})

test('search opens as a sheet from the header and closes', async ({ page }) => {
  await openPhone(page, c)
  await expect(page.getByTestId('search-bar')).toHaveCount(0)
  await page.getByTestId('search-btn').tap()
  const bar = page.getByTestId('search-bar')
  await expect(bar).toBeVisible()
  const b = (await bar.boundingBox())!
  expect(b.x).toBe(0)
  expect(b.width).toBe(390)
  await page.getByTestId('search-input').fill('turn 3')
  await expect(page.getByTestId('search-count')).toContainText('/')
  await page.getByTestId('search-close').tap()
  await expect(bar).toHaveCount(0)
})

test('the follow pill shows when follow is off and tapping it returns to the end', async ({ page }) => {
  const p = await openPhone(page, c)
  const pill = page.getByTestId('new-pill')
  await expect(pill).not.toHaveClass(/shown/)
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(1).tap() // going to a turn turns follow off
  await expect(pill).toHaveClass(/shown/)
  await expect(pill).toContainText('Follow')
  const { asst } = await import('./fixtures')
  await p.append([asst('A new message while away.')])
  await expect(pill).toContainText('1 new')
  await pill.tap()
  await expect(pill).not.toHaveClass(/shown/)
  await expect.poll(() => page.evaluate(() => { const e = document.scrollingElement!; return e.scrollHeight - e.clientHeight - e.scrollTop })).toBeLessThanOrEqual(2)
  await page.getByTestId('more-btn').tap()
  await expect(page.getByTestId('more-menu')).toBeVisible()
  await page.getByTestId('tools-btn').tap()
  await expect(page.getByTestId('more-menu')).toHaveCount(0)
})
