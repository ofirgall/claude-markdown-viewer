// The phone's full-screen composer and ask sheet (mobile-viewer 6.3), against the real daemon with a stand-in agent and a stand-in mod.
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
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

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

test('focusing the composer opens a full-screen sheet; backgrounding the app writes the draft; reopening shows it', async ({ page }) => {
  await start(page)
  const sheet = page.getByTestId('composer-sheet')
  await expect(sheet).toHaveCount(0)
  await page.getByTestId('composer-open').tap()
  await expect(sheet).toBeVisible()
  const b = (await sheet.boundingBox())!
  expect([b.x, b.y, b.width, b.height]).toEqual([0, 0, 390, 844])
  const box = page.getByTestId('composer-input')
  await expect(box).toBeFocused()
  await box.fill('typed on the phone')
  expect(editor.get().text).toBe('') // nothing written yet: the reader is still in the box
  await background(page)
  await expect.poll(() => editor.get().text).toBe('typed on the phone')
  // leave the sheet and come back: the draft is there
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }) })
  await page.getByTestId('composer-done').tap()
  await expect(sheet).toHaveCount(0)
  await expect(page.getByTestId('composer-open')).toContainText('typed on the phone')
  await page.getByTestId('composer-open').tap()
  await expect(page.getByTestId('composer-input')).toHaveValue('typed on the phone')
})

test('Send and Steer buttons in the sheet act as the desktop keys; a sent prompt closes the sheet', async ({ page }) => {
  await start(page)
  await page.getByTestId('composer-open').tap()
  await expect(page.getByTestId('composer-steer')).toBeDisabled() // nothing to send yet
  await page.getByTestId('composer-input').fill('steer this')
  await page.getByTestId('composer-steer').tap()
  await expect.poll(() => plugin.calls.filter(c => c.op === 'steer').length).toBe(1)
  expect(plugin.calls.find(c => c.op === 'steer')!.args.text).toBe('steer this')
  await expect(page.getByTestId('composer-sheet')).toHaveCount(0)
  await page.getByTestId('composer-open').tap()
  await page.getByTestId('composer-input').fill('send this')
  await page.getByTestId('composer-send').tap()
  await expect.poll(() => plugin.calls.filter(c => c.op === 'submit').length).toBe(1)
  expect(plugin.calls.find(c => c.op === 'submit')!.args.text).toBe('send this')
  await expect(page.getByTestId('composer-sheet')).toHaveCount(0)
})

test('no Steer button when the agent cannot steer', async ({ page }) => {
  await start(page, ['read', 'fill', 'submit'])
  await page.getByTestId('composer-open').tap()
  await expect(page.getByTestId('composer-send')).toBeVisible()
  await expect(page.getByTestId('composer-steer')).toHaveCount(0)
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
  expect([b.x, b.y, b.width, b.height]).toEqual([0, 0, 390, 844])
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
