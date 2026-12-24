// The session controls and the autocomplete in the phone layout (composer-controls 16), at 375×812 with touch, against the real
// daemon, the bridge stub for the prompt field and a stand-in mod (e2e/control-stub.ts) whose cwd is a scratch git workspace.
// The keyboard is simulated with a stand-in visualViewport, as e2e/phone-compose.spec.ts does.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher } from './fixtures'
import { stubPlugin, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { COMMANDS, makeWorkspace } from './complete-helpers'
import { messages, phoneUrl } from './phone-helpers'
import type { ControlsState } from '../src/shared/controls-protocol'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let ctl: ControlStub
let plugin: StubPlugin
let ws: string
const SESSION = 'phone-ctl'
const SHOTS = process.env.CC_SHOTS
const VH = 812
const KB = VH - 430 // the keyboard of an iPhone 13 mini leaves a 430 px visual viewport
test.use({ viewport: { width: 375, height: VH }, hasTouch: true, isMobile: true })

test.beforeEach(async ({ page }) => {
  dirs = makeDirs()
  ws = makeWorkspace(dirs.base)
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
  await page.addInitScript(() => {
    const vv: any = new EventTarget()
    let kb = 0
    Object.defineProperties(vv, {
      height: { get: () => window.innerHeight - kb }, width: { get: () => window.innerWidth }, offsetTop: { get: () => 0 }, offsetLeft: { get: () => 0 }, scale: { get: () => 1 },
    })
    ;(window as any).__keyboard = (h: number) => { kb = h; vv.dispatchEvent(new Event('resize')) }
    Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => vv })
  })
})
test.afterEach(async () => {
  await ctl?.disconnect()
  await d.kill()
  await stub.dispose()
  rmDirs(dirs)
})

const BUSY: Partial<ControlsState> = { status: 'busy', turn: true }
async function start(page: Page, o: { state?: Partial<ControlsState>; connect?: boolean } = {}) {
  await new Pusher(d, SESSION).push(messages({ turns: 6 }), { meta: { ...META, workspace: ws }, ended: !o.state?.turn })
  plugin = stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  ctl = createControlStub(d, SESSION, { cwd: ws, ...o.state })
  if (o.connect !== false) { await ctl.connect(); await ctl.commands(COMMANDS) }
  await page.goto(phoneUrl({ d } as any, SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.waitForTimeout(500)
}
const keyboard = (page: Page, h: number) => page.evaluate(h => (window as any).__keyboard(h), h)
const box = (page: Page) => page.getByTestId('composer-input')
const bar = async (page: Page) => (await page.getByTestId('composer').boundingBox())!
const rectOf = async (page: Page, testid: string, i = 0) => (await page.getByTestId(testid).nth(i).boundingBox())!
const ofOp = (op: string) => ctl.requests.filter(r => r.op === op)
const shot = async (page: Page, name: string) => { if (SHOTS) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(SHOTS, name) }) } }
const hOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
/** element boxes that are smaller than 44×44 */
const small = (page: Page, sel: string) => page.evaluate(s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && (r.width < 43.5 || r.height < 43.5)).map(r => `${Math.round(r.width)}×${Math.round(r.height)}`), sel)

// ---- 16.1 the bar

test('collapsed and working: one row of the same height, with the mode badge and Stop at the end of the field\'s row', async ({ page }) => {
  await start(page, { connect: false, state: BUSY })
  const plain = await bar(page)
  await ctl.connect()
  await expect(page.getByTestId('mode-badge')).toBeVisible()
  await expect(page.getByTestId('composer-stop')).toBeVisible()
  const withCtl = await bar(page)
  expect(Math.abs(withCtl.height - plain.height)).toBeLessThanOrEqual(1)
  const f = await rectOf(page, 'composer-input')
  for (const id of ['mode-badge', 'composer-stop']) {
    const r = await rectOf(page, id)
    expect(r.y + r.height / 2, id).toBeCloseTo(f.y + f.height / 2, -1) // on the field's row
    expect(r.x, id).toBeGreaterThan(f.x + f.width - 1)
  }
  expect(await page.locator('.composer-row').isVisible()).toBe(false)
  expect(await small(page, '[data-testid=mode-badge],[data-testid=composer-stop]')).toEqual([])
  await shot(page, 'phone-collapsed-working.png')
})

test('Stop tapped while typing keeps the focus (the keyboard) and the text, and ends the turn', async ({ page }) => {
  await start(page, { state: BUSY })
  await box(page).tap()
  await keyboard(page, KB)
  await box(page).fill('half a thought')
  await expect(page.getByTestId('mode-badge')).toHaveCount(0) // the expanded bar has the chip instead
  await page.getByTestId('composer-stop').tap()
  await expect.poll(() => ofOp('stop').length).toBe(1)
  expect(ofOp('stop')[0]!.args).toEqual({ from: 'phone' })
  await expect(box(page)).toBeFocused()
  await expect(box(page)).toHaveValue('half a thought')
})

test('the expanded bar fits bypass, sonnet[1m] · xhigh, Steer and Send in 375 px, chips ellipsized, every target 44 px', async ({ page }) => {
  await start(page, { state: { ...BUSY, mode: { value: 'bypassPermissions', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' },
    model: { value: 'sonnet[1m]', id: 'claude-sonnet-5-5', options: ['default', 'sonnet', 'opus', 'sonnet[1m]'], locked: false },
    effort: { value: 'xhigh', levels: ['low', 'medium', 'high', 'xhigh', 'max'], source: 'turn' } } })
  await box(page).tap()
  await box(page).fill('fix the flaky test in the list spec')
  await expect(page.getByTestId('composer-steer')).toBeVisible()
  await expect(page.getByTestId('mode-chip')).toHaveText('Bypass')
  const b = await bar(page)
  const boxes = await Promise.all(['mode-chip', 'model-chip', 'composer-steer', 'composer-send'].map(id => rectOf(page, id)))
  for (const r of boxes) { expect(r.x).toBeGreaterThanOrEqual(b.x); expect(r.x + r.width).toBeLessThanOrEqual(b.x + b.width + 0.5) }
  // one line, in order, no overlap
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i]!.x).toBeGreaterThanOrEqual(boxes[i - 1]!.x + boxes[i - 1]!.width - 0.5)
    expect(Math.abs(boxes[i]!.y + boxes[i]!.height / 2 - (boxes[0]!.y + boxes[0]!.height / 2))).toBeLessThan(4)
  }
  expect(boxes[2]!.width).toBeGreaterThanOrEqual(71) // buttons never shrink
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  const ell = await page.evaluate(() => [...document.querySelectorAll('.composer-tools .ctl-chip-text')].map(e => getComputedStyle(e).textOverflow))
  expect(ell).toEqual(['ellipsis', 'ellipsis'])
  expect(await page.getByTestId('model-chip-text').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true) // "sonnet[1m] · xhigh" is cut
  expect(await small(page, '.composer-tools .ctl-chip,[data-testid=composer-stop],[data-testid=composer-steer],[data-testid=composer-send]')).toEqual([])
  await shot(page, 'phone-expanded-longest.png')
})

// ---- 16.2 sheets

test('the mode sheet opens from the collapsed bar without the keyboard; Plan requests plan and closes it', async ({ page }) => {
  await start(page)
  await page.getByTestId('mode-badge').tap()
  const sheet = page.getByTestId('mode-picker')
  await expect(sheet).toBeVisible()
  await expect(box(page)).not.toBeFocused()
  await page.waitForTimeout(250) // the sheet's slide (160 ms)
  const s = (await sheet.boundingBox())!
  expect(Math.round(s.y + s.height)).toBe(VH) // a sheet from the bottom
  expect(s.width).toBeGreaterThan(370)
  expect(await small(page, '[data-testid=mode-picker] [data-item]')).toEqual([])
  await shot(page, 'phone-mode-sheet.png')
  await page.getByTestId('mode-opt-plan').tap()
  await expect(sheet).toHaveCount(0)
  await expect.poll(() => ofOp('mode').map(r => r.args)).toEqual([{ value: 'plan', from: 'phone' }])
  await expect(box(page)).not.toBeFocused()
  await expect(page.getByTestId('mode-badge')).toHaveAttribute('data-mode', 'plan', { timeout: 5000 })
})

test('the model sheet from the expanded bar writes the draft at opening and gives the focus back to the field at closing', async ({ page }) => {
  await start(page)
  await box(page).tap()
  await box(page).fill('a draft in progress')
  await page.getByTestId('model-chip').tap()
  await expect(page.getByTestId('model-picker')).toBeVisible()
  await expect(box(page)).not.toBeFocused() // the keyboard closed
  await expect.poll(() => stub.draft(`session:${SESSION}`).text).toBe('a draft in progress')
  await page.getByTestId('effort-opt-low').tap()
  await expect(page.getByTestId('model-chip')).toContainText('opus · low')
  await page.getByTestId('ctl-backdrop').tap({ position: { x: 180, y: 60 } })
  await expect(page.getByTestId('model-picker')).toHaveCount(0)
  await expect(box(page)).toBeFocused()
  await expect(box(page)).toHaveValue('a draft in progress')
})

test('a disabled mode shows its reason as text in the sheet', async ({ page }) => {
  await start(page, { state: { ...BUSY, mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan', 'auto'], switchable: 'keys' } } })
  await page.getByTestId('mode-badge').tap()
  const def = page.getByTestId('mode-opt-default')
  await expect(def).toHaveAttribute('aria-disabled', 'true')
  await expect(def.getByTestId('mode-opt-reason')).toBeVisible()
  await expect(def.getByTestId('mode-opt-reason')).toHaveText('Not while Claude works. Stop first, or wait.')
})

test('bypass on the phone: a confirmation sheet, nothing sent before confirm, one confirmed request after', async ({ page }) => {
  await start(page, { state: { mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' } } })
  ctl.cycle = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto']
  ctl.stepMs = 20
  await page.getByTestId('mode-badge').tap()
  await page.getByTestId('mode-opt-bypassPermissions').tap()
  const dlg = page.getByTestId('mode-confirm')
  await expect(dlg).toBeVisible()
  await expect(dlg).toContainText('Switch to bypass permissions?')
  await page.waitForTimeout(250)
  const r = (await dlg.boundingBox())!
  expect(Math.round(r.y + r.height)).toBe(VH)
  const cancel = await rectOf(page, 'mode-confirm-cancel')
  const ok = await rectOf(page, 'mode-confirm-ok')
  expect(cancel.y).toBeLessThan(ok.y) // Cancel first
  expect(cancel.width).toBeGreaterThan(300)
  expect(ok.height).toBeGreaterThanOrEqual(44)
  await shot(page, 'phone-bypass-confirm.png')
  await page.waitForTimeout(200)
  expect(ofOp('mode')).toHaveLength(0)
  await page.getByTestId('mode-confirm-ok').tap()
  await expect.poll(() => ofOp('mode').map(x => x.args)).toEqual([{ value: 'bypassPermissions', confirm: true, from: 'phone' }])
})

// ---- 16.3 the lists

async function openList(page: Page, typed: string) {
  await box(page).tap()
  await keyboard(page, KB)
  await expect.poll(async () => { const b = await bar(page); return Math.round(b.y + b.height) }).toBe(VH - KB)
  await page.waitForTimeout(150)
  const before = { bar: await bar(page), y: await page.evaluate(() => window.scrollY) }
  await page.keyboard.type(typed)
  await expect(page.getByTestId('complete-list')).toBeVisible()
  await expect(page.getByTestId('complete-row').first()).toBeVisible()
  return before
}

test('`/` with the keyboard open: the list sits between the header and the field, 44 px rows, 4.5 showing; the bar and scroll stay', async ({ page }) => {
  await start(page)
  const before = await openList(page, '/')
  const l = (await page.getByTestId('complete-list').boundingBox())!
  const header = (await page.locator('header').first().boundingBox())!
  const f = await rectOf(page, 'composer-input')
  expect(l.y).toBeGreaterThanOrEqual(header.y + header.height)
  expect(l.y + l.height).toBeLessThanOrEqual(f.y)
  expect(l.height).toBeLessThanOrEqual(4.5 * 44 + 12)
  expect(l.width).toBeGreaterThan(355)
  expect(await small(page, '[data-testid=complete-row]')).toEqual([])
  expect(await page.getByTestId('complete-list').evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true) // the rest scrolls
  const after = await bar(page)
  expect(Math.abs(after.height - before.bar.height)).toBeLessThanOrEqual(1)
  expect(Math.abs(after.y - before.bar.y)).toBeLessThanOrEqual(1)
  expect(await page.evaluate(() => window.scrollY)).toBe(before.y)
  // the newest turn still shows above the list
  const turnVisible = await page.evaluate(top => [...document.querySelectorAll('section.turn[data-mounted="true"] .md')].some(e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom > 80 && r.top < top }), l.y)
  expect(turnVisible).toBe(true)
  await shot(page, 'phone-slash-list.png')
})

test('a tap on a row chooses it with the field still focused; the caret at the end', async ({ page }) => {
  await start(page)
  await openList(page, '/co')
  await page.getByTestId('complete-row').filter({ hasText: '/compact' }).tap()
  await expect(box(page)).toHaveValue('/compact ')
  await expect(box(page)).toBeFocused()
  expect(await box(page).evaluate(e => (e as HTMLTextAreaElement).selectionStart)).toBe(9)
  await expect(page.getByTestId('complete-list')).toHaveCount(0)
})

test('`@` on the phone: file rows above the keyboard; a drag in the list scrolls it and never changes the turn', async ({ page }) => {
  await start(page)
  const before = await openList(page, 'look at @')
  await expect(page.getByTestId('complete-row').first()).toHaveAttribute('data-value', /.+/)
  await page.keyboard.type('comp')
  await expect(page.getByTestId('complete-row').first()).toHaveAttribute('data-value', 'src/web/conversation/Composer.tsx')
  await shot(page, 'phone-file-list.png')
  await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace')
  await expect(page.getByTestId('complete-row')).not.toHaveCount(1)
  const turn0 = await page.evaluate(() => location.hash)
  const l = (await page.getByTestId('complete-list').boundingBox())!
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: string, pts: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, id) => ({ ...p, id })) })
  // a sideways swipe (the turn gesture) and a vertical drag, both inside the list
  for (const [from, to] of [[{ x: l.x + l.width - 20, y: l.y + l.height / 2 }, { x: l.x + 20, y: l.y + l.height / 2 }], [{ x: l.x + l.width / 2, y: l.y + l.height - 10 }, { x: l.x + l.width / 2, y: l.y + 10 }]] as const) {
    await touch('touchStart', [from])
    for (let i = 1; i <= 8; i++) await touch('touchMove', [{ x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }])
    await touch('touchEnd', [])
    await page.waitForTimeout(250)
  }
  await cdp.detach()
  expect(await page.evaluate(() => window.scrollY)).toBe(before.y)
  const turn1 = await page.evaluate(() => location.hash)
  expect(turn1).toBe(turn0)
  await expect(box(page)).toBeFocused()
})

// ---- composer-sources 5.2, 5.3: word chips

const LONG = 'rateLimiterForTheWholeConversationViewThatGoesOnAndOnAndOn'
const WORDS = [LONG, 'rateCap', 'rateLog', 'queryIndex', 'queueDepth', 'queryPlanner', 'queueWorker', 'queryCache', 'queueLimit', 'queryResult', 'queueDrain', 'queryString', 'queueFlush', 'queryBuilder']
const chips = (page: Page) => page.getByTestId('word-chips')
const chip = (page: Page) => page.getByTestId('word-chip')
const chipWords = (page: Page) => chip(page).evaluateAll(c => c.map(e => (e as HTMLElement).dataset.value))
const scrolled = (page: Page) => chips(page).evaluate(e => e.scrollLeft)

/** the composer focused with the keyboard open and the catalogue `words` */
async function openComposer(page: Page, words = WORDS) {
  await page.route('**/api/s/*/words', r => r.fulfill({ json: { rev: 'w', words } }))
  await start(page)
  await box(page).tap()
  await keyboard(page, KB)
  await expect.poll(async () => { const b = await bar(page); return Math.round(b.y + b.height) }).toBe(VH - KB)
  await page.waitForTimeout(150)
}

test('words are one row of chips on the field: 44 px, at most 8, the bar and the scroll as before, in both themes', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('rename ')
  const before = { bar: await bar(page), y: await page.evaluate(() => window.scrollY) }
  await page.keyboard.type('que')
  await expect(chip(page)).toHaveCount(8)
  await expect(page.getByTestId('complete-list')).toHaveCount(0)
  await expect(page.getByTestId('complete-live')).toHaveText('8 words')
  await expect(box(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(box(page)).toHaveAttribute('aria-controls', (await chips(page).getAttribute('id'))!)
  await expect(chips(page)).toHaveAttribute('role', 'listbox')
  await expect(box(page)).not.toHaveAttribute('aria-activedescendant')
  const r = (await chips(page).boundingBox())!
  const f = await rectOf(page, 'composer-input')
  expect(r.y + r.height).toBeLessThanOrEqual(f.y)
  expect(f.y - (r.y + r.height)).toBeLessThanOrEqual(6)
  expect(r.width).toBeGreaterThan(355)
  expect(r.height).toBeLessThan(60)
  const boxes = await chip(page).evaluateAll(c => c.map(e => { const b = e.getBoundingClientRect(); return { y: Math.round(b.y), w: b.width } }))
  expect(new Set(boxes.map(b => b.y)).size).toBe(1) // one row
  expect(await small(page, '[data-testid=word-chip]')).toEqual([])
  expect(await chips(page).evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true)
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  const after = await bar(page)
  expect(Math.abs(after.height - before.bar.height)).toBeLessThanOrEqual(1)
  expect(Math.abs(after.y - before.bar.y)).toBeLessThanOrEqual(1)
  expect(await page.evaluate(() => window.scrollY)).toBe(before.y)
  const theme = (t: string) => page.evaluate(t => document.documentElement.setAttribute('data-theme', t), t)
  for (const t of ['light', 'dark']) { await theme(t); await shot(page, `phone-word-chips-${t}.png`) }
  // a long word is cut rather than filling the row
  await box(page).fill('')
  await page.keyboard.type('rat')
  await expect.poll(() => chipWords(page)).toEqual(['rateCap', 'rateLog', LONG])
  const long = chip(page).nth(2)
  expect((await long.boundingBox())!.width).toBeLessThanOrEqual(r.width * 0.65)
  expect(await long.locator('.wc-text').evaluate(e => e.scrollWidth > e.clientWidth && getComputedStyle(e).textOverflow)).toBe('ellipsis')
  await chips(page).evaluate(e => { e.scrollLeft = e.scrollWidth })
  for (const t of ['light', 'dark']) { await theme(t); await shot(page, `phone-word-chips-long-${t}.png`) }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(await chips(page).evaluate(e => getComputedStyle(e).animationName)).toBe('none')
})

test('a tapped chip writes its word once, with the field focused; then a typed space follows it', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('rename que')
  await chip(page).filter({ hasText: 'queryIndex' }).tap()
  await expect(box(page)).toHaveValue('rename queryIndex')
  await expect(box(page)).toBeFocused()
  expect(await box(page).evaluate(e => (e as HTMLTextAreaElement).selectionStart)).toBe(17)
  await page.keyboard.type(' ')
  await expect(box(page)).toHaveValue('rename queryIndex ')
  await expect(chips(page)).toHaveCount(0)
})

test('Enter is a newline; Tab enters the chips, scrolls to the highlighted one and stops at the 8th', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('que')
  await expect(chip(page)).toHaveCount(8)
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('que\n')
  await expect(chips(page)).toHaveCount(0)
  await page.keyboard.type('que')
  await expect(chip(page)).toHaveCount(8)
  for (let i = 0; i < 8; i++) await page.keyboard.press('Tab')
  await expect(box(page)).toHaveAttribute('aria-activedescendant', 'cl-opt-7')
  await expect.poll(() => scrolled(page)).toBeGreaterThan(0)
  const r = (await chips(page).boundingBox())!
  const c = (await chip(page).nth(7).boundingBox())!
  expect(c.x).toBeGreaterThanOrEqual(r.x)
  expect(c.x + c.width).toBeLessThanOrEqual(r.x + r.width)
  await page.keyboard.press('Tab')
  await expect(box(page)).toHaveAttribute('aria-activedescendant', 'cl-opt-0')
  await expect.poll(() => scrolled(page)).toBe(0)
})

test('a sideways drag scrolls the chips and chooses nothing; the turn stays; new rows start at the left; no match, no row', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('que')
  await expect(chip(page)).toHaveCount(8)
  const at = { hash: await page.evaluate(() => location.hash), y: await page.evaluate(() => window.scrollY) }
  const r = (await chips(page).boundingBox())!
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: string, x?: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: r.y + r.height / 2, id: 0 }] })
  await touch('touchStart', r.x + r.width - 20)
  for (let i = 1; i <= 8; i++) await touch('touchMove', r.x + r.width - 20 - (r.width - 40) * i / 8)
  await touch('touchEnd')
  await cdp.detach()
  await expect.poll(() => scrolled(page)).toBeGreaterThan(0)
  await page.waitForTimeout(400)
  await expect(box(page)).toHaveValue('que')
  await expect(box(page)).toBeFocused()
  expect(await page.evaluate(() => location.hash)).toBe(at.hash)
  expect(await page.evaluate(() => window.scrollY)).toBe(at.y)
  await page.keyboard.type('r')
  await expect.poll(() => chipWords(page)).not.toContain('queueDepth')
  expect(await scrolled(page)).toBe(0)
  await page.keyboard.type('zzz')
  await expect(chips(page)).toHaveCount(0)
  await expect(box(page)).toHaveAttribute('aria-expanded', 'false')
})

test('`/` is still a list, and a skill later in the text too', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('/co')
  await expect(page.getByTestId('complete-list')).toBeVisible()
  await expect(chips(page)).toHaveCount(0)
  await box(page).fill('')
  await page.keyboard.type('then use /prop')
  await expect(page.getByTestId('complete-list')).toBeVisible()
  await expect(chips(page)).toHaveCount(0)
})

/** what a composing keyboard does to the field: the value, then the composition's events */
const ime = (page: Page, steps: ('start' | 'end' | { value: string; data: string })[]) => box(page).evaluate((e, steps) => {
  const ta = e as HTMLTextAreaElement
  let data = ''
  for (const s of steps) {
    if (s === 'start') ta.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    else if (s === 'end') ta.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data }))
    else {
      data = s.data
      ta.value = s.value
      ta.setSelectionRange(s.value.length, s.value.length)
      ta.dispatchEvent(new CompositionEvent('compositionupdate', { bubbles: true, data }))
      ta.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', data, isComposing: true }))
    }
  }
}, steps)

for (const [name, late] of [['puts the old word back', 'rename que'], ['adds the old word again', 'rename queryIndexque']] as const) {
  test(`composing: a late update that ${name} leaves the chosen word exactly once`, async ({ page }) => {
    await openComposer(page)
    await page.keyboard.type('rename ')
    await ime(page, ['start', { value: 'rename que', data: 'que' }])
    await chip(page).filter({ hasText: 'queryIndex' }).tap()
    await expect(box(page)).toHaveValue('rename queryIndex')
    await ime(page, [{ value: late, data: 'que' }, 'end'])
    await expect(box(page)).toHaveValue('rename queryIndex')
    await page.keyboard.type(' ')
    await expect(box(page)).toHaveValue('rename queryIndex ')
    // a later composition is its own: nothing is written over it
    await ime(page, ['start', { value: 'rename queryIndex que', data: 'que' }, 'end'])
    await expect(box(page)).toHaveValue('rename queryIndex que')
  })
}

test('composing: what is typed after the tap stays', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('rename ')
  await ime(page, ['start', { value: 'rename que', data: 'que' }])
  await chip(page).filter({ hasText: 'queryIndex' }).tap()
  await page.keyboard.type(' now')
  await ime(page, ['end'])
  await expect(box(page)).toHaveValue('rename queryIndex now')
})

test('composing through Chrome\'s input method: a tap, then a space', async ({ page }) => {
  await openComposer(page)
  await page.keyboard.type('rename ')
  const cdp = await page.context().newCDPSession(page)
  for (const s of ['q', 'qu', 'que']) await cdp.send('Input.imeSetComposition', { text: s, selectionStart: s.length, selectionEnd: s.length })
  await chip(page).filter({ hasText: 'queryIndex' }).tap()
  await expect(box(page)).toHaveValue('rename queryIndex')
  await expect(box(page)).toBeFocused()
  await cdp.send('Input.insertText', { text: ' ' })
  await expect(box(page)).toHaveValue('rename queryIndex ')
  await cdp.detach()
})
