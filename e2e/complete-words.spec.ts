// Word completion, mid-text skills and narrowing files on the desktop page (composer-sources 3.3, 4.1, 4.2), against the real
// daemon's word catalogue, the bridge stub and the stand-in mod, as complete.spec.ts.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, tool, user } from './fixtures'
import { stubPlugin, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { COMMANDS, makeWorkspace } from './complete-helpers'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let ctl: ControlStub
let plugin: StubPlugin
let ws: string
const SESSION = 'words-1'
const SHOTS = process.env.CC_SHOTS
test.use({ viewport: { width: 1280, height: 800 } })

test.beforeEach(async () => {
  dirs = makeDirs()
  ws = makeWorkspace(dirs.base)
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
})
test.afterEach(async () => {
  await ctl?.disconnect()
  await d.kill()
  await stub.dispose()
  rmDirs(dirs)
})

async function start(page: Page, o: { query?: string } = {}) {
  const p = new Pusher(d, SESSION)
  await p.push([user('Prompt 1'), asst('It calls `queryIndex` and then `queueDepth`.', tool('w1', 'Write', { file_path: path.join(ws, 'README.md'), content: 'x' }, 'ok'))], { meta: { ...META, workspace: ws }, ended: true })
  plugin = stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  ctl = createControlStub(d, SESSION, { cwd: ws })
  await ctl.connect()
  await ctl.commands(COMMANDS)
  await page.goto(d.url(SESSION) + (o.query ?? ''))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}
const box = (page: Page) => page.getByTestId('composer-input')
const list = (page: Page) => page.getByTestId('complete-list')
const rows = (page: Page) => page.getByTestId('complete-row')
const values = (page: Page) => rows(page).evaluateAll(r => r.map(e => (e as HTMLElement).dataset.value))
const caret = (page: Page) => box(page).evaluate(e => (e as HTMLTextAreaElement).selectionStart)
const shot = async (page: Page, name: string) => { if (SHOTS) { await page.waitForTimeout(200); await page.screenshot({ path: path.join(SHOTS, name) }) } }
/** the composer focused (the words are asked for then) and `text` typed */
async function write(page: Page, text: string) {
  await box(page).click()
  await page.keyboard.type(text)
}

test('`rename que` offers the identifiers with nothing highlighted; Tab then Enter writes the first', async ({ page }) => {
  await start(page)
  await write(page, 'rename que')
  await expect(list(page)).toBeVisible()
  expect(await values(page)).toEqual(['queryIndex', 'queueDepth'])
  await expect(list(page)).toHaveAttribute('aria-label', 'Words')
  await expect(rows(page).first()).toHaveAttribute('aria-label', 'queryIndex')
  await expect(rows(page).first().locator('.cl-mark')).toHaveText('que')
  await expect(page.getByTestId('complete-live')).toHaveText('2 words')
  await expect(box(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(box(page)).not.toHaveAttribute('aria-activedescendant')
  await expect(list(page).locator('[aria-selected=true]')).toHaveCount(0)
  await shot(page, 'desktop-word-list.png')
  await page.keyboard.press('Tab')
  await expect(box(page)).toBeFocused()
  await expect(box(page)).toHaveAttribute('aria-activedescendant', 'cl-opt-0')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('rename queryIndex')
  expect(await caret(page)).toBe('rename queryIndex'.length)
  await expect(list(page)).toHaveCount(0)
  expect(plugin.calls).toHaveLength(0)
})

test('with nothing highlighted Enter is a newline, and ArrowUp moves the caret up a line', async ({ page }) => {
  await start(page)
  await write(page, 'rename que')
  await expect(list(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('rename que\n')
  await expect(list(page)).toHaveCount(0)
  await page.keyboard.type('and que')
  await expect(list(page)).toBeVisible()
  await page.keyboard.press('ArrowUp')
  expect(await caret(page)).toBeLessThanOrEqual('rename que'.length)
  await expect(box(page)).toHaveValue('rename que\nand que')
  expect(plugin.calls).toHaveLength(0)
})

test('once entered, Tab, Shift+Tab and the arrows move; Esc closes the list only', async ({ page }) => {
  await start(page)
  await write(page, 'que')
  await expect(rows(page)).toHaveCount(2)
  const active = (i: number) => expect(box(page)).toHaveAttribute('aria-activedescendant', `cl-opt-${i}`)
  await page.keyboard.press('Tab'); await active(0)
  await page.keyboard.press('Tab'); await active(1)
  await page.keyboard.press('Shift+Tab'); await active(0)
  await page.keyboard.press('ArrowDown'); await active(1)
  await page.keyboard.press('ArrowUp'); await active(0)
  await expect(box(page)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(list(page)).toHaveCount(0)
  await expect(box(page)).toBeFocused()
  await page.keyboard.type('r')
  await page.waitForTimeout(150)
  await expect(list(page)).toHaveCount(0) // closed for this word
  await expect(box(page)).toHaveValue('quer')
})

test('a resting pointer does not make Enter choose; a click does choose', async ({ page }) => {
  await start(page)
  await write(page, 'que')
  await expect(rows(page)).toHaveCount(2)
  await rows(page).nth(1).hover()
  await expect(box(page)).not.toHaveAttribute('aria-activedescendant')
  await expect(list(page).locator('[aria-selected=true]')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('que\n')
  await page.keyboard.type('que')
  await rows(page).nth(1).click()
  await expect(box(page)).toHaveValue('que\nqueueDepth')
  await expect(box(page)).toBeFocused()
})

test('a 404 for words shows no word list, and `/` and `@` complete as before', async ({ page }) => {
  let asked = 0
  await page.route('**/api/s/*/words', r => { asked++; return r.fulfill({ status: 404, body: 'not found' }) })
  await start(page)
  await write(page, 'rename que')
  await page.waitForTimeout(300)
  await expect(list(page)).toHaveCount(0)
  await expect(page.getByTestId('composer-error')).toHaveCount(0)
  await box(page).fill('')
  await page.keyboard.type('/comp')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'compact')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('/compact ')
  await box(page).fill('')
  await page.keyboard.type('look at @comp')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'src/web/conversation/Composer.tsx')
  await box(page).blur()
  await box(page).click()
  await page.waitForTimeout(200)
  expect(asked).toBe(1) // never again
})

test('a `/` later in the text names a skill: inserted as text, and Send does not read "Run"', async ({ page }) => {
  await start(page)
  await write(page, 'then use /prop')
  await expect(rows(page)).toHaveCount(1)
  await expect(list(page)).toHaveAttribute('aria-label', 'Skills')
  await expect(box(page)).not.toHaveAttribute('aria-activedescendant')
  await shot(page, 'desktop-skill-list.png')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('then use /opsx:propose ')
  await expect(list(page)).toHaveCount(0)
  await expect(page.getByTestId('composer-send')).toHaveText('Send')
  await expect(page.getByTestId('command-hint')).toHaveCount(0)
  // no built-in, and no list for a path
  await page.keyboard.type('please /comp')
  await page.waitForTimeout(200)
  await expect(list(page)).toHaveCount(0)
  await box(page).fill('')
  await page.keyboard.type('look in /usr/lo')
  await page.waitForTimeout(200)
  await expect(list(page)).toHaveCount(0)
  expect(plugin.calls).toHaveLength(0)
})

test('file rows narrow while the answer is delayed', async ({ page }) => {
  let free!: () => void
  const held = new Promise<void>(r => { free = r })
  let holding = false
  await page.route('**/api/s/*/paths?*', async r => { if (holding) await held; await r.continue().catch(() => {}) })
  await start(page)
  await write(page, '@co')
  await expect(rows(page).filter({ hasText: 'mapping.ts' })).toHaveCount(1)
  await expect(rows(page).filter({ hasText: 'Composer.tsx' })).toHaveCount(1)
  holding = true
  await page.keyboard.type('mpo')
  await expect(rows(page)).toHaveCount(1) // before the answer for `compo`
  await expect(rows(page).first()).toHaveAttribute('data-value', 'src/web/conversation/Composer.tsx')
  await page.keyboard.type('zz')
  await expect(rows(page)).not.toHaveCount(0) // none survives: the old rows stay
  await expect(page.getByTestId('complete-empty')).toHaveCount(0)
  free()
  await expect(page.getByTestId('complete-empty')).toHaveText('No files match')
})

test('the phone layout shows the words as chips, not as a list', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await start(page, { query: '&layout=phone' })
  await write(page, 'rename que')
  await expect(page.getByTestId('word-chip')).toHaveText(['queryIndex', 'queueDepth'])
  await expect(list(page)).toHaveCount(0)
  await expect(box(page)).toHaveAttribute('aria-expanded', 'true')
})
