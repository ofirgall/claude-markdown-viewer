// A right click on selected text (cursor-copy-annotate 5.7, D13): the page's menu with "Add note" and "Copy", for a mouse and
// a cursor selection, by the keyboard; the browser's menu without a selection or with Shift.
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { mode, openPage, press, selected, type } from './cursor-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 900 } })

const menu = (page: Page) => page.getByTestId('selmenu')
const field = (page: Page) => page.getByTestId('note-field')
const quote = (page: Page) => page.getByTestId('note-field-quote')
const input = (page: Page) => page.getByTestId('note-input')
const notice = (page: Page) => page.getByTestId('cursor-notice')

/** select the first paragraph of the reply with the mouse's API */
const selectIntro = (page: Page) => page.evaluate(() => getSelection()!.selectAllChildren(document.querySelector('.assistant-msg p')!))
/** the middle of what is selected now */
const selectionMiddle = (page: Page) => page.evaluate(() => {
  const r = getSelection()!.getRangeAt(0).getClientRects()[0]!
  return { x: r.left + Math.min(20, r.width / 2), y: r.top + r.height / 2 }
})
/** right-click at a point; says whether the page took the browser's menu away */
async function rightClick(page: Page, at: { x: number; y: number }, o: { shift?: boolean } = {}): Promise<boolean> {
  await page.evaluate(() => {
    const w = window as any
    w.__prevented = null
    window.addEventListener('contextmenu', e => { w.__prevented = e.defaultPrevented }, { once: true })
  })
  if (o.shift) await page.keyboard.down('Shift')
  await page.mouse.click(at.x, at.y, { button: 'right' })
  if (o.shift) await page.keyboard.up('Shift')
  return page.evaluate(() => (window as any).__prevented as boolean)
}

test('a mouse selection: the menu, Add note opens the field for it, and saving marks it', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 600)
  await selectIntro(page)
  expect(await rightClick(page, await selectionMiddle(page))).toBe(true)
  await expect(menu(page)).toBeVisible()
  await expect(page.getByTestId('selmenu-note')).toBeFocused()
  await page.getByTestId('selmenu-note').click()
  await expect(menu(page)).toHaveCount(0)
  await expect(quote(page)).toHaveText('Intro paragraph here.')
  await expect(input(page)).toBeFocused()
  await input(page).fill('from the menu')
  await input(page).press('Enter')
  await expect(field(page)).toHaveCount(0)
  await expect(page.getByTestId('note-mark')).toHaveText(['1'])
})

test('by the keyboard: arrows and Enter copy; Esc closes and keeps the selection; the page keys come back', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'reads the clipboard by permission')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openPage(page, c)
  await settle(page, 600)
  await selectIntro(page)
  await rightClick(page, await selectionMiddle(page))
  await expect(menu(page)).toBeVisible()
  await press(page, 'ArrowDown')
  await expect(page.getByTestId('selmenu-copy')).toBeFocused()
  await press(page, 'Enter')
  await expect(menu(page)).toHaveCount(0)
  await expect(notice(page)).toHaveText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Intro paragraph here.')

  await rightClick(page, await selectionMiddle(page))
  await expect(menu(page)).toBeVisible()
  // the menu has the keys: `j` does not move the page, Esc does not reach the conversation
  await press(page, 'j')
  await press(page, 'Escape')
  await expect(menu(page)).toHaveCount(0)
  await expect(field(page)).toHaveCount(0)
  expect(await selected(page)).toBe('Intro paragraph here.')
  // and the page's keys are back: `a` notes the selection
  await press(page, 'a')
  await expect(quote(page)).toHaveText('Intro paragraph here.')
})

test('the browser keeps its menu without a selection and with Shift; a click or scrolling closes ours', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 600)
  const p = page.locator('.assistant-msg p').first()
  const b = (await p.boundingBox())!
  expect(await rightClick(page, { x: b.x + 10, y: b.y + b.height / 2 })).toBe(false)
  await expect(menu(page)).toHaveCount(0)

  await selectIntro(page)
  expect(await rightClick(page, await selectionMiddle(page), { shift: true })).toBe(false)
  await expect(menu(page)).toHaveCount(0)

  await selectIntro(page)
  await rightClick(page, await selectionMiddle(page))
  await expect(menu(page)).toBeVisible()
  await page.mouse.click(5, 500)
  await expect(menu(page)).toHaveCount(0)

  await selectIntro(page)
  await rightClick(page, await selectionMiddle(page))
  await expect(menu(page)).toBeVisible()
  await page.mouse.wheel(0, 200)
  await expect(menu(page)).toHaveCount(0)
})

test('a cursor selection: a in the menu opens the field, and cursor mode comes back afterwards', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 600)
  await press(page, 'v')
  await expect(mode(page)).toHaveText('Cursor')
  await type(page, 'vee')
  await expect(mode(page)).toHaveText('Visual')
  const text = await selected(page)
  expect(text.length).toBeGreaterThan(0)
  await rightClick(page, await selectionMiddle(page))
  await expect(menu(page)).toBeVisible()
  await press(page, 'a')
  await expect(quote(page)).toHaveText(text.trim())
  await press(page, 'Escape')
  await expect(field(page)).toHaveCount(0)
  await expect(mode(page)).toBeVisible()
})
