// Attachments on sent prompts (prompt-attachments tasks 8.1–8.4): tiles and chips, the desktop viewer, labels for
// attachment-only prompts, named Reads, both themes. Files are uploaded through the daemon's route (Bearer token, as
// the herdr-mobile proxy does) and the turns carry the daemon's own block (shared/attachment-block.ts compose()).
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import { META, Pusher } from './fixtures'
import { compose, type ComposeItem } from '../src/shared/attachment-block'
import type { Attachment } from '../src/shared/model'
import type { SessionMessage } from '../src/shared/messages'
import { settle, setup, teardown, type Ctx } from './list-helpers'

const SHOTS = process.env.PA_SHOTS ?? '/private/tmp/claude-501/s/059002734234/scratchpad/pa-ui'
const SESSION = 'att-1'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

// ---- fixtures

/** A solid-colour RGB PNG (with a darker band, so it is not uniform). */
function png(w: number, h: number, rgb: [number, number, number]): Buffer {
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
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/MediaBox[0 0 200 200]/Parent 2 0 R>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n')
const LOG = Buffer.from(Array.from({ length: 40 }, (_, i) => `2026-12-20T10:00:${String(i).padStart(2, '0')} INFO request ${i} served`).join('\n') + '\n')
const HTML = Buffer.from('<h1>hi</h1><script>window.__x=1</script>\n<img src=x onerror="window.__x=2">\n')

type Up = Attachment & { path: string }

async function upload(name: string, body: Buffer): Promise<Up> {
  const r = await fetch(`http://127.0.0.1:${c.d.port}/api/s/${SESSION}/attachments?name=${encodeURIComponent(name)}`, {
    method: 'POST', headers: { authorization: `Bearer ${c.d.token}`, 'content-type': 'application/octet-stream' }, body,
  })
  if (r.status !== 201) throw new Error(`upload ${name}: ${r.status} ${await r.text()}`)
  const a = (await r.json()) as Attachment
  const ext = { 'image/png': 'png', 'application/pdf': 'pdf' }[a.mediaType] ?? 'txt'
  return { id: a.id, name: a.name, kind: a.kind, mediaType: a.mediaType, size: a.size, path: path.join(c.dirs.sessionsDir, SESSION, 'attachments', `${a.id}.${ext}`) }
}
/** An attachment that was never stored (retention removed it): its block line still names a valid path. */
const gone = (name: string): ComposeItem => {
  const id = 'f'.repeat(32)
  return { id, name, kind: 'image', mediaType: 'image/png', size: 1234, path: path.join(c.dirs.sessionsDir, SESSION, 'attachments', `${id}.png`) }
}

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(14)
const reply = (k: number, paras = 10) => asst(Array.from({ length: paras }, (_, i) => para(k, i)).join('\n\n'))
const EIGHT = Array.from({ length: 8 }, (_, i) => `Line ${i + 1} of the long prompt`).join('\n\n')

/** Start the session (an upload needs it), upload, then push the turns that `build` makes from the uploads. */
async function open(page: Page, build: (u: Record<string, Up>) => SessionMessage[], files: Record<string, [string, Buffer]>, hash = '') {
  const p = new Pusher(c.d, SESSION)
  await p.push([user('Start'), asst('Ready.')], { meta: META })
  const u: Record<string, Up> = {}
  for (const [k, [name, body]] of Object.entries(files)) u[k] = await upload(name, body)
  await p.append(build(u))
  await page.goto(c.d.url(SESSION, hash))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  return u
}
const sec = (page: Page, n: number) => page.locator(`section.turn[data-n="${n}"]`)

const FILES = {
  shot: ['wiring.png', png(400, 300, [200, 60, 60])],
  shot2: ['second.png', png(300, 500, [60, 90, 200])],
  white: ['white screenshot.png', png(320, 200, [255, 255, 255])],
  log: ['very-long-server-name-for-the-chip.log', LOG],
  pdf: ['report.pdf', PDF],
  html: ['page.html', HTML],
} satisfies Record<string, [string, Buffer]>

// ---- 8.1

test('a sent prompt shows its text, a thumbnail and a file chip, never the block; a collapsed prompt keeps them', async ({ page }) => {
  await open(page, u => [
    user(compose('what is wrong with this wiring?', [u.shot!, u.log!])), reply(2),
    user(compose(EIGHT, [u.shot2!])), reply(3),
  ], FILES)
  const t2 = sec(page, 2)
  await expect(t2.getByTestId('user-prompt')).toContainText('what is wrong with this wiring?')
  const tile = t2.getByTestId('att-tile')
  await expect(tile).toHaveCount(1)
  await expect(tile.locator('img')).toHaveJSProperty('naturalWidth', 400)
  const box = await tile.boundingBox()
  expect(Math.round(box!.width)).toBe(96)
  expect(Math.round(box!.height)).toBe(96)
  const chip = t2.getByTestId('att-file')
  await expect(chip).toContainText('very-long-server-name-for-the-chip.log'.slice(-8))
  await expect(chip).toContainText('Text · ')
  await expect(chip).toHaveAttribute('aria-label', /very-long-server-name-for-the-chip\.log, text, /)
  await expect(page.locator('body')).not.toContainText('mdp-attachments')
  await expect(page.locator('body')).not.toContainText(c.dirs.sessionsDir)
  await expect(page.getByRole('list', { name: 'Attachments' }).first()).toBeVisible()

  // the long prompt is collapsed to four lines; its tile shows under it, outside the cut
  const t3 = sec(page, 3)
  await t3.scrollIntoViewIfNeeded()
  await expect(t3.getByTestId('prompt-more')).toBeVisible()
  await expect(t3.getByTestId('user-prompt')).toHaveClass(/collapsed/)
  await expect(t3.getByTestId('att-tile')).toBeVisible()
  await expect(t3.getByTestId('att-tile').locator('img')).toHaveJSProperty('naturalWidth', 300)
})

test('a thumbnail loading late does not move a later turn; a removed attachment shows its name as unavailable', async ({ page }) => {
  let release!: () => void
  const held = new Promise<void>(r => { release = r })
  await page.route(/\/attachments\/[0-9a-f]{32}$/, async route => { await held; await route.continue() })
  await open(page, u => [
    user(compose('first with a picture', [u.shot!])), reply(2, 2),
    user('a later turn'), reply(3, 2),
    user(compose('this one was swept', [gone('old photo.png')])), reply(4, 2),
  ], FILES)
  await expect(sec(page, 3).getByTestId('user-prompt')).toBeVisible()
  await expect(sec(page, 2).getByTestId('att-tile')).toHaveClass(/loading/)
  await settle(page, 300)
  const top = () => sec(page, 3).evaluate(el => el.getBoundingClientRect().top)
  const before = await top()
  release()
  await expect(sec(page, 2).getByTestId('att-tile').locator('img')).toHaveJSProperty('naturalWidth', 400)
  await settle(page, 200)
  expect(await top()).toBe(before)

  const missing = sec(page, 4).getByTestId('att-missing')
  await missing.scrollIntoViewIfNeeded()
  await expect(missing).toContainText('old photo.png')
  await expect(missing).toContainText('No longer available')
  await expect(missing).toHaveAttribute('aria-disabled', 'true')
  await missing.click()
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
})

// ---- 8.2

test('the viewer: open, step with →, page keys stand down, Esc returns focus and keeps the scroll; focus stays inside', async ({ page }) => {
  await open(page, u => [
    user(compose('two pictures', [u.shot!, u.log!, u.shot2!])), reply(2),
    user('after'), reply(3),
  ], FILES)
  const t2 = sec(page, 2)
  const first = t2.getByTestId('att-tile').first()
  await expect(first.locator('img')).toHaveJSProperty('naturalWidth', 400)
  await first.scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollBy(0, -40))
  await settle(page, 300)
  const y0 = await page.evaluate(() => window.scrollY)
  await first.click()
  const v = page.getByRole('dialog')
  await expect(v).toBeVisible()
  await expect(v).toHaveAttribute('aria-modal', 'true')
  await expect(page.getByTestId('att-viewer-name')).toHaveText('wiring.png')
  await expect(page.getByTestId('att-viewer-count')).toHaveText('1 / 2') // the log is not an image: not stepped through
  await expect(page.getByTestId('att-viewer-img')).toHaveJSProperty('naturalWidth', 400)
  await expect(page.getByTestId('att-viewer-download')).toHaveAttribute('download', 'wiring.png')
  await expect(page.getByTestId('att-viewer-close')).toBeFocused()
  if (process.env.PA_SHOTS !== '0') { await settle(page, 250); fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'viewer-desktop.png') }) }

  await page.keyboard.press('ArrowRight')
  await expect(page.getByTestId('att-viewer-name')).toHaveText('second.png')
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  await expect(page.getByTestId('att-viewer-img')).toHaveJSProperty('naturalWidth', 300)
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByTestId('att-viewer-name')).toHaveText('wiring.png')

  // page keys do nothing while it is open
  const turnBefore = await page.evaluate(() => location.hash)
  await page.keyboard.press('j')
  await page.keyboard.press('e')
  await settle(page, 300)
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
  expect(await page.evaluate(() => location.hash)).toBe(turnBefore)
  await expect(page.getByTestId('tool-call')).toHaveCount(0)

  // Tab cycles inside the dialog
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid="att-viewer"]'))).toBe(true)
  }

  await page.keyboard.press('Escape')
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
  await expect(first).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)

  // a click on the backdrop closes it too
  await first.click()
  await expect(v).toBeVisible()
  await page.mouse.click(640, 110) // the stage around the image
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
})

test('a text attachment shows as text (its script never runs); a PDF chip opens a blob: tab', async ({ page }) => {
  await open(page, u => [user(compose('files', [u.html!, u.pdf!, u.log!])), reply(2)], FILES)
  const t2 = sec(page, 2)
  await t2.getByTestId('att-file').filter({ hasText: 'page.html' }).click()
  const pre = page.getByTestId('att-viewer-text')
  await expect(pre).toContainText('<script>window.__x=1</script>')
  await expect(page.getByTestId('att-viewer').locator('script, img, h1')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__x)).toBeUndefined()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
  await expect(t2.getByTestId('att-file').filter({ hasText: 'page.html' })).toBeFocused()

  const y0 = await page.evaluate(() => window.scrollY)
  // a new tab pointed at a blob: URL. Headless Chromium has no PDF viewer, so the tab hands the PDF to a download
  // (a headed browser shows it in its viewer): the navigation's target is what is asserted.
  const download = new Promise<string>(resolve => {
    page.on('download', d => resolve(d.url()))
    page.on('popup', p => p.on('download', d => resolve(d.url())))
  })
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    t2.getByTestId('att-file').filter({ hasText: 'report.pdf' }).click(),
  ])
  expect(await download).toMatch(/^blob:http:\/\/127\.0\.0\.1:/)
  await popup.close()
  await expect(page.getByTestId('att-viewer')).toHaveCount(0)
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
})

// ---- 8.3

test('an attachment-only prompt is labelled by its file in the turns list and the sticky bar; a Read of it is named', async ({ page }) => {
  await open(page, u => [
    user(compose('', [u.pdf!])),
    asst('Reading it.', tool('r1', 'Read', { file_path: u.pdf!.path }, 'pdf pages')),
    reply(2, 14),
    user(compose('look at this', [u.shot!, u.log!])),
    asst('Reading both.', tool('r2', 'Read', { file_path: u.shot!.path }, 'image'), tool('r3', 'Read', { file_path: '/elsewhere/notes.md' }, 'notes')),
    reply(3, 4),
  ], FILES)
  await page.getByTestId('turns-btn').click()
  const items = page.getByTestId('turns-item')
  await expect(items).toHaveCount(3)
  await expect(items.nth(1)).toContainText('report.pdf')
  await expect(items.nth(1).getByTestId('att-count')).toHaveAttribute('aria-label', '1 attachment')
  await expect(items.nth(2)).toContainText('look at this')
  await expect(items.nth(2).getByTestId('att-count')).toHaveAttribute('aria-label', '2 attachments')
  await expect(items.nth(2).getByTestId('att-count')).toHaveText('2')
  await expect(items.nth(0).getByTestId('att-count')).toHaveCount(0)
  await page.getByTestId('turns-btn').click()

  // the attachment-only prompt shows its chip and no empty text line
  const t2 = sec(page, 2)
  await expect(t2.getByTestId('att-file')).toContainText('report.pdf')
  await expect(t2.getByTestId('user-prompt')).toHaveClass(/no-text/)

  // sticky bar: scroll into turn 2's reply
  await page.evaluate(() => {
    const t = document.querySelector('section.turn[data-n="2"]')!.getBoundingClientRect().top
    window.scrollBy(0, t + 900)
  })
  await settle(page, 500)
  await expect(page.locator('section.turn[data-n="2"].stuck')).toHaveCount(1)
  await expect(t2.getByTestId('sticky-text')).toHaveText('report.pdf')
  await expect(t2.locator('.sticky-prompt').getByTestId('att-count')).toBeVisible()

  // the Reads
  await t2.getByTestId('tool-group').locator('summary').first().click()
  const call = t2.getByTestId('tool-call')
  await expect(call.getByTestId('call-att-name')).toHaveText('report.pdf')
  await expect(call.getByTestId('call-att')).toHaveText('attachment')
  await expect(call.locator('summary')).not.toContainText(c.dirs.sessionsDir)
  await expect(call.locator('summary')).toHaveText(/^Read report\.pdf\s*attachment$/)

  const t3 = sec(page, 3)
  await t3.scrollIntoViewIfNeeded()
  await t3.getByTestId('tool-group').locator('summary').first().click()
  const calls = t3.getByTestId('tool-call')
  await expect(calls).toHaveCount(2)
  await expect(calls.nth(0).locator('summary')).toHaveText(/^Read wiring\.png\s*attachment$/)
  await expect(calls.nth(1).getByTestId('call-att')).toHaveCount(0)
  await expect(calls.nth(1)).toContainText('/elsewhere/notes.md')
})

// ---- 8.4

test('themes: tiles and chips take the theme\'s stroke, a white screenshot keeps an edge; the viewer in both themes', async ({ page }) => {
  await open(page, u => [user(compose('my screenshots and a log', [u.white!, u.shot!, u.log!, u.pdf!])), reply(2, 3), user('next'), reply(3, 12)], FILES)
  const t2 = sec(page, 2)
  const tile = t2.getByTestId('att-tile').first()
  await expect(tile.locator('img')).toHaveJSProperty('naturalWidth', 320)
  const strokeOf = () => page.evaluate(() => {
    const probe = document.createElement('i')
    probe.style.color = 'var(--stroke)'
    document.body.append(probe)
    const c = getComputedStyle(probe).color
    probe.remove()
    return c
  })
  const html = page.locator('html')
  fs.mkdirSync(SHOTS, { recursive: true })
  const seen: string[] = []
  for (let i = 0; i < 2; i++) {
    const theme = await html.getAttribute('data-theme')
    const stroke = await strokeOf()
    seen.push(stroke)
    expect(await tile.evaluate(el => getComputedStyle(el).borderTopColor)).toBe(stroke)
    expect(await t2.getByTestId('att-file').first().evaluate(el => getComputedStyle(el).borderTopColor)).toBe(stroke)
    // the white screenshot's edge differs from the page behind the prompt
    const [edge, bg] = await tile.evaluate(el => [getComputedStyle(el).borderTopColor, getComputedStyle(el.closest('.user-prompt')!).backgroundColor])
    expect(edge).not.toBe(bg)
    // the prompt's own screenshot, with the page scrolled so it is not under the header or its own sticky bar
    await expect.poll(async () => {
      await t2.getByTestId('user-prompt').evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - 220))
      await settle(page, 300)
      return (await t2.getByTestId('user-prompt').boundingBox())?.y ?? -1
    }).toBeGreaterThan(100)
    const pb = (await t2.getByTestId('user-prompt').boundingBox())!
    await page.screenshot({ path: path.join(SHOTS, `prompt-tiles-${theme}.png`), clip: { x: pb.x - 12, y: pb.y - 12, width: pb.width + 24, height: pb.height + 24 } })
    await tile.click()
    await expect(page.getByTestId('att-viewer-img')).toHaveJSProperty('naturalWidth', 320)
    await settle(page, 250)
    await page.screenshot({ path: path.join(SHOTS, `viewer-${theme}.png`) })
    await page.keyboard.press('Escape')
    await t2.getByTestId('att-file').filter({ hasText: '.log' }).click()
    await expect(page.getByTestId('att-viewer-text')).toContainText('request 3 served')
    await settle(page, 250)
    await page.screenshot({ path: path.join(SHOTS, `text-view-${theme}.png`) })
    await page.keyboard.press('Escape')
    await page.getByTestId('theme-btn').click()
    await expect(html).not.toHaveAttribute('data-theme', theme!)
  }
  expect(seen[0]).not.toBe(seen[1])
})

test('reduced motion: the viewer opens with no animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, u => [user(compose('pic', [u.shot!])), reply(2, 2)], FILES)
  await sec(page, 2).getByTestId('att-tile').click()
  const v = page.getByTestId('att-viewer')
  await expect(v).toBeVisible()
  expect(await v.evaluate(el => getComputedStyle(el).animationName)).toBe('none')
})
