// Selecting and yanking in cursor mode: the native selection, y and the browser's copy giving the same text, the flash and the
// messages, the mouse, both diff layouts (cursor-copy-annotate 3.3, 3.4).
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { openOn, reviewSession } from './review-helpers'
import { at, box, clickText, clipboard, LONG, mode, openPage, press, selected, type, WIDE } from './cursor-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] })

const P = '.assistant-msg p'
const notice = (page: Page) => page.getByTestId('cursor-notice')
const wipe = (page: Page) => page.evaluate(() => navigator.clipboard.writeText('-'))
/** the browser's own copy of the selection */
async function native(page: Page): Promise<string> {
  await wipe(page)
  await page.evaluate(() => document.execCommand('copy'))
  return clipboard(page)
}
/** open, turn cursor mode on and put the cursor on `text` */
async function onText(page: Page, selector: string, text: string) {
  await openPage(page, c)
  await page.keyboard.press('v')
  await clickText(page, selector, text)
}

test('v, o, gv and the native selection over prose; y copies, flashes, confirms and ends the selection', async ({ page }) => {
  await onText(page, P, 'bravo')
  await type(page, 'v')
  await expect(mode(page)).toHaveText('Visual')
  await type(page, 'e')
  expect(await selected(page)).toBe('bravo')
  await type(page, 'w')
  expect(await selected(page)).toBe('bravo c')
  // o swaps the ends: b now grows at the start
  await type(page, 'ob')
  expect(await selected(page)).toBe('Alpha bravo c')
  expect(await native(page)).toBe('Alpha bravo c')
  await wipe(page)
  await type(page, 'y')
  await expect.poll(() => clipboard(page)).toBe('Alpha bravo c')
  await expect(notice(page)).toHaveText('Copied')
  await expect(page.getByTestId('cursor-live')).toHaveText('Copied')
  await expect(mode(page)).toHaveText('Cursor')
  expect(await selected(page)).toBe('')
  expect(await page.evaluate(() => CSS.highlights.has('cursor-yank'))).toBe(true)
  expect(await at(page)).toMatch(/^Alpha/)
  await expect.poll(() => page.evaluate(() => CSS.highlights.has('cursor-yank'))).toBe(false)
  // gv brings the last selection back
  await type(page, 'gv')
  await expect(mode(page)).toHaveText('Visual')
  expect(await selected(page)).toBe('Alpha bravo c')
  // v ends it, V switches kind
  await type(page, 'v')
  await expect(mode(page)).toHaveText('Cursor')
})

test('V takes whole text lines: a paragraph in prose, a source line in code; y and copy agree', async ({ page }) => {
  await onText(page, P, 'echo')
  await type(page, 'V')
  expect(await native(page)).toBe(LONG)
  await type(page, 'y')
  await expect.poll(() => clipboard(page)).toBe(LONG)
  // yy on a wrapped code line takes the source line
  await clickText(page, 'pre', 'wide')
  await wipe(page)
  await type(page, 'yy')
  await expect.poll(() => clipboard(page)).toBe(WIDE)
  // V j j: three whole source lines, also through the browser's copy
  await clickText(page, 'pre', 'function')
  await type(page, 'Vjj')
  const three = 'function greet(name: string) {\n  const path = "src/app.ts"\n  return call(name, [1, 2])'
  expect(await native(page)).toBe(three)
  await wipe(page)
  await type(page, 'y')
  await expect.poll(() => clipboard(page)).toBe(three)
})

test('text objects and yank motions, over prose, lists and tables', async ({ page }) => {
  await onText(page, 'pre', 'src')
  await type(page, 'yi"')
  await expect.poll(() => clipboard(page)).toBe('src/app.ts')
  await clickText(page, 'pre', 'return')
  await type(page, 'va{')
  expect(await selected(page)).toBe('{\n  const path = "src/app.ts"\n  return call(name, [1, 2])\n}')
  await press(page, 'Escape')
  await wipe(page)
  await type(page, 'yi(')
  await expect.poll(() => clipboard(page)).not.toBe('')
  await clickText(page, P, 'Intro')
  await wipe(page)
  await type(page, 'y2w')
  await expect.poll(() => clipboard(page)).toBe('Intro paragraph ')
  await type(page, 'yiw')
  await expect.poll(() => clipboard(page)).toBe('Intro')
  // no object: nothing is copied
  await wipe(page)
  await type(page, 'yi[')
  await settle(page, 200)
  expect(await clipboard(page)).toBe('-')
  await clickText(page, 'li', 'item one')
  await type(page, 'Vj')
  expect(await native(page)).toBe('item one\nitem two')
  await press(page, 'Escape')
  await clickText(page, 'td', 'a')
  await type(page, 'yy')
  await expect.poll(() => clipboard(page)).toBe('a\t1')
})

test('when the clipboard is refused the page says so and the selection stays', async ({ page }) => {
  await onText(page, P, 'bravo')
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'))
    document.execCommand = () => false
  })
  await type(page, 'vey')
  await expect(notice(page)).toHaveText('Could not copy')
  await expect(page.getByTestId('cursor-live')).toHaveText('Could not copy')
  await expect(mode(page)).toHaveText('Visual')
  expect(await selected(page)).toBe('bravo')
})

test('a click moves the cursor, a drag selects and the keys then act on it; y and a with a mouse selection outside cursor mode', async ({ page }) => {
  await onText(page, P, 'charlie')
  expect(await at(page)).toMatch(/^charlie/)
  const from = await box(page).boundingBox()
  await clickText(page, P, 'delta')
  const to = await box(page).boundingBox()
  await page.mouse.move(from!.x + 1, from!.y + from!.height / 2)
  await page.mouse.down()
  await page.mouse.move(to!.x - 4, to!.y + to!.height / 2, { steps: 5 })
  await page.mouse.up()
  await expect(mode(page)).toHaveText('Visual')
  await type(page, 'e')
  expect(await selected(page)).toBe('charlie delta')
  await press(page, 'Escape', 'Escape')
  await expect(box(page)).toHaveCount(0)
  await page.locator(P).first().selectText()
  await wipe(page)
  await page.keyboard.press('y')
  await expect.poll(() => clipboard(page)).toBe('Intro paragraph here.')
  await expect(box(page)).toHaveCount(0)
})

for (const view of ['unified', 'split'] as const) {
  test(`a ${view} diff: the cursor stays in the code, and y, V and copy give the code lines only`, async ({ page }) => {
    await page.addInitScript(v => localStorage.setItem('cp-diff-view', v), view)
    await reviewSession(page, c, { hash: '#turn-8' })
    await openOn(page, 't:8')
    await expect(page.locator('.rv-files tr.dl').first()).toBeAttached()
    await settle(page, 1500)
    await expect(page.locator('.diff-table.split').first()).toHaveCount(view === 'split' ? 1 : 0)
    await page.keyboard.press('v')
    await type(page, '0')
    await type(page, 'V2j')
    const native1 = await native(page)
    const lines = native1.split('\n')
    expect(lines.length).toBe(3)
    for (const l of lines) expect(l).toMatch(/^export const value/)
    await wipe(page)
    await type(page, 'y')
    await expect.poll(() => clipboard(page)).toBe(native1)
    // moving along a row never enters the numbers or signs
    await type(page, '0')
    for (let i = 0; i < 3; i++) await press(page, 'h')
    expect(await at(page)).toMatch(/^export/)
    await type(page, '$')
    await press(page, 'l', 'l')
    expect(await box(page).evaluate(() => {
      const b = document.querySelector('.cursor-box')!.getBoundingClientRect()
      return !!document.elementFromPoint(b.left + 1, b.top + b.height / 2)?.closest('.dt')
    })).toBe(true)
    // walking down the changed lines, the cursor stays on one side
    const side = () => page.evaluate(() => {
      const b = document.querySelector('.cursor-box')!.getBoundingClientRect()
      return document.elementFromPoint(b.left + 1, b.top + b.height / 2)?.closest('.dc')?.className ?? ''
    })
    if (view === 'split') {
      await type(page, '0')
      for (let i = 0; i < 8; i++) {
        await type(page, 'j')
        expect(await side()).toContain('dl-r')
      }
    }
  })
}
