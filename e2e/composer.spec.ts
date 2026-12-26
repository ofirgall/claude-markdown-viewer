import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { editorClient, stubPlugin, type EditorClient, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'

let dirs: Dirs
let d: DaemonHandle
let plugin: StubPlugin | undefined
let stub: BridgeStub
let editor: EditorClient
const SESSION = 'comp-1'
test.use({ viewport: { width: 1280, height: 800 } })

test.beforeEach(async () => {
  dirs = makeDirs()
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
  plugin = undefined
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

/** A pushed session with (or without) a stand-in agent behind it, and the page open on it. */
async function start(page: Page, o: { agent?: boolean; ops?: Parameters<typeof stubPlugin>[2] } = {}) {
  const p = new Pusher(d, SESSION)
  await p.push(msgs(), { meta: META })
  if (o.agent !== false) plugin = stubPlugin(stub, SESSION, o.ops)
  editor = editorClient(stub, SESSION)
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.waitForTimeout(800) // turns measure as they mount; follow pins the end meanwhile
}
const box = (page: Page) => page.getByTestId('composer-input')
const draftPosts = (page: Page) => {
  const hits: string[] = []
  page.on('request', r => { if (r.method() === 'POST' && /\/draft$/.test(r.url())) hits.push(r.url()) })
  return hits
}
const bottomGap = (page: Page) => page.evaluate(() => {
  const last = [...document.querySelectorAll('section.turn')].at(-1)!
  const body = last.querySelector('.assistant-msg:last-of-type') ?? last
  return document.querySelector('[data-testid=composer]')!.getBoundingClientRect().top - body.getBoundingClientRect().bottom
})

test('a live session shows a one-line composer that grows to a third of the window and keeps the newest line visible', async ({ page }) => {
  await start(page)
  const c = page.getByTestId('composer')
  await expect(c).toBeVisible()
  const h1 = (await box(page).boundingBox())!.height
  expect(h1).toBeLessThan(45)
  await expect.poll(() => bottomGap(page)).toBeGreaterThanOrEqual(0)
  expect(await page.evaluate(() => { const e = document.scrollingElement!; return e.scrollHeight - e.clientHeight - e.scrollTop })).toBeLessThanOrEqual(2)

  await box(page).focus()
  await box(page).fill(Array.from({ length: 40 }, (_, i) => `line ${i}`).join('\n'))
  const h2 = (await box(page).boundingBox())!.height
  expect(h2).toBeGreaterThan(h1 * 2)
  expect(h2).toBeLessThanOrEqual(800 / 3 + 1)
  await expect.poll(() => bottomGap(page)).toBeGreaterThanOrEqual(0) // follow kept the newest line above the composer
})

test('no composer when the session has no reachable agent (ended)', async ({ page }) => {
  await start(page, { agent: false })
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await expect(page.getByTestId('composer')).toHaveCount(0)
})

test('the composer goes when the agent exits', async ({ page }) => {
  await start(page)
  await expect(page.getByTestId('composer')).toBeVisible()
  plugin!.close()
  await expect.poll(async () => { await page.reload(); return page.getByTestId('composer').count() }, { timeout: 15_000 }).toBe(0)
})

test('the composer hides within seconds when the agent disconnects and shows again when it reconnects, without a reload', async ({ page }) => {
  await start(page)
  await expect(page.getByTestId('composer')).toBeVisible()
  plugin!.close()
  await expect(page.getByTestId('composer')).toHaveCount(0, { timeout: 5_000 })
  plugin = stubPlugin(stub, SESSION)
  await expect(page.getByTestId('composer')).toBeVisible({ timeout: 5_000 })
})

test('focusing shows a draft edited elsewhere before typing', async ({ page }) => {
  await start(page)
  editor.put('from the editor')
  await box(page).focus()
  await expect(box(page)).toHaveValue('from the editor')
})

test('typing writes nothing until the composer loses focus; then the draft holds the text', async ({ page }) => {
  await start(page)
  const posts = draftPosts(page)
  await box(page).focus()
  await box(page).pressSequentially('abcdefghij', { delay: 20 })
  await page.waitForTimeout(300)
  expect(posts).toHaveLength(0)
  expect(editor.get().text).toBe('')
  await box(page).blur()
  await expect.poll(() => editor.get().text).toBe('abcdefghij')
  expect(posts).toHaveLength(1)
})

test('Esc writes the draft and hands the keys back to the page; the page hiding writes it too', async ({ page }) => {
  await start(page)
  await page.keyboard.press('i')
  await expect(box(page)).toBeFocused()
  await page.keyboard.type('draft one')
  await page.keyboard.press('Escape')
  await expect(box(page)).not.toBeFocused()
  await expect.poll(() => editor.get().text).toBe('draft one')
  const y0 = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('k') // a page key acts again
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(y0)

  await box(page).focus()
  await box(page).fill('draft two')
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')) })
  await expect.poll(() => editor.get().text).toBe('draft two')
})

test('typing jkhl goes into the text without moving the page', async ({ page }) => {
  await start(page)
  await page.keyboard.press('i')
  await page.waitForTimeout(250) // the island has opened, and the followed end is above it
  const y0 = await page.evaluate(() => window.scrollY)
  const turn0 = await page.evaluate(() => document.documentElement.dataset.currentTurn)
  await page.keyboard.type('jkhl')
  await page.waitForTimeout(300)
  await expect(box(page)).toHaveValue('jkhl')
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
  expect(await page.evaluate(() => document.documentElement.dataset.currentTurn)).toBe(turn0)
})

test('a change arriving while typing shows the marker and keeps the text', async ({ page }) => {
  await start(page)
  await box(page).focus()
  await box(page).pressSequentially('mine')
  editor.put('theirs')
  await expect(page.getByTestId('composer-elsewhere')).toBeVisible()
  await expect(box(page)).toHaveValue('mine')
})

test('while unfocused the composer shows the latest draft from the editor', async ({ page }) => {
  await start(page)
  editor.put('live update')
  await expect(box(page)).toHaveValue('live update')
})

test('both sides edited: a conflict shows both texts; keep mine forces the write', async ({ page }) => {
  await start(page)
  await box(page).focus()
  await box(page).pressSequentially('mine')
  editor.put('theirs')
  await box(page).blur()
  await expect(page.getByTestId('composer-conflict')).toBeVisible()
  await expect(page.getByTestId('conflict-mine')).toHaveText('mine')
  await expect(page.getByTestId('conflict-theirs')).toHaveText('theirs')
  expect(editor.get().text).toBe('theirs')
  await page.getByTestId('keep-mine').click()
  await expect(page.getByTestId('composer-conflict')).toHaveCount(0)
  await expect.poll(() => editor.get().text).toBe('mine')
})

test('both sides edited: take theirs replaces the text and leaves the draft alone', async ({ page }) => {
  await start(page)
  await box(page).focus()
  await box(page).pressSequentially('mine')
  editor.put('theirs')
  await box(page).blur()
  await page.getByTestId('take-theirs').click()
  await expect(box(page)).toHaveValue('theirs')
  await expect(page.getByTestId('composer-conflict')).toHaveCount(0)
  expect(editor.get().text).toBe('theirs')
})

test('Ctrl+Enter sends: the plugin gets the text, the composer clears and the page keeps following', async ({ page }) => {
  await start(page)
  await box(page).focus()
  await box(page).fill('please do it')
  await page.keyboard.press('Control+Enter')
  await expect.poll(() => plugin!.calls.filter(c => c.op === 'submit').length).toBe(1)
  expect(plugin!.calls.find(c => c.op === 'submit')!.args.text).toBe('please do it')
  await expect(box(page)).toHaveValue('')
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
})

test('steer: Alt+Enter steers when supported; otherwise the hint hides it and the key does nothing', async ({ page }) => {
  await start(page, { ops: ['read', 'fill', 'submit', 'steer'] })
  await box(page).focus()
  await expect(page.getByTestId('composer-hint')).toContainText('Alt+Enter')
  await box(page).fill('nudge')
  await page.keyboard.press('Alt+Enter')
  await expect.poll(() => plugin!.calls.filter(c => c.op === 'steer').length).toBe(1)
})

test('steer not supported: no hint and Alt+Enter does nothing', async ({ page }) => {
  await start(page)
  await box(page).focus()
  await expect(page.getByTestId('composer-hint')).toBeVisible()
  await expect(page.getByTestId('composer-hint')).not.toContainText('Alt+Enter')
  await box(page).fill('nudge')
  await page.keyboard.press('Alt+Enter')
  await page.waitForTimeout(300)
  expect(plugin!.calls.filter(c => c.op === 'steer' || c.op === 'submit')).toHaveLength(0)
  await expect(box(page)).toHaveValue('nudge')
})

test('a submit that fails under a dialog keeps the text and shows the reason', async ({ page }) => {
  await start(page)
  plugin!.failNext('not_applied', 'a dialog is open')
  await box(page).focus()
  await box(page).fill('into the dialog')
  await page.keyboard.press('Control+Enter')
  await expect(page.getByTestId('composer-error')).toContainText('dialog')
  await expect(box(page)).toHaveValue('into the dialog')
})

test('the composer appears without a reload once the bridge gets ops for the session', async ({ page }) => {
  await start(page, { agent: false })
  await expect(page.getByTestId('composer')).toHaveCount(0)
  plugin = stubPlugin(stub, SESSION)
  await expect(page.getByTestId('composer')).toBeVisible({ timeout: 5_000 })
})

test('a session whose push names its agent gets the draft changes of that agent', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push(msgs(2), { meta: META, agent: 'app:T' })
  stub.link(SESSION, 'app:T') // `session:<id>` is an alias of the pane key, as the mod's plugin.register makes it
  stub.setOps('app:T', { read: 'plugin', fill: 'plugin', submit: 'plugin' })
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('composer')).toBeVisible()
  stub.write('app:T', 'typed in the editor', 'editor') // the event names app:T, not session:<id>
  await expect(box(page)).toHaveValue('typed in the editor')
})

test.describe('agents-bridge availability', () => {
  test('no bridge.json: no composer; once the bridge starts, it appears without a reload', async ({ page }) => {
    await stub.stop()
    plugin = stubPlugin(stub, SESSION)
    await start(page, { agent: false })
    await expect(page.getByTestId('composer')).toHaveCount(0)
    await stub.start()
    await expect(page.getByTestId('composer')).toBeVisible({ timeout: 10_000 })
  })

  test('stopping the bridge hides the composer and starting it shows it again', async ({ page }) => {
    await start(page)
    await expect(page.getByTestId('composer')).toBeVisible()
    await stub.stop()
    await expect(page.getByTestId('composer')).toHaveCount(0, { timeout: 5_000 })
    await page.reload() // a fresh page while the bridge is away has none either
    await expect(page.getByTestId('turn').first()).toBeAttached()
    await expect(page.getByTestId('composer')).toHaveCount(0)
    await stub.start()
    await expect(page.getByTestId('composer')).toBeVisible({ timeout: 10_000 })
  })
})

test('the Send button sends like Cmd+Enter: the plugin gets the text and the composer clears', async ({ page }) => {
  await start(page)
  await expect(page.getByTestId('composer-send')).toBeDisabled() // nothing to send yet
  await box(page).fill('via the button')
  await page.getByTestId('composer-send').click()
  await expect.poll(() => plugin!.calls.filter(c => c.op === 'submit').length).toBe(1)
  expect(plugin!.calls.find(c => c.op === 'submit')!.args.text).toBe('via the button')
  await expect(box(page)).toHaveValue('')
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
})

test('the Steer button steers like Alt+Enter when the agent supports it, and is hidden when it does not', async ({ page }) => {
  await start(page, { ops: ['read', 'fill', 'submit', 'steer'] })
  await box(page).fill('nudge')
  await page.getByTestId('composer-steer').click()
  await expect.poll(() => plugin!.calls.filter(c => c.op === 'steer').length).toBe(1)
  expect(plugin!.calls.filter(c => c.op === 'submit')).toHaveLength(0)
})

test('Steer button hidden when steering is not supported', async ({ page }) => {
  await start(page)
  await box(page).focus()
  await expect(page.getByTestId('composer-send')).toBeVisible()
  await expect(page.getByTestId('composer-steer')).toHaveCount(0)
})

// ---- queued sends: the mod reports a detached submit over the ingest socket; the composer shows it while Claude is busy
const queue = (id: string, state: string, extra: Record<string, unknown> = {}) =>
  socketPost(path.join(d.runDir, 'ingest.sock'), '/queue', { session: SESSION, id, state, at: Date.now(), ...extra })

test('a send waiting for Claude shows as a queued row until it enters, and the Send button says it waits', async ({ page }) => {
  await start(page, { ops: ['read', 'fill', 'submit', 'steer'] })
  await expect(page.getByTestId('composer-send')).toHaveText('Send')
  await queue('q1', 'queued', { text: 'run the full suite and then fix what fails' })
  const row = page.getByTestId('queued-send')
  await expect(row).toHaveCount(1)
  await expect(row).toHaveText('Queued — Claude is busy · run the full suite and then fix what fails')
  await expect(page.getByTestId('composer-send')).toHaveText('Queue')
  await expect(page.getByTestId('composer-send')).toHaveAttribute('title', /wait for its turn/)
  await box(page).focus()
  await expect(page.getByTestId('composer-steer')).toBeVisible() // steering stays available
  expect(await row.evaluate(e => getComputedStyle(e.querySelector('.queue-text')!).textOverflow)).toBe('ellipsis')
  await expect.poll(() => bottomGap(page)).toBeGreaterThanOrEqual(0) // the newest turn is not under the taller bar
  await queue('q1', 'entered')
  await expect(page.getByTestId('composer-queued')).toHaveCount(0)
  await expect(page.getByTestId('composer-send')).toHaveText('Send')
  await expect(page.getByTestId('composer-unsent')).toHaveCount(0)
})

test('a send that enters at once never shows', async ({ page }) => {
  await start(page)
  await queue('q1', 'queued', { text: 'quick one' })
  await queue('q1', 'entered')
  await page.waitForTimeout(700)
  await expect(page.getByTestId('composer-queued')).toHaveCount(0)
})

test('more than two waiting sends show two rows and a +N', async ({ page }) => {
  await start(page)
  for (const n of [1, 2, 3, 4]) await queue(`q${n}`, 'queued', { text: `prompt number ${n}` })
  await expect(page.getByTestId('queued-send')).toHaveCount(2)
  await expect(page.getByTestId('queued-more')).toHaveText('+2')
  await expect(page.getByTestId('queued-send').first()).toContainText('prompt number 1') // oldest first
  await queue('q1', 'entered')
  await expect(page.getByTestId('queued-more')).toHaveText('+1')
})

test('a dropped send turns into an error line with its reason, and its text goes back into an empty draft', async ({ page }) => {
  await start(page)
  await queue('q1', 'queued', { text: 'my careful prompt' })
  await expect(page.getByTestId('queued-send')).toHaveCount(1)
  await queue('q1', 'dropped', { reason: 'blocked by a hook', text: 'my careful prompt' })
  await expect(page.getByTestId('composer-queued')).toHaveCount(0)
  const err = page.getByTestId('unsent-send')
  await expect(err).toHaveText(/Not sent — blocked by a hook · my careful prompt/)
  await expect(box(page)).toHaveValue('my careful prompt')
  await page.getByTestId('unsent-dismiss').click()
  await expect(err).toHaveCount(0)
})

test('a failed send keeps what the reader has typed since', async ({ page }) => {
  await start(page)
  await queue('q1', 'queued', { text: 'old words' })
  await box(page).fill('something new')
  await queue('q1', 'failed', { reason: 'boom', text: 'old words' })
  await expect(page.getByTestId('unsent-send')).toHaveText(/Not sent — boom · old words/)
  await expect(box(page)).toHaveValue('something new')
})

test('queued sends are on the index, so a page opened later shows them', async ({ page }) => {
  await start(page)
  await queue('q1', 'queued', { text: 'still waiting' })
  await page.reload()
  await expect(page.getByTestId('queued-send')).toHaveText(/still waiting/)
})
