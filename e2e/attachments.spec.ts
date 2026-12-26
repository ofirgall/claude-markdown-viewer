// Attachments in the composer (prompt-attachments 7.2–7.7): choosing, chips and their states, sending, paste and drop,
// queued and dropped sends, reload, image preparation and the keyboard, against the real daemon with a stand-in agent.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page, type Request, type Route } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { editorClient, stubPlugin, type EditorClient, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { compose } from '../src/shared/attachment-block'
import * as fx from '../src/daemon/attachment-fixtures'
import { animatedGif, exifJpeg, jpegInfo } from './attachment-bytes'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let plugin: StubPlugin | undefined
let editor: EditorClient
const SESSION = 'att-1'
const SHOTS = process.env.PA_SHOTS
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

function msgs(turns = 4) {
  const m = []
  for (let t = 1; t <= turns; t++) m.push(user(`Prompt ${t}`), asst(`Answer ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(30)))
  return m
}
async function start(page: Page, o: { agent?: boolean; ops?: Parameters<typeof stubPlugin>[2] } = {}) {
  await new Pusher(d, SESSION).push(msgs(), { meta: META })
  if (o.agent !== false) plugin = stubPlugin(stub, SESSION, o.ops)
  editor = editorClient(stub, SESSION)
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}
const box = (page: Page) => page.getByTestId('composer-input')
const chip = (page: Page, name?: string) => (name ? page.locator(`[data-testid=attach-chip][data-name="${name}"]`) : page.getByTestId('attach-chip'))
const send = (page: Page) => page.getByTestId('composer-send')
type F = { name: string; mimeType: string; buffer: Buffer }
const png = (name = 'wiring.png', w = 40, h = 30): F => ({ name, mimeType: 'image/png', buffer: fx.png(w, h) })
const pdf = (name = 'spec.pdf'): F => ({ name, mimeType: 'application/pdf', buffer: fx.pdf() })
const log = (name = 'server.log'): F => ({ name, mimeType: 'text/plain', buffer: fx.log() })
const attach = (page: Page, ...files: F[]) => page.getByTestId('attach-input').setInputFiles(files)
const uploads = (page: Page) => {
  const hits: Request[] = []
  page.on('request', r => { if (r.method() === 'POST' && /\/attachments\?name=/.test(r.url())) hits.push(r) })
  return hits
}
/** Hold every upload until released (route.continue), to see the in-between states. */
function holdUploads(page: Page) {
  const held: Route[] = []
  void page.route(/\/attachments\?name=/, r => { held.push(r) })
  return { held, release: async () => { while (held.length) await held.shift()!.continue() } }
}
const attDir = () => path.join(d.sessionsDir, SESSION, 'attachments')
const stored = (id: string) => fs.readdirSync(attDir()).find(f => f.startsWith(id))!
const shot = async (page: Page, name: string, target?: ReturnType<Page['locator']>) => {
  if (!SHOTS) return
  fs.mkdirSync(SHOTS, { recursive: true })
  await (target ?? page).screenshot({ path: path.join(SHOTS, name) })
}

// ---- 7.2: the attach control and chips

test('choosing a PNG and a PDF shows two chips above the field and sends nothing', async ({ page }) => {
  await start(page)
  const btn = page.getByTestId('attach-button')
  await box(page).focus() // the island opens its toolbar
  await expect(btn).toBeVisible()
  await expect(btn).toHaveAccessibleName('Attach files')
  // the button is the first tool of the toolbar row on the desktop, and opens the system chooser
  expect(await btn.evaluate(b => !!b.closest('.composer-tools'))).toBe(true)
  const chooser = page.waitForEvent('filechooser')
  await btn.click()
  const fc = await chooser
  expect(fc.isMultiple()).toBe(true)
  await fc.setFiles([png(), pdf()])
  await expect(chip(page)).toHaveCount(2)
  await expect(chip(page, 'wiring.png')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'spec.pdf')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'spec.pdf')).toContainText('PDF')
  // the tray sits above the field, and the image chip shows a thumbnail
  const [tray, field] = await Promise.all([page.getByTestId('attach-tray').boundingBox(), box(page).boundingBox()])
  expect(tray!.y + tray!.height).toBeLessThanOrEqual(field!.y + 1)
  await expect(chip(page, 'wiring.png').locator('img')).toHaveAttribute('src', /^blob:/)
  expect(plugin!.calls).toEqual([])
  // the desktop input takes any file (the daemon sniffs)
  expect(await page.getByTestId('attach-input').getAttribute('accept')).toBeNull()
})

test('a delayed upload shows progress, then ready', async ({ page }) => {
  await start(page)
  const h = holdUploads(page)
  await attach(page, png())
  await expect(chip(page)).toHaveAttribute('data-state', 'uploading')
  await expect(chip(page).locator('.atc-ring-arc')).toBeAttached()
  await expect(chip(page).getByTestId('attach-open')).toHaveAccessibleName(/wiring\.png, image, .*, uploading \d+ percent/)
  await h.release()
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  await expect(chip(page).locator('.atc-ring')).toHaveCount(0)
})

test('removing a chip mid-upload aborts the request and the next send does not carry it', async ({ page }) => {
  await start(page)
  holdUploads(page)
  const failed: string[] = []
  page.on('requestfailed', r => { if (/\/attachments\?/.test(r.url())) failed.push(r.failure()?.errorText ?? '') })
  await attach(page, png('half.png'))
  await expect(chip(page)).toHaveAttribute('data-state', 'uploading')
  await chip(page).hover()
  await page.getByRole('button', { name: 'Remove half.png' }).click()
  await expect(chip(page)).toHaveCount(0)
  await expect.poll(() => failed.length).toBe(1)
  await box(page).fill('just text')
  await send(page).click()
  await expect.poll(() => plugin!.calls.map(c => c.args.text)).toEqual(['just text'])
})

test('a network failure retries, then shows Retry; Retry uploads the same file again and succeeds', async ({ page }) => {
  test.setTimeout(30_000)
  await start(page)
  let tries = 0
  const bodies: number[] = []
  await page.route(/\/attachments\?name=/, async r => {
    tries++
    bodies.push(r.request().postDataBuffer()?.length ?? -1)
    if (tries <= 3) return r.abort('connectionrefused')
    return r.continue()
  })
  await attach(page, png())
  await expect(chip(page)).toHaveAttribute('data-state', 'failed', { timeout: 10_000 })
  expect(tries).toBe(3) // the first try and two automatic retries (1 s, 3 s)
  await expect(page.getByTestId('attach-error')).toHaveText("wiring.png — the viewer couldn't be reached")
  const retry = page.getByRole('button', { name: 'Retry wiring.png' })
  await expect(retry).toBeVisible()
  await retry.click()
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  expect(new Set(bodies).size).toBe(1) // the same prepared bytes each time
})

test('a refused kind (415) shows the reason and offers removal, not Retry', async ({ page }) => {
  await start(page)
  await attach(page, { name: 'photo.dat', mimeType: 'application/x-thing', buffer: fx.machO() })
  await expect(chip(page)).toHaveAttribute('data-state', 'failed')
  await expect(page.getByTestId('attach-error')).toHaveText("photo.dat — this kind of file can't be attached")
  await expect(page.getByTestId('attach-retry')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Remove photo.dat' })).toBeAttached()
})

test('a video or an eleventh file is refused on the page without an upload', async ({ page }) => {
  await start(page)
  const ups = uploads(page)
  await attach(page, { name: 'clip.mp4', mimeType: 'video/mp4', buffer: Buffer.from('x') })
  await expect(page.getByTestId('attach-refused')).toHaveText("clip.mp4 — videos can't be attached")
  await expect(chip(page)).toHaveCount(0)
  await attach(page, ...Array.from({ length: 8 }, (_, i) => png(`p${i}.png`, 10 + i, 10)))
  await expect(chip(page)).toHaveCount(8)
  await attach(page, ...Array.from({ length: 4 }, (_, i) => png(`q${i}.png`, 30 + i, 10)))
  await expect(chip(page)).toHaveCount(10)
  await expect(page.getByTestId('attach-refused')).toHaveText('2 files were not added: a prompt takes at most 10 attachments')
  // one row that scrolls sideways
  const tray = page.getByTestId('attach-tray')
  expect(await tray.evaluate(t => t.scrollWidth > t.clientWidth && getComputedStyle(t).flexWrap === 'nowrap')).toBe(true)
  await expect.poll(() => ups.length).toBe(10)
})

test('no attach control when the daemon does not speak attachments (protocol 1.1); paste and drop add nothing', async ({ page }) => {
  await page.route(/\/api\/s\/[^/]+\/index$/, async r => {
    const res = await r.fetch()
    const j = await res.json()
    await r.fulfill({ response: res, json: { ...j, protocol: { major: 1, minor: 1 } } })
  })
  await start(page)
  await expect(page.getByTestId('composer')).toBeVisible()
  await expect(page.getByTestId('attach-button')).toHaveCount(0)
  await box(page).focus()
  await pasteFiles(page, [{ name: 'image.png', type: 'image/png' }])
  await dropFiles(page, '#content', [{ name: 'server.log', type: 'text/plain' }])
  await expect(chip(page)).toHaveCount(0)
})

test('no attach control with a transport without upload (the embed\'s host transport), even on protocol 1.2; text sends still work', async ({ page }) => {
  await page.goto('/dev/embed-harness.html')
  await page.evaluate(() => { (window as any).__host.fake.protocol = { major: 1, minor: 2 } })
  await page.evaluate(() => (window as any).__host.mount({ layout: 'desktop' }).then(() => undefined))
  await expect(page.getByTestId('composer-input')).toBeVisible()
  await expect(page.getByTestId('attach-button')).toHaveCount(0)
  await page.getByTestId('composer-input').fill('plain text')
  await page.getByTestId('composer-send').click()
  await expect.poll(() => page.evaluate(() => (window as any).__host.fake.posts.map((p: any) => p.path))).toContain('submit')
  const body = await page.evaluate(() => (window as any).__host.fake.posts.find((p: any) => p.path === 'submit').body)
  expect(JSON.parse(body)).toEqual({ text: 'plain text', mode: 'submit' })
})

test('with reduced motion no animation runs on a chip, and the upload shows its percentage as a still figure', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  const h = holdUploads(page)
  await attach(page, png())
  await expect(chip(page)).toHaveAttribute('data-state', 'uploading')
  const anims = await chip(page).evaluate(c => c.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length)
  expect(anims).toBe(0)
  await expect(chip(page).locator('.atc-pct')).toBeVisible()
  await h.release()
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
})

// ---- 7.3: sending

test('a send carries the text followed by a block naming both files; text and chips clear', async ({ page }) => {
  await start(page)
  await attach(page, png(), log())
  await expect(chip(page, 'server.log')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'wiring.png')).toHaveAttribute('data-state', 'ready')
  await box(page).fill('what is wrong here?')
  await box(page).press('Control+Enter')
  await expect.poll(() => plugin!.calls.length).toBe(1)
  const sent = plugin!.calls[0]!.args.text
  expect(sent.startsWith('what is wrong here?\n\n<mdp-attachments>\n')).toBe(true)
  expect(sent).toMatch(/- "wiring\.png" \(image\/png, .*\): .*\/attachments\/[0-9a-f]{32}\.png/)
  expect(sent).toMatch(/- "server\.log" \(text\/plain, .*\): .*\/attachments\/[0-9a-f]{32}\.txt/)
  await expect(box(page)).toHaveValue('')
  await expect(chip(page)).toHaveCount(0)
  expect(await page.evaluate(k => sessionStorage.getItem(k), `mdp:att:${SESSION}`)).toBeNull()
})

test('an attachment-only send: Send is enabled with an empty field and sends the PDF alone', async ({ page }) => {
  await start(page)
  await expect(send(page)).toBeDisabled()
  await attach(page, pdf())
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  await expect(send(page)).toBeEnabled()
  const body = page.waitForRequest(r => r.method() === 'POST' && r.url().endsWith('/submit'))
  await send(page).click()
  expect((await body).postDataJSON()).toMatchObject({ text: '', mode: 'submit', attachments: [expect.stringMatching(/^[0-9a-f]{32}$/)] })
  await expect.poll(() => plugin!.calls.length).toBe(1)
  expect(plugin!.calls[0]!.args.text.startsWith('<mdp-attachments>\n')).toBe(true)
  await expect(chip(page)).toHaveCount(0)
})

test('Send is disabled while one chip has failed, and says why, until it is removed', async ({ page }) => {
  await start(page)
  await attach(page, png(), { name: 'photo.dat', mimeType: '', buffer: fx.machO() })
  await expect(chip(page, 'photo.dat')).toHaveAttribute('data-state', 'failed')
  await box(page).fill('look')
  await expect(send(page)).toBeDisabled()
  await expect(page.getByTestId('send-blocked')).toHaveText('Remove or retry the failed attachment to send')
  await expect(send(page)).toHaveAttribute('aria-describedby', 'composer-blocked')
  await page.getByRole('button', { name: 'Remove photo.dat' }).click()
  await expect(send(page)).toBeEnabled()
  await expect(page.getByTestId('send-blocked')).toHaveCount(0)
})

test('Send pressed mid-upload waits, can be cancelled, and goes out with the file once it is uploaded', async ({ page }) => {
  await start(page)
  const h = holdUploads(page)
  await attach(page, png())
  await expect(chip(page)).toHaveAttribute('data-state', 'uploading')
  await box(page).fill('describe this')
  await send(page).click()
  await expect(send(page)).toHaveText('Sending when uploaded…')
  // cancel, then arm again
  await page.getByTestId('composer-wait-cancel').click()
  await expect(send(page)).toHaveText('Send')
  await send(page).click()
  await expect(send(page)).toHaveText('Sending when uploaded…')
  await box(page).fill('describe this photo') // the field stays editable
  expect(plugin!.calls).toEqual([])
  if (SHOTS) await shot(page, 'desktop-waiting-send.png', page.getByTestId('composer'))
  await h.release()
  await expect.poll(() => plugin!.calls.length).toBe(1)
  expect(plugin!.calls[0]!.args.text).toMatch(/^describe this photo\n\n<mdp-attachments>/)
  await expect(chip(page)).toHaveCount(0)
})

test('an upload failing while a send waits calls the send off and keeps the text and the chip', async ({ page }) => {
  await start(page)
  let n = 0
  await page.route(/\/attachments\?name=/, async r => { n++; await new Promise(res => setTimeout(res, 300)); await r.fulfill({ status: 415, json: { error: 'unsupported', message: 'Nope.', reason: 'binary' } }) })
  await attach(page, png())
  await box(page).fill('keep me')
  await send(page).click()
  await expect(chip(page)).toHaveAttribute('data-state', 'failed')
  await expect(send(page)).toHaveText('Send')
  await expect(box(page)).toHaveValue('keep me')
  expect(plugin!.calls).toEqual([])
  expect(n).toBe(1)
})

test('a refused send keeps the text and the chips and shows the reason', async ({ page }) => {
  await start(page)
  await attach(page, png())
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  await box(page).fill('try this')
  plugin!.failNext('not_applied', 'a dialog is open')
  await send(page).click()
  await expect(page.getByTestId('composer-error')).toContainText('The agent did not take it')
  await expect(box(page)).toHaveValue('try this')
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
})

test('a slash command with attachments cannot be sent: Send is disabled with the note', async ({ page }) => {
  await start(page)
  await attach(page, png())
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  await box(page).fill('/review this')
  await box(page).press('Escape') // closes the command list if open; the text stays
  await expect(send(page)).toBeDisabled()
  await expect(page.getByTestId('send-blocked')).toHaveText("Commands can't take attachments")
  await box(page).focus()
  await box(page).press('Control+Enter')
  await page.waitForTimeout(300)
  expect(plugin!.calls).toEqual([])
  await box(page).fill('please /review this')
  await expect(send(page)).toBeEnabled()
})

test('steer carries the attachments too', async ({ page }) => {
  await start(page, { ops: ['read', 'fill', 'submit', 'steer'] })
  await attach(page, log())
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  await box(page).fill('also this')
  await page.getByTestId('composer-steer').click()
  await expect.poll(() => stub.sent.length).toBe(1)
  expect(stub.sent[0]!.op).toBe('steer')
  expect(stub.sent[0]!.text).toMatch(/^also this\n\n<mdp-attachments>/)
})

// ---- 7.4: paste and drop

type FakeFile = { name: string; type: string; text?: string }
async function pasteFiles(page: Page, files: FakeFile[], html?: string) {
  return page.getByTestId('composer-input').evaluate((ta, { files, html }) => {
    const dt = new DataTransfer()
    for (const f of files) dt.items.add(new File([f.text ?? 'x'], f.name, { type: f.type }))
    if (html) { dt.setData('text/html', html); dt.setData('text/plain', 'cells') }
    const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
    ta.dispatchEvent(ev)
    return ev.defaultPrevented
  }, { files, html })
}
async function dropFiles(page: Page, selector: string, files: FakeFile[], o: { leave?: boolean; drop?: boolean } = {}) {
  return page.evaluate(({ selector, files, o }) => {
    const el = document.querySelector(selector) ?? document.body
    const dt = new DataTransfer()
    for (const f of files) dt.items.add(new File([f.text ?? 'x'], f.name, { type: f.type }))
    el.dispatchEvent(new DragEvent('dragenter', { dataTransfer: dt, bubbles: true, cancelable: true }))
    el.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }))
    const shown = !!document.querySelector('[data-testid=drop-target]')
    if (o.drop === false) return { shown, prevented: null }
    const ev = new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })
    el.dispatchEvent(ev)
    return { shown, prevented: ev.defaultPrevented }
  }, { selector, files, o })
}

test('a pasted image becomes a chip named by the time, and the text is unchanged', async ({ page }) => {
  await start(page)
  await box(page).fill('see')
  const prevented = await pasteFiles(page, [{ name: 'image.png', type: 'image/png', text: fx.png().toString('latin1') }])
  expect(prevented).toBe(true)
  await expect(chip(page)).toHaveCount(1)
  await expect(chip(page)).toHaveAttribute('data-name', /^Pasted image \d\d\.\d\d\.\d\d\.png$/)
  await expect(box(page)).toHaveValue('see')
})

test('a paste with formatted text and a picture pastes as text and attaches nothing', async ({ page }) => {
  await start(page)
  const prevented = await pasteFiles(page, [{ name: 'image.png', type: 'image/png' }], '<table><tr><td>cells</td></tr></table>')
  expect(prevented).toBe(false)
  await page.waitForTimeout(200)
  await expect(chip(page)).toHaveCount(0)
})

test('a file dragged over the conversation shows the drop target; dropping attaches it and focuses the field', async ({ page }) => {
  await start(page)
  const r = await dropFiles(page, '#content', [{ name: 'server.log', type: 'text/plain', text: 'ERROR boom\n' }], { drop: false })
  expect(r.shown).toBe(true)
  await expect(page.getByTestId('drop-target')).toBeVisible()
  await expect(page.getByTestId('drop-target')).toContainText('Drop to attach to the next prompt')
  if (SHOTS) await shot(page, 'desktop-drop-target.png')
  const url = page.url()
  const r2 = await dropFiles(page, '#content', [{ name: 'server.log', type: 'text/plain', text: 'ERROR boom\n' }])
  expect(r2.prevented).toBe(true)
  await expect(page.getByTestId('drop-target')).toHaveCount(0)
  await expect(chip(page, 'server.log')).toHaveAttribute('data-state', 'ready')
  await expect(box(page)).toBeFocused()
  expect(page.url()).toBe(url)
})

test('a drop on an ended session attaches nothing and the page stays', async ({ page }) => {
  await start(page, { agent: false })
  await expect(page.getByTestId('composer')).toHaveCount(0)
  const url = page.url()
  const r = await dropFiles(page, '#content', [{ name: 'server.log', type: 'text/plain' }])
  expect(r.shown).toBe(false)
  expect(r.prevented).toBe(true) // the browser never opens the file in place of the page
  expect(page.url()).toBe(url)
  await expect(page.getByTestId('attach-chip')).toHaveCount(0)
})

// ---- 7.5: queued and dropped sends, reload, the shared draft

async function uploadDirect(f: F): Promise<{ id: string; name: string; kind: 'image' | 'pdf' | 'text'; mediaType: string; size: number }> {
  const r = await fetch(`http://127.0.0.1:${d.port}/api/s/${SESSION}/attachments?name=${encodeURIComponent(f.name)}`, { method: 'POST', body: new Uint8Array(f.buffer), headers: { authorization: `Bearer ${d.token}`, host: `127.0.0.1:${d.port}` } })
  expect(r.status).toBe(201)
  return r.json()
}
const ext = { image: 'png', pdf: 'pdf', text: 'txt' } as const
const queue = (id: string, state: string, extra: Record<string, unknown> = {}) =>
  socketPost(path.join(d.runDir, 'ingest.sock'), '/queue', { session: SESSION, id, state, at: Date.now(), ...extra })

test('a queued send with two attachments shows the count; dropped, it restores the text and the chips without a new upload', async ({ page }) => {
  await start(page)
  const a = await uploadDirect(png('a.png')), b = await uploadDirect(log('b.log'))
  const text = compose('check both', [a, b].map(x => ({ ...x, path: path.join(d.sessionsDir, SESSION, 'attachments', `${x.id}.${ext[x.kind]}`) })))
  const ups = uploads(page)
  await queue('q1', 'queued', { text })
  const row = page.getByTestId('queued-send')
  await expect(row).toContainText('check both')
  await expect(row.getByTestId('queued-attachments')).toHaveAccessibleName('2 attachments')
  await expect(row).not.toContainText('mdp-attachments')
  await queue('q1', 'dropped', { reason: 'the session ended' })
  await expect(page.getByTestId('unsent-send')).toContainText('the session ended')
  await expect(box(page)).toHaveValue('check both')
  await expect(chip(page)).toHaveCount(2)
  await expect(chip(page, 'a.png')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'a.png').locator('img')).toHaveAttribute('src', /^blob:/)
  expect(ups).toHaveLength(0)
})

test('a dropped send with attachments leaves a composer that has its own alone and says so', async ({ page }) => {
  await start(page)
  const a = await uploadDirect(png('a.png'))
  await attach(page, log('mine.log'))
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  const text = compose('theirs', [{ ...a, path: path.join(d.sessionsDir, SESSION, 'attachments', `${a.id}.png`) }])
  await queue('q2', 'queued', { text })
  await queue('q2', 'dropped', { reason: 'it was dropped' })
  await expect(page.getByTestId('unsent-send')).toContainText('1 attachment not restored')
  await expect(chip(page)).toHaveCount(1)
  await expect(chip(page, 'mine.log')).toBeVisible()
})

test('ready attachments survive a reload in the same tab', async ({ page }) => {
  await start(page)
  await attach(page, png(), pdf())
  await expect(chip(page, 'spec.pdf')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'wiring.png')).toHaveAttribute('data-state', 'ready')
  const ups = uploads(page)
  await page.reload()
  await expect(chip(page)).toHaveCount(2)
  await expect(chip(page, 'wiring.png')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'wiring.png').locator('img')).toHaveAttribute('src', /^blob:/)
  expect(ups).toHaveLength(0)
})

test('"Take theirs" in a draft conflict changes the text and leaves the chips', async ({ page }) => {
  await start(page)
  await attach(page, png(), pdf())
  await expect(chip(page, 'spec.pdf')).toHaveAttribute('data-state', 'ready')
  await box(page).focus()
  await box(page).pressSequentially('mine')
  editor.put('theirs')
  await box(page).blur()
  await page.getByTestId('take-theirs').click()
  await expect(box(page)).toHaveValue('theirs')
  await expect(chip(page)).toHaveCount(2)
})

// ---- 7.6: image preparation, on the bytes the daemon stored

test('a 4000×3000 JPEG with EXIF orientation 6 and GPS is stored upright, 2048 on its long edge, with no EXIF', async ({ page }) => {
  await start(page)
  const bytes = await exifJpeg(page, 4000, 3000)
  expect(jpegInfo(bytes)).toMatchObject({ width: 4000, height: 3000, exif: true })
  await attach(page, { name: 'IMG_0412.jpeg', mimeType: 'image/jpeg', buffer: bytes })
  await expect(chip(page)).toHaveAttribute('data-state', 'ready', { timeout: 15_000 })
  await expect(chip(page)).toHaveAttribute('data-name', 'IMG_0412.jpg')
  const files = fs.readdirSync(attDir()).filter(f => f.endsWith('.jpg'))
  expect(files).toHaveLength(1)
  const info = jpegInfo(fs.readFileSync(path.join(attDir(), files[0]!)))
  expect(Math.max(info.width, info.height)).toBe(2048)
  expect(info.width).toBeLessThan(info.height) // upright: orientation 6 turns the landscape sensor image to portrait
  expect(info.exif).toBe(false)
  expect(info.gps).toBe(false)
})

test('an animated GIF arrives byte-identical', async ({ page }) => {
  await start(page)
  const gif = animatedGif()
  await attach(page, { name: 'spin.gif', mimeType: 'image/gif', buffer: gif })
  await expect(chip(page)).toHaveAttribute('data-state', 'ready')
  const f = fs.readdirSync(attDir()).find(x => x.endsWith('.gif'))!
  expect(Buffer.compare(fs.readFileSync(path.join(attDir(), f)), gif)).toBe(0)
})

test('a HEIC the browser cannot decode is uploaded as it is, and the chip shows the daemon\'s answer', async ({ page }) => {
  await start(page)
  const heic = fx.heic()
  // what the page hands to XHR (a Blob body is not visible to Playwright's request events)
  await page.evaluate(() => {
    const w = window as any
    w.__sent = []
    const orig = XMLHttpRequest.prototype.send
    XMLHttpRequest.prototype.send = function (b?: any) { if (b instanceof Blob) void b.arrayBuffer().then(a => w.__sent.push([...new Uint8Array(a)])); return orig.call(this, b) }
  })
  await attach(page, { name: 'IMG_1.HEIC', mimeType: 'image/heic', buffer: heic })
  await expect.poll(() => page.evaluate(() => (window as any).__sent.length)).toBeGreaterThan(0)
  expect(Buffer.compare(Buffer.from(await page.evaluate(() => (window as any).__sent[0] as number[])), heic)).toBe(0)
  // the fixture is only a HEIC header: the daemon's converter refuses it (or there is none), and the chip says so
  await expect(chip(page)).toHaveAttribute('data-state', 'failed', { timeout: 30_000 })
  await expect(page.getByTestId('attach-error')).toContainText(/HEIC/)
  await expect(page.getByTestId('attach-retry')).toHaveCount(0)
})

// ---- 7.7: keyboard and screen reader

test('keyboard: Tab reaches attach and the chips, arrows move, Delete removes and focus lands on a neighbour; the live region speaks', async ({ page }) => {
  await start(page)
  const liveText = () => page.getByTestId('attach-live').textContent()
  await attach(page, { name: 'wiring.jpg', mimeType: 'image/jpeg', buffer: fx.png(60, 40) }, pdf('b.pdf'), log('c.log'))
  await expect(chip(page)).toHaveCount(3)
  await expect.poll(liveText).toContain('3 files attached')
  await expect(chip(page, 'c.log')).toHaveAttribute('data-state', 'ready')
  await expect(page.getByRole('list', { name: 'Attachments' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Remove wiring\.jpg/ })).toBeAttached()
  await expect(page.getByRole('button', { name: /^b\.pdf, PDF, .*, ready$/ })).toBeAttached()
  await page.getByRole('button', { name: /^wiring\.jpg, image/ }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('button', { name: /^b\.pdf, PDF/ })).toBeFocused()
  await page.keyboard.press('Delete')
  await expect(chip(page)).toHaveCount(2)
  await expect(page.getByRole('button', { name: /^c\.log, text/ })).toBeFocused() // the next chip
  await expect.poll(liveText).toContain('b.pdf removed')
  await page.keyboard.press('Backspace')
  await expect(page.getByRole('button', { name: /^wiring\.jpg, image/ })).toBeFocused() // none after: the previous
  await page.keyboard.press('Delete')
  await expect(chip(page)).toHaveCount(0)
  await expect(box(page)).toBeFocused() // none left: the field
  // the attach button is a real, focusable button in the toolbar
  await page.getByTestId('attach-button').focus()
  await expect(page.getByTestId('attach-button')).toBeFocused()
  // a failure is announced
  await attach(page, { name: 'bad.dat', mimeType: '', buffer: fx.machO() })
  await expect.poll(liveText).toContain("bad.dat failed: this kind of file can't be attached")
})

test('Tab order: the attach button and the chips are reachable from the keyboard', async ({ page }) => {
  await start(page)
  await attach(page, png('a.png'), png('b.png', 20, 20))
  await expect(chip(page)).toHaveCount(2)
  await page.locator('body').click({ position: { x: 5, y: 300 } })
  const seen = new Set<string>()
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    seen.add(await page.evaluate(() => { const a = document.activeElement as HTMLElement | null; return a?.getAttribute('data-testid') ?? a?.getAttribute('aria-label') ?? a?.tagName ?? '' }))
  }
  expect(seen).toContain('attach-button')
  expect(seen).toContain('attach-open')
  expect(seen).toContain('attach-remove')
  // only one chip is a tab stop (roving focus)
  expect(await page.locator('[data-testid=attach-open][tabindex="0"]').count()).toBe(1)
})

// ---- screenshots for the review (PA_SHOTS=<dir>): uploading, ready, failed

test('screenshot: desktop composer with uploading, ready and failed chips', async ({ page }) => {
  test.skip(!SHOTS, 'set PA_SHOTS to write screenshots')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await attach(page, png('ready-shot.png', 300, 200), pdf('report.pdf'))
  await expect(chip(page, 'report.pdf')).toHaveAttribute('data-state', 'ready')
  await expect(chip(page, 'ready-shot.png')).toHaveAttribute('data-state', 'ready')
  await attach(page, { name: 'tool.dat', mimeType: '', buffer: fx.machO() })
  await expect(chip(page, 'tool.dat')).toHaveAttribute('data-state', 'failed')
  holdUploads(page)
  await attach(page, png('uploading.png', 400, 300), log('build.log'))
  await expect(chip(page, 'uploading.png')).toHaveAttribute('data-state', 'uploading')
  await box(page).fill('What do these show?')
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  await chip(page, 'ready-shot.png').hover()
  await shot(page, 'desktop-composer-chips.png', page.getByTestId('composer'))
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' })
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  await shot(page, 'desktop-composer-chips-light.png', page.getByTestId('composer'))
  await shot(page, 'desktop-page.png')
})

// ---- the phone bar (the layout's polish is tasks 9.x): the button in the lead, the tray in the bar, Send without the keyboard

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })

  test('the attach button sits in the lead of the collapsed bar; with attachments Send shows and sends without focusing the field', async ({ page }) => {
    await new Pusher(d, SESSION).push(msgs(), { meta: META })
    plugin = stubPlugin(stub, SESSION)
    await page.goto(d.url(SESSION).replace('?k=', '?layout=phone&k='))
    await expect(page.getByTestId('turn').first()).toBeAttached()
    const btn = page.getByTestId('attach-button')
    await expect(btn).toBeVisible()
    expect(await btn.evaluate(b => !!b.closest('.composer-lead'))).toBe(true)
    expect(await page.getByTestId('attach-input').getAttribute('accept')).toContain('image/*')
    await expect(send(page)).toBeHidden() // collapsed: no toolbar row
    const bar = await page.getByTestId('composer').boundingBox()
    expect(bar!.height).toBeLessThan(70) // one row
    await attach(page, png('photo-1.png', 120, 90), png('photo-2.png', 90, 120), pdf('manual.pdf'), log('crash.log'))
    await expect(chip(page)).toHaveCount(4)
    await expect(chip(page, 'crash.log')).toHaveAttribute('data-state', 'ready')
    await expect(chip(page, 'photo-2.png')).toHaveAttribute('data-state', 'ready')
    await expect(send(page)).toBeVisible()
    await expect(box(page)).not.toBeFocused()
    if (SHOTS) {
      await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
      await shot(page, 'phone-bar-tray.png')
    }
    await send(page).click()
    await expect.poll(() => plugin!.calls.length).toBe(1)
    expect(plugin!.calls[0]!.args.text.startsWith('<mdp-attachments>\n')).toBe(true)
    await expect(chip(page)).toHaveCount(0)
  })
})
