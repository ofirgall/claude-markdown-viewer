// The review for assistive technology and the keyboard (change-review 12.3, U14): names and roles in the accessibility
// tree, and a keyboard-only run that opens the review, collapses a file, copies a path and returns focus to the opener.
import { test, expect, type Page } from './test'
import { setup, teardown, type Ctx } from './list-helpers'
import { openOn, reviewEl, reviewSession } from './review-helpers'

let c: Ctx
test.beforeEach(async ({ context }) => { c = await setup(); await context.grantPermissions(['clipboard-read', 'clipboard-write']) })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const active = (page: Page) => page.evaluate(() => {
  const a = document.activeElement as HTMLElement | null
  return a?.dataset.testid ?? a?.getAttribute('aria-label') ?? a?.tagName ?? ''
})
/** Tab until the focused element matches `testid` (at most `max` presses); fails when it never does. */
async function tabTo(page: Page, testid: string, max = 80) {
  for (let i = 0; i < max; i++) {
    if ((await active(page)) === testid) return
    await page.keyboard.press('Tab')
  }
  throw new Error(`focus never reached ${testid}`)
}

test('the accessibility tree names the file list, each file with its path, status and counts, and a removed line as removed', async ({ page }) => {
  const s = await reviewSession(page, c)
  await openOn(page, 't:2', s.file('src/a.ts'))
  await expect(page.locator(`section.rv-file[data-path="${s.file('src/a.ts')}"] tr.dl`).first()).toBeVisible()
  const snap = await reviewEl(page).ariaSnapshot()
  expect(snap).toContain('navigation "Changed files"')
  expect(snap).toContain('region "src/a.ts, modified, 3 added, 2 removed"')
  expect(snap).toContain('region "src/new.ts, added, 12 added, 0 removed"')
  expect(snap).toMatch(/button "src\/a\.ts, modified, 3 added, 2 removed"/) // the list's row, status in words
  expect(snap).toMatch(/cell "− removed, line 10: export const value10/)
  expect(snap).toMatch(/cell "\+ added, line 10: export const valueTen/)
  expect(snap).toMatch(/button "Collapse src\/a\.ts"/)
  expect(snap).toMatch(/button "Copy the path src\/a\.ts"/)
  expect(snap).toMatch(/checkbox "Viewed src\/a\.ts"/)
  // the counts and lines are told apart without colour: signs in the text and the generated content
  await expect(page.locator(`section.rv-file[data-path="${s.file('src/a.ts')}"] [data-testid="rv-counts"]`)).toHaveText('+3 −2')
  expect(await page.locator(`section.rv-file[data-path="${s.file('src/a.ts')}"] .dc[data-s="-"]`).first().evaluate(e => getComputedStyle(e, '::before').content)).toBe('"−"')
})

test('keyboard only: open from the header, tab through a file header in order, collapse it, copy its path, and return to the opener', async ({ page }) => {
  const s = await reviewSession(page, c)
  await page.locator('body').click({ position: { x: 5, y: 400 } })
  await tabTo(page, 'review-btn')
  await page.keyboard.press('Enter')
  await expect(reviewEl(page)).toBeVisible()
  await expect(page.getByTestId('rv-title')).toBeFocused()
  // to the session scope, by keyboard
  await tabTo(page, 'rv-scope-session')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
  const sec = page.locator(`section.rv-file[data-path="${s.file('src/a.ts')}"]`)
  await expect(sec.getByTestId('rv-view-net')).toBeVisible()
  // the file header: collapse, copy path, viewed and the view switch, in that order, each with a name and a visible focus
  await tabTo(page, 'rv-collapse')
  await expect(sec.getByTestId('rv-collapse')).toBeFocused()
  const order: string[] = []
  for (let i = 0; i < 5; i++) {
    const a = await page.evaluate(() => {
      const e = document.activeElement as HTMLElement
      return { id: e.dataset.testid ?? '', name: e.getAttribute('aria-label') ?? e.textContent?.trim() ?? '', outline: getComputedStyle(e).outlineStyle }
    })
    expect(a.name, a.id).not.toBe('')
    expect(a.outline, a.id).not.toBe('none')
    order.push(a.id)
    await page.keyboard.press('Tab')
  }
  expect(order).toEqual(['rv-collapse', 'rv-copy-path', 'rv-viewed', 'rv-view-net', 'rv-view-edits'])
  // back to the collapse button: Enter collapses the file
  for (let i = 0; i < 5; i++) await page.keyboard.press('Shift+Tab')
  await expect(sec.getByTestId('rv-collapse')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(sec).toHaveClass(/collapsed/)
  await expect(sec.getByTestId('rv-collapse')).toHaveAttribute('aria-expanded', 'false')
  // copy path, confirmed in place
  await page.keyboard.press('Tab')
  await expect(sec.getByTestId('rv-copy-path')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(sec.getByTestId('rv-copy-path')).toHaveText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('src/a.ts')
  // Esc returns, with focus on the button that opened the review
  await page.keyboard.press('Escape')
  await expect(reviewEl(page)).toBeHidden()
  await expect(page.getByTestId('review-btn')).toBeFocused()
})
