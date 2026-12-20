// The review's entry points in the conversation (change-review 10.1, 10.3, 10.4): the turn summary built from what the
// page holds, the files panel and file view, the header's ± button, and the protocol gate on all of them.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { asst, META, Pusher, tool, user } from './fixtures'
import { pushAll } from './fixtures/big'
import { editCall, lines, writeCall } from '../src/daemon/changes-fixtures'
import type { SessionMessage } from '../src/shared/messages'
import { reviewEl } from './review-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/cr-ui2'
const SESSION = 'entry-1'
const prose = (k: number) => asst(Array.from({ length: 8 }, (_, i) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(12)).join('\n\n'))

// turn 3: a.ts +10 −5 (five lines rewritten as ten), b.md +2 −2, new.ts created with 30 lines: 3 files, +42 −7 in three edits
const A0 = lines(20, 'a')
const A1 = A0.replace('a 5\na 6\na 7\na 8\na 9\n', lines(10, 'A'))
const B0 = lines(10, 'b')
const B1 = B0.replace('b 3\n', 'b three\n').replace('b 7\n', 'b seven\n')
const NEW = lines(30, 'n')

async function entrySession(page: Page, o: { minor0?: boolean; notServed?: boolean; hash?: string } = {}) {
  const ws = path.join(c.dirs.base, 'ws')
  fs.mkdirSync(path.join(ws, 'docs'), { recursive: true })
  const file = (n: string) => path.join(ws, n)
  fs.writeFileSync(file('docs/b.md'), B1)
  const m: SessionMessage[] = []
  for (let t = 1; t <= 6; t++) {
    m.push(user(`Prompt of turn ${t}`))
    if (t === 3) m.push(asst('Editing three files.', editCall('e3a', file('src/a.ts'), A0, A1), editCall('e3b', file('docs/b.md'), B0, B1), writeCall('w3n', file('src/new.ts'), null, NEW)), prose(t))
    else if (t === 6) m.push(asst('Live answer.'))
    else m.push(prose(t))
  }
  const p = new Pusher(c.d, SESSION)
  await pushAll(p, m, 40, { meta: { ...META, workspace: ws } })
  const urls: string[] = []
  page.on('request', r => urls.push(new URL(r.url()).pathname))
  if (o.minor0) {
    // a daemon from before the change routes: the same index with an older protocol minor
    await page.route(/\/api\/s\/[^/]+\/index(\?|$)/, async route => {
      const r = await route.fetch()
      const j = await r.json()
      await route.fulfill({ response: r, json: { ...j, protocol: { ...j.protocol, minor: 0 } } })
    })
  }
  if (o.notServed) await page.route(/\/api\/s\/[^/]+\/(changes|git)(\/|\?)/, route => route.fulfill({ status: 404, body: 'not found' }))
  await page.goto(c.d.url(SESSION, o.hash ?? ''))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  return { p, ws, file, urls }
}
const summary = (page: Page, n: number) => page.locator(`section.turn[data-n="${n}"] [data-testid="turn-changes"]`)

test('a turn that edited three files ends with "3 files changed +42 −7" and its paths, with nothing fetched for it', async ({ page }) => {
  const s = await entrySession(page, { hash: '#turn-3' })
  const sum = summary(page, 3)
  await expect(sum.getByTestId('tc-summary')).toHaveText('3 files changed +42 −7')
  await expect(sum.getByTestId('tc-open')).toHaveAccessibleName(/3 files changed, 42 lines added and 7 removed in 3 edits/)
  await expect(sum.getByTestId('tc-path')).toHaveText(['src/a.ts', 'docs/b.md', 'src/new.ts'])
  // turns without edits have none
  await expect(page.locator('section.turn[data-n="2"] [data-testid="turn-changes"]')).toHaveCount(0)
  await settle(page, 500)
  expect(s.urls.filter(u => /\/(changes|blob|git)\b/.test(u))).toEqual([])
  await sum.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${SHOTS}/turn-summary.png` })
})

test('the summary opens the turn\'s review, and a path opens it on that file', async ({ page }) => {
  const s = await entrySession(page, { hash: '#turn-3' })
  await summary(page, 3).getByTestId('tc-open').click()
  await expect(reviewEl(page)).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 3')
  await expect(page.getByTestId('rv-li')).toHaveCount(3)
  await page.keyboard.press('Escape')
  await expect(reviewEl(page)).toBeHidden()
  await summary(page, 3).getByTestId('tc-path').nth(2).click()
  await expect(reviewEl(page)).toBeVisible()
  await expect(page.locator(`.rv-li[data-path="${s.file('src/new.ts')}"]`)).toHaveAttribute('aria-current', 'true')
  await expect(page.locator(`section.rv-file[data-path="${s.file('src/new.ts')}"] tr.dl`).first()).toBeVisible()
  await settle(page, 1200)
  const top = await page.locator(`section.rv-file[data-path="${s.file('src/new.ts')}"]`).evaluate(e => e.getBoundingClientRect().top)
  const bar = await page.getByTestId('rv-bar').evaluate(e => e.getBoundingClientRect().bottom)
  expect(Math.abs(top - bar)).toBeLessThanOrEqual(2)
})

test('the live turn\'s summary updates in place and the reader\'s place is kept', async ({ page }) => {
  const s = await entrySession(page)
  await page.waitForFunction(() => { const e = document.scrollingElement!; return e.scrollHeight - e.clientHeight - e.scrollTop <= 2 })
  await s.p.append([asst('Editing.', editCall('e6a', s.file('src/a.ts'), A1, A1.replace('a 1\n', 'a one\n')))])
  const sum = summary(page, 6)
  await expect(sum.getByTestId('tc-summary')).toHaveText('1 file changed +1 −1', { timeout: 5000 })
  // the reader scrolls up a little (follow off) so turn 6's prompt is in view; a second edit lands in the live turn
  await page.mouse.move(640, 400)
  await page.mouse.wheel(0, -260)
  await settle(page, 500)
  const prompt = page.locator('section.turn[data-n="6"] [data-testid="user-prompt"]')
  const before = await prompt.evaluate(e => e.getBoundingClientRect().top)
  const sumH = await sum.evaluate(e => e.getBoundingClientRect().height)
  await s.p.append([asst('More.', editCall('e6b', s.file('docs/b.md'), B1, B1 + 'b 11\n'))])
  await expect(sum.getByTestId('tc-summary')).toHaveText('2 files changed +2 −1', { timeout: 5000 })
  await settle(page, 400)
  expect(Math.abs((await prompt.evaluate(e => e.getBoundingClientRect().top)) - before)).toBeLessThanOrEqual(1)
  // one block of fixed structure: at most a wrapped line taller
  expect(Math.abs((await sum.evaluate(e => e.getBoundingClientRect().height)) - sumH)).toBeLessThanOrEqual(30)
})

test('the files panel: a source file opens its diff, Diff per row, "Review changes", and the header\'s ± button', async ({ page }) => {
  const s = await entrySession(page, { hash: '#turn-3' })
  await page.getByTestId('files-btn').click()
  const items = page.getByTestId('files-item')
  await expect(items).toHaveCount(3)
  await expect(page.getByTestId('files-panel')).not.toContainText('not Markdown')
  // a TypeScript file opens the review of its turn, with its diff in view
  await items.nth(0).click()
  await expect(reviewEl(page)).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 3')
  await expect(page.locator(`.rv-li[data-path="${s.file('src/a.ts')}"]`)).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('Escape')
  // the Markdown file's Diff button opens its diff; the row itself opens it rendered
  await page.getByTestId('files-diff').nth(1).click()
  await expect(page.locator(`.rv-li[data-path="${s.file('docs/b.md')}"]`)).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('Escape')
  // the all-turns list: the file's change over the session
  await page.getByTestId('files-all').click()
  await page.getByTestId('files-diff').first().click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
  await expect(page.locator(`section.rv-file[data-path="${s.file('src/a.ts')}"] [data-testid="rv-byturn-btn"]`)).toHaveText([/Turn 3/])
  await page.keyboard.press('Escape')
  await page.getByTestId('files-review').click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
  await page.keyboard.press('Escape')
  // the header's button: "Review changes (c)", the last scope used
  const btn = page.getByTestId('review-btn')
  await expect(btn).toHaveAttribute('title', 'Review changes (c)')
  await btn.click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
})

test('a Markdown file opens rendered and switches to its diff and back', async ({ page }) => {
  const s = await entrySession(page, { hash: '#turn-3' })
  await page.getByTestId('files-btn').click()
  await page.getByTestId('files-item').nth(1).click()
  await expect(page.getByTestId('file-view')).toBeVisible()
  await expect(page.getByTestId('file-doc')).toContainText('b three')
  const len = await page.evaluate(() => history.length)
  await page.getByTestId('fv-diff').click()
  await expect(reviewEl(page)).toBeVisible()
  await expect(page.getByTestId('file-view')).toBeHidden()
  await expect(page.locator(`section.rv-file[data-path="${s.file('docs/b.md')}"] .diff-table`).first()).toContainText('b three')
  await page.getByTestId('rv-rendered').click()
  await expect(reviewEl(page)).toBeHidden()
  await expect(page.getByTestId('file-view')).toBeVisible()
  await expect(page.getByTestId('file-doc')).toContainText('b three')
  expect(await page.evaluate(() => history.length)).toBe(len) // one entry over the conversation throughout
  await page.goBack()
  await expect(page.getByTestId('file-view')).toBeHidden()
  await expect(reviewEl(page)).toBeHidden()
})

test('an older daemon (protocol minor 0): no summary, counts, button or key, and edit calls open as before', async ({ page }) => {
  const s = await entrySession(page, { minor0: true, hash: '#turn-3' })
  await expect(page.locator('section.turn[data-n="3"] [data-testid="tool-group"]')).toBeVisible()
  await settle(page, 400)
  await expect(page.getByTestId('turn-changes')).toHaveCount(0)
  await expect(page.getByTestId('tg-counts')).toHaveCount(0)
  await expect(page.getByTestId('review-btn')).toHaveCount(0)
  await page.locator('section.turn[data-n="3"] [data-testid="tool-group"] > summary').click()
  await expect(page.getByTestId('call-counts')).toHaveCount(0)
  await page.locator('[data-call="e3a"] > summary').click()
  await expect(page.locator('[data-call="e3a"] [data-testid="call-input"]')).toBeVisible()
  await expect(page.getByTestId('inline-diff')).toHaveCount(0)
  await page.getByTestId('files-btn').click()
  await expect(page.getByTestId('files-diff')).toHaveCount(0)
  await expect(page.getByTestId('files-review')).toHaveCount(0)
  await page.locator('body').click({ position: { x: 5, y: 400 } })
  await page.keyboard.press('Escape')
  await page.keyboard.press('c')
  await settle(page, 300)
  await expect(reviewEl(page)).toBeHidden()
  expect(s.urls.filter(u => /\/(changes|git)\b/.test(u))).toEqual([])
})

test('a host that does not forward the change routes: the review says so and the conversation is unaffected', async ({ page }) => {
  await entrySession(page, { notServed: true, hash: '#turn-3' })
  await summary(page, 3).getByTestId('tc-open').click()
  await expect(page.getByTestId('rv-unavailable')).toContainText('not available through this app version')
  for (const sc of ['rv-scope-session', 'rv-scope-head', 'rv-scope-branch']) {
    await page.getByTestId(sc).click()
    await expect(page.getByTestId('rv-unavailable')).toContainText('not available through this app version')
  }
  await page.getByTestId('review-back').click()
  await expect(reviewEl(page)).toBeHidden()
  await expect(page.locator('section.turn[data-n="3"] .assistant-msg').first()).toContainText('Editing three files.')
})
