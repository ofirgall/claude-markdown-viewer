// Cursor mode's motions on the page: rows of wrapped text, counts, finds, scrolling keys and the edges of the screen
// (cursor-copy-annotate 3.2).
import { test, expect, type Page } from './test'
import { asst, user } from './fixtures'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { selected, at, box, boxAt, clickText, CODE, LONG, openPage, press, type, WIDE } from './cursor-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1000, height: 700 } })

const y = (page: Page) => page.evaluate(() => window.scrollY)
const P = '.assistant-msg p'
const para = (i: number) => `Block ${i} here. ` + 'some more words to fill the row '.repeat(5)
const tall = () => [user('Long one'), asst([...Array.from({ length: 40 }, (_, i) => para(i)), '```ts\n' + CODE.split('\n').slice(1, -1).join('\n') + '\n```'].join('\n\n'))]
const open = (page: Page) => openPage(page, c, tall())
/** the viewport area the cursor must stay in */
async function inView(page: Page) {
  const b = await boxAt(page)
  const floor = await page.evaluate(() => document.querySelector('.composer')?.getBoundingClientRect().top ?? innerHeight)
  expect(b.y).toBeGreaterThanOrEqual(40)
  expect(b.y + b.height).toBeLessThanOrEqual(floor + 1)
}

test('j and k move by row through a wrapped paragraph, keeping the column', async ({ page }) => {
  await openPage(page, c)
  await page.keyboard.press('v')
  await clickText(page, P, 'Alpha')
  const first = await boxAt(page)
  await press(page, 'l', 'l', 'l', 'l', 'l', 'l')
  const col = await boxAt(page)
  await page.keyboard.press('j')
  const second = await boxAt(page)
  expect(second.y).toBeGreaterThan(col.y + 5)
  expect(second.y - col.y).toBeLessThan(40)
  expect(Math.abs(second.x - col.x)).toBeLessThan(12)
  // still in the same paragraph
  expect(await page.evaluate(() => {
    const b = document.querySelector('.cursor-box')!.getBoundingClientRect()
    return document.elementFromPoint(b.left + 1, b.top + b.height / 2)!.textContent!.startsWith('Alpha')
  })).toBe(true)
  await page.keyboard.press('k')
  expect(await boxAt(page)).toEqual(col)
  // 0 and $ are the row's ends
  await press(page, 'j', '0')
  expect((await boxAt(page)).x).toBeCloseTo(first.x, 0)
  await press(page, '$')
  const end = await boxAt(page)
  expect(end.y).toBeCloseTo(second.y, 0)
  expect(end.x).toBeGreaterThan(600)
  await press(page, '3', 'j')
  expect((await boxAt(page)).y).toBeGreaterThan(end.y + 3 * 12)
})

test('a wrapped code line is moved through row by row, and yy-wise motions stay per line', async ({ page }) => {
  await openPage(page, c)
  await page.addStyleTag({ content: 'pre, pre code { white-space: pre-wrap !important; word-break: break-all }' })
  await page.keyboard.press('v')
  await clickText(page, 'pre', 'wide')
  const a = await boxAt(page)
  await page.keyboard.press('j')
  const b = await boxAt(page)
  expect(b.y).toBeGreaterThan(a.y + 5)
  expect(await at(page)).not.toMatch(/^ ?wide|^const/)
  await press(page, 'k')
  expect(await at(page)).toMatch(/^ ?wide|^const/)
  await press(page, '$')
  expect((await boxAt(page)).y).toBeCloseTo(a.y, 0)
  void WIDE
})

test('words, finds, counts, % and {} as vim', async ({ page }) => {
  await openPage(page, c)
  await page.keyboard.press('v')
  await clickText(page, P, 'Alpha')
  await type(page, '3w')
  expect(await at(page)).toContain('delta echo')
  await type(page, 'b')
  expect(await at(page)).toMatch(/^charlie/)
  await type(page, 'e')
  expect(await at(page)).toMatch(/^e delta/)
  await type(page, 'ge')
  expect(await at(page)).toMatch(/^o charlie/)
  // f ; , and a motion with no target
  await type(page, 'fo')
  expect(await at(page)).toMatch(/^o foxtrot/)
  await type(page, ';')
  expect(await at(page)).toMatch(/^oxtrot/)
  await type(page, ',')
  expect(await at(page)).toMatch(/^o foxtrot/)
  const was = await at(page)
  await type(page, 'fZ')
  expect(await at(page)).toBe(was)
  await expect(page.getByTestId('cursor-pending')).toHaveCount(0)
  // arrows
  await press(page, 'ArrowRight')
  expect(await at(page)).toMatch(/^ foxtrot/)
  // the next block and back
  await type(page, '}')
  expect(await at(page)).toContain('function')
  await type(page, '{')
  expect(await at(page)).toMatch(/^Alpha/)
  // % in code
  await clickText(page, 'pre', '{')
  await type(page, '%')
  expect(await at(page)).toMatch(/^\}/)
})

test('Ctrl+D/U/F/B move the view and the cursor, and the cursor stays in view', async ({ page }) => {
  await open(page)
  await page.keyboard.press('v')
  const start = await y(page), a = await boxAt(page)
  await page.keyboard.press('Control+d')
  await expect.poll(() => y(page)).toBeGreaterThan(start + 200)
  const half = (await y(page)) - start
  await settle(page, 200)
  await inView(page)
  expect(Math.abs((await boxAt(page)).y - a.y)).toBeLessThan(80)
  await page.keyboard.press('Control+f')
  await expect.poll(() => y(page)).toBeGreaterThan(start + half + 350)
  await settle(page, 200)
  await inView(page)
  await page.keyboard.press('Control+b')
  await page.keyboard.press('Control+u')
  await expect.poll(() => y(page)).toBeLessThan(start + 60)
  // the browser's own find did not open, and the composer kept out of it
  await expect(page.getByTestId('search-bar')).toHaveCount(0)
})

test('the page scrolls to keep the cursor in view near each edge; H M L are the screen\'s rows', async ({ page }) => {
  await open(page)
  await page.keyboard.press('v')
  for (let i = 0; i < 45; i++) await page.keyboard.press('j')
  expect(await y(page)).toBeGreaterThan(100)
  await inView(page)
  await type(page, 'H')
  const top = await boxAt(page)
  await inView(page)
  await type(page, 'L')
  const bottom = await boxAt(page)
  await inView(page)
  await type(page, 'M')
  const middle = await boxAt(page)
  expect(top.y).toBeLessThan(140)
  expect(bottom.y).toBeGreaterThan(520)
  expect(middle.y).toBeGreaterThan(250)
  expect(middle.y).toBeLessThan(420)
  const before = await y(page)
  await type(page, 'H')
  for (let i = 0; i < 6; i++) await page.keyboard.press('k')
  expect(await y(page)).toBeLessThan(before)
  await inView(page)
  // a long code line scrolls its block sideways
  await type(page, 'G')
  await expect.poll(async () => (await box(page).count()) && (await at(page)).length).toBeTruthy()
  await clickText(page, 'pre', 'wide')
  await press(page, '$')
  await inView(page)
  expect(await page.evaluate(() => [...document.querySelectorAll('pre, pre code')].some(e => e.scrollLeft > 100))).toBe(true)
  void LONG
})

test('WORDs, F t T, ^, the arrows, o and a paragraph object', async ({ page }) => {
  await openPage(page, c, [user('Go'), asst('alpha.beta(gamma) delta-eta theta iota\n\nsecond paragraph here')])
  await settle(page, 600)
  await page.keyboard.press('v')
  await clickText(page, P, 'alpha')
  const is = async (keys: string[], want: string) => { await press(page, ...keys); expect(await at(page), keys.join(' ')).toBe(want) }
  await is(['W'], 'delta-eta theta iota')
  await is(['W'], 'theta iota')
  await is(['B'], 'delta-eta theta iota')
  await is(['E'], 'a theta iota')
  await is(['F', 'd'], 'delta-eta theta iota')
  await is(['t', 'h'], 'theta iota')
  await is(['T', 'e'], 'ta theta iota')
  await is(['^'], 'alpha.beta(gamma) delta-eta theta iota')
  await is(['ArrowRight', 'ArrowRight'], 'pha.beta(gamma) delta-eta theta iota')
  await is(['ArrowLeft'], 'lpha.beta(gamma) delta-eta theta iota')
  await is(['ArrowDown'], 'econd paragraph here')
  await is(['ArrowUp'], 'lpha.beta(gamma) delta-eta theta iota')
  // o: the cursor goes to the other end and the selection stays
  await type(page, 'vll')
  const sel = await selected(page)
  expect(sel).toBe('lph')
  await is(['o'], 'lpha.beta(gamma) delta-eta theta iota')
  expect(await selected(page)).toBe(sel)
  await press(page, 'Escape')
  await type(page, 'vip')
  expect((await selected(page)).trim()).toBe('alpha.beta(gamma) delta-eta theta iota')
})
