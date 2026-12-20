// The diff rows (change-review 8.1, 8.2): copy takes code only, highlighting moves nothing, a 3,000-line diff scrolls
// without long tasks, and the split view (switching keeps the place, a narrow column is unified, a drag stays on its side).
import { test, expect, type Page } from './test'
import { setup, teardown, type Ctx } from './list-helpers'
import { asst, Pusher, user, META } from './fixtures'
import { lines, writeCall } from '../src/daemon/changes-fixtures'
import { fileSections, openOn, reviewSession, reviewEl } from './review-helpers'

let c: Ctx
test.beforeEach(async ({ context }) => { c = await setup(); await context.grantPermissions(['clipboard-read', 'clipboard-write']) })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/cr-ui'
const clip = (page: Page) => page.evaluate(() => navigator.clipboard.readText())
const aFile = (page: Page) => fileSections(page).filter({ hasText: 'src/a.ts' })
/** Select from the code of the row with new line `a` to that of `b` (in one side's cells) by a range, as a drag would. */
async function selectRows(page: Page, a: number, b: number, side = '', file = 'src/a.ts') {
  await page.evaluate(([a, b, side, file]) => {
    const sec = document.querySelector(`section.rv-file[data-path$="${file}"]`)!
    const dt = (n: number) => sec.querySelector(`tr.dl[data-new="${n}"] ${side ? `.${side} ` : ''}.dt`)!
    const r = document.createRange()
    r.setStart(dt(a as number), 0)
    r.setEnd(dt(b as number), dt(b as number).childNodes.length)
    getSelection()!.removeAllRanges()
    getSelection()!.addRange(r)
  }, [a, b, side, file] as const)
}

test('a selection of three lines copies their code without numbers or signs', async ({ page }) => {
  await reviewSession(page, c)
  await openOn(page, 't:2')
  await expect(aFile(page).locator('tr.dl[data-new="121"]')).toBeVisible()
  // three added lines of the new file
  await selectRows(page, 2, 4, '', 'src/new.ts')
  await page.keyboard.press('ControlOrMeta+c')
  expect(await clip(page)).toBe('fresh 2\nfresh 3\nfresh 4')
  // a context line, a removed line and the added lines after it: the code of each, nothing else
  await selectRows(page, 119, 121)
  await page.keyboard.press('ControlOrMeta+c')
  expect(await clip(page)).toBe("export const value119 = compute(119, 'x') // line 119\nexport const value120 = compute(120, 'x') // line 120\nexport const value120 = compute(120, 'y') // line 120\nexport const extra = 1")
})

test('highlighting arrives without moving a row, with word marks on the changed identifier', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any
    w.__tops = {}
    w.__diffHook = (root: HTMLElement, phase: string) => {
      const sec = root.closest('section')?.getAttribute('data-path') ?? '?'
      w.__tops[`${sec}|${phase}`] = [...root.querySelectorAll('tr')].map(r => Math.round(r.getBoundingClientRect().top - root.getBoundingClientRect().top))
    }
  })
  await reviewSession(page, c)
  await openOn(page, 't:2')
  await expect(aFile(page).locator('.diff-body')).toHaveAttribute('data-hl', '1')
  const tops = await page.evaluate(() => (window as any).__tops)
  const key = Object.keys(tops).find(k => k.endsWith('src/a.ts|built'))!
  expect(tops[key].length).toBeGreaterThan(10)
  expect(tops[key.replace('|built', '|highlighted')]).toEqual(tops[key])
  // syntax colours and the word marks: valueTen on the added line, value10 on the removed one
  await expect(aFile(page).locator('.hljs-keyword').first()).toBeVisible()
  await expect(aFile(page).locator('tr[data-s="-"] mark.wd').first()).toHaveText('value10')
  await expect(aFile(page).locator('tr[data-s="+"] mark.wd').first()).toHaveText('valueTen')
  // screen readers hear the line's state and number
  await expect(aFile(page).locator('tr[data-s="-"] .sr-only').first()).toHaveText('removed, line 10: ')
  await page.screenshot({ path: `${SHOTS}/word-highlights.png`, clip: { x: 290, y: 90, width: 1100, height: 520 } })
})

test('a 3,000-line diff renders in steps and scrolls with no task over 50 ms @perf', async ({ page }) => {
  const p = new Pusher(c.d, 'big-diff')
  const big = Array.from({ length: 3000 }, (_, i) => `export function step${i}(input: Record<string, number>, key = 'k${i}'): number { return (input[key] ?? ${i}) * 2 } // ${i}\n`).join('')
  await p.push([user('write it'), asst('Writing.', writeCall('wb', '/w/big.ts', null, big)), asst('Done.'), user('next'), asst('ok')], { meta: { ...META, workspace: '/w' } })
  await page.goto(c.d.url('big-diff'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.evaluate(() => {
    const w = window as any
    w.__long = []
    new PerformanceObserver(l => { for (const e of l.getEntries()) w.__long.push(e.duration) }).observe({ type: 'longtask', buffered: false })
  })
  await openOn(page, 't:1')
  await fileSections(page).first().getByTestId('rv-collapse').click() // 3,000 added lines start collapsed
  const body = fileSections(page).first().locator('.diff-body')
  await expect(body).toHaveAttribute('data-hl', '1', { timeout: 15000 })
  await expect(body.locator('tr.dl')).toHaveCount(1500)
  await page.getByTestId('diff-more').click()
  await expect(body.locator('tr.dl')).toHaveCount(3000)
  await page.mouse.move(800, 500)
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(16) }
  const long = await page.evaluate(() => (window as any).__long as number[])
  console.log('long tasks', JSON.stringify(long))
  expect(long.filter(d => d > 50)).toEqual([])
})

/** The first diff row under the review's bar and its offset from it. */
const topRow = (page: Page) => page.evaluate(() => {
  const box = document.querySelector('.review-view')!
  const line = box.getBoundingClientRect().top + document.querySelector('.rv-bar')!.getBoundingClientRect().height
  const sec = document.querySelector('section.rv-file[data-path$="src/a.ts"]')!
  const headH = sec.querySelector('.rv-fhead')!.getBoundingClientRect().height
  const tr = [...sec.querySelectorAll<HTMLElement>('tr.dl')].find(r => r.getBoundingClientRect().top >= line + headH)!
  return { old: tr.dataset.old, new: tr.dataset.new, top: tr.getBoundingClientRect().top }
})
const rowTop = (page: Page, r: { old?: string; new?: string }) => page.evaluate(r => {
  const sec = document.querySelector('section.rv-file[data-path$="src/a.ts"]')!
  return sec.querySelector(`tr.dl${r.old ? `[data-old="${r.old}"]` : ''}${r.new ? `[data-new="${r.new}"]` : ''}`)!.getBoundingClientRect().top
}, r)

test('split view: switching keeps the row in place; a narrow column shows unified and keeps the choice', async ({ page }) => {
  await reviewSession(page, c)
  await openOn(page, 't:2')
  await expect(aFile(page).locator('tr.dl[data-new="118"]')).toBeVisible()
  // put the second hunk's context under the bar
  await page.evaluate(() => {
    const box = document.querySelector('.review-view')!
    const tr = document.querySelector('section.rv-file[data-path$="src/a.ts"] tr.dl[data-new="118"]')!
    box.scrollTop += tr.getBoundingClientRect().top - 300
  })
  const before = await topRow(page)
  await page.keyboard.press('s')
  await expect(aFile(page).locator('table.diff-table.split').first()).toBeVisible()
  await expect(page.getByTestId('rv-split')).toHaveAttribute('aria-pressed', 'true')
  expect(Math.abs((await rowTop(page, before)) - before.top)).toBeLessThanOrEqual(1)
  // removed lines on the left, their replacements on the right, in the same row
  const pair = aFile(page).locator('tr.dl', { has: page.locator('.dl-l[data-s="-"]') }).first()
  await expect(pair.locator('.dl-r')).toHaveAttribute('data-s', '+')
  const keep = await reviewEl(page).evaluate(e => e.scrollTop)
  await reviewEl(page).evaluate(e => { e.scrollTop = 0 })
  await expect(aFile(page).locator('.diff-body').first()).toHaveAttribute('data-hl', '1')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/split-view.png` })
  await reviewEl(page).evaluate((e, y) => { e.scrollTop = y }, keep)
  expect(await page.evaluate(() => localStorage.getItem('cp-diff-view'))).toBe('split')
  // narrow: unified, the preference kept; wide again: split
  await page.setViewportSize({ width: 1000, height: 900 })
  await expect(aFile(page).locator('table.diff-table.unified').first()).toBeVisible()
  await expect(page.getByTestId('rv-split')).toHaveCount(0)
  await page.keyboard.press('s') // too narrow: stays unified, the choice is remembered
  await expect(aFile(page).locator('table.diff-table.unified').first()).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('cp-diff-view'))).toBe('unified')
  await page.keyboard.press('s')
  await page.setViewportSize({ width: 1400, height: 900 })
  await expect(aFile(page).locator('table.diff-table.split').first()).toBeVisible()
})

test('split view: a drag down the right column selects only new lines', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('cp-diff-view', 'split'))
  await reviewSession(page, c)
  await openOn(page, 't:2')
  const from = aFile(page).locator('tr.dl[data-new="9"] .dl-r .dt')
  const to = aFile(page).locator('tr.dl[data-new="11"] .dl-r .dt')
  await expect(from).toBeVisible()
  const a = (await from.boundingBox())!, b = (await to.boundingBox())!
  await page.mouse.move(a.x + 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width - 2, b.y + b.height / 2, { steps: 8 })
  await page.mouse.up()
  await page.keyboard.press('ControlOrMeta+c')
  const text = await clip(page)
  expect(text).toBe("export const value9 = compute(9, 'x') // line 9\nexport const valueTen = compute(10, 'x') // line 10\nexport const value11 = compute(11, 'x') // line 11")
  expect(await reviewEl(page).locator('.diff-body').first().getAttribute('data-sel')).toBe('r')
})
