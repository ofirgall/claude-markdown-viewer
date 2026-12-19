// The controls in both themes and with reduced motion (composer-controls 17.2): the chips' and the bypass row's colours resolve
// from the mode tokens of the theme in force, and under `prefers-reduced-motion: reduce` no picker, sheet, list or busy mark moves.
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { stubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { COMMANDS, makeWorkspace } from './complete-helpers'
import type { ControlsState } from '../src/shared/controls-protocol'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let ctl: ControlStub
const SESSION = 'ctl-theme'

test.beforeEach(async () => {
  dirs = makeDirs()
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
})
test.afterEach(async () => {
  await ctl?.disconnect()
  await d.kill()
  await stub.dispose()
  rmDirs(dirs)
})

const ALL: Partial<ControlsState> = { mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto'], switchable: 'keys' } }
async function start(page: Page, o: { phone?: boolean; state?: Partial<ControlsState> } = {}) {
  const ws = makeWorkspace(dirs.base)
  await new Pusher(d, SESSION).push([user('Prompt 1'), asst('Answer 1'), user('Prompt 2'), asst('Answer 2')], { meta: { ...META, workspace: ws }, ended: true })
  stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  ctl = createControlStub(d, SESSION, { cwd: ws, ...ALL, ...o.state })
  await ctl.connect()
  await ctl.commands(COMMANDS)
  await page.goto(o.phone ? d.url(SESSION).replace('?k=', '?layout=phone&k=') : d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await expect(page.getByTestId(o.phone ? 'mode-badge' : 'mode-chip')).toBeVisible()
}
/** a CSS colour expression resolved to rgb() the way the browser computes it */
const resolve = (page: Page, v: string) => page.evaluate(v => {
  const e = document.createElement('div'); e.style.color = v; document.body.append(e)
  const c = getComputedStyle(e).color; e.remove(); return c
}, v)
/** animations and transitions running in the element's subtree */
const moving = (page: Page, testid: string) => page.getByTestId(testid).evaluate(e => e.getAnimations({ subtree: true }).map(a => (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? 'anim'))

for (const scheme of ['dark', 'light'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1280, height: 800 } })
    test('the mode chip, its picker rows and the bypass row take the theme\'s mode tokens', async ({ page }) => {
      await start(page)
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(scheme)
      const tokens: Record<string, string> = {}
      for (const t of ['--mode-plan', '--mode-edits', '--mode-auto', '--mode-bypass', '--mode-default', '--err-fg', '--panel']) tokens[t] = await resolve(page, `var(${t})`)
      expect(tokens['--mode-bypass']).toBe(tokens['--err-fg']) // bypass is the error colour
      expect(tokens['--mode-plan']).toBe(scheme === 'light' ? 'rgb(10, 123, 112)' : 'rgb(57, 210, 192)')
      for (const [mode, token] of [['plan', '--mode-plan'], ['acceptEdits', '--mode-edits'], ['auto', '--mode-auto'], ['bypassPermissions', '--mode-bypass']] as const) {
        await ctl.push(s => ({ mode: { ...s.mode, value: mode } }))
        await expect(page.getByTestId('mode-chip')).toHaveAttribute('data-mode', mode)
        await expect(page.getByTestId('mode-chip')).toHaveCSS('border-top-color', tokens[token]!)
      }
      expect(await page.getByTestId('model-chip').evaluate(e => getComputedStyle(e).backgroundColor)).toBe(tokens['--panel'])
      await page.getByTestId('mode-chip').click()
      await expect(page.getByTestId('mode-opt-bypassPermissions').locator('.ctl-opt-name')).toHaveCSS('color', tokens['--mode-bypass']!)
      await expect(page.getByTestId('mode-opt-plan').locator('.ctl-opt-icon')).toHaveCSS('color', tokens['--mode-plan']!)
      await expect(page.getByTestId('mode-picker')).toHaveCSS('background-color', tokens['--panel']!)
    })
  })
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } })
  test('no animation or transition runs on a picker, the list or the pending mark; the pending text still shows', async ({ page }) => {
    await start(page)
    await page.getByTestId('mode-chip').click()
    await expect(page.getByTestId('mode-picker')).toBeVisible()
    expect(await page.getByTestId('mode-picker').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
    expect(await moving(page, 'mode-picker')).toEqual([])
    ctl.stepMs = 600
    await page.getByTestId('mode-opt-plan').click()
    await expect(page.getByTestId('mode-chip')).toHaveText('Default → Plan')
    expect(await page.locator('[data-testid=mode-chip] .ctl-spin').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
    expect(await moving(page, 'mode-chip')).toEqual([])
    await expect(page.getByTestId('mode-chip')).toHaveText('Plan', { timeout: 5000 })
    await page.getByTestId('model-chip').click()
    await page.getByTestId('thinking-switch').click()
    expect(await moving(page, 'model-picker')).toEqual([])
    await page.keyboard.press('Escape')
    await page.getByTestId('composer-input').click()
    await page.keyboard.type('/')
    await expect(page.getByTestId('complete-list')).toBeVisible()
    expect(await page.getByTestId('complete-list').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
    expect(await moving(page, 'complete-list')).toEqual([])
  })

  test('on the phone, the sheet and the confirmation appear without sliding', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await start(page, { phone: true })
    await page.getByTestId('mode-badge').click()
    await expect(page.getByTestId('mode-picker')).toBeVisible()
    expect(await page.getByTestId('mode-picker').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
    expect(await moving(page, 'mode-picker')).toEqual([])
    await page.getByTestId('mode-opt-bypassPermissions').click()
    await expect(page.getByTestId('mode-confirm')).toBeVisible()
    expect(await moving(page, 'mode-confirm')).toEqual([])
  })
})

test.describe('with motion', () => {
  test.use({ viewport: { width: 1280, height: 800 } })
  test('the picker fades in and the pending mark turns (the reduced-motion rules are what stops them)', async ({ page }) => {
    await start(page)
    await page.getByTestId('mode-chip').click()
    expect(await page.getByTestId('mode-picker').evaluate(e => getComputedStyle(e).animationName)).toBe('ctl-fade')
    ctl.stepMs = 600
    await page.getByTestId('mode-opt-plan').click()
    await expect(page.getByTestId('mode-chip')).toHaveText('Default → Plan')
    expect(await page.locator('[data-testid=mode-chip] .ctl-spin').evaluate(e => getComputedStyle(e).animationName)).toBe('ctl-spin')
    await expect(page.getByTestId('mode-chip')).toHaveText('Plan', { timeout: 5000 })
  })
})
