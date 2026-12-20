// The status line on the desktop (session-status 7.5): docked above the composer with the header collapsed, its figures, live
// updates in place, the cost without limits, no strip without a status, the strip at the bottom without a composer, old figures
// "as of", the details by `s` and Escape, contrast in both themes, reduced motion, and a narrow window.
// Uses the plain Playwright test: the header stays collapsed, as a reader sees it.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { stubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub } from './control-stub'
import { EMAIL, MIN, contrast, iso, postStatus, statusReport } from './status-helpers'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
const SESSION = 'status-1'
test.use({ viewport: { width: 1280, height: 800 } })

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

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet '.repeat(14)
function msgs(turns = 6) {
  const m = []
  for (let t = 1; t <= turns; t++) m.push(user(`Prompt ${t}`), asst(Array.from({ length: 8 }, (_, i) => para(t, i)).join('\n\n')))
  return m
}

/** Push the session (ended: every turn sealed, Claude not working), optionally behind a stand-in agent (the composer), post a status, open the page. */
async function start(page: Page, o: { agent?: boolean; status?: Record<string, unknown> | null; ended?: boolean } = {}) {
  const p = new Pusher(d, SESSION)
  await p.push(msgs(), { meta: META, ...(o.ended !== false ? { ended: true } : {}) })
  if (o.agent !== false) stubPlugin(stub, SESSION)
  if (o.status !== null) await postStatus(d, SESSION, o.status ?? statusReport(dirs.base))
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  if (o.agent !== false) await expect(page.getByTestId('composer')).toBeVisible()
  await page.waitForTimeout(600) // turns measure as they mount; follow pins the end meanwhile
}
const rect = (page: Page, sel: string) => page.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, width: r.width } : null }, sel)
const strip = (page: Page) => page.getByTestId('status-strip')
const lastLineBottom = (page: Page) => page.evaluate(() => {
  const last = [...document.querySelectorAll('section.turn')].at(-1)!
  const p = [...last.querySelectorAll('.assistant-msg .md p')].at(-1) ?? last
  return p.getBoundingClientRect().bottom
})

test('a full status shows above the composer with the header collapsed; the newest line, the asking banner and the strip don\'t overlap', async ({ page }) => {
  await start(page)
  await expect(strip(page)).toBeVisible()
  expect(await page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().height)).toBe(10) // collapsed
  await expect(page.getByTestId('status-model-name')).toHaveText('Opus 5.5')
  await expect(page.getByTestId('status-model')).toContainText('Thinking')
  await expect(page.getByTestId('status-model')).toContainText('Fast')
  await expect(page.getByTestId('status-effort')).toHaveText('High')
  await expect(page.getByTestId('status-model')).toContainText('300K')
  await expect(page.getByTestId('status-context-pct')).toHaveText('42%')
  await expect(page.getByTestId('status-five_hour')).toHaveText(/^5h\s*62%/)
  await expect(page.getByTestId('status-seven_day')).toHaveText(/^wk\s*41%/)
  await expect(page.getByTestId('status-email')).toHaveText(EMAIL)
  // docked on the composer, one fixed row
  const s = (await rect(page, '[data-testid=status-strip]'))!
  const c = (await rect(page, '[data-testid=composer]'))!
  expect(Math.abs(s.bottom - c.top)).toBeLessThanOrEqual(1)
  expect(s.height).toBe(26)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--status-h').trim())).toBe('26px')
  // following: the newest line ends above the strip
  expect(await lastLineBottom(page)).toBeLessThanOrEqual(s.top + 0.5)
  // an ask: banner above the strip, strip above the composer, newest line above the banner
  const r = await socketPost(path.join(d.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true })
  expect(r.status).toBe(200)
  await expect(page.getByTestId('ask-banner')).toBeVisible()
  await page.waitForTimeout(400)
  const b = (await rect(page, '[data-testid=ask-banner]'))!
  const s2 = (await rect(page, '[data-testid=status-strip]'))!
  const c2 = (await rect(page, '[data-testid=composer]'))!
  expect(b.bottom).toBeLessThanOrEqual(s2.top + 0.5)
  expect(s2.bottom).toBeLessThanOrEqual(c2.top + 0.5)
  expect(await lastLineBottom(page)).toBeLessThanOrEqual(b.top + 0.5)
  await page.screenshot({ path: process.env.MDP_SS_DIR ? path.join(process.env.MDP_SS_DIR, 'desktop-strip-ask.png') : test.info().outputPath('strip-ask.png') })
})

test('a status event changes 42% to 47% within a second, without moving the reader scrolled up in an older turn', async ({ page }) => {
  await start(page)
  await page.evaluate(() => window.scrollTo(0, 1500))
  await page.waitForTimeout(400)
  const y = await page.evaluate(() => window.scrollY)
  await expect(page.getByTestId('status-context-pct')).toHaveText('42%')
  const t0 = Date.now()
  await postStatus(d, SESSION, statusReport(dirs.base, { context: { tokens: 125_500, window: 1_000_000 } }))
  await expect(page.getByTestId('status-context-pct')).toHaveText('47%', { timeout: 1000 })
  expect(Date.now() - t0).toBeLessThan(1000)
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBe(y)
  // the bar's length follows (after its 300 ms ease)
  await expect.poll(() => page.getByTestId('status-context-meter-fill').evaluate(e => Math.round(e.getBoundingClientRect().width))).toBe(Math.round(64 * 0.47))
})

test('accessibility: a named group, the row button named by its figures, and one polite announcement when the context crosses 90%', async ({ page }) => {
  await start(page)
  await expect(strip(page)).toHaveAttribute('role', 'group')
  await expect(strip(page)).toHaveAttribute('aria-label', 'Session status')
  const b = page.getByTestId('status-open')
  await expect(b).toHaveAttribute('aria-label', 'Opus 5.5, High. Context 42% of the auto-compact point. 5-hour limit 62%. Weekly limit 41%. Opens the status details.')
  await expect(b).toHaveAttribute('aria-controls', 'status-details')
  await expect(b).toHaveAttribute('aria-expanded', 'false')
  expect(await page.locator('.status-strip .meter').evaluateAll(ms => ms.every(m => m.getAttribute('aria-hidden') === 'true'))).toBe(true)
  const live = page.getByTestId('status-live')
  await expect(live).toHaveAttribute('aria-live', 'polite')
  await expect(live).toHaveText('') // the first status announces nothing
  await postStatus(d, SESSION, statusReport(dirs.base, { context: { tokens: 235_000, window: 1_000_000 } })) // 88%
  await expect(page.getByTestId('status-context-pct')).toHaveText('88%')
  await expect(live).toHaveText('')
  await postStatus(d, SESSION, statusReport(dirs.base, { context: { tokens: 243_000, window: 1_000_000 } })) // 91%
  await expect(live).toHaveText('Context at 91% of the auto-compact point.')
  await postStatus(d, SESSION, statusReport(dirs.base, { context: { tokens: 248_400, window: 1_000_000 } })) // 93%
  await expect(page.getByTestId('status-context-pct')).toHaveText('93%')
  await expect(live).toHaveText('Context at 91% of the auto-compact point.') // not announced again
  await expect(page.getByTestId('status-context-pct')).toHaveClass(/tone-crit/)
})

test('an API-key status shows the cost in place of the limit meters', async ({ page }) => {
  await start(page, { status: statusReport(dirs.base, { rateLimits: [], email: undefined }) })
  await expect(page.getByTestId('status-cost')).toHaveText('≈ $1.23')
  await expect(page.locator('.status-strip .st-lim')).toHaveCount(0)
  await expect(page.locator('.status-strip .meter')).toHaveCount(1) // the context meter only
})

test('no status: no strip, no --status-h, and the composer where it was', async ({ page }) => {
  await start(page, { status: null })
  await expect(page.getByTestId('composer')).toBeVisible()
  await expect(page.locator('.status-strip')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--status-h'))).toBe('')
  const c = (await rect(page, '[data-testid=composer]'))!
  expect(Math.round(c.bottom)).toBe(800)
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=composer]')!).borderTopColor)).not.toBe('rgba(0, 0, 0, 0)')
})

test('a session with no composer shows the strip at the bottom edge with its last figures', async ({ page }) => {
  await start(page, { agent: false })
  await expect(page.locator('[data-testid=composer]')).toHaveCount(0)
  await expect(strip(page)).toBeVisible()
  const s = (await rect(page, '[data-testid=status-strip]'))!
  expect(Math.round(s.bottom)).toBe(800)
  expect(await lastLineBottom(page)).toBeLessThanOrEqual(s.top + 0.5)
})

test('an old status of a session not working is muted and says "as of"; an old limit reading is muted on its own', async ({ page }) => {
  const at = Date.now() - 2 * 60 * MIN
  await start(page, { status: statusReport(dirs.base, { at }) })
  const hhmm = await page.evaluate(t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }, at)
  const day = await page.evaluate(t => new Date(t).toDateString() === new Date().toDateString(), at)
  await expect(page.getByTestId('status-asof')).toHaveText(day ? `as of ${hhmm}` : `as of yesterday ${hhmm}`)
  await expect(strip(page)).toHaveClass(/muted/)
  await expect(page.getByTestId('status-five_hour')).toHaveClass(/muted/)
  // muted text keeps AA contrast (the muted colour, not opacity)
  const [fg, bg] = await page.getByTestId('status-context-pct').evaluate(e => [getComputedStyle(e).color, getComputedStyle(e.closest('.status-strip')!).backgroundColor])
  expect(contrast(fg!, bg!)).toBeGreaterThanOrEqual(4.5)
})

test('s opens the details with the context in full and the email; Escape closes them, focus returns, nothing scrolls', async ({ page }) => {
  await start(page)
  await page.evaluate(() => window.scrollTo(0, 1200))
  await page.waitForTimeout(300)
  const y = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('s')
  const det = page.getByTestId('status-details')
  await expect(det).toBeVisible()
  await expect(page.getByTestId('status-d-context')).toContainText('112K of 267K tokens')
  await expect(page.getByTestId('status-d-compact')).toContainText('compacts at 267K')
  await expect(page.getByTestId('status-d-compact')).toContainText('window 300K')
  await expect(page.getByTestId('status-d-model-window')).toHaveText('model window 1M')
  await expect(page.getByTestId('status-d-email')).toHaveText(EMAIL)
  await expect(page.getByTestId('status-d-model')).toContainText('Opus 5.5')
  await expect(det).toContainText('claude-opus-5-5')
  await expect(page.getByTestId('status-d-five_hour-share')).toHaveText('not known yet')
  await expect(page.getByTestId('status-d-five_hour')).toContainText('(in 2h 14m)')
  await expect(page.getByTestId('status-d-cost')).toHaveText('≈ $1.23')
  // the meters are exposed with their values in the details
  const m = page.locator('[data-testid=status-details] [role=meter]').first()
  await expect(m).toHaveAttribute('aria-valuenow', '42')
  await expect(m).toHaveAttribute('aria-valuetext', '42% of the auto-compact point')
  await expect(page.getByTestId('status-open')).toHaveAttribute('aria-expanded', 'true')
  await page.waitForTimeout(250) // the 120 ms fade
  await page.screenshot({ path: process.env.MDP_SS_DIR ? path.join(process.env.MDP_SS_DIR, 'desktop-details.png') : test.info().outputPath('details.png') })
  // the panel sits above the strip
  const p = (await rect(page, '[data-testid=status-details]'))!
  const s = (await rect(page, '[data-testid=status-strip]'))!
  expect(p.bottom).toBeLessThanOrEqual(s.top)
  await page.keyboard.press('Escape')
  await expect(det).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
  expect(await page.evaluate(() => window.scrollY)).toBe(y)
  // by keyboard: Enter on the focused button opens it, Escape closes it and the focus is back on the button
  await page.getByTestId('status-open').focus()
  await page.keyboard.press('Enter')
  await expect(det).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(det).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement?.getAttribute('data-testid'))).toBe('status-open')
  // by pointer: a click opens, a click outside closes
  await page.getByTestId('status-open').click()
  await expect(det).toBeVisible()
  await page.mouse.click(640, 200)
  await expect(det).toHaveCount(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(y)
})

test('the model label opens the details when the session has no controls', async ({ page }) => {
  await start(page) // the stand-in agent has no controls
  await expect(page.getByTestId('status-model')).toHaveAttribute('aria-label', 'Model: Opus 5.5, High. Opens the status details.')
  await page.getByTestId('status-model').click()
  await expect(page.getByTestId('status-details')).toBeVisible()
})

test('with controls the model label opens the composer\'s model picker above the strip (registerModelPicker), and a second click closes it', async ({ page }) => {
  const ctl = createControlStub(d, SESSION)
  await ctl.connect()
  try {
    await start(page)
    await expect(page.getByTestId('model-chip')).toBeVisible()
    const label = page.getByTestId('status-model')
    await expect(label).toHaveAttribute('aria-label', 'Model: Opus 5.5, High. Change…')
    await label.click()
    await expect(page.getByTestId('model-picker')).toBeVisible()
    await expect(page.getByTestId('status-details')).toHaveCount(0)
    await expect(label).toHaveAttribute('aria-expanded', 'true')
    const pk = (await rect(page, '[data-testid=model-picker]'))!
    const s = (await rect(page, '[data-testid=status-strip]'))!
    expect(pk.bottom).toBeLessThanOrEqual(s.top + 0.5)
    await label.click()
    await expect(page.getByTestId('model-picker')).toHaveCount(0)
    // the composer's chips and the strip coexist: the chip row is inside the composer, under the strip
    const chip = (await rect(page, '[data-testid=model-chip]'))!
    expect(chip.top).toBeGreaterThanOrEqual(s.bottom)
  } finally { await ctl.disconnect() }
})

for (const scheme of ['dark', 'light'] as const) {
  test(`${scheme} theme: the percentages have at least 4.5:1 contrast on the strip, and the bar's outline is visible`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await start(page, { status: statusReport(dirs.base, { context: { tokens: 93_450, window: 1_000_000 } }) }) // 35%
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(scheme)
    await expect(page.getByTestId('status-context-pct')).toHaveText('35%')
    const r = await page.evaluate(() => {
      const bg = getComputedStyle(document.querySelector('.status-strip')!).backgroundColor
      const c = (s: string) => getComputedStyle(document.querySelector(s)!).color
      return { bg, ctx: c('[data-testid=status-context-pct]'), h5: c('[data-testid=status-five_hour-pct]'), wk: c('[data-testid=status-seven_day-pct]'), name: c('[data-testid=status-model-name]'), label: c('.st-k'), outline: getComputedStyle(document.querySelector('.meter')!).boxShadow }
    })
    for (const k of ['ctx', 'h5', 'wk', 'name', 'label'] as const) expect(contrast(r[k], r.bg), `${k} ${r[k]} on ${r.bg}`).toBeGreaterThanOrEqual(4.5)
    expect(r.outline).toContain('inset')
    // every tone on the panel
    const tones = await page.evaluate(() => ['--st-ok', '--st-warn', '--st-hot', '--st-crit'].map(t => { const e = document.createElement('div'); e.style.color = `var(${t})`; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c }))
    const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.status-strip')!).backgroundColor)
    for (const t of tones) expect(contrast(t, bg)).toBeGreaterThanOrEqual(4.5)
    if (scheme === 'dark') await page.screenshot({ path: process.env.MDP_SS_DIR ? path.join(process.env.MDP_SS_DIR, 'desktop-dark.png') : test.info().outputPath('dark.png') })
    else await page.screenshot({ path: process.env.MDP_SS_DIR ? path.join(process.env.MDP_SS_DIR, 'desktop-light.png') : test.info().outputPath('light.png') })
  })
}

test('with reduced motion the bars and the panel change without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  expect(await page.getByTestId('status-context-meter-fill').evaluate(e => getComputedStyle(e).transitionDuration)).toBe('0s')
  await page.keyboard.press('s')
  expect(await page.getByTestId('status-details').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
})

test('a 600 px wide window keeps one row with the model, the context and the limit percentages', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 800 })
  await start(page, { status: statusReport(dirs.base, { worktree: { name: 'fix-x', path: '/w/repo/.claude/worktrees/fix-x', branch: 'fix-x' } }) })
  const s = (await rect(page, '[data-testid=status-strip]'))!
  expect(s.height).toBe(26)
  for (const id of ['status-model-name', 'status-context-pct', 'status-five_hour-pct', 'status-seven_day-pct']) {
    const r = (await rect(page, `[data-testid=${id}]`))!
    expect(r.width, id).toBeGreaterThan(0)
    expect(r.right, id).toBeLessThanOrEqual(s.right)
    expect(r.top, id).toBeGreaterThanOrEqual(s.top)
    expect(r.bottom, id).toBeLessThanOrEqual(s.bottom)
  }
  // the parts that drop first are gone
  await expect(page.getByTestId('status-email')).toBeHidden()
  await expect(page.getByTestId('status-worktree')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(600)
})

test('the review of changes: the strip stays docked at the bottom on the desktop, and the review can scroll its end above it', async ({ page }) => {
  const { reviewSession, openOn, reviewEl } = await import('./review-helpers')
  await reviewSession(page, { dirs, d }, { open: false })
  await postStatus(d, 'review-1', statusReport(dirs.base))
  await page.goto(d.url('review-1'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.getByTestId('status-strip')).toBeVisible()
  await openOn(page, 's')
  await expect(page.getByTestId('rv-file').first()).toBeVisible()
  await expect(page.getByTestId('status-strip')).toBeVisible()
  await page.waitForTimeout(300)
  // the review's end can come above the strip (its bottom padding is larger than the strip and the composer together)
  const r = await reviewEl(page).evaluate(e => { e.scrollTop = e.scrollHeight; const last = [...e.querySelectorAll('[data-testid=rv-file]')].at(-1)!; return { lastBottom: last.getBoundingClientRect().bottom } })
  const s = (await rect(page, '[data-testid=status-strip]'))!
  expect(r.lastBottom).toBeLessThanOrEqual(s.top)
  await page.screenshot({ path: process.env.MDP_SS_DIR ? path.join(process.env.MDP_SS_DIR, 'desktop-review.png') : test.info().outputPath('review.png') })
})
