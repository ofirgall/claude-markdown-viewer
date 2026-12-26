// The composer's autocomplete on the desktop page (composer-controls 14, 15): `/` commands from the catalogue and `@` file mentions
// from the daemon's path completion over a scratch git workspace, against the real daemon, the bridge stub for the prompt field and
// a stand-in mod on the control channel (e2e/control-stub.ts) that reports the workspace as its cwd.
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
const SESSION = 'cmp-1'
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

async function start(page: Page, o: { connect?: boolean } = {}) {
  const p = new Pusher(d, SESSION)
  await p.push([user('Prompt 1'), asst('Editing.', tool('w1', 'Write', { file_path: path.join(ws, 'README.md'), content: 'x' }, 'ok')), user('Prompt 2'), asst('Done.')], { meta: { ...META, workspace: ws }, ended: true })
  plugin = stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  ctl = createControlStub(d, SESSION, { cwd: ws })
  if (o.connect !== false) { await ctl.connect(); await ctl.commands(COMMANDS) }
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  if (o.connect !== false) await expect(page.getByTestId('mode-chip')).toBeVisible()
}
const box = (page: Page) => page.getByTestId('composer-input')
const list = (page: Page) => page.getByTestId('complete-list')
const rows = (page: Page) => page.getByTestId('complete-row')
const names = (page: Page) => page.getByTestId('cl-name').allTextContents()
const composerH = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--composer-h'))
const caret = (page: Page) => box(page).evaluate(e => [(e as HTMLTextAreaElement).selectionStart, (e as HTMLTextAreaElement).selectionEnd])
const shot = async (page: Page, name: string) => { if (SHOTS) { await page.waitForTimeout(200); await page.screenshot({ path: path.join(SHOTS, name) }) } }

// ---- 14.2 the command list

test('`/` opens the catalogue in the terminal\'s order with name, description and source; the bar\'s height stays', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.waitForTimeout(250) // the island has opened
  const h0 = await composerH(page)
  await page.keyboard.type('/')
  await expect(list(page)).toBeVisible()
  await expect(rows(page)).toHaveCount(COMMANDS.length)
  expect(await names(page)).toEqual(COMMANDS.map(c => `/${c.name}`))
  const propose = rows(page).filter({ hasText: 'opsx:propose' })
  await expect(propose.getByTestId('cl-desc')).toHaveText('Propose a new change with all artifacts')
  await expect(propose.getByTestId('cl-source')).toHaveText('opsx')
  await expect(rows(page).first().getByTestId('cl-source')).toHaveCount(0) // a built-in has no tag
  await expect(rows(page).filter({ hasText: 'github:search' }).getByTestId('cl-source')).toHaveText('MCP')
  await expect(page.getByTestId('complete-live')).toHaveText(`${COMMANDS.length} commands`)
  expect(await composerH(page)).toBe(h0)
  // the list's bottom edge sits on the field's top, and it is inside the window
  const g = await page.evaluate(() => {
    const l = document.querySelector('[data-testid=complete-list]')!.getBoundingClientRect()
    const f = document.querySelector('.composer-field')!.getBoundingClientRect()
    return { gap: f.top - l.bottom, top: l.top, w: l.width, fw: f.width }
  })
  expect(g.gap).toBeGreaterThanOrEqual(0)
  expect(g.gap).toBeLessThanOrEqual(8)
  expect(g.top).toBeGreaterThan(0)
  expect(g.w).toBeLessThanOrEqual(640)
  await page.keyboard.type('prop')
  await expect(rows(page)).toHaveCount(1)
  await expect(rows(page).first()).toHaveAttribute('data-value', 'opsx:propose')
  await shot(page, 'desktop-slash-list.png')
})

test('↑/↓ move and wrap, the field\'s active descendant follows; Enter and Tab choose without sending', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('/co')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'compact')
  const vals = await rows(page).evaluateAll(r => r.map(e => (e as HTMLElement).dataset.value))
  expect(vals.slice(0, 4)).toEqual(['compact', 'config', 'context', 'cost']) // names first, then descriptions that hold "co"
  expect(vals.length).toBeGreaterThan(4)
  await expect(box(page)).toHaveAttribute('role', 'combobox')
  await expect(box(page)).toHaveAttribute('aria-expanded', 'true')
  await expect(box(page)).toHaveAttribute('aria-controls', 'cl-list')
  await expect(box(page)).toHaveAttribute('aria-activedescendant', 'cl-opt-0')
  await expect(rows(page).first()).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowDown')
  await expect(box(page)).toHaveAttribute('aria-activedescendant', 'cl-opt-1')
  await expect(rows(page).nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(rows(page).nth(1)).toHaveAttribute('aria-label', /^\/config, Open the config panel/)
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp') // wraps to the last
  await expect(box(page)).toHaveAttribute('aria-activedescendant', `cl-opt-${vals.length - 1}`)
  await page.keyboard.press('ArrowDown') // and back to the first
  await expect(box(page)).toHaveAttribute('aria-activedescendant', 'cl-opt-0')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('/compact ')
  expect(await caret(page)).toEqual([9, 9])
  await expect(list(page)).toHaveCount(0)
  await expect(box(page)).toHaveAttribute('aria-expanded', 'false')
  expect(plugin.calls).toHaveLength(0)

  await box(page).fill('')
  await page.keyboard.type('/he')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'help')
  await page.keyboard.press('Tab')
  await expect(box(page)).toHaveValue('/help ')
  await expect(box(page)).toBeFocused()
  expect(plugin.calls).toHaveLength(0)
})

test('a click on a row chooses it and keeps the focus in the field', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('/')
  await rows(page).filter({ hasText: '/model' }).click()
  await expect(box(page)).toHaveValue('/model ')
  await expect(box(page)).toBeFocused()
  await expect(list(page)).toHaveCount(0)
})

test('Esc closes the list only and it stays closed for the word; a second Esc leaves; Cmd+Enter sends as typed', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('/comp')
  await expect(list(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(list(page)).toHaveCount(0)
  await expect(box(page)).toBeFocused()
  await page.keyboard.type('a')
  await page.waitForTimeout(150)
  await expect(list(page)).toHaveCount(0) // closed for this word
  await page.keyboard.press('Escape')
  await expect(box(page)).not.toBeFocused() // the second Esc leaves the composer (and writes the draft)
  await expect.poll(() => stub.draft(`session:${SESSION}`).text).toBe('/compa')

  // a new `/` word opens it again
  await box(page).click()
  await box(page).fill('')
  await page.keyboard.type('/cle')
  await expect(list(page)).toBeVisible()
  await page.keyboard.press('ControlOrMeta+Enter') // sends as typed, the highlighted row is not chosen
  await expect.poll(() => plugin.calls.map(c => c.args.text)).toEqual(['/cle'])
})

test('a slash later in the text opens no list, and a list never opens without controls', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('see src/web')
  await page.waitForTimeout(200)
  await expect(list(page)).toHaveCount(0)
  await ctl.disconnect()
  await expect(page.getByTestId('mode-chip')).toHaveCount(0)
  await box(page).fill('')
  await page.keyboard.type('/')
  await page.waitForTimeout(300)
  await expect(list(page)).toHaveCount(0)
  await expect(box(page)).not.toHaveAttribute('role', 'combobox')
})

// ---- 14.3 the command hint

test('`/compact keep the plan` shows the description and "Run"; `/nosuch thing` notes it and still sends; a refusal keeps the text', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('/compact keep the plan')
  await expect(page.getByTestId('command-hint')).toContainText('Clear the conversation but keep a summary in context')
  await expect(page.getByTestId('composer-send')).toHaveText('Run')
  await expect(page.getByTestId('command-unknown')).toHaveCount(0)

  await box(page).fill('')
  await page.keyboard.type('/nosuch thing')
  await expect(page.getByTestId('command-unknown')).toHaveText('/nosuch is not a command of this session')
  await expect(page.getByTestId('composer-send')).toHaveText('Send')
  plugin.failNext('not_applied', 'unknown command /nosuch')
  await page.getByTestId('composer-send').click()
  await expect(page.getByTestId('composer-error')).toContainText('unknown command /nosuch')
  await expect(box(page)).toHaveValue('/nosuch thing')
  await shot(page, 'desktop-command-unknown.png')
})

// ---- 15.2 file mentions

test('`look at @comp` lists Composer.tsx with its directory and "Comp" marked; choosing writes the mention', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('look at @comp')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'src/web/conversation/Composer.tsx')
  const first = rows(page).first()
  await expect(first.getByTestId('cl-name')).toHaveText('Composer.tsx')
  await expect(first.locator('.cl-name .cl-mark')).toHaveText('Comp')
  await expect(first.getByTestId('cl-dir')).toHaveText('src/web/conversation/')
  await expect(page.getByTestId('complete-live')).toHaveText(/\d+ files?/)
  await shot(page, 'desktop-file-list.png')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('look at @src/web/conversation/Composer.tsx ')
  await expect(list(page)).toHaveCount(0)
})

test('a path with a space is inserted quoted; a directory is walked into with two Enters', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('@mynot')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'docs/My Notes.md')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('@"docs/My Notes.md" ')

  await box(page).fill('')
  await page.keyboard.type('read @doc')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'docs')
  await expect(rows(page).first().getByTestId('cl-name')).toHaveText('docs/')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('read @docs/')
  await expect(list(page)).toBeVisible() // still open, on the directory's contents
  await expect(rows(page).first()).toHaveAttribute('data-value', 'docs/guide.md')
  await page.keyboard.press('Enter')
  await expect(box(page)).toHaveValue('read @docs/guide.md ')
  await expect(list(page)).toHaveCount(0)
})

test('an empty `@` lists the edited file first with its tag; no match says so; ignored files never show', async ({ page }) => {
  await start(page)
  await box(page).click()
  await page.keyboard.type('see @')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'README.md')
  await expect(rows(page).first().getByTestId('cl-edited')).toHaveText('edited')
  await page.keyboard.type('zzzz')
  await expect(page.getByTestId('complete-empty')).toHaveText('No files match')
  await expect(page.getByTestId('complete-live')).toHaveText('No files match')
  await box(page).fill('')
  await page.keyboard.type('@bundle')
  await expect(page.getByTestId('complete-empty')).toBeVisible()
  // an untracked, not-ignored file is listed
  await box(page).fill('')
  await page.keyboard.type('@plan')
  await expect(rows(page).first()).toHaveAttribute('data-value', 'notes/plan.md')
  // an address is not a mention
  await box(page).fill('')
  await page.keyboard.type('mail me@example')
  await page.waitForTimeout(300)
  await expect(list(page)).toHaveCount(0)
})

test('no list for a session whose mod has ended', async ({ page }) => {
  await start(page)
  await ctl.disconnect()
  await expect(page.getByTestId('mode-chip')).toHaveCount(0)
  await box(page).click()
  await page.keyboard.type('look at @comp')
  await page.waitForTimeout(400)
  await expect(list(page)).toHaveCount(0)
  await expect(box(page)).toHaveValue('look at @comp')
})
