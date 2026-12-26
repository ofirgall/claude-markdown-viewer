// The composer's session controls on the desktop page (composer-controls groups 10–13), against the real daemon, the bridge stub
// for the prompt field, and a stand-in mod on the control channel (e2e/control-stub.ts).
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { stubPlugin, editorClient } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import type { ControlsState, Mode } from '../src/shared/controls-protocol'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let ctl: ControlStub
let p: Pusher
const SESSION = 'ctl-1'
const SHOTS = process.env.CC_SHOTS
test.use({ viewport: { width: 1280, height: 800 } })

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

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet '.repeat(10)
function msgs(turns = 4) {
  const m = []
  for (let t = 1; t <= turns; t++) m.push(user(`Prompt ${t}`), asst(Array.from({ length: 4 }, (_, i) => para(t, i)).join('\n\n')))
  return m
}
const BUSY: Partial<ControlsState> = { status: 'busy', turn: true }

/** A session (live: its last turn unsealed, unless `ended`), the stand-in agent (unless `agent: false`), the control stub, and the page. */
async function start(page: Page, o: { agent?: boolean; ended?: boolean; state?: Partial<ControlsState>; connect?: boolean } = {}) {
  p = new Pusher(d, SESSION)
  await p.push(msgs(), { meta: META, ...(o.ended ? { ended: true } : {}) })
  if (o.agent !== false) stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  ctl = createControlStub(d, SESSION, o.state)
  if (o.connect !== false) await ctl.connect()
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}
const indexControls = (page: Page) => page.evaluate(async id => (await (await fetch(`/api/s/${id}/index`)).json()).controls, SESSION)
const stopBtn = (page: Page) => page.getByTestId('composer-stop')
const modeChip = (page: Page) => page.getByTestId('mode-chip')
const modelChip = (page: Page) => page.getByTestId('model-chip')
const note = (page: Page) => page.getByTestId('control-error')
const box = (page: Page) => page.getByTestId('composer-input')
const ofOp = (op: string) => ctl.requests.filter(r => r.op === op)
const setModeState = (value: Mode, over: Partial<ControlsState['mode']> = {}) => ctl.push(s => ({ mode: { ...s.mode, value, ...over } }))
const shot = async (page: Page, name: string) => { if (SHOTS) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(SHOTS, name) }) } }

// ---- 10.4 / 10.2

test('the index says the controls are available while the stub holds the stream, and not after', async ({ page }) => {
  await start(page, { connect: false })
  expect(await indexControls(page)).toEqual({ available: false })
  await expect(modeChip(page)).toHaveCount(0)
  await ctl.connect()
  await expect.poll(async () => (await indexControls(page)).available).toBe(true)
  expect((await indexControls(page)).state.mode.value).toBe('default')
  expect((await indexControls(page)).state.cwd).not.toMatch(/^\/Users\//)
  await expect(modeChip(page)).toBeVisible()
  await ctl.disconnect()
  await expect.poll(async () => (await indexControls(page)).available).toBe(false)
  await expect(modeChip(page)).toHaveCount(0)
})

test('without controls the composer has its old shape: the field over the row, no chips, no Stop, empty zones take no room', async ({ page }) => {
  await start(page, { connect: false })
  await expect(box(page)).toBeVisible()
  await expect(page.locator('.composer-tools .ctl-chip')).toHaveCount(0)
  await expect(stopBtn(page)).toHaveCount(0)
  const g = await page.evaluate(() => {
    const f = document.querySelector('.composer-field')!.getBoundingClientRect()
    const t = document.querySelector('.composer textarea')!.getBoundingClientRect()
    return { dw: f.width - t.width, lead: getComputedStyle(document.querySelector('.composer-lead')!).display, trail: getComputedStyle(document.querySelector('.composer-trail')!).display }
  })
  expect(g).toEqual({ dw: 0, lead: 'none', trail: 'none' })
})

// ---- 11.1 Stop

test('Stop shows with the Working indicator, one request on a double click, "Stopping…" until the turn ends', async ({ page }) => {
  await start(page, { state: BUSY })
  await expect(page.getByTestId('working')).toBeVisible()
  await expect(stopBtn(page)).toBeVisible()
  await expect(stopBtn(page)).toContainText('Stop')
  // the row's order: tools … Stop, Steer, Send
  const order = await page.evaluate(() => [...document.querySelector('.composer-row')!.children].map(e => (e as HTMLElement).dataset.testid ?? e.className))
  expect(order.slice(-3)).toEqual(['composer-stop', 'composer-steer', 'composer-send'])
  await shot(page, 'desktop-working.png')
  ctl.handle(r => (r.op === 'stop' ? new Promise(res => setTimeout(() => res({ ok: true, result: 'stopped' }), 300)) : undefined))
  await stopBtn(page).dblclick()
  await expect(stopBtn(page)).toHaveText(/Stopping…/)
  await expect(stopBtn(page)).toBeDisabled()
  await page.waitForTimeout(600)
  expect(ofOp('stop')).toHaveLength(1)
  expect(ofOp('stop')[0]!.args).toEqual({ from: 'desktop' })
  await expect(stopBtn(page)).toHaveText(/Stopping…/) // the answer came; the turn has not ended yet
  await ctl.push({ status: 'idle', turn: false })
  await p.append([], { meta: META, ended: true })
  await expect(stopBtn(page)).toHaveCount(0)
  await expect(page.getByTestId('working')).toHaveCount(0)
})

test('a queued line stays after Stop', async ({ page }) => {
  await start(page, { state: BUSY })
  await socketPost(path.join(d.runDir, 'ingest.sock'), '/queue', { session: SESSION, id: 'q1', state: 'queued', at: Date.now(), text: 'next thing to do' })
  await expect(page.getByTestId('queued-send')).toBeVisible()
  await stopBtn(page).click()
  await expect.poll(() => ofOp('stop').length).toBe(1)
  await ctl.push({ status: 'idle', turn: false })
  await p.append([], { meta: META, ended: true })
  await expect(stopBtn(page)).toHaveCount(0)
  await expect(page.getByTestId('queued-send')).toBeVisible()
})

test('a failed Stop (504) enables the button again with a note', async ({ page }) => {
  await start(page, { state: BUSY })
  ctl.failNext('timeout', 'the session did not answer in time', 'stop')
  await stopBtn(page).click()
  await expect(note(page)).toHaveText(/Could not stop: Claude Code did not answer in time\./)
  await expect(note(page)).toHaveAttribute('role', 'alert')
  await expect(stopBtn(page)).toBeEnabled()
  await expect(stopBtn(page)).toContainText('Stop')
  await page.getByTestId('control-error-dismiss').click()
  await expect(note(page)).toHaveCount(0)
})

test('no Stop without controls, even while Claude works', async ({ page }) => {
  await start(page, { connect: false })
  await expect(page.getByTestId('working')).toBeVisible()
  await expect(box(page)).toBeVisible()
  await page.waitForTimeout(300)
  await expect(stopBtn(page)).toHaveCount(0)
})

test('with the agent unreachable, the bar has the chips and Stop and no field; Stop ends the turn', async ({ page }) => {
  await start(page, { agent: false, state: BUSY })
  await expect(page.getByTestId('composer')).toBeVisible()
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByTestId('composer-send')).toHaveCount(0)
  await expect(modeChip(page)).toBeVisible()
  await stopBtn(page).click()
  await expect.poll(() => ofOp('stop').length).toBe(1)
  await ctl.push({ status: 'idle', turn: false })
  await p.append([], { meta: META, ended: true })
  await expect(stopBtn(page)).toHaveCount(0)
  await expect(modeChip(page)).toBeVisible() // the bar stays for the chips
  await ctl.disconnect()
  await expect(page.getByTestId('composer')).toHaveCount(0)
})

// ---- 11.2 the Stop key

test('Cmd/Ctrl+. stops from the page and from the composer (text and focus kept); nothing when idle; Esc does not stop', async ({ page }) => {
  await start(page, { state: BUSY })
  await page.locator('body').click({ position: { x: 5, y: 300 } })
  await page.keyboard.press('ControlOrMeta+Period')
  await expect.poll(() => ofOp('stop').length).toBe(1)

  await box(page).focus()
  await page.keyboard.type('keep this')
  await page.waitForTimeout(400) // the first request is over
  await page.keyboard.press('ControlOrMeta+Period')
  await expect.poll(() => ofOp('stop').length).toBe(2)
  await expect(box(page)).toBeFocused()
  await expect(box(page)).toHaveValue('keep this')

  await page.keyboard.press('Escape')
  await expect(box(page)).not.toBeFocused()
  await expect.poll(() => editorClient(stub, SESSION).get().text).toBe('keep this')
  await page.waitForTimeout(300)
  expect(ofOp('stop')).toHaveLength(2) // Esc did not stop

  await ctl.push({ status: 'idle', turn: false })
  await p.append([], { meta: META, ended: true })
  await expect(stopBtn(page)).toHaveCount(0)
  await page.keyboard.press('ControlOrMeta+Period')
  await box(page).focus()
  await page.keyboard.press('ControlOrMeta+Period')
  await page.waitForTimeout(300)
  expect(ofOp('stop')).toHaveLength(2)
})

// ---- 12.1 the mode chip

const NAMES: Record<Mode, string> = { plan: 'Plan', default: 'Default', acceptEdits: 'Accept edits', auto: 'Auto', bypassPermissions: 'Bypass permissions' }

test('the mode chip names each mode and follows the stub without a reload; the model chip reads "opus · high"', async ({ page }) => {
  await start(page, { ended: true })
  await box(page).focus() // at rest the island shortens the names (island.spec.ts)
  await expect(modeChip(page)).toHaveText('Default')
  await expect(modelChip(page)).toContainText('opus · high')
  await expect(page.getByTestId('thinking-mark')).toBeVisible()
  for (const m of ['plan', 'acceptEdits', 'auto', 'bypassPermissions', 'default'] as Mode[]) {
    await setModeState(m)
    await expect(modeChip(page)).toHaveText(NAMES[m])
    await expect(modeChip(page)).toHaveAttribute('data-mode', m)
  }
  await setModeState('plan')
  await shot(page, 'desktop-idle-plan.png')
})

test('the mode colours have 4.5:1 contrast on the panel in the dark and the light theme', async ({ page }) => {
  await start(page, { ended: true })
  for (const theme of ['dark', 'light']) {
    const ratios = await page.evaluate(t => {
      if (t === 'light') document.documentElement.setAttribute('data-theme', 'light'); else document.documentElement.removeAttribute('data-theme')
      const rgb = (v: string) => {
        const e = document.createElement('div'); e.style.color = v; document.body.append(e)
        const m = getComputedStyle(e).color.match(/[\d.]+/g)!.map(Number); e.remove(); return m
      }
      const lum = ([r, g, b]: number[]) => [r, g, b].map(c => { c! /= 255; return c! <= 0.03928 ? c! / 12.92 : ((c! + 0.055) / 1.055) ** 2.4 }).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i]!, 0)
      const bg = lum(rgb('var(--panel)'))
      const out: Record<string, number> = {}
      for (const k of ['plan', 'edits', 'auto', 'bypass', 'default']) {
        const l = lum(rgb(`var(--mode-${k})`))
        out[k] = (Math.max(l, bg) + 0.05) / (Math.min(l, bg) + 0.05)
      }
      return out
    }, theme)
    for (const [k, r] of Object.entries(ratios)) expect(r, `${theme} ${k}`).toBeGreaterThanOrEqual(4.5)
  }
})

// ---- 12.2 the mode picker

test('picking Plan: the chip reads "Default → Plan" while the stub steps through Accept edits, never "Accept edits", then "Plan"', async ({ page }) => {
  await start(page, { ended: true })
  ctl.stepMs = 400
  await page.evaluate(() => {
    const seen: string[] = ((window as any).__chipTexts = [])
    const chip = () => document.querySelector('[data-testid=mode-chip-text]')
    new MutationObserver(() => { const t = chip()?.textContent; if (t && seen.at(-1) !== t) seen.push(t) }).observe(document.body, { subtree: true, childList: true, characterData: true })
  })
  const iconOf = () => modeChip(page).locator('svg').first().innerHTML()
  const defaultIcon = await iconOf()
  await modeChip(page).click()
  await expect(page.getByTestId('mode-picker')).toBeVisible()
  await expect(page.getByTestId('mode-opt-default')).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByTestId('mode-unseen')).toBeVisible()
  await shot(page, 'desktop-mode-picker.png')
  await page.getByTestId('mode-opt-plan').click()
  await expect(page.getByTestId('mode-picker')).toHaveCount(0)
  await expect(modeChip(page)).toHaveText('Default → Plan')
  await expect(modeChip(page)).toHaveAttribute('aria-busy', 'true')
  await expect(modeChip(page)).toHaveText('Plan', { timeout: 5000 })
  // the icon follows the mode too (it once kept the first mode's icon until a reload)
  expect(await iconOf()).not.toBe(defaultIcon)
  const texts: string[] = await page.evaluate(() => (window as any).__chipTexts)
  expect(texts).not.toContain('Accept edits')
  expect(texts.slice(texts.indexOf('Default → Plan'))).toEqual(['Default → Plan', 'Plan'])
  expect(ofOp('mode').map(r => r.args)).toEqual([{ value: 'plan', from: 'desktop' }])
})

test('a refused switch shows the reported mode and a note', async ({ page }) => {
  await start(page, { ended: true })
  ctl.failNext('mode_unavailable', 'not in the cycle', 'mode')
  await modeChip(page).click()
  await page.getByTestId('mode-opt-plan').click()
  await expect(note(page)).toHaveText(/This session does not offer Plan\. The mode is Default\./)
  await expect(modeChip(page)).toHaveText('Default')
})

test('disabled modes say why: busy in plan, waiting, plan-only; a second pick waits for the first', async ({ page }) => {
  await start(page, { state: { status: 'busy', turn: true, mode: { value: 'plan', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' } } })
  await modeChip(page).click()
  const def = page.getByTestId('mode-opt-default')
  await expect(def).toHaveAttribute('aria-disabled', 'true')
  await expect(def).toContainText('Not while Claude works. Stop first, or wait.')
  await def.click({ force: true })
  await expect(page.getByTestId('mode-picker')).toBeVisible() // a disabled row does nothing
  await page.keyboard.press('Escape')

  await ctl.push({ status: 'waiting' })
  await modeChip(page).click()
  for (const m of ['default', 'acceptEdits', 'bypassPermissions', 'auto']) {
    await expect(page.getByTestId(`mode-opt-${m}`)).toHaveAttribute('aria-disabled', 'true')
    await expect(page.getByTestId(`mode-opt-${m}`)).toContainText('Claude is waiting for your answer. Answer it first.')
  }
  await page.keyboard.press('Escape')

  await ctl.push({ status: 'idle', turn: false, mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'plan-only' } })
  await modeChip(page).click()
  await expect(page.getByTestId('mode-opt-plan')).not.toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByTestId('mode-opt-acceptEdits')).toContainText("This agent's terminal can't be sent the keys.")
  await page.keyboard.press('Escape')

  await ctl.push({ mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan'], switchable: 'keys' } })
  ctl.stepMs = 800
  await modeChip(page).click()
  await page.getByTestId('mode-opt-plan').click()
  await expect(modeChip(page)).toHaveAttribute('aria-busy', 'true')
  await modeChip(page).click()
  await expect(page.getByTestId('mode-opt-acceptEdits')).toContainText('Switching…')
  await page.getByTestId('mode-opt-acceptEdits').click({ force: true })
  await expect(modeChip(page)).toHaveText('Plan', { timeout: 5000 })
  expect(ofOp('mode')).toHaveLength(1)
})

// ---- 12.3 confirmation

test('bypass needs a confirmation: Cancel, Esc and the backdrop send nothing; confirm sends one confirmed request', async ({ page }) => {
  await start(page, { ended: true, state: { mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto'], switchable: 'keys' } } })
  ctl.cycle = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto']
  ctl.stepMs = 20
  const dlg = page.getByTestId('mode-confirm')
  const openConfirm = async () => {
    await modeChip(page).click()
    await page.getByTestId('mode-opt-bypassPermissions').click()
    await expect(dlg).toBeVisible()
    await expect(dlg).toHaveAttribute('role', 'alertdialog')
    await expect(page.getByTestId('mode-confirm-cancel')).toBeFocused()
  }
  await openConfirm()
  await expect(dlg).toContainText('Switch to bypass permissions?')
  await expect(dlg).toContainText('Claude will run every tool (commands, edits, network) without asking, until you switch back.')
  await shot(page, 'desktop-bypass-confirm.png')
  await page.getByTestId('mode-confirm-cancel').click()
  await expect(dlg).toHaveCount(0)
  await expect(modeChip(page)).toBeFocused()

  await openConfirm()
  await page.keyboard.press('Escape')
  await expect(dlg).toHaveCount(0)
  await expect(modeChip(page)).toBeFocused()

  await openConfirm()
  await page.getByTestId('mode-confirm-backdrop').click({ position: { x: 10, y: 10 } })
  await expect(dlg).toHaveCount(0)
  await page.waitForTimeout(200)
  expect(ofOp('mode')).toHaveLength(0)
  await expect(modeChip(page)).toHaveText('Default')

  await openConfirm()
  await page.getByTestId('mode-confirm-ok').click()
  await expect(dlg).toHaveCount(0)
  await expect(modeChip(page)).toBeFocused()
  await expect(modeChip(page)).toHaveText('Bypass', { timeout: 5000 })
  expect(ofOp('mode').map(r => r.args)).toEqual([{ value: 'bypassPermissions', confirm: true, from: 'desktop' }])
})

// ---- 13 model settings

test('the model picker: sonnet mid-turn, a bad value note, the default line, two changes in one opening', async ({ page }) => {
  await start(page, { state: BUSY })
  await expect(modelChip(page)).toContainText('opus · high')
  await modelChip(page).click()
  const picker = page.getByTestId('model-picker')
  await expect(picker).toBeVisible()
  await expect(page.getByTestId('model-default-note')).toContainText('Model and effort are saved as your default for new sessions')
  await expect(page.getByTestId('model-opt-opus')).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByTestId('model-opt-opus')).toContainText('claude-opus-5-5')
  await shot(page, 'desktop-model-picker.png')
  await page.getByTestId('model-opt-sonnet').click()
  await expect(modelChip(page)).toContainText('sonnet · high')
  await expect(picker).toBeVisible() // stays open for a second change
  await page.getByTestId('thinking-switch').click()
  await expect(page.getByTestId('thinking-switch')).toHaveAttribute('aria-checked', 'false')
  await expect(page.getByTestId('thinking-mark')).toHaveCount(0)
  expect(ctl.requests.map(r => [r.op, r.args.value])).toEqual([['model', 'sonnet'], ['thinking', false]])

  ctl.failNext('bad_value', 'not an option', 'model')
  await page.getByTestId('model-opt-haiku').click()
  await expect(note(page)).toHaveText(/This session does not offer that model\./)
  await expect(modelChip(page)).toContainText('sonnet · high')
  await page.keyboard.press('Escape')
  await expect(picker).toHaveCount(0)
  await expect(modelChip(page)).toBeFocused()
})

test('thinking locked is disabled with its reason; thinking missing has no switch', async ({ page }) => {
  await start(page, { ended: true, state: { thinking: { value: true, locked: true } } })
  await modelChip(page).click()
  await expect(page.getByTestId('thinking-switch')).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByTestId('thinking-locked')).toHaveText('Locked by settings.')
  await page.getByTestId('thinking-switch').click({ force: true })
  await page.waitForTimeout(200)
  expect(ofOp('thinking')).toHaveLength(0)
  await ctl.push({ thinking: null })
  await expect(page.getByTestId('thinking-switch')).toHaveCount(0)
  await expect(page.getByTestId('effort-opt-low')).toBeVisible()
})

test('a queued effort shows "high → low" waiting, on a second page too, and "low" once it applies', async ({ page, context }) => {
  await start(page, { state: BUSY })
  await modelChip(page).click()
  await page.getByTestId('effort-opt-low').click()
  await expect(modelChip(page)).toContainText('opus · high → low')
  await expect(page.getByTestId('effort-waiting')).toBeVisible()
  await expect(page.getByTestId('effort-queued')).toContainText('applies when Claude is idle')
  await shot(page, 'desktop-effort-queued.png')
  const other = await context.newPage()
  await other.goto(d.url(SESSION))
  await expect(other.getByTestId('model-chip')).toContainText('opus · high → low')
  await ctl.push({ status: 'idle', turn: false })
  await ctl.applyEffort()
  await expect(modelChip(page)).toContainText('opus · low')
  await expect(other.getByTestId('model-chip')).toContainText('opus · low')
  await expect(page.getByTestId('effort-waiting')).toHaveCount(0)
})

test('the controls going away closes an open picker', async ({ page }) => {
  await start(page, { ended: true })
  await modeChip(page).click()
  await expect(page.getByTestId('mode-picker')).toBeVisible()
  await ctl.disconnect()
  await expect(page.getByTestId('mode-picker')).toHaveCount(0)
  await expect(modeChip(page)).toHaveCount(0)
  await expect(box(page)).toBeVisible()
})
