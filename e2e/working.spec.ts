// The working indicator (live-turn D6): "Working…" at the end of the conversation while the index says `working`.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst } from './fixtures'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { editorClient, stubPlugin } from './plugin'
import { messages, phoneUrl } from './phone-helpers'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
const SESSION = 'working-1'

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

const working = (page: Page) => page.getByTestId('working')
/** Push a session of `turns` turns; without `ended` the last turn stays unsealed (Claude is mid-turn). */
async function push(turns: number, ended = false) {
  const p = new Pusher(d, SESSION)
  await p.push(messages({ turns }), { meta: META, ...(ended ? { ended: true } : {}) })
  return p
}
async function open(page: Page, url = d.url(SESSION)) {
  await page.goto(url)
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}
const inView = (page: Page) => page.evaluate(() => {
  const r = document.querySelector('[data-testid="working"]')!.getBoundingClientRect()
  return r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight
})

test('a live turn shows the indicator after the newest content, in view while following, and a status for assistive tech', async ({ page }) => {
  const p = await push(5)
  await open(page)
  const w = working(page)
  await expect(w).toBeVisible()
  await expect(w).toHaveText('Working…')
  await expect(w).toHaveAttribute('role', 'status')
  await expect(w).toHaveAttribute('aria-live', 'polite')
  // at the end of the column: after the last turn
  expect(await page.evaluate(() => {
    const last = [...document.querySelectorAll('section.turn')].at(-1)!
    return !!(last.compareDocumentPosition(document.querySelector('[data-testid="working"]')!) & Node.DOCUMENT_POSITION_FOLLOWING)
  })).toBe(true)
  await expect.poll(() => inView(page)).toBe(true)
  // content grows while following: the indicator stays in view
  for (let i = 0; i < 3; i++) {
    await p.append([asst('More output. ' + 'lorem ipsum dolor sit amet '.repeat(60))], { meta: META })
    await expect.poll(() => inView(page), { timeout: 3000 }).toBe(true)
  }
  await expect(w).toBeVisible()
})

test('an ended push hides the indicator within a second', async ({ page }) => {
  const p = await push(3)
  await open(page)
  await expect(working(page)).toBeVisible()
  await p.append([], { meta: META, ended: true })
  await expect(working(page)).toHaveCount(0, { timeout: 1000 })
})

test('a sealed session opens with no indicator', async ({ page }) => {
  await push(3, true)
  await open(page)
  await page.waitForTimeout(500)
  await expect(working(page)).toHaveCount(0)
})

test('with reduced motion the mark shows without an animation', async ({ page }) => {
  await push(3)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await expect(working(page)).toBeVisible()
  expect(await page.locator('.working-spin').evaluate(e => getComputedStyle(e).animationName)).toBe('none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(() => page.locator('.working-spin').evaluate(e => getComputedStyle(e).animationName)).not.toBe('none')
})

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
  test('sits above the composer bar and is not covered by it', async ({ page }) => {
    await push(4)
    stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
    editorClient(stub, SESSION)
    await open(page, phoneUrl({ d } as any, SESSION))
    await expect(working(page)).toBeVisible()
    await expect(page.getByTestId('composer')).toBeVisible()
    await page.getByTestId('composer-input').tap()
    await expect.poll(() => inView(page)).toBe(true)
    await page.waitForTimeout(400)
    const w = (await working(page).boundingBox())!
    const c = (await page.getByTestId('composer').boundingBox())!
    expect(w.y + w.height).toBeLessThanOrEqual(c.y)
  })
})
