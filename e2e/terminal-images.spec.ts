// Image chips, their preview and the marked thumbnail (terminal-prompt-images 4.3, 4.4; specs/conversation-view).
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, META, Pusher, user } from './fixtures'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { clickText, press } from './cursor-helpers'
import { listImages, png, terminal, upload } from './terminal-images-helpers'
import { compose } from '../src/shared/attachment-block'
import type { Attachment } from '../src/shared/model'
import type { SessionMessage } from '../src/shared/messages'

const SESSION = 'tpi-1'
const SHOTS = process.env.TPI_SHOTS ?? '/tmp/tpi-shots'
const TWO = 'current style [Image #1], new section [Image #2]'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const BIG = png(900, 600, [200, 70, 60])
const TALL = png(300, 500, [60, 90, 200])
const TINY = png(40, 30, [40, 160, 80])

type Up = { big: Attachment; tall: Attachment; tiny: Attachment }
interface Opts {
  /** the prompt of turn 2, 3, …; each gets a short reply, and a last turn follows */
  prompts: string[]
  images?: (u: Up) => Record<number, Attachment[]>
  /** paragraphs of each reply */
  paras?: number
}
async function open(page: Page, o: Opts) {
  const p = new Pusher(c.d, SESSION)
  await p.push([user('Start'), asst('Ready.')], { meta: META })
  const u: Up = { big: await upload(c.d, SESSION, BIG), tall: await upload(c.d, SESSION, TALL), tiny: await upload(c.d, SESSION, TINY) }
  const reply = (k: number) => asst(Array.from({ length: o.paras ?? 8 }, (_, i) => `Paragraph ${i} of reply ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(8)).join('\n\n'))
  const msgs: SessionMessage[] = o.prompts.flatMap((t, i) => [user(t), reply(i + 2)])
  await p.append([...msgs, user('the last one'), asst('Done.')])
  let listed = o.images?.(u) ?? { 2: [terminal(u.big, 1), terminal(u.tall, 2)] }
  await listImages(page, () => listed)
  await page.goto(c.d.url(SESSION, '#turn-2'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(sec(page, 2)).toHaveAttribute('data-ready', 'true')
  return { p, u, list: (l: Record<number, Attachment[]>) => { listed = l } }
}
const sec = (page: Page, n: number) => page.locator(`section.turn[data-n="${n}"]`)
const chips = (page: Page, n = 2) => sec(page, n).getByTestId('img-chip')
const tiles = (page: Page, n = 2) => sec(page, n).locator('.att-tile')
const prompt = (page: Page, n = 2) => sec(page, n).getByTestId('user-prompt')
const text = (page: Page, n = 2) => prompt(page, n).locator('.prompt-text')
const preview = (page: Page) => page.getByTestId('img-preview')
const viewer = (page: Page) => page.getByTestId('att-viewer')
const scrollY = (page: Page) => page.evaluate(() => window.scrollY)
/** the pointer somewhere with nothing under it */
const away = (page: Page) => page.mouse.move(5, 400)
const center = async (page: Page, l: ReturnType<typeof chips>) => { const b = (await l.boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2] as const }
const shot = async (page: Page, name: string) => { fs.mkdirSync(SHOTS, { recursive: true }); await settle(page, 300); await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) }
const previewWidth = (page: Page) => preview(page).locator('img').evaluate(e => (e as HTMLImageElement).naturalWidth)

async function expectInside(page: Page, chip: ReturnType<typeof chips>) {
  await expect(preview(page).locator('img')).toBeVisible()
  const p = (await preview(page).boundingBox())!, k = (await chip.boundingBox())!
  const vp = page.viewportSize()!
  expect(p.x).toBeGreaterThanOrEqual(11.5)
  expect(p.y).toBeGreaterThanOrEqual(11.5)
  expect(p.x + p.width).toBeLessThanOrEqual(vp.width - 11.5)
  expect(p.y + p.height).toBeLessThanOrEqual(vp.height - 11.5)
  expect(p.y >= k.y + k.height - 0.5 || p.y + p.height <= k.y + 0.5).toBe(true) // beside the chip, not on it
}

test('two images in a sentence: chips where they were typed, thumbnails named Image #1 and #2; other markers stay text', async ({ page }) => {
  const typed = `${TWO}, and \`[Image #1]\` in code, [Image #1](https://example.com/x) in a link, [Image #7] without an image`
  await open(page, { prompts: [typed, 'in the terminal you see [Image #1]'] })
  await expect(chips(page)).toHaveText(['[Image #1]', '[Image #2]'])
  await expect(chips(page).first()).toHaveAttribute('role', 'button')
  await expect(chips(page).first()).toHaveAttribute('aria-label', 'Image 1, open')
  await expect(text(page)).toHaveText('current style [Image #1], new section [Image #2], and [Image #1] in code, Image #1 in a link, [Image #7] without an image')
  await expect(tiles(page)).toHaveCount(2)
  await expect(tiles(page).nth(0)).toHaveAttribute('aria-label', /^Image #1, image, /)
  await expect(tiles(page).nth(1)).toHaveAttribute('aria-label', /^Image #2, image, /)
  await expect(tiles(page).nth(0)).not.toHaveAttribute('title')

  // no image listed: text, with no hover or click behavior
  await sec(page, 3).scrollIntoViewIfNeeded()
  await expect(text(page, 3)).toHaveText('in the terminal you see [Image #1]')
  await expect(chips(page, 3)).toHaveCount(0)
  await text(page, 3).click()
  await settle(page, 400)
  await expect(preview(page)).toHaveCount(0)
  await expect(viewer(page)).toHaveCount(0)
})

test('hover: the preview shows beside the chip after a rest, moves nothing, marks its thumbnail only; passing over shows nothing', async ({ page }) => {
  await open(page, { prompts: ['one [Image #1] two [Image #2] three [Image #3]'], images: u => ({ 2: [terminal(u.big, 1), terminal(u.tall, 2), terminal(u.tiny, 3)] }) })
  await expect(chips(page)).toHaveCount(3)
  const tops = () => page.evaluate(() => [...document.querySelectorAll('.img-chip, .att-tile, .turn-items > *')].slice(0, 12).map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y] }))
  await expect(tiles(page).first().locator('img')).toBeVisible()
  await settle(page, 300)

  // crossing without resting
  const [x, y] = await center(page, chips(page).nth(1))
  await page.mouse.move(x, y)
  await page.waitForTimeout(40)
  await away(page)
  await page.waitForTimeout(400)
  await expect(preview(page)).toHaveCount(0)
  await expect(page.locator('.att-tile.marked')).toHaveCount(0)

  const before = await tops()
  await chips(page).nth(1).hover()
  await expect(tiles(page).nth(1)).toHaveClass(/marked/)
  await expect(page.locator('.att-tile.marked')).toHaveCount(1)
  await expect(preview(page).locator('img')).toBeVisible()
  expect(await previewWidth(page)).toBe(300)
  await expect(preview(page)).toHaveAttribute('aria-hidden', 'true')
  await expectInside(page, chips(page).nth(1))
  expect(await preview(page).evaluate(e => getComputedStyle(e).pointerEvents)).toBe('none')
  expect(await tops()).toEqual(before)

  // to another image within 300 ms: at once
  await chips(page).nth(0).hover()
  await expect(preview(page).locator('img')).toHaveJSProperty('naturalWidth', 900, { timeout: 120 })
  const p = (await preview(page).boundingBox())!
  expect(p.width).toBeLessThanOrEqual(482)
  expect(p.height).toBeLessThanOrEqual(362)
  // a tiny image is not enlarged
  await chips(page).nth(2).hover()
  await expect(preview(page).locator('img')).toHaveJSProperty('naturalWidth', 40)
  expect((await preview(page).boundingBox())!.width).toBe(42)

  await away(page)
  await expect(preview(page)).toHaveCount(0)
  await expect(page.locator('.att-tile.marked')).toHaveCount(0)
})

test('near the window\'s edges the whole preview stays inside; a scroll closes it', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 520 })
  await open(page, { prompts: ['above', `${'filler words here '.repeat(3)}and at the end [Image #1]`], images: u => ({ 3: [terminal(u.big, 1)] }) })
  await sec(page, 3).scrollIntoViewIfNeeded()
  const chip = chips(page, 3)
  await expect(chip).toHaveCount(1)
  // the chip at the bottom of the window
  await chip.evaluate(e => window.scrollBy(0, e.getBoundingClientRect().bottom - (innerHeight - 90)))
  await settle(page, 300)
  await chip.hover()
  await expectInside(page, chip)
  expect((await chip.boundingBox())!.y).toBeGreaterThan(400)
  await page.mouse.wheel(0, 40)
  await expect(preview(page)).toHaveCount(0)
  // near the top: below it
  await away(page)
  await chip.evaluate(e => window.scrollBy(0, e.getBoundingClientRect().top - 130))
  await settle(page, 400)
  await chip.hover()
  await expectInside(page, chip)
  // at the right edge
  await away(page)
  await page.setViewportSize({ width: 420, height: 520 })
  await settle(page, 500)
  await chip.evaluate(e => window.scrollBy(0, e.getBoundingClientRect().top - 130))
  await settle(page, 400)
  await chip.hover()
  await expectInside(page, chip)
})

test('keyboard: focus shows the preview at once, Esc closes only it and focus stays; an off-screen chip too', async ({ page }) => {
  await open(page, { prompts: [TWO] })
  await expect(chips(page)).toHaveCount(2)
  await settle(page, 500)
  await page.keyboard.press('/')
  await expect(page.getByTestId('search-bar')).toBeVisible()
  await chips(page).nth(0).evaluate(e => { (e as HTMLElement).focus() })
  await page.keyboard.press('Tab')
  await expect(chips(page).nth(1)).toBeFocused()
  await expect(preview(page).locator('img')).toBeVisible()
  await expect(tiles(page).nth(1)).toHaveClass(/marked/)
  await page.keyboard.press('Escape')
  await expect(preview(page)).toHaveCount(0)
  await expect(chips(page).nth(1)).toBeFocused()
  await expect(page.getByTestId('search-bar')).toBeVisible()
  // with no preview left, Esc does what it did before
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('search-bar')).toBeHidden()

  // blur closes
  await page.keyboard.press('Shift+Tab')
  await expect(preview(page)).toBeVisible()
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await expect(preview(page)).toHaveCount(0)

  // a chip scrolled out of view: the focus brings it in, and the preview stays
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await settle(page, 500)
  await chips(page).nth(0).evaluate(e => (e as HTMLElement).focus({ preventScroll: true }))
  await page.keyboard.press('Tab')
  await expect(chips(page).nth(1)).toBeFocused()
  await settle(page, 500)
  await expect(preview(page).locator('img')).toBeVisible()
  await expectInside(page, chips(page).nth(1))
})

test('open from a chip: click, Enter and Space open that image; closing returns focus and keeps the scroll; page keys stand by', async ({ page }) => {
  await open(page, { prompts: [TWO] })
  await expect(chips(page)).toHaveCount(2)
  await settle(page, 600)
  const y0 = await scrollY(page)
  const chip = chips(page).nth(1)
  const closed = async () => {
    await page.keyboard.press('Escape')
    await expect(viewer(page)).toHaveCount(0)
    await expect(chip).toBeFocused()
    expect(await scrollY(page)).toBe(y0)
    await settle(page, 250)
    await expect(preview(page)).toHaveCount(0) // focus given back, not asked for
  }
  await chip.click()
  await expect(page.getByTestId('att-viewer-name')).toHaveText('Image #2')
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  await expect(preview(page)).toHaveCount(0)
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByTestId('att-viewer-name')).toHaveText('Image #1')
  await away(page)
  await closed()
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key)
    await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
    await expect(viewer(page)).toBeVisible()
    await closed()
  }
  expect(await scrollY(page)).toBe(y0)
})

test('the same bytes under two numbers: two chips, two thumbnails, each opening and marking its own', async ({ page }) => {
  await open(page, { prompts: ['[Image #3] is [Image #4]'], images: u => ({ 2: [terminal(u.big, 3), terminal(u.big, 4)] }) })
  await expect(chips(page)).toHaveCount(2)
  await expect(tiles(page)).toHaveCount(2)
  await chips(page).nth(1).hover()
  await expect(tiles(page).nth(1)).toHaveClass(/marked/)
  await expect(page.locator('.att-tile.marked')).toHaveCount(1)
  await chips(page).nth(1).click()
  await expect(page.getByTestId('att-viewer-name')).toHaveText('Image #4')
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  await page.keyboard.press('Escape')
  await expect(chips(page).nth(1)).toBeFocused()
  await tiles(page).nth(1).click()
  await expect(page.getByTestId('att-viewer-count')).toHaveText('2 / 2')
  await page.keyboard.press('Escape')
  await expect(tiles(page).nth(1)).toBeFocused()
})

test('a page attachment\'s thumbnail shows the same preview; an image no longer stored says so', async ({ page }) => {
  const p = new Pusher(c.d, SESSION)
  await p.push([user('Start'), asst('Ready.')], { meta: META })
  const shotA = await upload(c.d, SESSION, TALL, 'wiring.png')
  const gone = { ...shotA, id: 'f'.repeat(32) }
  const sent = { ...shotA, path: path.join(c.dirs.sessionsDir, SESSION, 'attachments', `${shotA.id}.png`) }
  await p.append([user(compose('from the page', [sent])), asst('Ok.'), user('swept [Image #1]'), asst('Ok.'), user('end'), asst('Done.')])
  await listImages(page, () => ({ 3: [terminal(gone, 1)] }))
  await page.goto(c.d.url(SESSION, '#turn-2'))
  await expect(tiles(page)).toHaveCount(1)
  await expect(tiles(page).locator('img')).toBeVisible()
  await expect(tiles(page)).not.toHaveAttribute('title')
  await expect(tiles(page)).toHaveAttribute('aria-label', /^wiring\.png, image, /)
  await tiles(page).hover()
  await expect(preview(page).locator('img')).toHaveJSProperty('naturalWidth', 300)
  await tiles(page).click()
  await expect(viewer(page)).toBeVisible()
  await expect(preview(page)).toHaveCount(0)
  await page.keyboard.press('Escape')

  await away(page)
  await expect(chips(page, 3)).toHaveCount(1)
  await chips(page, 3).scrollIntoViewIfNeeded()
  await expect(sec(page, 3).getByTestId('att-missing')).toBeVisible()
  await settle(page, 500)
  await chips(page, 3).hover()
  await expect(preview(page)).toHaveText('Image #1No longer available')
  await chips(page, 3).click() // as its thumbnail: nothing opens
  await expect(viewer(page)).toHaveCount(0)
})

test('copying and quick copy give the prompt as typed; cursor mode yanks it, and Enter on a chip opens it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, { prompts: [TWO] })
  await expect(chips(page)).toHaveCount(2)
  await settle(page, 600)
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
  const clear = () => page.evaluate(() => navigator.clipboard.writeText(''))

  // native copy
  await text(page).evaluate(el => getSelection()!.selectAllChildren(el))
  await page.keyboard.press('ControlOrMeta+c')
  await expect.poll(async () => (await clipboard()).trim()).toBe(TWO)
  await clear()
  await page.evaluate(() => getSelection()!.removeAllRanges())

  // quick copy: `y`, then the label of the prompt
  // clear of the place the stuck bar takes
  await page.evaluate(() => window.scrollBy(0, document.querySelector('section.turn[data-n="2"] .user-prompt')!.getBoundingClientRect().top - 200))
  await settle(page, 400)
  await page.keyboard.press('y')
  await expect(page.getByTestId('label').first()).toBeVisible()
  const letters = await page.evaluate(() => {
    const t = document.querySelector('section.turn[data-n="2"] .user-prompt .prompt-body')!.getBoundingClientRect()
    const all = [...document.querySelectorAll<HTMLElement>('[data-testid=label]')]
    const far = (l: Element) => { const r = l.getBoundingClientRect(); return Math.abs(r.left + 4 - t.left) + Math.abs(r.top + r.height / 2 - (t.top + 10)) * 3 }
    return all.sort((a, b) => far(a) - far(b))[0]!.textContent!
  })
  await page.keyboard.type(letters)
  await expect.poll(clipboard).toBe(TWO)
  await clear()

  // cursor mode: yank the line
  await page.keyboard.press('v')
  await clickText(page, 'section.turn[data-n="2"] .prompt-text', 'current')
  await press(page, 'y', 'y')
  await expect.poll(clipboard).toBe(TWO)
  // a yank that starts before a chip and runs through it
  await clickText(page, 'section.turn[data-n="2"] .prompt-text', 'style')
  await press(page, 'y', '$')
  await expect.poll(clipboard).toBe(TWO.slice(TWO.indexOf('style')))
  // the cursor on a chip: Enter opens its image
  await press(page, '0', 'f', '[', ';')
  await press(page, 'Enter')
  await expect(page.getByTestId('att-viewer-name')).toHaveText('Image #2')
})

const highlights = (page: Page, name: string) => page.evaluate(n => [...((CSS as any).highlights.get(n) ?? [])].map((r: any) => String(r.toString())), name)

test('search highlights and a note read through a chip, and survive images arriving and going', async ({ page }) => {
  const { p, u, list } = await open(page, { prompts: [TWO], images: () => ({}), paras: 2 })
  await expect(chips(page)).toHaveCount(0)
  await expect(text(page)).toHaveText(TWO)
  await settle(page, 600)

  // a note on a passage that holds a marker, and an active search for text across one
  await text(page).evaluate(el => {
    const t = el.querySelector('p')!.firstChild as Text
    const from = t.data.indexOf('style'), to = t.data.indexOf('new') + 3
    getSelection()!.setBaseAndExtent(t, from, t, to)
  })
  await page.keyboard.press('a')
  await page.getByTestId('note-input').fill('about the style')
  await page.getByTestId('note-input').press('Enter')
  const passage = 'style [Image #1], new'
  await expect.poll(() => highlights(page, 'note')).toEqual([passage])
  await page.keyboard.press('/')
  await page.getByTestId('search-scope').setChecked(true, { force: true })
  await page.getByTestId('search-input').fill('style [image #1]')
  await expect.poll(() => highlights(page, 'search-current')).toEqual(['style [Image #1]'])

  // the turn's images arrive: chips wrap the markers under both highlights
  list({ 2: [terminal(u.big, 1), terminal(u.tall, 2)] })
  await touch(page, p)
  await expect(chips(page)).toHaveCount(2)
  await expect.poll(() => highlights(page, 'search-current')).toEqual(['style [Image #1]'])
  await expect.poll(() => highlights(page, 'note')).toEqual([passage])
  await expect(page.getByTestId('note-mark')).toHaveCount(1)
  await expect(page.getByTestId('search-count')).toContainText('1')
  // and across the chip's end
  await page.getByTestId('search-input').fill('#2]')
  await expect.poll(() => highlights(page, 'search-current')).toEqual(['#2]'])
  await page.getByTestId('search-input').fill('1], new')
  await expect.poll(() => highlights(page, 'search-current')).toEqual(['1], new'])

  // an image gone from the list: its chip is text again
  list({ 2: [terminal(u.big, 1)] })
  await touch(page, p)
  await expect(chips(page)).toHaveCount(1)
  await expect(text(page)).toHaveText(TWO)
  await expect.poll(() => highlights(page, 'note')).toEqual([passage])
})

/** A push that rebuilds everything, so the daemon revises the turns and the open page fetches them again. */
let again = 0
async function touch(page: Page, p: Pusher) {
  const fetched = page.waitForResponse(r => /\/t\/2(\?|$)/.test(r.url()))
  await p.push([user('Start'), asst('Ready.'), user(TWO), asst(`Revised reply ${++again}.`), user('the last one'), asst('Done.')], {}, 0)
  await fetched
}

test('the four-line collapse measures the same with chips', async ({ page }) => {
  const long = ['one [Image #1]', 'two', 'three words', 'four [Image #2]', 'five', 'six [Image #1]', 'seven'].join('\n\n')
  await open(page, { prompts: [long, long], images: u => ({ 3: [terminal(u.big, 1), terminal(u.tall, 2)] }) })
  await sec(page, 3).scrollIntoViewIfNeeded()
  await expect(chips(page, 3)).toHaveCount(3)
  await expect(prompt(page, 3)).toHaveClass(/collapsed/)
  await sec(page, 2).scrollIntoViewIfNeeded()
  await expect(prompt(page, 2)).toHaveClass(/collapsed/)
  await expect(chips(page, 2)).toHaveCount(0)
  await settle(page, 300)
  const height = (n: number) => prompt(page, n).locator('.prompt-body').evaluate(e => e.getBoundingClientRect().height)
  expect(await height(3)).toBe(await height(2))
  await prompt(page, 2).getByTestId('prompt-more').click()
  await prompt(page, 3).getByTestId('prompt-more').click()
  await settle(page, 200)
  expect(await height(3)).toBe(await height(2))
})

for (const theme of ['dark', 'light'] as const) {
  test(`looks: chips, thumbnails, preview and marked tile (${theme}); contrast is AA`, async ({ page }) => {
    await open(page, { prompts: ['Compare the current style [Image #1] with the new section [Image #2] and tell me what differs.'], paras: 2 })
    if ((await page.locator('html').getAttribute('data-theme')) !== theme) await page.getByTestId('theme-btn').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await expect(chips(page)).toHaveCount(2)
    await expect(tiles(page).nth(1).locator('img')).toBeVisible()
    await shot(page, `chips-tiles-${theme}`)
    await chips(page).nth(1).hover()
    await expect(preview(page).locator('img')).toBeVisible()
    await expect(tiles(page).nth(1)).toHaveClass(/marked/)
    await shot(page, `preview-${theme}`)
    const pb = (await prompt(page).boundingBox())!
    await page.screenshot({ path: path.join(SHOTS, `marked-tile-${theme}.png`), clip: { x: pb.x - 8, y: pb.y - 8, width: pb.width + 16, height: pb.height + 16 } })
    await away(page)
    await chips(page).nth(0).evaluate(e => (e as HTMLElement).focus())
    await page.keyboard.press('Tab')
    await page.keyboard.press('Escape')
    await shot(page, `focus-ring-${theme}`)

    // colours as painted: each layer composited over the one under it
    const ratios = await chips(page).nth(1).evaluate(chip => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1
      const g = cv.getContext('2d', { willReadFrequently: true })!
      const paint = (...colors: string[]) => { g.clearRect(0, 0, 1, 1); for (const col of colors) { g.fillStyle = col; g.fillRect(0, 0, 1, 1) } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3) }
      const lum = (rgb: number[]) => { const [r, gr, b] = rgb.map(v => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r! + 0.7152 * gr! + 0.0722 * b! }
      const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x! + 0.05) / (y! + 0.05) }
      const under: string[] = []
      for (let e: Element | null = chip.parentElement; e; e = e.parentElement) under.unshift(getComputedStyle(e).backgroundColor)
      const s = getComputedStyle(chip)
      const page = paint(...under)
      const fill = paint(...under, s.backgroundColor)
      return { text: ratio(paint(...under, s.backgroundColor, s.color), fill), ring: ratio(paint(...under, s.outlineColor), page), ringInside: ratio(paint(...under, s.outlineColor), fill), outline: s.outlineStyle }
    })
    console.log(`contrast ${theme}: chip text ${ratios.text.toFixed(2)}, focus ring on page ${ratios.ring.toFixed(2)}, on chip ${ratios.ringInside.toFixed(2)}`)
    expect(ratios.outline).toBe('solid')
    expect(ratios.text).toBeGreaterThanOrEqual(4.5)
    expect(Math.min(ratios.ring, ratios.ringInside)).toBeGreaterThanOrEqual(3)
  })
}
