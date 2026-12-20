// The review's appearance (change-review 12.2): light and dark tokens with readable added, removed and word-marked text,
// a theme toggle that keeps the reader's place, and the custom stylesheet overriding the tokens. (Reduced motion on the
// phone's file change is in phone-review.spec.ts.)
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { openOn, reviewSession, SESSION } from './review-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/cr-ui2'
const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme)

/**
 * The lowest WCAG contrast ratio of the text in added rows, removed rows and word marks, each against its own background:
 * every text node's colour (its element's) over the backgrounds of its ancestors, composited from the page's background up.
 */
function lowestContrast(page: Page, section: string) {
  return page.evaluate(sel => {
    type RGBA = [number, number, number, number]
    const parse = (s: string): RGBA => {
      const m = s.match(/[\d.]+/g)!.map(Number)
      return [m[0]!, m[1]!, m[2]!, m[3] ?? 1]
    }
    const over = (top: RGBA, under: RGBA): RGBA => {
      const a = top[3] + under[3] * (1 - top[3])
      if (!a) return [0, 0, 0, 0]
      return [0, 1, 2].map(i => (top[i]! * top[3] + under[i]! * under[3] * (1 - top[3])) / a).concat(a) as RGBA
    }
    const lum = (c: RGBA) => {
      const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])
    }
    const bgOf = (el: Element): RGBA => {
      const chain: Element[] = []
      for (let e: Element | null = el; e; e = e.parentElement) chain.push(e)
      let bg: RGBA = [255, 255, 255, 1]
      for (const e of chain.reverse()) bg = over(parse(getComputedStyle(e).backgroundColor), bg)
      return bg
    }
    const ratio = (el: Element) => {
      const bg = bgOf(el)
      const fg = over(parse(getComputedStyle(el).color), bg)
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x)
      return (a! + 0.05) / (b! + 0.05)
    }
    const root = document.querySelector(sel)!
    const lowest = (cells: Element[]) => {
      let min = Infinity, n = 0, worst = ''
      for (const cell of cells) {
        const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT)
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          const el = t.parentElement!
          if (!t.textContent!.trim() || el.closest('.sr-only')) continue
          const r = ratio(el)
          if (r < min) { min = r; worst = `${el.className || el.tagName} ${getComputedStyle(el).color}` }
          n++
        }
      }
      return { min: Math.round(min * 100) / 100, n, worst }
    }
    return {
      added: lowest([...root.querySelectorAll('.dc[data-s="+"] .dt')]),
      removed: lowest([...root.querySelectorAll('.dc[data-s="-"] .dt')]),
      words: lowest([...root.querySelectorAll('mark.wd')]),
    }
  }, section)
}

test('added, removed and word-marked text reach 4.5:1 in both themes; toggling the theme changes them and keeps the top row', async ({ page }) => {
  const s = await reviewSession(page, c)
  await openOn(page, 't:2', s.file('src/a.ts'))
  const sec = `section.rv-file[data-path="${s.file('src/a.ts')}"]`
  await expect(page.locator(`${sec} .diff-body[data-hl="1"]`).first()).toBeAttached({ timeout: 8000 })
  await expect(page.locator(`${sec} mark.wd`).first()).toBeAttached()
  const first = await theme(page)
  const seen: Record<string, string> = {}
  for (const round of [0, 1]) {
    const t = await theme(page)
    const r = await lowestContrast(page, sec)
    console.log(`contrast (${t}):`, JSON.stringify(r))
    for (const k of ['added', 'removed', 'words'] as const) {
      expect(r[k].n, `${t} ${k}`).toBeGreaterThan(0)
      expect(r[k].min, `${t} ${k}`).toBeGreaterThanOrEqual(4.5)
    }
    seen[t!] = await page.locator(`${sec} .dc[data-s="+"]`).first().evaluate(e => getComputedStyle(e).backgroundColor)
    if (t === 'dark') await page.screenshot({ path: `${SHOTS}/review-dark.png` })
    if (round === 0) {
      // the toggle keeps the row at the top of the review where it was
      await page.getByTestId('review-view').evaluate(e => { e.scrollTop = 140 })
      await settle(page, 300)
      const top = await page.evaluate(() => {
        const box = document.querySelector('.review-view')!, bar = document.querySelector('.rv-bar')!.getBoundingClientRect().bottom
        const tr = [...box.querySelectorAll<HTMLElement>('tr.dl')].find(r => r.getBoundingClientRect().top >= bar + 40)!
        return { old: tr.dataset.old, new: tr.dataset.new, y: tr.getBoundingClientRect().top }
      })
      await page.getByTestId('theme-btn').click()
      await expect.poll(() => theme(page)).not.toBe(first)
      await settle(page, 300)
      const sel = `tr.dl${top.old ? `[data-old="${top.old}"]` : ''}${top.new ? `[data-new="${top.new}"]` : ''}`
      expect(Math.abs((await page.locator(`${sec} ${sel}`).evaluate(e => e.getBoundingClientRect().top)) - top.y)).toBeLessThanOrEqual(1)
    }
  }
  expect(seen.light).not.toBe(seen.dark)
})

test('the custom stylesheet overrides the diff tokens', async ({ page }) => {
  await page.route(`**/s/${SESSION}/custom.css*`, route => route.fulfill({ status: 200, contentType: 'text/css', body: ':root,[data-theme]{--diff-add-bg:rgb(1, 2, 3);--diff-del-fg:rgb(250, 0, 250)}' }))
  const s = await reviewSession(page, c)
  await openOn(page, 't:2', s.file('src/a.ts'))
  const sec = page.locator(`section.rv-file[data-path="${s.file('src/a.ts')}"]`)
  await expect(sec.locator('.dc[data-s="+"]').first()).toBeAttached()
  expect(await sec.locator('.dc[data-s="+"]').first().evaluate(e => getComputedStyle(e).backgroundColor)).toBe('rgb(1, 2, 3)')
  expect(await sec.locator('.rv-counts .del').first().evaluate(e => getComputedStyle(e).color)).toBe('rgb(250, 0, 250)')
})
