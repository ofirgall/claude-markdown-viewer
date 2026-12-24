// The review's keys (change-review 9.6): `c` from the conversation, the review owning its keys while open, and the toggles.
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { bigGitStub, fileSections, openOn, reviewEl, reviewSession, stubGit } from './review-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const cur = (page: Page) => page.evaluate(() => document.documentElement.dataset.currentTurn)
const currentFile = (page: Page) => page.locator('.rv-li.current').getAttribute('data-path')
/** px between a file's header and the bar's bottom */
const offsetOf = (page: Page, path: string) => page.evaluate(p => {
  const bar = document.querySelector('.rv-bar')!.getBoundingClientRect().bottom
  return document.querySelector(`section.rv-file[data-path="${p}"]`)!.getBoundingClientRect().top - bar
}, path)

test('c opens the working tree the first time, then the last scope; Esc returns focus to the opener', async ({ page }) => {
  await reviewSession(page, c)
  const g = bigGitStub(3)
  await stubGit(page, g)
  await page.getByTestId('follow-btn').focus()
  await page.keyboard.press('c')
  await expect(reviewEl(page)).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Working tree')
  await page.keyboard.press('Escape')
  await expect(reviewEl(page)).toBeHidden()
  await expect(page.getByTestId('follow-btn')).toBeFocused()
  await openOn(page, 's')
  await page.keyboard.press('Escape')
  await page.locator('body').press('c')
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
})

test('l/h and arrows move between files and leave the conversation\'s turn alone; ] crosses into the next file', async ({ page }) => {
  await reviewSession(page, c, { hash: '#turn-6' })
  const g = bigGitStub(8)
  await stubGit(page, g)
  await expect.poll(() => cur(page)).toBe('6')
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-li')).toHaveCount(8)
  await expect.poll(() => currentFile(page)).toBe('src/mod001.ts')
  await page.keyboard.press('l')
  await expect.poll(() => currentFile(page)).toBe('src/mod002.ts')
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => currentFile(page)).toBe('src/mod003.ts')
  await settle(page, 800)
  expect(Math.abs(await offsetOf(page, 'src/mod003.ts'))).toBeLessThanOrEqual(2)
  await page.keyboard.press('h')
  await expect.poll(() => currentFile(page)).toBe('src/mod002.ts')
  expect(await cur(page)).toBe('6')
  // ]: the hunks of the current file, then the first hunk of the next one under its header
  await settle(page, 800)
  const hunks = async (p: string) => page.locator(`section.rv-file[data-path="${p}"] .diff-hunk-head`).count()
  const n2 = await hunks('src/mod002.ts')
  // from the file's header: its first hunk, ..., its last hunk, then the next file's first
  for (let i = 0; i < n2; i++) { await page.keyboard.press(']'); await settle(page, 150) }
  await expect.poll(() => currentFile(page)).toBe('src/mod002.ts')
  await page.keyboard.press(']')
  await expect.poll(() => currentFile(page)).toBe('src/mod003.ts')
  const headUnder = await page.evaluate(() => {
    const s = document.querySelector('section.rv-file[data-path="src/mod003.ts"]')!
    return s.querySelector('.diff-hunk-head')!.getBoundingClientRect().top - s.querySelector('.rv-fhead')!.getBoundingClientRect().bottom
  })
  expect(Math.abs(headUnder)).toBeLessThanOrEqual(2)
  await page.keyboard.press('[')
  await settle(page, 300)
  expect(await cur(page)).toBe('6')
  // j/k/G/g scroll the review, not the page
  const y = await page.evaluate(() => scrollY)
  await page.keyboard.press('G')
  await expect.poll(() => reviewEl(page).evaluate(e => e.scrollTop)).toBeGreaterThan(300)
  await page.keyboard.press('g')
  await expect.poll(() => reviewEl(page).evaluate(e => e.scrollTop)).toBe(0)
  await page.keyboard.press('j')
  await expect.poll(() => reviewEl(page).evaluate(e => e.scrollTop)).toBeGreaterThan(0)
  expect(await page.evaluate(() => scrollY)).toBe(y)
})

test('] into a collapsed file opens it and fetches its hunks', async ({ page }) => {
  await reviewSession(page, c)
  const g = bigGitStub(3)
  await stubGit(page, g)
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-li')).toHaveCount(3)
  await page.keyboard.press('l')
  await page.keyboard.press('x') // collapse the second file
  await expect(fileSections(page).nth(1)).toHaveClass(/collapsed/)
  await page.keyboard.press('g')
  await settle(page, 300)
  for (let i = 0; i < 4; i++) { await page.keyboard.press(']'); await settle(page, 200) }
  await expect(fileSections(page).nth(1)).not.toHaveClass(/collapsed/)
  await expect(fileSections(page).nth(1).locator('.diff-hunk-head').first()).toBeVisible()
})

test('toggles: s split, x collapse, e all, m viewed, t list, b base, r refresh, w width', async ({ page }) => {
  await reviewSession(page, c)
  const g = bigGitStub(4)
  await stubGit(page, g)
  await page.evaluate(() => { (window as any).__notReloaded = true })
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-li')).toHaveCount(4)
  await expect(fileSections(page).first().locator('tr.dl').first()).toBeVisible()
  await page.keyboard.press('s')
  await expect(fileSections(page).first().locator('table.split').first()).toBeVisible()
  await page.keyboard.press('s')
  await expect(fileSections(page).first().locator('table.unified').first()).toBeVisible()
  // x: the current file collapses and the next follows it
  await page.keyboard.press('x')
  await expect(fileSections(page).nth(0)).toHaveClass(/collapsed/)
  await page.keyboard.press('x')
  await expect(fileSections(page).nth(0)).not.toHaveClass(/collapsed/)
  await page.keyboard.press('e')
  await expect(page.locator('section.rv-file.collapsed')).toHaveCount(4)
  await page.keyboard.press('e')
  await expect(page.locator('section.rv-file.collapsed')).toHaveCount(0)
  await page.keyboard.press('v') // no longer marks
  await expect(page.getByTestId('rv-viewed-count')).toContainText('0 of 4 viewed')
  await expect(page.getByTestId('rv-viewed').first()).not.toBeChecked()
  await expect(page.locator('label.rv-viewed').first()).toHaveAttribute('title', 'Mark viewed (m)')
  // v started the cursor (cursor-copy-annotate): leave it, so the review's keys are back
  await page.keyboard.press('Escape')
  await page.keyboard.press('m')
  await expect(page.getByTestId('rv-viewed-count')).toContainText('1 of 4 viewed')
  await page.keyboard.press('t')
  await expect(page.locator('.rv-side')).toHaveCount(0)
  await page.keyboard.press('t')
  await expect(page.locator('.rv-side')).toHaveCount(1)
  const summaries = () => g.requests.filter(r => r.startsWith('summary')).length
  const n = summaries()
  await page.keyboard.press('r')
  await expect.poll(summaries).toBe(n + 1)
  expect(await page.evaluate(() => (window as any).__notReloaded)).toBe(true)
  await page.keyboard.press('b')
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Branch')
  await page.keyboard.press('b')
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Working tree')
  const w = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--w'))
  await page.keyboard.press('w')
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--w'))).not.toBe(w)
  // keys yield to text fields and modifier keys
  await page.keyboard.press('Control+l')
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Working tree')
})

test('the scroll keys as the README lists them: j k d u Space Shift+Space g G, and ← for the previous file', async ({ page }) => {
  await reviewSession(page, c)
  const g = bigGitStub(40)
  await stubGit(page, g)
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-li')).toHaveCount(40)
  const y = () => reviewEl(page).evaluate(e => e.scrollTop)
  const moved = async (key: string, sign: 1 | -1) => {
    const a = await y()
    await page.keyboard.press(key)
    await expect.poll(async () => Math.sign((await y()) - a), { message: key }).toBe(sign)
    await settle(page, 100)
  }
  await moved('j', 1); await moved('d', 1); await moved('Space', 1)
  await moved('k', -1); await moved('u', -1); await moved('Shift+Space', -1)
  await page.keyboard.press('G')
  await expect.poll(y).toBeGreaterThan(1000)
  await page.keyboard.press('g')
  await expect.poll(y).toBe(0)
  await page.keyboard.press('l')
  await expect.poll(() => currentFile(page)).toBe('src/mod002.ts')
  await page.keyboard.press('ArrowLeft')
  await expect.poll(() => currentFile(page)).toBe('src/mod001.ts')
})
