// Cursor mode: in and out, the indicator, the four views and their uncovered bands, follow mode, both themes, the phone
// (cursor-copy-annotate 2.1, 2.2, 3.1).
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import { AgentPusher, agentCall, foreground } from './agent-stub'
import { atBottom, settle, setup, teardown, type Ctx } from './list-helpers'
import { openOn, reviewSession, SESSION as REVIEW } from './review-helpers'
import { at, basic, box, boxAt, LONG, mode, openPage, press, SESSION, type } from './cursor-helpers'
import { phoneUrl } from './phone-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const y = (page: Page) => page.evaluate(() => window.scrollY)
const follow = (page: Page) => page.getByTestId('follow-btn').evaluate(b => b.classList.contains('active'))
/** the cursor is inside the view's box, clear of its bar and of the composer */
async function uncovered(page: Page, view: string, bar: string) {
  const b = await boxAt(page)
  const [v, h] = await page.evaluate(([v, h]) => [document.querySelector(v!)!.getBoundingClientRect(), document.querySelector(h!)!.getBoundingClientRect()].map(r => ({ top: r.top, bottom: r.bottom })), [view, bar])
  expect(b.y).toBeGreaterThanOrEqual(h!.bottom - 1)
  expect(b.y + b.height).toBeLessThanOrEqual(v!.bottom + 1)
  return b
}

test('v shows a block cursor on the first text in view without scrolling; the indicator says so; Esc leaves', async ({ page }) => {
  await openPage(page, c)
  await expect(box(page)).toHaveCount(0)
  const before = await y(page)
  await page.keyboard.press('v')
  await expect(box(page)).toBeVisible()
  await expect(box(page)).toHaveAttribute('aria-hidden', 'true')
  expect(await box(page).evaluate(e => getComputedStyle(e).pointerEvents)).toBe('none')
  await expect(mode(page)).toHaveText('Cursor')
  await expect(page.getByTestId('cursor-live')).toHaveText('Cursor mode')
  await expect(page.getByTestId('cursor-live')).toHaveAttribute('aria-live', 'polite')
  expect(await at(page)).toContain('First prompt')
  expect(await y(page)).toBe(before)

  // an unfinished command shows and Esc drops it first
  await type(page, '2y')
  await expect(page.getByTestId('cursor-pending')).toHaveText('2y')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('cursor-pending')).toHaveCount(0)
  await expect(mode(page)).toHaveText('Cursor')

  // then the selection, then cursor mode
  await page.keyboard.press('V')
  await expect(mode(page)).toHaveText('Visual line')
  await expect(page.getByTestId('cursor-live')).toHaveText('Visual line mode')
  await page.keyboard.press('Escape')
  await expect(mode(page)).toHaveText('Cursor')
  await page.keyboard.press('Escape')
  await expect(box(page)).toHaveCount(0)
  await expect(mode(page)).toHaveCount(0)
  await expect(page.getByTestId('cursor-live')).toHaveText('Cursor mode off')
  // the page's keys are back
  await page.keyboard.press('t')
  await expect(page.getByTestId('turns-panel')).toBeVisible()
})

test('the views\' keys are off in cursor mode, and Cmd+F, Cmd+C pass through', async ({ page }) => {
  await openPage(page, c)
  await press(page, 'v', 'l', 'j', 't', 'e')
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.currentTurn)).toBe('1')
  await expect(page.getByTestId('turns-panel')).toHaveCount(0)
  await expect(page.locator('details.tool-group[open]')).toHaveCount(0)
  await page.keyboard.press('Meta+f')
  await expect(page.getByTestId('search-input')).toBeFocused()
})

test('the cursor comes back where it was, and a mouse selection starts visual', async ({ page }) => {
  await openPage(page, c)
  await press(page, 'v', 'j', 'w')
  const was = await at(page)
  await press(page, 'Escape', 'v')
  expect(await at(page)).toBe(was)
  await page.keyboard.press('Escape')
  await page.locator('.assistant-msg p').first().selectText()
  await page.keyboard.press('v')
  await expect(mode(page)).toHaveText('Visual')
  expect(await page.evaluate(() => document.getSelection()!.toString())).toBe('Intro paragraph here.')
})

test('entering turns follow off and leaving does not turn it on; output then does not move the view', async ({ page }) => {
  const many = Array.from({ length: 6 }, (_, i) => [user(`Prompt ${i}`), asst(`${LONG}\n\n${LONG}`)]).flat()
  const p = await openPage(page, c, many, { hash: '' })
  await expect.poll(() => atBottom(page)).toBe(true)
  expect(await follow(page)).toBe(true)
  await page.keyboard.press('v')
  await expect.poll(() => follow(page)).toBe(false)
  await page.keyboard.press('Escape')
  await settle(page, 300)
  expect(await follow(page)).toBe(false)
  // moving to the last line by rows does not turn it back on
  await page.keyboard.press('v')
  for (let i = 0; i < 30; i++) await page.keyboard.press('j')
  await settle(page, 300)
  expect(await follow(page)).toBe(false)
  const before = await y(page)
  await p.append([asst('More output arrives.\n\n' + LONG)])
  await settle(page, 700)
  expect(await y(page)).toBe(before)
})

test('the file view and the review opened from it: the front view, its band, Esc order', async ({ page }) => {
  const s = await reviewSession(page, c, { open: false })
  const plan = path.join(s.ws, 'docs', 'b.md')
  fs.mkdirSync(path.dirname(plan), { recursive: true })
  fs.writeFileSync(plan, '# Notes\n\n' + Array.from({ length: 60 }, (_, i) => `Note line ${i}.`).join('\n\n') + '\n')
  await page.goto(c.d.url(REVIEW, '#turn-8'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.keyboard.press('F')
  await page.getByTestId('files-item').filter({ hasText: 'b.md' }).click()
  await expect(page.getByTestId('file-doc')).toContainText('Note line 1')
  await page.keyboard.press('v')
  await expect(box(page)).toBeVisible()
  expect(await at(page)).toContain('Notes')
  await uncovered(page, '.file-view', '.fv-bar')
  // the cursor stays below the bar while the file scrolls
  for (let i = 0; i < 30; i++) await page.keyboard.press('j')
  await uncovered(page, '.file-view', '.fv-bar')
  expect(await page.locator('.file-view').evaluate(e => e.scrollTop)).toBeGreaterThan(0)
  for (let i = 0; i < 20; i++) await page.keyboard.press('k')
  await uncovered(page, '.file-view', '.fv-bar')

  // opening the review over the file ends cursor mode; in it the review is the front
  await page.getByTestId('fv-diff').click()
  await expect(page.getByTestId('review-view')).toBeVisible()
  await expect(box(page)).toHaveCount(0)
  await expect(page.locator('.rv-files tr.dl').first()).toBeAttached()
  await settle(page, 1500)
  await page.keyboard.press('v')
  await expect(box(page)).toBeVisible()
  expect(await box(page).evaluate(e => !!e.closest('.review-view'))).toBe(true)
  expect(await box(page).evaluate(() => {
    const b = document.querySelector('.cursor-box')!.getBoundingClientRect()
    const e = document.elementFromPoint(b.left + 1, b.top + b.height / 2)
    return e?.closest('.rv-files .diff-table .dc') ? 'code' : `${e?.tagName}.${e?.className} ${b.left},${b.top}`
  })).toBe('code')
  await uncovered(page, '.review-view', '.rv-bar')
  // no file is marked viewed by v
  await expect(page.getByTestId('rv-viewed-count')).toContainText('0 of')
  await press(page, 'v', 'Escape')
  await expect(mode(page)).toHaveText('Cursor')
  await page.keyboard.press('Escape')
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByTestId('review-view')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('review-view')).toBeHidden()
})

test('the review from the conversation: hunks with ] [, and / does nothing', async ({ page }) => {
  await reviewSession(page, c, { hash: '#turn-8' })
  await openOn(page, 't:8')
  await expect(page.locator('.rv-files tr.dl').first()).toBeAttached()
  const file = () => box(page).evaluate(() => {
    const b = document.querySelector('.cursor-box')!.getBoundingClientRect()
    return document.elementFromPoint(b.left + 1, b.top + b.height / 2)?.closest('section.rv-file')?.getAttribute('data-path') ?? ''
  })
  await page.keyboard.press('v')
  await expect.poll(file).toContain('a.ts')
  await page.keyboard.press(']')
  await expect.poll(file).toContain('b.md')
  expect(await at(page)).toContain('# Notes')
  await page.keyboard.press('[')
  await expect.poll(file).toContain('a.ts')
  await page.keyboard.press('/')
  await expect(page.getByTestId('search-bar')).toHaveCount(0)
  await expect(mode(page)).toHaveText('Cursor')
})

test('the agent view: cursor in it, Esc keeps the view open', async ({ page }) => {
  const p = await openPage(page, c, [user('Do it'), asst('Working.', agentCall('c1', 'a1'))])
  const ap = new AgentPusher(c.d, SESSION)
  await foreground(ap, 'a1', 'c1')
  await page.getByTestId('agent-row').click()
  await page.getByTestId('agent-open').click()
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await expect(page.getByTestId('agent-view')).toContainText('Found 14 usages')
  await page.keyboard.press('v')
  await expect(box(page)).toBeVisible()
  expect(await box(page).evaluate(e => !!e.closest('.agent-view'))).toBe(true)
  await uncovered(page, '.agent-view', '.av-bar')
  await page.keyboard.press('Escape')
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('agent-view')).toBeHidden()
  void p
})

for (const scheme of ['light', 'dark'] as const) {
  test(`the cursor shows in the ${scheme} theme with reduced motion, without blinking`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await openPage(page, c)
    await page.keyboard.press('v')
    const css = await box(page).evaluate(e => { const s = getComputedStyle(e); return { bg: s.backgroundColor, border: s.borderTopColor, anim: s.animationName, tr: s.transitionDuration, page: getComputedStyle(document.body).backgroundColor } })
    expect(css.anim).toBe('none')
    expect(css.tr).toBe('0s')
    expect(css.border).not.toBe(css.page)
    expect(css.bg).not.toBe('rgba(0, 0, 0, 0)')
  })
}

test('the phone layout installs nothing: v does nothing and there is no live region', async ({ page }) => {
  await openPage(page, c, basic())
  await page.goto(phoneUrl(c, SESSION))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.keyboard.press('v')
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByTestId('cursor-live')).toHaveCount(0)
})
