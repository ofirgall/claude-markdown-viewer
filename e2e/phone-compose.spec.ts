// The phone's composer (a bar above the keyboard) and ask sheet (mobile-viewer 6.3), against the real daemon with a stand-in agent and a stand-in mod.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher } from './fixtures'
import { editorClient, stubPlugin, type EditorClient, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { messages, phoneUrl } from './phone-helpers'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let plugin: StubPlugin
let editor: EditorClient
const SESSION = 'phone-c1'
const sock = () => path.join(d.runDir, 'ingest.sock')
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

async function start(page: Page, ops: Parameters<typeof stubPlugin>[2] = ['read', 'fill', 'submit', 'steer']) {
  await new Pusher(d, SESSION).push(messages({ turns: 6 }), { meta: META })
  plugin = stubPlugin(stub, SESSION, ops)
  editor = editorClient(stub, SESSION)
  await page.goto(phoneUrl({ d } as any, SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.waitForTimeout(600)
}
const background = (page: Page) => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')) })
const foreground = (page: Page) => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }) })

// a stand-in visualViewport the tests shrink to simulate the keyboard (Chromium's own never moves without one)
test.beforeEach(async ({ page }) => {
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
const keyboard = (page: Page, h: number) => page.evaluate(h => (window as any).__keyboard(h), h)
const bar = async (page: Page) => (await page.getByTestId('composer').boundingBox())!
const VH = 812

test('focusing the composer keeps the conversation visible: the bar stays at the bottom, no sheet', async ({ page }) => {
  await start(page)
  const before = await bar(page)
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('composer-input')).toBeFocused()
  await expect(page.getByTestId('composer-sheet')).toHaveCount(0)
  const b = await bar(page)
  expect(b.y).toBeGreaterThan(VH * 0.6) // a short draft: the bar is only a little taller
  expect(b.y + b.height).toBeCloseTo(VH, 0)
  expect(b.height).toBeLessThan(before.height + 70)
  // some turn content is in view above the bar
  const visible = await page.evaluate(top => [...document.querySelectorAll('section.turn[data-mounted="true"] .md')].some(e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top < top - 20 && r.bottom > 80 }), b.y)
  expect(visible).toBe(true)
  await expect(page.getByTestId('composer-send')).toBeVisible()
})

test('the box grows with its text and stops at 40% of the visible viewport; text is 16px', async ({ page }) => {
  await start(page)
  const box = page.getByTestId('composer-input')
  await box.tap()
  expect(await box.evaluate(e => getComputedStyle(e).fontSize)).toBe('16px')
  const h0 = (await box.boundingBox())!.height
  await box.fill('one\ntwo\nthree')
  const h3 = (await box.boundingBox())!.height
  expect(h3).toBeGreaterThan(h0 + 20)
  await box.fill(Array.from({ length: 60 }, (_, i) => `line ${i}`).join('\n'))
  const hMax = (await box.boundingBox())!.height
  expect(hMax).toBeLessThanOrEqual(VH * 0.4 + 1)
  expect(hMax).toBeGreaterThan(VH * 0.4 - 30)
  expect(await box.evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true) // scrolls inside
  // the cap follows the visible viewport: with a keyboard up it is 40% of what is left
  await keyboard(page, 300)
  await expect.poll(async () => (await box.boundingBox())!.height).toBeLessThanOrEqual((VH - 300) * 0.4 + 1)
  // blur collapses it to one line
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await box.fill('')
  await expect.poll(async () => (await box.boundingBox())!.height).toBeCloseTo(h0, -1)
})

test('the bar sits at the visual viewport\'s bottom when the keyboard opens, and the ask banner stays above it', async ({ page }) => {
  await start(page)
  await page.getByTestId('composer-input').tap()
  await keyboard(page, 336)
  await expect.poll(async () => { const b = await bar(page); return Math.round(b.y + b.height) }).toBe(VH - 336)
  const b = await bar(page)
  void publish('kb1', 'question', Q('Which?', 'a', 'b'))
  const banner = page.getByTestId('ask-banner')
  await expect(banner).toBeVisible({ timeout: 3000 })
  const ab = (await banner.boundingBox())!
  expect(Math.round(ab.y + ab.height)).toBe(Math.round(b.y))
  // the list's padding follows the bar and the banner
  const pad = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('content')!).paddingBottom))
  expect(pad).toBeGreaterThanOrEqual(b.height + ab.height)
  await keyboard(page, 0)
  await expect.poll(async () => { const x = await bar(page); return Math.round(x.y + x.height) }).toBe(VH)
})

test('backgrounding the app writes the draft; the bar shows it when the reader is back', async ({ page }) => {
  await start(page)
  const box = page.getByTestId('composer-input')
  await box.tap()
  await expect(box).toBeFocused()
  await box.fill('typed on the phone')
  expect(editor.get().text).toBe('') // nothing written yet: the reader is still in the box
  await background(page)
  await expect.poll(() => editor.get().text).toBe('typed on the phone')
  await foreground(page)
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await expect(box).toHaveValue('typed on the phone')
})

test('Send and Steer buttons act as the desktop keys; a sent prompt collapses the bar', async ({ page }) => {
  await start(page)
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('composer-steer')).toBeDisabled() // nothing to send yet
  await page.getByTestId('composer-input').fill('steer this')
  await page.getByTestId('composer-steer').tap()
  await expect.poll(() => plugin.calls.filter(c => c.op === 'steer').length).toBe(1)
  expect(plugin.calls.find(c => c.op === 'steer')!.args.text).toBe('steer this')
  await expect(page.getByTestId('composer-input')).not.toBeFocused()
  await page.getByTestId('composer-input').tap()
  await page.getByTestId('composer-input').fill('send this')
  await page.getByTestId('composer-send').tap()
  await expect.poll(() => plugin.calls.filter(c => c.op === 'submit').length).toBe(1)
  expect(plugin.calls.find(c => c.op === 'submit')!.args.text).toBe('send this')
  await expect(page.getByTestId('composer-input')).not.toBeFocused()
  await expect(page.getByTestId('composer-send')).toBeHidden()
})

test('no Steer button when the agent cannot steer', async ({ page }) => {
  await start(page, ['read', 'fill', 'submit'])
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('composer-send')).toBeVisible()
  await expect(page.getByTestId('composer-steer')).toHaveCount(0)
})

test('a draft changed elsewhere shows the compact marker in the bar', async ({ page }) => {
  await start(page)
  await page.getByTestId('composer-input').tap()
  await page.getByTestId('composer-input').fill('mine')
  await editor.put('theirs')
  await expect(page.getByTestId('composer-elsewhere')).toBeVisible()
  const b = await bar(page)
  expect(b.height).toBeLessThan(VH * 0.4)
})

// ---- asks
const publish = (id: string, kind: string, payload: unknown, answerable = true) => socketPost(sock(), '/ask', { session: SESSION, id, kind, payload, answerable })
function waitFor(id: string): Promise<{ answer: any; from: string } | null> {
  return new Promise(resolve => {
    http.get({ socketPath: sock(), path: `/ask/${id}/wait?session=${SESSION}` }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => resolve(t.trim() ? JSON.parse(t.trim().split('\n')[0]!) : null))
    }).on('error', () => resolve(null))
  })
}
async function open(id: string, kind: string, payload: unknown) {
  await publish(id, kind, payload)
  const w = waitFor(id)
  await new Promise(r => setTimeout(r, 80))
  return w
}
const Q = (q: string, ...opts: string[]) => ({ questions: [{ question: q, options: opts }] })

test('an ask shows the banner without moving the scroll; tapping it opens the sheet, which steps through two asks in order', async ({ page }) => {
  await start(page)
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(1).tap() // an older turn
  await page.waitForTimeout(600)
  const y = await page.evaluate(() => window.scrollY)
  const first = open('a1', 'question', Q('Which first?', 'alpha', 'beta'))
  await expect(page.getByTestId('ask-banner')).toBeVisible({ timeout: 3000 })
  await expect(page.getByTestId('ask-banner')).toContainText('Which first?')
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(2)
  const second = open('a2', 'permission', { tool: 'Bash', summary: 'npm test' })
  await expect(page.getByTestId('ask-count')).toContainText('2 asks')
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(2)

  await page.getByTestId('ask-banner').tap()
  const sheet = page.getByTestId('ask-overlay')
  await expect(sheet).toBeVisible()
  const b = (await page.locator('.ask-dialog').boundingBox())!
  expect([b.x, b.y, b.width, b.height]).toEqual([0, 0, 375, 812])
  await expect(page.getByTestId('ask-pos')).toHaveText('1 of 2')
  await expect(page.getByTestId('ask-form')).toContainText('Which first?')
  // step to the second and back
  await page.getByTestId('ask-next').tap()
  await expect(page.getByTestId('ask-pos')).toHaveText('2 of 2')
  await expect(page.getByTestId('ask-form')).toHaveAttribute('data-kind', 'permission')
  await page.getByTestId('ask-prev').tap()
  await expect(page.getByTestId('ask-form')).toContainText('Which first?')
  // answer the first: the sheet moves on to the second
  await page.getByTestId('ask-option').nth(1).tap()
  await page.getByTestId('ask-submit').tap()
  const a1 = await first
  expect(a1!.from).toBe('phone')
  expect(a1!.answer).toEqual({ answers: [{ question: 'Which first?', labels: ['beta'] }] })
  await expect(page.getByTestId('ask-form')).toHaveAttribute('data-kind', 'permission')
  await expect(page.getByTestId('ask-pos')).toHaveCount(0) // one left: no stepper
  // close the sheet: the ask stays open and the banner stays
  await page.getByTestId('ask-close').tap()
  await expect(sheet).toHaveCount(0)
  await expect(page.getByTestId('ask-banner')).toBeVisible()
  void second
})

// ---- queued sends on the phone: compact rows inside the bar, at most two, the newest turn stays above it
const queue = (id: string, state: string, extra: Record<string, unknown> = {}) => socketPost(sock(), '/queue', { session: SESSION, id, state, at: Date.now(), ...extra })

test('queued sends are one ellipsized line each in the bar (two at most, then +N); they go when they enter', async ({ page }) => {
  await start(page)
  const before = await bar(page)
  await queue('q1', 'queued', { text: 'a very long prompt that goes on and on and on and on and on and on and on and on and on' })
  const rows = page.getByTestId('queued-send')
  await expect(rows).toHaveCount(1)
  const one = await bar(page)
  expect(one.y + one.height).toBeCloseTo(VH, 0)
  expect(before.height).toBeLessThan(one.height)
  expect(one.height - before.height).toBeLessThanOrEqual(24) // about one line
  const r = (await rows.first().boundingBox())!
  expect(r.width).toBeLessThanOrEqual(375)
  expect(r.height).toBeLessThan(22) // one line, not wrapped
  await queue('q2', 'queued', { text: 'second' })
  await queue('q3', 'queued', { text: 'third' })
  await queue('q4', 'queued', { text: 'fourth' })
  await expect(rows).toHaveCount(2)
  await expect(page.getByTestId('queued-more')).toHaveText('+2')
  const many = await bar(page)
  expect(many.height - before.height).toBeLessThanOrEqual(48)
  // the newest turn stays clear of the taller bar
  const gap = await page.evaluate(() => {
    const last = [...document.querySelectorAll('section.turn')].at(-1)!
    return document.querySelector('[data-testid=composer]')!.getBoundingClientRect().top - last.getBoundingClientRect().bottom
  })
  expect(gap).toBeGreaterThanOrEqual(-2)
  for (const id of ['q1', 'q2', 'q3', 'q4']) await queue(id, 'entered')
  await expect(page.getByTestId('composer-queued')).toHaveCount(0)
  expect((await bar(page)).height).toBeCloseTo(before.height, 0)
})

test('a dropped send shows the error line in the bar and the text comes back to the box', async ({ page }) => {
  await start(page)
  await queue('q1', 'queued', { text: 'please retry me' })
  await expect(page.getByTestId('queued-send')).toHaveCount(1)
  await queue('q1', 'dropped', { reason: 'session ended', text: 'please retry me' })
  await expect(page.getByTestId('unsent-send')).toHaveText(/Not sent — session ended/)
  await expect(page.getByTestId('composer-input')).toHaveValue('please retry me')
  await expect(page.getByTestId('composer-queued')).toHaveCount(0)
})

test('while a send waits, the Send button on the phone says Queue', async ({ page }) => {
  await start(page)
  await queue('q1', 'queued', { text: 'waiting' })
  await expect(page.getByTestId('queued-send')).toHaveCount(1)
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('composer-send')).toHaveText('Queue')
  await expect(page.getByTestId('composer-steer')).toBeVisible()
})
