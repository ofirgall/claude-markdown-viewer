// Quick copy and cursor mode together (cursor-copy-annotate 4.1, 4.3, 4.4): labels after `y` in cursor mode, what closes them,
// a text that has to be fetched first (also in WebKit, run with --project=webkit), and a hunk cut at the row limit.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { at, box, clickText, mode, openPage, press, selected, type } from './cursor-helpers'
import { openOn, reviewSession } from './review-helpers'
import { writeCall } from '../src/daemon/changes-fixtures'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 900 } })

const label = (page: Page) => page.getByTestId('label')
const notice = (page: Page) => page.getByTestId('cursor-notice')
/** only Chromium lets a test read the clipboard */
const readable = (browserName: string) => browserName === 'chromium'
const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText())
/** the letters of the label nearest the start of the element */
const lettersOn = (page: Page, selector: string) => page.evaluate(sel => {
  const t = document.querySelector(sel)!.getBoundingClientRect()
  const all = [...document.querySelectorAll<HTMLElement>('[data-testid=label]')]
  const far = (l: Element) => { const r = l.getBoundingClientRect(); return Math.abs(r.left + 4 - t.left) + Math.abs(r.top + r.height / 2 - (t.top + 10)) * 3 }
  return all.sort((a, b) => far(a) - far(b))[0]!.textContent!
}, selector)

test('after y in cursor mode, yy, yiw, y2w, yf( and yM work with labels showing; a label copies and the cursor stays', async ({ page, context }) => {
  test.skip(test.info().project.name !== 'chromium', 'reads the clipboard by permission')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openPage(page, c)
  await settle(page, 600)
  await page.keyboard.press('v')
  const yank = async (on: string, keys: string, want: string | RegExp) => {
    await clickText(page, '.assistant-msg pre', on)
    await press(page, 'y')
    await expect(label(page).first()).toBeVisible()
    await type(page, keys)
    await expect(label(page)).toHaveCount(0)
    await expect(notice(page)).toHaveText('Copied')
    await (typeof want === 'string' ? expect.poll(() => clipboard(page)).toBe(want) : expect.poll(() => clipboard(page)).toMatch(want))
    await expect(mode(page)).toHaveText('Cursor')
    await page.evaluate(() => navigator.clipboard.writeText(''))
  }
  await yank('greet', 'y', 'function greet(name: string) {')
  await yank('greet', 'iw', 'greet')
  await yank('function', '2w', 'function greet')
  await yank('greet', 'f(', 'greet(')
  await yank('function', 'M', /function greet/)

  // Esc drops the labels and the pending y: the next `w` moves
  await clickText(page, '.assistant-msg pre', 'function')
  await press(page, 'y', 'Escape')
  await expect(label(page)).toHaveCount(0)
  await expect(page.getByTestId('cursor-pending')).toHaveCount(0)
  const was = await at(page)
  await press(page, 'w')
  expect(await at(page)).not.toBe(was)
  await expect(mode(page)).toHaveText('Cursor')

  // a label: the thing is copied, the cursor does not move
  const here = await at(page)
  await press(page, 'y')
  const letters = await lettersOn(page, '.assistant-msg pre')
  await type(page, letters)
  await expect(label(page)).toHaveCount(0)
  await expect(notice(page)).toHaveText('Copied code')
  await expect.poll(() => clipboard(page)).toContain('function greet')
  expect(await at(page)).toBe(here)
  await expect(box(page)).toBeVisible()
  // and the pending y went with it
  await press(page, 'w')
  expect(await at(page)).not.toBe(here)
})

test('in page mode Enter, v and a held y only take the labels down or type nothing; selected text is copied as it is', async ({ page, context }) => {
  test.skip(test.info().project.name !== 'chromium', 'reads the clipboard by permission')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openPage(page, c)
  await settle(page, 600)
  for (const key of ['Enter', 'v', 't']) {
    await press(page, 'y')
    await expect(label(page).first()).toBeVisible()
    await press(page, key)
    // `t` may begin a label: a second time it is none
    if (await label(page).count()) await press(page, '1')
    await expect(label(page)).toHaveCount(0)
    await expect(box(page)).toHaveCount(0)
    await expect(page.getByTestId('turns-panel')).toHaveCount(0)
  }
  await press(page, 'y')
  const n = await label(page).count()
  await page.keyboard.down('y')
  await page.keyboard.down('y')
  await page.keyboard.up('y')
  // one `y` narrowed or picked at most once: the repeat did nothing
  expect([0, n]).toContain(await label(page).count())
  await press(page, 'Escape')
  await page.evaluate(() => getSelection()!.selectAllChildren(document.querySelector('.assistant-msg p')!))
  await press(page, 'y')
  await expect(label(page)).toHaveCount(0)
  await expect(notice(page)).toHaveText('Copied')
  expect(await clipboard(page)).toBe('Intro paragraph here.')
  expect(await selected(page)).toBe('Intro paragraph here.')
})

test('nothing to copy says so and the keys stay the page’s', async ({ page }) => {
  await openPage(page, c, [user('q'), asst('A.')])
  await page.addStyleTag({ content: '.user-prompt, .assistant-msg { visibility: hidden }' })
  await press(page, 'y')
  await expect(notice(page)).toHaveText('Nothing to copy')
  await press(page, 't')
  await expect(page.getByTestId('turns-panel')).toBeVisible()
})

const COMMAND = `echo ${'a-very-long-argument '.repeat(12)}end`

/** note where `write` is called from, and keep what it was given */
const watchWrites = (page: Page) => page.evaluate(() => {
  const w = window as any
  w.__writes = []
  const real = navigator.clipboard.write.bind(navigator.clipboard)
  navigator.clipboard.write = items => { w.__writes.push(window.event?.type ?? 'later'); return real(items) }
})
async function shortened(page: Page) {
  await openPage(page, c, [user('q'), asst('Running.', tool('t1', 'Bash', { command: COMMAND }, 'ok'))])
  await page.getByTestId('tool-group').locator('summary').first().click()
  await expect(page.getByTestId('tool-call')).not.toContainText('end')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await settle(page, 500)
  await watchWrites(page)
  await press(page, 'y')
  await expect(label(page).first()).toBeVisible()
  return lettersOn(page, '.tool-call > summary')
}

test('a shortened command is copied whole, the write starting inside the key event', async ({ page, context, browserName }) => {
  if (readable(browserName)) await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const letters = await shortened(page)
  // slow enough that a write after the wait would have lost its key press
  await page.route('**/blob/**', async r => { await new Promise(done => setTimeout(done, 1500)); await r.continue() })
  await type(page, letters)
  await expect(notice(page)).toHaveText('Copied tool call')
  expect(await page.evaluate(() => (window as any).__writes)).toEqual(['keydown'])
  if (readable(browserName)) expect(await clipboard(page)).toBe(COMMAND)
  else {
    // WebKit: read it back the way a reader would, by pasting
    await page.evaluate(() => { const t = document.createElement('textarea'); t.id = 'paste'; document.body.appendChild(t); t.focus() })
    await page.keyboard.press('ControlOrMeta+v')
    await expect(page.locator('#paste')).toHaveValue(COMMAND)
  }
})

test('a command that cannot be fetched is not copied, and the page says so', async ({ page, context, browserName }) => {
  if (readable(browserName)) await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const letters = await shortened(page)
  if (readable(browserName)) await page.evaluate(() => navigator.clipboard.writeText('as before'))
  await page.route('**/blob/**', r => r.fulfill({ status: 500, body: 'no' }))
  await type(page, letters)
  await expect(notice(page)).toHaveText('Could not copy')
  await expect(label(page)).toHaveCount(0)
  if (readable(browserName)) expect(await clipboard(page)).toBe('as before')
})

test('a hunk cut at the row limit has a label that copies all of its new lines', async ({ page, context }) => {
  test.skip(test.info().project.name !== 'chromium', 'reads the clipboard by permission')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const lines = Array.from({ length: 2000 }, (_, i) => `export const row${i} = ${i}`)
  const big = path.join(c.dirs.base, 'ws', 'big.ts')
  await reviewSession(page, c, { extra: [user('big'), asst('Big.', writeCall('big1', big, null, lines.join('\n') + '\n'))] })
  await openOn(page, 's', 'big.ts')
  const file = page.locator('[data-testid=rv-file][data-path$="big.ts"]')
  // a generated or big file starts collapsed
  await expect(async () => {
    if (await file.evaluate(e => e.classList.contains('collapsed'))) await file.getByTestId('rv-collapse').click()
    await file.scrollIntoViewIfNeeded()
    await expect(file.getByTestId('diff-more')).toBeAttached({ timeout: 3000 })
  }).toPass({ timeout: 15_000 })
  await file.getByTestId('hunk-btn').scrollIntoViewIfNeeded()
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await settle(page, 600)
  await press(page, 'y')
  await type(page, await lettersOn(page, '[data-testid=rv-file][data-path$="big.ts"] .diff-hunk-head > .diff-hunk-btn'))
  await expect(notice(page)).toHaveText('Copied new lines')
  expect(await clipboard(page)).toBe(lines.join('\n') + '\n')
})
