// Attachments in the phone layout (prompt-attachments 9.1–9.3), at 375×812 with touch, against the real daemon, the bridge
// stub for the prompt field and a stand-in mod for the session controls (Stop and the mode badge share the bar with the
// tray). The keyboard is simulated with a stand-in visualViewport, as e2e/phone-compose.spec.ts does; gestures go through
// the devtools protocol (e2e/phone-helpers.ts).
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, user } from './fixtures'
import { stubPlugin, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { hOverflow, messages, phoneUrl, pinch, swipe, touchTap } from './phone-helpers'
import { compose, type ComposeItem } from '../src/shared/attachment-block'
import type { Attachment } from '../src/shared/model'
import * as fx from '../src/daemon/attachment-fixtures'
import { asst } from './fixtures'
import { listImages, png as colored, terminal, upload as pasted } from './terminal-images-helpers'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let plugin: StubPlugin
let ctl: ControlStub | undefined
const SESSION = 'phone-att'
const SHOTS = process.env.PA_SHOTS ?? '/private/tmp/claude-501/s/059002734234/scratchpad/pa-ui2'
const VH = 812
const KB = VH - 430 // the keyboard of an iPhone 13 mini leaves a 430 px visual viewport
test.use({ viewport: { width: 375, height: VH }, hasTouch: true, isMobile: true })

test.beforeEach(async ({ page }) => {
  dirs = makeDirs()
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
  ctl = undefined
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

const shot = async (page: Page, name: string) => {
  fs.mkdirSync(SHOTS, { recursive: true })
  await page.waitForTimeout(300) // the viewer's fade and the chips' entry are over
  await page.screenshot({ path: path.join(SHOTS, name) })
}
const keyboard = (page: Page, h: number) => page.evaluate(h => (window as any).__keyboard(h), h)
const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const box = (page: Page) => page.getByTestId('composer-input')
const bar = async (page: Page) => (await page.getByTestId('composer').boundingBox())!
const chip = (page: Page) => page.getByTestId('attach-chip')
const send = (page: Page) => page.getByTestId('composer-send')
type F = { name: string; mimeType: string; buffer: Buffer }
const png = (name: string, w = 120, h = 90): F => ({ name, mimeType: 'image/png', buffer: fx.png(w, h) })
const attach = (page: Page, ...files: F[]) => page.getByTestId('attach-input').setInputFiles(files)

/** The session (6 turns), the agent's prompt field and, with `controls`, a connected stand-in mod (Stop shows while busy). */
async function start(page: Page, o: { controls?: boolean; busy?: boolean } = {}) {
  await new Pusher(d, SESSION).push(messages({ turns: 6 }), { meta: META, ended: !o.busy })
  plugin = stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  if (o.controls) {
    ctl = createControlStub(d, SESSION, o.busy ? { status: 'busy', turn: true } : {})
    await ctl.connect()
  }
  await page.goto(phoneUrl({ d } as any, SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.waitForTimeout(400)
}

// ---- 9.1, 9.2: the bar

test('the collapsed bar is one row with the attach button in a 44 px target; the phone\'s input has the accept list, multiple, no capture', async ({ page }) => {
  await start(page, { controls: true })
  await expect(page.getByTestId('attach-button')).toBeVisible()
  const b = await bar(page)
  const ta = (await box(page).boundingBox())!
  // one row: the bar is the field and its padding (≈ .4rem above and below), as before attaching existed
  expect(b.height).toBeLessThanOrEqual(ta.height + 14)
  expect(b.height).toBeLessThan(56)
  const btn = (await page.getByTestId('attach-button').boundingBox())!
  expect(btn.width).toBeGreaterThanOrEqual(44)
  expect(btn.height).toBeGreaterThanOrEqual(44)
  // the drawn circle is the field's height, so the row does not grow
  const circle = await page.getByTestId('attach-button').evaluate(e => { const s = getComputedStyle(e, '::before'); return { w: parseFloat(getComputedStyle(e).width) - 2 * parseFloat(s.left), r: s.borderRadius } })
  expect(Math.round(circle.w)).toBe(36)
  // the chooser (U1)
  const input = page.getByTestId('attach-input')
  expect(await input.getAttribute('accept')).toBe('image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch')
  expect(await input.evaluate(e => (e as HTMLInputElement).multiple)).toBe(true)
  expect(await input.getAttribute('capture')).toBeNull()
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
})

test('ten chips are one row that scrolls sideways; with the keyboard up the bar leaves the conversation a third, also with long text; a swipe in the tray keeps the turn', async ({ page }) => {
  await start(page, { controls: true, busy: true })
  await attach(page, ...Array.from({ length: 10 }, (_, i) => png(`photo-${i + 1}.png`, 60 + i, 50)))
  await expect(chip(page)).toHaveCount(10)
  await expect(chip(page).last()).toHaveAttribute('data-state', 'ready')
  const tray = page.getByTestId('attach-tray')
  const t = await tray.evaluate(e => ({ sw: e.scrollWidth, cw: e.clientWidth, h: e.getBoundingClientRect().height, tops: [...e.children].map(c => Math.round(c.getBoundingClientRect().top)) }))
  expect(t.sw).toBeGreaterThan(t.cw)
  expect(new Set(t.tops).size).toBe(1) // never wraps
  expect(t.h).toBeLessThan(56 + 20) // one row of 56 px chips and its padding
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  // Stop and the send row fit beside the tray
  await expect(page.getByTestId('composer-stop')).toBeVisible()
  await expect(send(page)).toBeVisible()

  // a horizontal swipe in the tray scrolls the tray and leaves the turn alone
  const n0 = await cur(page)
  const tb = (await tray.boundingBox())!
  await swipe(page, { x: tb.x + tb.width - 20, y: tb.y + tb.height / 2 }, { x: tb.x + 30, y: tb.y + tb.height / 2 + 4 })
  await page.waitForTimeout(400)
  expect(await cur(page)).toBe(n0)

  // the keyboard (visual viewport 375×430): the bar is above it and its top a third or more from the top
  await box(page).tap()
  await keyboard(page, KB)
  await expect.poll(async () => { const b = await bar(page); return Math.round(b.y + b.height) }).toBe(430)
  expect((await bar(page)).y).toBeGreaterThanOrEqual(430 / 3)
  // many lines: the field stops growing earlier and scrolls, the bar still leaves the third
  await box(page).fill(Array.from({ length: 40 }, (_, i) => `line ${i}`).join('\n'))
  await page.waitForTimeout(100)
  const b = await bar(page)
  expect(b.y).toBeGreaterThanOrEqual(430 / 3 - 1)
  const ta = (await box(page).boundingBox())!
  expect(ta.height).toBeLessThanOrEqual(430 * 0.4 - t.h + 1) // 40% of the visible viewport less the tray
  expect(await box(page).evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true)
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  await shot(page, 'phone-bar-tray-keyboard.png')
})

test('Send shows with attachments and sends an attachment-only prompt without the field ever focused; the bar holds the tray and the controls', async ({ page }) => {
  await start(page, { controls: true, busy: true })
  await expect(page.getByTestId('composer-stop')).toBeVisible()
  await expect(send(page)).toBeHidden()
  await attach(page, png('wiring.png', 160, 120), png('board.png', 120, 160), { name: 'crash.log', mimeType: 'text/plain', buffer: fx.log() }, { name: 'manual.pdf', mimeType: 'application/pdf', buffer: fx.pdf() })
  await expect(chip(page)).toHaveCount(4)
  for (const c of await chip(page).all()) await expect(c).toHaveAttribute('data-state', 'ready')
  await expect(send(page)).toBeVisible()
  await expect(box(page)).not.toBeFocused()
  // everything in the bar is inside the screen and nothing overlaps the tray
  const b = await bar(page)
  expect(b.y + b.height).toBeLessThanOrEqual(VH + 0.5)
  expect(b.y).toBeGreaterThan(VH / 3)
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  for (const id of ['attach-button', 'composer-stop', 'composer-send', 'composer-input']) {
    const r = (await page.getByTestId(id).boundingBox())!
    expect(r.x).toBeGreaterThanOrEqual(0)
    expect(r.x + r.width).toBeLessThanOrEqual(375.5)
  }
  await shot(page, 'phone-bar-tray-controls.png')
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  await shot(page, 'phone-bar-tray-controls-light.png')
  await send(page).tap()
  await expect.poll(() => plugin.calls.length).toBe(1)
  expect(plugin.calls[0]!.args.text.startsWith('<mdp-attachments>\n')).toBe(true)
  await expect(chip(page)).toHaveCount(0)
  await expect(box(page)).not.toBeFocused()
})

test('a Send armed mid-upload reads "Waiting…" on the phone and the row stays one line with nothing overlapping', async ({ page }) => {
  await start(page, { controls: true, busy: true })
  const held: import('@playwright/test').Route[] = []
  await page.route(/\/attachments\?name=/, r => { held.push(r) })
  await attach(page, png('wiring.png', 160, 120))
  await expect(chip(page)).toHaveAttribute('data-state', 'uploading')
  await box(page).tap()
  await box(page).fill('describe this')
  await send(page).tap()
  await expect(send(page)).toHaveText('Waiting…')
  await expect(send(page)).toHaveAttribute('aria-label', 'Sending when uploaded')
  const ids = ['mode-chip', 'model-chip', 'composer-steer', 'composer-send']
  const boxes = []
  for (const id of ids) { const l = page.getByTestId(id); if (await l.isVisible()) boxes.push({ id, r: (await l.boundingBox())! }) }
  for (const { r } of boxes) { expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(375.5) }
  for (let i = 1; i < boxes.length; i++) expect(boxes[i]!.r.x, `${boxes[i]!.id} starts after ${boxes[i - 1]!.id}`).toBeGreaterThanOrEqual(boxes[i - 1]!.r.x + boxes[i - 1]!.r.width - 0.5)
  expect(await hOverflow(page)).toBeLessThanOrEqual(0)
  while (held.length) await held.shift()!.continue()
})

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 }, hasTouch: false, isMobile: false })
  test('the desktop\'s file input has no accept list (the daemon sniffs)', async ({ page }) => {
    await new Pusher(d, SESSION).push(messages({ turns: 2 }), { meta: META })
    plugin = stubPlugin(stub, SESSION)
    await page.goto(d.url(SESSION))
    await page.getByTestId('composer-input').focus() // the island opens its toolbar
    await expect(page.getByTestId('attach-button')).toBeVisible()
    expect(await page.getByTestId('attach-input').getAttribute('accept')).toBeNull()
    expect(await page.getByTestId('attach-input').evaluate(e => (e as HTMLInputElement).multiple)).toBe(true)
  })
})

// ---- 9.3: the full-screen viewer

/** A coloured RGB PNG with a darker band (decodable, so the viewer has a real image to fit). */
function colourPng(w: number, h: number, rgb: [number, number, number]): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
  const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const chunk = (type: string, data: Buffer) => {
    const t = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
    const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(t))
    return Buffer.concat([len, t, sum])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2
  const rows: Buffer[] = []
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + w * 3)
    const band = y > h * 0.45 && y < h * 0.55
    for (let x = 0; x < w; x++) row.set(band ? rgb.map(v => v >> 1) : rgb, 1 + x * 3)
    rows.push(row)
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))])
}
const LOG = Buffer.from(Array.from({ length: 60 }, (_, i) => `2026-12-20T10:00:${String(i).padStart(2, '0')} INFO request ${i} served`).join('\n') + '\n')

async function upload(name: string, body: Buffer): Promise<ComposeItem> {
  const r = await fetch(`http://127.0.0.1:${d.port}/api/s/${SESSION}/attachments?name=${encodeURIComponent(name)}`, {
    method: 'POST', headers: { authorization: `Bearer ${d.token}`, 'content-type': 'application/octet-stream' }, body,
  })
  if (r.status !== 201) throw new Error(`upload ${name}: ${r.status} ${await r.text()}`)
  const a = (await r.json()) as Attachment
  const ext = { 'image/png': 'png', 'application/pdf': 'pdf' }[a.mediaType] ?? 'txt'
  return { id: a.id, name: a.name, kind: a.kind, mediaType: a.mediaType, size: a.size, path: path.join(dirs.sessionsDir, SESSION, 'attachments', `${a.id}.${ext}`) }
}

/** Turn 3's prompt carries three photos, a log and a PDF; the page opens on turn 3. */
async function openViewerSession(page: Page) {
  const p = new Pusher(d, SESSION)
  const m = messages({ turns: 5 })
  await p.push(m.slice(0, 6), { meta: META })
  const u = [
    await upload('wiring.png', colourPng(600, 400, [200, 60, 60])),
    await upload('board.png', colourPng(400, 600, [60, 90, 200])),
    await upload('meter.png', colourPng(500, 500, [40, 160, 80])),
    await upload('server.log', LOG),
    await upload('manual.pdf', fx.pdf()),
  ]
  await p.append([user(compose('what is wrong here?', u)), ...m.slice(7)])
  await page.goto(phoneUrl({ d } as any, SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(2).tap()
  await expect.poll(() => cur(page)).toBe(3)
  await page.waitForTimeout(500)
  const t3 = page.locator('section.turn[data-n="3"]')
  await expect(t3.getByTestId('att-tile')).toHaveCount(3)
  await expect(t3.getByTestId('att-tile').first().locator('img')).toHaveJSProperty('naturalWidth', 600)
  return t3
}
const stage = (page: Page) => page.getByTestId('att-viewer-stage')
const zoom = async (page: Page) => Number(await stage(page).getAttribute('data-zoom'))
const MID = { x: 187, y: 406 }

test('a tile opens full screen; pinch zooms, a double-tap fits, a left swipe steps with the turn unchanged, a drag while zoomed pans, a swipe down at fit closes in place', async ({ page }) => {
  const t3 = await openViewerSession(page)
  const tile = t3.getByTestId('att-tile').first()
  const y0 = await page.evaluate(() => window.scrollY)
  await tile.tap()
  const viewer = page.getByTestId('att-viewer')
  await expect(viewer).toBeVisible()
  await expect(viewer).toHaveClass(/layout-phone/)
  const vb = (await viewer.boundingBox())!
  expect([vb.x, vb.y, vb.width, vb.height]).toEqual([0, 0, 375, VH])
  await expect(page.getByTestId('att-viewer-img')).toHaveJSProperty('naturalWidth', 600)
  await expect(page.getByTestId('att-viewer-count')).toHaveText('1 / 3')
  expect(await zoom(page)).toBe(1)
  // the close control has a 44 px target
  const cb = (await page.getByTestId('att-viewer-close').boundingBox())!
  expect(cb.width).toBeGreaterThanOrEqual(44)
  expect(cb.height).toBeGreaterThanOrEqual(44)
  await shot(page, 'phone-viewer.png')

  // pinch out around the middle
  await pinch(page, { x: 170, y: 406 }, { x: 205, y: 406 }, { x: 90, y: 406 }, { x: 285, y: 406 })
  await expect.poll(() => zoom(page)).toBeGreaterThan(1.5)
  await shot(page, 'phone-viewer-zoomed.png')
  // a double-tap goes back to fit
  await touchTap(page, MID, 2)
  await expect.poll(() => zoom(page)).toBe(1)

  // a left swipe shows the next image; the turn behind does not change
  await swipe(page, { x: 320, y: 420 }, { x: 60, y: 428 })
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 3')
  await expect(page.getByTestId('att-viewer-img')).toHaveJSProperty('naturalWidth', 400)
  expect(await cur(page)).toBe(3)

  // double-tap zooms to 2.5×; a downward drag then pans and the viewer stays
  await touchTap(page, MID, 2)
  await expect.poll(() => zoom(page)).toBe(2.5)
  const tf0 = await page.getByTestId('att-viewer-img').evaluate(e => (e as HTMLElement).style.transform)
  await swipe(page, { x: 187, y: 300 }, { x: 187, y: 560 }, 12)
  await page.waitForTimeout(200)
  await expect(viewer).toBeVisible()
  expect(await zoom(page)).toBe(2.5)
  expect(await page.getByTestId('att-viewer-img').evaluate(e => (e as HTMLElement).style.transform)).not.toBe(tf0)

  // back to fit, then a swipe down closes, with the conversation where it was
  await touchTap(page, MID, 2)
  await expect.poll(() => zoom(page)).toBe(1)
  await swipe(page, { x: 187, y: 300 }, { x: 190, y: 600 }, 10)
  await expect(viewer).toHaveCount(0)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y0)).toBeLessThan(2)
  expect(await cur(page)).toBe(3)
})

test('a log opens as a full-screen text sheet and Close returns in place; a PDF goes to the share sheet with one file, or to the PDF sheet without one', async ({ page }) => {
  const t3 = await openViewerSession(page)
  const y0 = await page.evaluate(() => window.scrollY)
  await t3.locator('[data-testid=att-file].kind-text').tap()
  const viewer = page.getByTestId('att-viewer')
  await expect(viewer).toHaveClass(/att-text-view/)
  await expect(page.getByTestId('att-viewer-text')).toContainText('request 59 served')
  const vb = (await viewer.boundingBox())!
  expect([vb.width, vb.height]).toEqual([375, VH])
  await shot(page, 'phone-viewer-text.png')
  await page.getByTestId('att-viewer-close').tap()
  await expect(viewer).toHaveCount(0)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y0)).toBeLessThan(2)

  // navigator.share stubbed: the PDF goes to it as one application/pdf file
  await page.evaluate(() => {
    const w = window as any
    w.__shared = []
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: (d: ShareData) => !!d.files?.length })
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: ShareData) => { w.__shared.push(d.files!.map(f => ({ name: f.name, type: f.type, size: f.size }))) } })
  })
  const pdfChip = t3.locator('[data-testid=att-file].kind-pdf')
  await expect(pdfChip).toHaveAttribute('aria-label', /opens in the share sheet/)
  await pdfChip.tap()
  await expect.poll(() => page.evaluate(() => (window as any).__shared)).toEqual([[{ name: 'manual.pdf', type: 'application/pdf', size: fx.pdf().length }]])
  await expect(viewer).toHaveCount(0)

  // no share sheet: the PDF sheet with a download link to the bytes
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }) })
  await pdfChip.tap()
  await expect(page.getByTestId('att-viewer-pdf')).toBeVisible()
  await expect(page.getByTestId('att-viewer-share')).toHaveCount(0)
  await expect(page.getByTestId('att-viewer-pdf-download')).toHaveAttribute('href', /^blob:/)
  await expect(page.getByTestId('att-viewer-pdf-download')).toHaveAttribute('download', 'manual.pdf')
  await page.getByTestId('att-viewer-close').tap()
  await expect(viewer).toHaveCount(0)
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y0)).toBeLessThan(2)
})

test('the composer\'s chip opens the full-screen viewer too, and the turn swipe stands down while it is open', async ({ page }) => {
  await start(page)
  await attach(page, png('one.png', 200, 150), png('two.png', 150, 200))
  await expect(chip(page).last()).toHaveAttribute('data-state', 'ready')
  const n0 = await cur(page)
  await page.getByTestId('attach-open').first().tap()
  await expect(page.getByTestId('att-viewer')).toHaveClass(/layout-phone/)
  await expect(page.getByTestId('att-viewer-count')).toHaveText('1 / 2')
  await swipe(page, { x: 320, y: 420 }, { x: 60, y: 428 })
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  await swipe(page, { x: 320, y: 420 }, { x: 60, y: 428 }) // past the last: stays
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  expect(await cur(page)).toBe(n0)
  await page.getByTestId('att-viewer-close').tap()
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
})


// ---- image chips by touch (terminal-prompt-images 4.5)

test('a tap on a chip opens that image full screen with no preview; a long press shows none; the touch area is 24 px and the line keeps its height', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const typed = 'current style [Image #1], new section [Image #2]'
  await p.push([user('Start'), asst('Ready.')], { meta: META })
  const a = await pasted(d, SESSION, colored(600, 400, [200, 70, 60])), b = await pasted(d, SESSION, colored(300, 500, [60, 90, 200]))
  // turn 3 has the same text and no images: what the lines measure without chips
  await p.append([user(typed), asst('Looked.'), user(typed), asst('Again.'), user('end'), asst('Done.')])
  await listImages(page, () => ({ 2: [terminal(a, 1), terminal(b, 2)] }))
  await page.goto(phoneUrl({ d } as any, SESSION, '#turn-2'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const t2 = page.locator('section.turn[data-n="2"]'), t3 = page.locator('section.turn[data-n="3"]')
  const chips = t2.getByTestId('img-chip')
  await expect(chips).toHaveCount(2)
  await expect(t2.getByTestId('att-tile').nth(1).locator('img')).toBeVisible()
  await page.waitForTimeout(500)
  const lines = (s: typeof t2) => s.getByTestId('user-prompt').locator('.prompt-body').evaluate(e => e.getBoundingClientRect().height)
  expect(await lines(t2)).toBe(await lines(t3))
  for (const chip of await chips.all()) expect((await chip.evaluate(e => e.getClientRects()[0]!.height))).toBeGreaterThanOrEqual(24)
  await shot(page, 'phone-chips.png')

  const at = async () => { const r = (await chips.nth(1).boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }
  // long press: no preview, the same turn
  const turn = await cur(page)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...(await at()), id: 1 }] })
  await page.waitForTimeout(900)
  await expect(page.getByTestId('img-preview')).toHaveCount(0)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(400)
  await expect(page.getByTestId('img-preview')).toHaveCount(0)
  expect(await cur(page)).toBe(turn)
  if (await page.getByTestId('att-viewer').count()) await page.getByTestId('att-viewer-close').tap()
  await page.evaluate(() => getSelection()!.removeAllRanges())

  await touchTap(page, await at())
  await expect(page.getByTestId('att-viewer')).toHaveClass(/layout-phone/)
  await expect(page.getByTestId('att-viewer-name')).toHaveText('Image #2')
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  await expect(page.getByTestId('img-preview')).toHaveCount(0)
  await page.getByTestId('att-viewer-close').tap()
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
  await page.waitForTimeout(400)
  await expect(page.getByTestId('img-preview')).toHaveCount(0)
})
