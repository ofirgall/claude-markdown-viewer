// The status strip on the phone (session-status 8.3): 32 px above the composer bar at 375×812, no horizontal scroll, the header
// unchanged; the worst case still one row; it gives way to the keyboard; the sheet with every figure, live while open, closed
// by its backdrop; stacking with the asking banner and the working indicator.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher } from './fixtures'
import { stubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { messages, phoneUrl, swipe } from './phone-helpers'
import { EMAIL, MIN, iso, postStatus, statusReport } from './status-helpers'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
const SESSION = 'phone-status'
const SS = process.env.MDP_SS_DIR
test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

test.beforeEach(async () => {
  dirs = makeDirs()
  const webRoot = path.join(dirs.base, 'web')
  fs.cpSync(path.resolve(import.meta.dirname, '..', 'dist', 'web'), webRoot, { recursive: true })
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs, { webRoot })
})
test.afterEach(async () => {
  await d.kill()
  await stub.dispose()
  rmDirs(dirs)
})

const WT = { name: 'fix-x', path: '/Users/me/repo/.claude/worktrees/fix-x', branch: 'fix-x' }
async function start(page: Page, o: { status?: Record<string, unknown> | null; working?: boolean } = {}) {
  await new Pusher(d, SESSION).push(messages({ turns: 6 }), { meta: META, ...(o.working ? {} : { ended: true }) })
  stubPlugin(stub, SESSION)
  if (o.status !== null) await postStatus(d, SESSION, o.status ?? statusReport(dirs.base, { worktree: WT }))
  await page.goto(phoneUrl({ d } as any, SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.getByTestId('composer')).toBeVisible()
  await page.waitForTimeout(600)
}
const box = async (page: Page, sel: string) => page.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && r.height > 0 ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, width: r.width } : null }, sel)
const strip = (page: Page) => page.getByTestId('status-strip')
const ss = (page: Page, name: string) => page.screenshot({ path: SS ? path.join(SS, name) : test.info().outputPath(name) })

test('375×812: one row of at most 32 px above the composer bar, no horizontal scroll, the header as without a status', async ({ page }) => {
  await start(page, { status: null })
  const header0 = (await box(page, 'header'))!.height
  const bar0 = (await box(page, '[data-testid=composer]'))!
  await postStatus(d, SESSION, statusReport(dirs.base, { worktree: WT }))
  await expect(strip(page)).toBeVisible()
  await page.waitForTimeout(300)
  const s = (await box(page, '[data-testid=status-strip]'))!
  const c = (await box(page, '[data-testid=composer]'))!
  expect(s.height).toBeLessThanOrEqual(32)
  expect(Math.abs(s.bottom - c.top)).toBeLessThanOrEqual(1)
  expect(c.top).toBeCloseTo(bar0.top, 0) // the composer did not move
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  expect((await box(page, 'header'))!.height).toBe(header0)
  // what the phone's row holds: the name, the effort, the context and both limits; no email, worktree or share text
  await expect(page.getByTestId('status-model-name')).toHaveText('Opus 5.5')
  await expect(page.getByTestId('status-effort')).toBeVisible()
  await expect(page.getByTestId('status-context-pct')).toHaveText('42%')
  await expect(page.getByTestId('status-five_hour-pct')).toHaveText('62%')
  await expect(page.getByTestId('status-seven_day-pct')).toHaveText('41%')
  for (const id of ['status-email', 'status-worktree']) await expect(page.getByTestId(id)).toBeHidden()
  await expect(page.locator('.status-strip .st-tf').first()).toBeHidden()
  // every part is inside the row
  const row = (await box(page, '.status-strip .st-row'))!
  for (const id of ['status-model-name', 'status-effort', 'status-context-pct', 'status-five_hour-pct', 'status-seven_day-pct']) {
    const r = (await box(page, `[data-testid=${id}]`))!
    expect(r.top, id).toBeGreaterThanOrEqual(s.top - 0.5)
    expect(r.bottom, id).toBeLessThanOrEqual(s.bottom + 0.5)
    expect(r.right, id).toBeLessThanOrEqual(row.right + 0.5)
  }
  await ss(page, 'phone-strip.png')
})

test('the worst case (a long model name, AC off, both limits at 100% with countdowns) is one row with whole percentages', async ({ page }) => {
  await start(page, {
    status: statusReport(dirs.base, {
      model: { id: 'claude-sonnet-5-5[1m]', name: 'Sonnet 5.5 (1M context)' }, effort: 'xhigh',
      context: { tokens: 1_000_000, window: 1_000_000 }, compact: { window: 1_000_000, threshold: null, enabled: false },
      rateLimits: [{ kind: 'five_hour', percentUsed: 100, resetsAt: iso((4 * 60 + 59) * MIN + 30_000) }, { kind: 'seven_day', percentUsed: 100, resetsAt: iso((6 * 24 + 23) * 60 * MIN + 30_000) }],
    }),
  })
  const s = (await box(page, '[data-testid=status-strip]'))!
  expect(s.height).toBeLessThanOrEqual(32)
  await expect(page.getByTestId('status-acoff')).toHaveText('AC off')
  await expect(page.getByTestId('status-context-pct')).toHaveText('100%')
  await expect(page.getByTestId('status-five_hour-cd')).toHaveText('4h 59m')
  await expect(page.getByTestId('status-seven_day-cd')).toHaveText('6d 23h')
  // the countdown stands in for the bar
  await expect(page.getByTestId('status-five_hour-meter')).toBeHidden()
  const row = (await box(page, '.status-strip .st-row'))! // what is not clipped
  for (const id of ['status-context-pct', 'status-acoff', 'status-five_hour-pct', 'status-five_hour-cd', 'status-seven_day-pct', 'status-seven_day-cd']) {
    const r = (await box(page, `[data-testid=${id}]`))!
    expect(r, id).not.toBeNull()
    expect(r.top, id).toBeGreaterThanOrEqual(s.top - 0.5)
    expect(r.bottom, id).toBeLessThanOrEqual(s.bottom + 0.5)
    expect(r.left, id).toBeGreaterThanOrEqual(row.left - 0.5)
    expect(r.right, id).toBeLessThanOrEqual(row.right + 0.5)
    // whole: not cut by the row
    expect(await page.getByTestId(id).evaluate(e => e.scrollWidth <= e.clientWidth + 0.5 || getComputedStyle(e).display === 'inline')).toBe(true)
  }
  // the name gives way: the effort tag first, then an ellipsis
  const name = (await box(page, '[data-testid=status-model-name]'))!
  expect(name.width).toBeGreaterThanOrEqual(20) // cut, not gone
  expect(name.left).toBeGreaterThanOrEqual(row.left - 0.5)
  expect(name.top).toBeGreaterThanOrEqual(s.top - 0.5)
  expect(name.bottom).toBeLessThanOrEqual(s.bottom + 0.5)
  expect(await page.getByTestId('status-effort').evaluate(e => { const r = e.getBoundingClientRect(), p = e.closest('.status-strip')!.getBoundingClientRect(); return r.top >= p.bottom - 0.5 || r.height === 0 })).toBe(true)
  expect(await page.getByTestId('status-model-name').evaluate(e => e.scrollWidth > e.clientWidth && getComputedStyle(e).textOverflow === 'ellipsis')).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await ss(page, 'phone-worst.png')
})

test('focusing the composer hides the strip; blurring brings it back with the reader where they were', async ({ page }) => {
  await start(page)
  await page.evaluate(() => window.scrollTo(0, 1500))
  await page.waitForTimeout(400)
  const y = await page.evaluate(() => window.scrollY)
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('composer-input')).toBeFocused()
  await expect(strip(page)).toBeHidden()
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--status-h').trim())).toBe('0px')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await expect(strip(page)).toBeVisible()
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBe(y)
})

test('a tap opens the sheet with the email and the worktree; a status event updates it in place; the backdrop closes it where the reader was', async ({ page }) => {
  await start(page)
  await page.evaluate(() => window.scrollTo(0, 1200))
  await page.waitForTimeout(400)
  const y = await page.evaluate(() => window.scrollY)
  await page.getByTestId('status-open').tap()
  const sheet = page.getByTestId('status-details')
  await expect(sheet).toBeVisible()
  await expect(sheet).toHaveClass(/status-sheet/)
  await expect(page.getByTestId('status-d-email')).toHaveText(EMAIL)
  await expect(page.getByTestId('status-d-wt-name')).toHaveText('fix-x')
  await expect(page.getByTestId('status-d-wt-path')).toHaveText(WT.path)
  await expect(page.getByTestId('status-d-wt-branch')).toHaveText('fix-x')
  expect((await box(page, '[data-testid=status-close]'))!.height).toBeGreaterThanOrEqual(44)
  await page.waitForTimeout(300)
  await ss(page, 'phone-sheet.png')
  // live while open
  await postStatus(d, SESSION, statusReport(dirs.base, { worktree: WT, context: { tokens: 125_500, window: 1_000_000 } }))
  await expect(page.getByTestId('status-d-context')).toContainText('47%', { timeout: 1000 })
  await expect(sheet).toBeVisible()
  // the backdrop (above the sheet's top) closes it
  const top = (await box(page, '[data-testid=status-details]'))!.top
  await page.touchscreen.tap(187, Math.max(120, top - 40))
  await expect(sheet).toHaveCount(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(y)
  // the close button and a downward swipe on the handle close it too
  await page.getByTestId('status-open').tap()
  await expect(sheet).toBeVisible()
  await page.getByTestId('status-close').tap()
  await expect(sheet).toHaveCount(0)
  await page.getByTestId('status-model').tap() // the whole row opens the sheet on the phone
  await expect(sheet).toBeVisible()
  await page.waitForTimeout(250)
  const h = (await box(page, '[data-testid=status-handle]'))!
  await swipe(page, { x: 187, y: h.top + 10 }, { x: 187, y: h.top + 150 })
  await expect(sheet).toHaveCount(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(y)
})

test('with an open ask the banner, the strip and the composer stack without overlapping', async ({ page }) => {
  await start(page)
  const r = await socketPost(path.join(d.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true })
  expect(r.status).toBe(200)
  await expect(page.getByTestId('ask-banner')).toBeVisible()
  await page.waitForTimeout(300)
  const b = (await box(page, '[data-testid=ask-banner]'))!
  const s = (await box(page, '[data-testid=status-strip]'))!
  const c = (await box(page, '[data-testid=composer]'))!
  expect(b.bottom).toBeLessThanOrEqual(s.top + 0.5)
  expect(s.bottom).toBeLessThanOrEqual(c.top + 0.5)
  // the ask's sheet hides the strip
  await page.getByTestId('ask-open').tap()
  await expect(page.getByTestId('ask-overlay')).toBeVisible()
  await expect(strip(page)).toBeHidden()
})

test('with a live turn the working indicator is above the strip, and the last line of the reply is visible', async ({ page }) => {
  await start(page, { working: true })
  await expect(page.getByTestId('working')).toBeVisible()
  await page.waitForTimeout(400)
  const w = (await box(page, '[data-testid=working]'))!
  const s = (await box(page, '[data-testid=status-strip]'))!
  expect(w.bottom).toBeLessThanOrEqual(s.top + 0.5)
  expect(w.top).toBeGreaterThan(0)
})

test('the review of changes fills the phone\'s screen: the strip hides while it shows and comes back after', async ({ page }) => {
  const { reviewSession, openOn, reviewEl } = await import('./review-helpers')
  await reviewSession(page, { dirs, d }, { open: false })
  await postStatus(d, 'review-1', statusReport(dirs.base))
  await page.goto(phoneUrl({ d } as any, 'review-1'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(strip(page)).toBeVisible()
  await openOn(page, 's')
  await expect(strip(page)).toBeHidden()
  // The ResizeObserver publishes the height a frame after the strip hides.
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--status-h').trim())).toBe('0px')
  await page.evaluate(() => (window as any).__review.closeReview())
  await expect(reviewEl(page)).toBeHidden()
  await expect(strip(page)).toBeVisible()
})
