// The review on the phone (change-review 11.1–11.3, 12.2's reduced motion): the list screen and the one-file screen at
// 375×812, the entry points, swipes between files, live updates and an ask arriving while reviewing.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { asst } from './fixtures'
import { socketPost } from './daemon'
import { editCall, lines } from '../src/daemon/changes-fixtures'
import { A0, A1, A2, bigGitStub, reviewEl, reviewSession, SESSION, stubGit, type GitStub } from './review-helpers'
import { swipe } from './phone-helpers'
import { structuredPatch } from 'diff'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/cr-ui2'
const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))

async function openPhoneReview(page: Page, o: { hash?: string; git?: GitStub } = {}) {
  if (o.git) await stubGit(page, o.git)
  const s = await reviewSession(page, c, { open: false })
  await page.goto(c.d.url(SESSION, o.hash ?? '').replace('?k=', '?layout=phone&k='))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  return s
}
/** The page does not scroll sideways, and every visible button of the review is at least 40 px high. */
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  const small = await reviewEl(page).evaluate(root => [...root.querySelectorAll<HTMLElement>('button')]
    .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden')
    .map(b => ({ t: b.textContent?.trim() || b.getAttribute('aria-label'), h: b.getBoundingClientRect().height }))
    .filter(b => b.h < 39.5))
  expect(small).toEqual([])
}
const listScreen = (page: Page) => page.getByTestId('rvp-list-screen')
const fileScreen = (page: Page) => page.getByTestId('rvp-file-screen')
const pos = (page: Page) => page.getByTestId('rvp-pos')
/** a point on the diff's code (not the bars) */
const codePoint = async (page: Page) => {
  const b = (await page.getByTestId('rvp-file').boundingBox())!
  return { x: b.x + b.width / 2, y: b.y + Math.min(260, b.height / 2) }
}

test('list and file screens fit 375 px with 40 px controls; list → file → back keeps the list\'s place, back again the conversation\'s', async ({ page }) => {
  const g = bigGitStub(30)
  await openPhoneReview(page, { hash: '#turn-6', git: g })
  await expect.poll(() => cur(page)).toBe(6)
  await settle(page, 500)
  const y = await page.evaluate(() => window.scrollY)
  // the header's ⋯ menu: "Review changes" (the working tree the first time)
  await page.getByTestId('more-btn').tap()
  await page.getByTestId('review-btn').tap()
  await expect(listScreen(page)).toBeVisible()
  await expect(page.getByTestId('rv-li')).toHaveCount(30)
  await expect(page.getByTestId('rv-base')).toContainText('HEAD @ a1b2c3d')
  await expect(page.locator('.composer')).toBeHidden()
  await fits(page)
  await page.screenshot({ path: `${SHOTS}/phone-list.png` })
  // down the list, into the 12th file
  await page.getByTestId('rvp-list').evaluate(e => { e.scrollTop = 420 })
  await settle(page, 200)
  const listY = await page.getByTestId('rvp-list').evaluate(e => e.scrollTop)
  expect(listY).toBeGreaterThan(300)
  await page.getByTestId('rv-li').nth(11).tap()
  await expect(fileScreen(page)).toBeVisible()
  await expect(listScreen(page)).toBeHidden()
  await expect(page.getByTestId('rvp-path')).toHaveText('src/mod012.ts')
  await expect(pos(page)).toHaveText('12 / 30')
  await expect(page.locator('[data-testid="rvp-file"] tr.dl').first()).toBeVisible()
  // both line numbers and the code are readable: two number columns and a code column with width, nothing cut sideways
  const cols = await page.locator('[data-testid="rvp-file"] tr.dl').first().evaluate(tr => [...tr.children].map(td => Math.round(td.getBoundingClientRect().width)))
  expect(cols[0]).toBeGreaterThan(20); expect(cols[1]).toBeGreaterThan(20); expect(cols[2]).toBeGreaterThan(200)
  await fits(page)
  // a hunk's menu: the copy actions as buttons, 40 px too
  await page.locator('[data-testid="rvp-file"] [data-testid="hunk-btn"]').first().tap()
  await expect(page.locator('[data-testid="rvp-file"] [data-testid="copy-patch"]').first()).toBeVisible()
  await fits(page)
  await page.screenshot({ path: `${SHOTS}/phone-file.png` })
  await page.getByTestId('rvp-back-list').tap()
  await expect(listScreen(page)).toBeVisible()
  await expect.poll(() => page.getByTestId('rvp-list').evaluate(e => e.scrollTop)).toBe(listY)
  await page.getByTestId('review-back').tap()
  await expect(reviewEl(page)).toBeHidden()
  await settle(page, 300)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThanOrEqual(2)
  expect(await cur(page)).toBe(6)
  expect(await page.evaluate(() => document.body.classList.contains('review-open'))).toBe(false)
})

test('entry points: the turn summary, a path in it, the files sheet\'s Diff and "Review changes", and an open edit call', async ({ page }) => {
  const s = await openPhoneReview(page, { hash: '#turn-2' })
  await expect.poll(() => cur(page)).toBe(2)
  const sum = page.locator('section.turn[data-n="2"] [data-testid="turn-changes"]')
  await sum.getByTestId('tc-open').tap()
  await expect(listScreen(page)).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 2')
  await page.getByTestId('review-back').tap()
  await sum.getByTestId('tc-path').nth(1).tap()
  await expect(fileScreen(page)).toBeVisible()
  await expect(page.getByTestId('rvp-path')).toHaveText('src/new.ts')
  await page.getByTestId('rvp-back-list').tap()
  await page.getByTestId('review-back').tap()
  await expect(reviewEl(page)).toBeHidden()
  // the files sheet: a row's Diff closes the sheet and shows that file
  await page.getByTestId('files-btn').tap()
  await expect(page.getByTestId('files-panel')).toHaveClass(/open/)
  await page.getByTestId('files-diff').first().tap()
  await expect(page.getByTestId('files-panel')).not.toHaveClass(/open/)
  await expect(fileScreen(page)).toBeVisible()
  await expect(page.getByTestId('rvp-path')).toHaveText('src/a.ts')
  await page.getByTestId('rvp-back-list').tap()
  await page.getByTestId('review-back').tap()
  await page.getByTestId('files-btn').tap()
  await page.getByTestId('files-review').tap()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
  await page.getByTestId('review-back').tap()
  // an open edit call: "Open in review"
  await page.locator('section.turn[data-n="2"] [data-testid="tool-group"] > summary').tap()
  await page.locator('[data-call="e2a"] > summary').tap()
  await page.locator('[data-call="e2a"] [data-testid="call-open-review"]').tap()
  await expect(fileScreen(page)).toBeVisible()
  await expect(page.getByTestId('rvp-path')).toHaveText('src/a.ts')
  expect(s.ws).toBeTruthy()
})

test('swipes step between files from their top; the last file stays; unwrapped code scrolls instead; the turn never changes', async ({ page }) => {
  const g = bigGitStub(5)
  // the second file has a long line, so with wrapping off its code scrolls sideways
  const long = `const wide = "${'x'.repeat(300)}"\n`
  const a = lines(30, 'm2'), b = a.replace('m2 20\n', long)
  const hunks = structuredPatch('f', 'f', a, b, undefined, undefined, { context: 3 }).hunks
  g.diffs.set('src/mod002.ts', { path: 'src/mod002.ts', status: 'modified', add: 1, del: 1, hunks, expandable: false })
  g.summary.files[1] = { path: 'src/mod002.ts', status: 'modified', add: 1, del: 1 }
  await openPhoneReview(page, { hash: '#turn-6', git: g })
  await expect.poll(() => cur(page)).toBe(6)
  const turn = await cur(page)
  await page.evaluate(() => (window as any).__review.openReview({ scope: 'g:head', path: 'src/mod002.ts' }))
  await expect(pos(page)).toHaveText('2 / 5')
  await expect(page.locator('[data-testid="rvp-file"] tr.dl').first()).toBeVisible()
  await page.getByTestId('rvp-file').evaluate(e => { e.scrollTop = 120 })
  let p = await codePoint(page)
  await swipe(page, p, { x: p.x - 220, y: p.y + 4 })
  await expect(pos(page)).toHaveText('3 / 5')
  await expect(page.getByTestId('rvp-path')).toHaveText('src/mod003.ts')
  expect(await page.getByTestId('rvp-file').evaluate(e => e.scrollTop)).toBe(0)
  p = await codePoint(page)
  await swipe(page, p, { x: p.x + 220, y: p.y - 4 })
  await expect(pos(page)).toHaveText('2 / 5')
  // wrapping off: the long line scrolls sideways under the finger, and the file stays
  await page.getByTestId('rvp-menu-btn').tap()
  await page.getByTestId('rvp-wrap').tap()
  const sc = page.locator('[data-testid="rvp-file"] .diff-scroll').first()
  await expect.poll(() => sc.evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true)
  const r = (await sc.boundingBox())!
  await swipe(page, { x: r.x + r.width - 40, y: r.y + r.height / 2 }, { x: r.x + 30, y: r.y + r.height / 2 })
  await settle(page, 400)
  await expect(pos(page)).toHaveText('2 / 5')
  expect(await sc.evaluate(e => e.scrollLeft)).toBeGreaterThan(20)
  await page.getByTestId('rvp-menu-btn').tap()
  await page.getByTestId('rvp-wrap').tap()
  // the last file: a swipe left keeps it, and "next" is disabled
  await page.getByTestId('rvp-next').tap()
  await page.getByTestId('rvp-next').tap()
  await page.getByTestId('rvp-next').tap()
  await expect(pos(page)).toHaveText('5 / 5')
  await expect(page.getByTestId('rvp-next')).toBeDisabled()
  p = await codePoint(page)
  await swipe(page, p, { x: p.x - 220, y: p.y })
  await settle(page, 400)
  await expect(pos(page)).toHaveText('5 / 5')
  // ▼ steps to the file's next hunk
  await page.getByTestId('rvp-hunk-next').tap()
  expect(await cur(page)).toBe(turn)
})

test('reduced motion: the next file shows without a slide (and with a slide otherwise)', async ({ page }) => {
  const g = bigGitStub(3)
  await openPhoneReview(page, { git: g })
  await page.evaluate(() => (window as any).__review.openReview({ scope: 'g:head', path: 'src/mod001.ts' }))
  await expect(pos(page)).toHaveText('1 / 3')
  const anims = () => page.evaluate(() => document.getAnimations().filter(a => (a.effect as KeyframeEffect | null)?.target?.closest?.('.review-view')).length)
  await page.getByTestId('rvp-next').tap()
  expect(await anims()).toBeGreaterThan(0)
  await settle(page, 400)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const p = await codePoint(page)
  await swipe(page, p, { x: p.x - 220, y: p.y })
  await expect(pos(page)).toHaveText('3 / 3')
  expect(await anims()).toBe(0)
})

test('a push that changes the open file keeps its top row in place; an ask shows its banner over the review and opens its sheet', async ({ page }) => {
  const s = await openPhoneReview(page)
  await s.p.append([asst('Editing live.', editCall('e13a', s.file('src/a.ts'), A0, A1))])
  await page.evaluate(f => (window as any).__review.openReview({ scope: 't:13', path: f }), s.file('src/a.ts'))
  await expect(fileScreen(page)).toBeVisible()
  const row = page.locator('[data-testid="rvp-file"] tr.dl[data-old="118"]')
  await expect(row).toBeAttached({ timeout: 5000 })
  // put that row (in the hunk near line 120) a little under the top of the file's scroller
  await page.getByTestId('rvp-file').evaluate(e => {
    const r = e.querySelector('tr.dl[data-old="118"]')!.getBoundingClientRect()
    e.scrollTop += r.top - e.getBoundingClientRect().top - 40
  })
  await settle(page, 300)
  const top0 = await row.evaluate(e => e.getBoundingClientRect().top)
  // Claude edits line 40, above the reader: a new hunk shows above the row
  await s.p.append([asst('Again.', editCall('e13b', s.file('src/a.ts'), A1, A2))])
  await expect(page.locator('[data-testid="rvp-file"] .diff-hunk-head')).toHaveCount(3, { timeout: 5000 })
  await settle(page, 500)
  expect(Math.abs((await row.evaluate(e => e.getBoundingClientRect().top)) - top0)).toBeLessThanOrEqual(1)
  // an ask arrives while reviewing: its banner shows over the review, and opens the ask's sheet
  void socketPost(path.join(c.d.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which way?', options: ['left', 'right'] }] }, answerable: true })
  const banner = page.getByTestId('ask-banner')
  await expect(banner).toBeVisible({ timeout: 5000 })
  await expect(banner).toContainText('Which way?')
  const bb = (await banner.boundingBox())!
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('[data-testid="ask-banner"]'), [bb.x + bb.width / 2, bb.y + bb.height / 2])).toBe(true)
  await banner.tap()
  await expect(page.getByTestId('ask-overlay')).toBeVisible()
  await expect(page.getByTestId('ask-form')).toContainText('Which way?')
})

test('a live update that adds a file to the list is announced politely', async ({ page }) => {
  const s = await openPhoneReview(page)
  await page.evaluate(() => (window as any).__review.openReview({ scope: 't:13' }))
  await expect(listScreen(page)).toBeVisible()
  await expect(page.getByTestId('rv-live')).toHaveText('')
  await s.p.append([asst('Creating.', editCall('e13n', s.file('src/live.ts'), 'x\n', 'y\n'))])
  await expect(page.getByTestId('rv-live')).toHaveText('Updated: 1 file changed', { timeout: 5000 })
})

test('the unchanged lines after the last hunk: ↓ 20 from one full-context fetch keeps the row in place, All shows the rest', async ({ page }) => {
  const s = await openPhoneReview(page)
  const ctxReqs: string[] = []
  page.on('request', r => { if (r.url().includes('ctx=all')) ctxReqs.push(r.url()) })
  await page.evaluate(f => (window as any).__review.openReview({ scope: 't:2', path: f }), s.file('src/a.ts'))
  await expect(fileScreen(page)).toBeVisible()
  const file = page.getByTestId('rvp-file')
  const tail = file.locator('[data-testid="diff-gap"][data-trailing]')
  await expect(tail).toHaveText(/More lines below/)
  await tail.scrollIntoViewIfNeeded()
  await settle(page, 300)
  const y0 = (await tail.boundingBox())!.y
  await tail.getByTestId('gap-down').tap()
  await expect(tail).toContainText('17 unchanged lines')
  expect(Math.abs((await tail.boundingBox())!.y - y0)).toBeLessThanOrEqual(1)
  await expect(file.locator('tr.dl[data-new="144"]')).toHaveCount(1)
  await tail.getByTestId('gap-all').tap()
  await expect(tail).toHaveCount(0)
  await expect(file.locator('tr.dl[data-new="161"]')).toHaveCount(1)
  expect(ctxReqs).toHaveLength(1)
})
