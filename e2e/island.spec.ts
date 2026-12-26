// The desktop composer as an island (composer-island): one line at rest, a card while it is used, the same border in every state,
// the status, the agents and the controls inside it, and no overflow at any width. MDP_SS_DIR keeps the screenshots.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { stubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { contrast, postStatus, statusReport, iso, MIN } from './status-helpers'
import type { ControlsState, Mode } from '../src/shared/controls-protocol'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let ctl: ControlStub
const SESSION = 'isl-1'
test.use({ viewport: { width: 1100, height: 700 } })
test.beforeEach(async () => { dirs = makeDirs(); stub = await createBridgeStub({ dir: dirs.bridgeDir }); d = await startDaemon(dirs) })
test.afterEach(async () => { await ctl?.disconnect(); await d.kill(); await stub.dispose(); rmDirs(dirs) })

const BUSY: Partial<ControlsState> = { status: 'busy', turn: true }
const mode = (value: Mode): Partial<ControlsState> => ({ mode: { value, offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' } })
const hotStatus = () => statusReport(dirs.base, { context: { tokens: 240_000, window: 1_000_000 }, rateLimits: [
  { kind: 'five_hour', percentUsed: 91, resetsAt: iso(2 * 60 * MIN + 14 * MIN + 30_000) }, { kind: 'seven_day', percentUsed: 64, resetsAt: iso(3 * 24 * 60 * MIN) }] })

async function start(page: Page, o: { state?: Partial<ControlsState>; agent?: boolean; status?: Record<string, unknown> | null } = {}) {
  const p = new Pusher(d, SESSION)
  await p.push([1, 2, 3, 4].flatMap(t => [user(`Prompt ${t}`), asst(Array.from({ length: 4 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(10)).join('\n\n'))]), { meta: META })
  if (o.agent !== false) stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  ctl = createControlStub(d, SESSION, o.state)
  await ctl.connect()
  if (o.status !== null) await postStatus(d, SESSION, o.status ?? statusReport(dirs.base))
  await page.goto(d.url(SESSION))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.getByTestId('mode-chip')).toBeVisible()
  await page.waitForTimeout(500)
}
const island = (page: Page) => page.getByTestId('composer')
const box = (page: Page) => page.getByTestId('composer-input')
const settled = (page: Page) => page.waitForTimeout(250)
const border = (page: Page) => island(page).evaluate(e => { const s = getComputedStyle(e); return [s.borderTopColor, s.borderRightColor, s.borderBottomColor, s.borderLeftColor, s.outlineStyle].join() })
const shot = async (page: Page, name: string) => { if (process.env.MDP_SS_DIR) { const h = page.viewportSize()!; await page.screenshot({ path: path.join(process.env.MDP_SS_DIR, `${name}.png`), clip: { x: 0, y: h.height - 330, width: h.width, height: 330 } }) } }
/** every visible part lies inside the island, and none overlaps its neighbour */
async function fits(page: Page) {
  const bad = await island(page).evaluate(root => {
    const R = root.getBoundingClientRect()
    const sel = '.atc-btn,.mode-chip,.model-chip,.agents-inline,.isl-key,.isl-gauge,.composer-stop,[data-testid=composer-steer],[data-testid=composer-send],textarea'
    const l = [...root.querySelectorAll<HTMLElement>(sel)].map(e => ({ n: e.dataset.testid ?? e.className, r: e.getBoundingClientRect(), over: e.tagName === 'BUTTON' && !e.matches('.model-chip') && e.scrollWidth > e.clientWidth + 1 })).filter(x => x.r.width > 0)
    const out: string[] = []
    for (const a of l) {
      if (a.r.left < R.left || a.r.right > R.right + .5 || a.r.top < R.top || a.r.bottom > R.bottom + .5) out.push(`${a.n} outside`)
      if (a.over) out.push(`${a.n} clipped`)
      for (const b of l) if (a.n < b.n && a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1) out.push(`${a.n} x ${b.n}`)
    }
    // only what the island itself adds: the pinned header is wider than a 380 px page on its own
    for (const e of [root, ...root.querySelectorAll('*')]) { const r = e.getBoundingClientRect(); if (r.width > 1 && r.right > window.innerWidth + .5 && !e.closest('.composer-tray')) out.push(`${e.className} past the window`) }
    return out
  })
  expect(bad).toEqual([])
}

test('at rest one line; focus opens the card; leaving it empty folds it; a draft keeps it open', async ({ page }) => {
  await start(page)
  const rest = (await island(page).boundingBox())!
  expect(rest.height).toBeLessThanOrEqual(46)
  await expect(page.getByTestId('composer-send')).toBeHidden()
  await page.keyboard.press('i')
  await expect(box(page)).toBeFocused()
  await expect(page.getByTestId('composer-send')).toBeVisible()
  await expect(page.getByTestId('attach-button')).toBeVisible()
  await settled(page)
  expect((await island(page).boundingBox())!.height).toBeGreaterThan(rest.height + 20)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('composer-send')).toBeHidden()
  await box(page).fill('a draft')
  await page.keyboard.press('Escape')
  await expect(box(page)).not.toBeFocused()
  await expect(page.getByTestId('composer-send')).toBeVisible()
})

test('the border never changes: rest, focus, bypass, working', async ({ page }) => {
  await start(page)
  const b = await border(page)
  await box(page).focus(); await settled(page)
  expect(await border(page)).toBe(b)
  await ctl.push(mode('bypassPermissions'))
  await expect(page.getByTestId('mode-chip')).toHaveAttribute('data-mode', 'bypassPermissions')
  expect(await border(page)).toBe(b)
  await page.keyboard.press('Escape'); await settled(page)
  expect(await border(page)).toBe(b)
  await ctl.push(BUSY)
  await expect(page.getByTestId('composer-stop')).toBeVisible()
  expect(await border(page)).toBe(b)
  expect(await island(page).evaluate(e => getComputedStyle(e).animationName)).toBe('none')
})

test('bypass is named in both states, and a mode without risk is an icon at rest', async ({ page }) => {
  await start(page, { state: mode('bypassPermissions') })
  await expect(page.getByTestId('mode-chip-text')).toBeVisible()
  await expect(page.getByTestId('mode-chip')).toHaveText('Bypass')
  await box(page).focus()
  await expect(page.getByTestId('mode-chip')).toHaveText('Bypass permissions')
  await ctl.push(mode('plan'))
  await expect(page.getByTestId('mode-chip')).toHaveText('Plan')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('mode-chip-text')).toBeHidden()
  await expect(page.getByTestId('mode-chip')).toHaveAttribute('aria-label', 'Permission mode: Plan')
})

test('the card stays open under its pickers and while Tab walks its toolbar, and a click elsewhere folds it after the release', async ({ page }) => {
  await start(page)
  await box(page).focus(); await settled(page)
  await page.getByTestId('model-chip').click()
  await expect(page.getByTestId('model-picker')).toBeVisible()
  await expect(island(page)).toHaveClass(/open/)
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('model-chip')).toBeFocused()
  await expect(island(page)).toHaveClass(/open/)
  await box(page).focus()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('attach-button')).toBeFocused()
  await expect(island(page)).toHaveClass(/open/)
  await box(page).focus()
  await page.mouse.move(300, 200)
  await page.mouse.down()
  await settled(page)
  await expect(island(page)).toHaveClass(/open/)
  await page.mouse.up()
  await expect(island(page)).not.toHaveClass(/open/)
})

test('Steer shows while Claude works, enabled once there is text, in the plain text colour', async ({ page }) => {
  await start(page)
  await ctl.push(BUSY)
  await box(page).fill('nudge')
  await expect(page.getByTestId('composer-steer')).toBeEnabled()
  await expect(page.getByTestId('composer-steer')).toHaveCSS('color', await box(page).evaluate(e => getComputedStyle(e).color))
  await expect(page.getByTestId('composer-steer')).toBeVisible()
  await expect(page.getByTestId('composer-stop')).toBeVisible()
})

test('an unknown context is an empty ring without a tone', async ({ page }) => {
  await start(page, { status: statusReport(dirs.base, { context: { window: 1_000_000 } }) })
  await expect(page.getByTestId('status-context-pct')).toHaveText('—')
  await expect(page.getByTestId('status-context-pct')).not.toHaveClass(/tone/)
  await expect(page.locator('.isl-ring-arc')).toHaveCount(0)
})

test('controls without the field: the island shows the chips, the gauge and Stop', async ({ page }) => {
  await start(page, { agent: false, state: BUSY })
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByTestId('composer-stop')).toBeVisible()
  await fits(page)
  await shot(page, 'no-field')
})

for (const scheme of ['dark', 'light'] as const) for (const width of [380, 560, 760, 1100]) {
  test(`${scheme} ${width}: everything fits, at rest, in use and at its fullest`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.setViewportSize({ width, height: 700 })
    await start(page, { state: mode('bypassPermissions'), status: hotStatus() })
    await expect(page.getByTestId('status-five_hour-pct')).toHaveText('91%')
    const s = async (n: string) => { await settled(page); await fits(page); await shot(page, `${scheme}-${width}-${n}`) }
    await s('1-rest')
    const c = await island(page).evaluate(e => { const f = (q: string) => getComputedStyle(e.querySelector(q)!).color; return { bg: getComputedStyle(e).backgroundColor, ctx: f('.isl-ctx .isl-pct'), h5: f('.isl-lim.crit .isl-pct'), mode: f('.mode-chip'), key: f('.st-k') } })
    for (const k of ['ctx', 'h5', 'mode', 'key'] as const) expect(contrast(c[k], c.bg), k).toBeGreaterThanOrEqual(4.5)
    await box(page).focus()
    await s('2-open')
    await ctl.push(BUSY)
    await socketPost(path.join(d.runDir, 'ingest.sock'), '/queue', { session: SESSION, id: 'q1', state: 'queued', at: Date.now(), text: 'run the full suite and then fix what fails' })
    await expect(page.getByTestId('queued-send')).toBeVisible()
    await page.getByTestId('attach-input').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') })
    await box(page).fill('Refactor the status strip:\n- keep the 5h meter\n- fit a 380 px pane')
    await s('3-full')
    await page.getByTestId('mode-chip').click()
    await expect(page.getByTestId('mode-picker')).toBeVisible()
    await s('4-mode')
    await page.keyboard.press('Escape')
    await page.getByTestId('status-open').click()
    await expect(page.getByTestId('status-details')).toBeVisible()
    await s('5-status')
    await page.keyboard.press('Escape')
    await socketPost(path.join(d.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'a1', kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true })
    await expect(page.getByTestId('ask-banner')).toBeVisible()
    await s('6-ask')
  })
}
