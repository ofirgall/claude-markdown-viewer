import { test, expect, type Page } from './test'
import { asst, user } from './fixtures'
import type { SessionMessage } from '../src/shared/messages'
import { headerH, open, settle, setup, teardown, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(14)
const reply = (k: number, paras = 24) => asst(Array.from({ length: paras }, (_, i) => para(k, i)).join('\n\n'))
/** An eight-line prompt: eight paragraphs, so it stays eight lines at any width. */
const EIGHT = Array.from({ length: 8 }, (_, i) => `Line ${i + 1} of the long prompt`).join('\n\n')

function session(turns = 14): SessionMessage[] {
  const m: SessionMessage[] = []
  for (let t = 1; t <= turns; t++) {
    m.push(user(t === 3 ? EIGHT : `Prompt of turn ${t}`))
    m.push(reply(t), reply(t, 12))
  }
  return m
}

const sec = (n: number) => `section.turn[data-n="${n}"]`
const rect = (page: Page, sel: string) => page.evaluate(s => { const r = document.querySelector(s)!.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height } }, sel)
/** Scroll so that section n's top is `at` px under the header's bottom edge. */
async function scrollSectionTo(page: Page, n: number, at: number) {
  await page.evaluate(([n, at]) => {
    const hh = document.querySelector('header')!.getBoundingClientRect().bottom
    const t = document.querySelector(`section.turn[data-n="${n}"]`)!.getBoundingClientRect().top
    window.scrollBy(0, t - hh - at)
  }, [n, at] as const)
  await settle(page, 400)
}
const goTo = async (page: Page, n: number) => { await open(page, c, session(), `#turn-${n}`); await settle(page, 700) }

test('sticky: the prompt of the turn being read stays under the header', async ({ page }) => {
  await goTo(page, 2)
  await page.mouse.move(640, 400)
  await page.mouse.wheel(0, 1800)
  await settle(page, 500)
  const hh = await headerH(page)
  await expect(page.locator(`${sec(2)}.stuck`)).toHaveCount(1)
  const bar = page.locator(`${sec(2)} .sticky-prompt`)
  await expect(bar).toBeVisible()
  await expect(bar).toContainText('Prompt of turn 2')
  const r = await rect(page, `${sec(2)} .sticky-prompt`)
  expect(Math.abs(r.top - hh)).toBeLessThanOrEqual(1)
  // and keeps still while reading on
  await page.mouse.wheel(0, 900)
  await settle(page, 400)
  const r2 = await rect(page, `${sec(2)} .sticky-prompt`)
  expect(Math.abs(r2.top - r.top)).toBeLessThanOrEqual(1)
})

test('sticky: the next turn\'s prompt pushes the stuck one off and becomes the stuck one', async ({ page }) => {
  await goTo(page, 2)
  const hh = await headerH(page)
  // turn 3 starts 30 px under the header: turn 2's bar is being pushed up, turn 3's is not out yet
  await scrollSectionTo(page, 3, 30)
  const bar2 = await rect(page, `${sec(2)} .sticky-prompt`)
  const prompt3 = await rect(page, `${sec(3)} .user-prompt`)
  expect(bar2.bottom).toBeLessThanOrEqual(prompt3.top + 1) // never overlaps the incoming prompt
  expect(bar2.top).toBeLessThan(hh - 1) // it has started to move up
  await expect(page.locator(`${sec(3)}.stuck`)).toHaveCount(0)
  // scroll on: turn 3's prompt takes over under the header
  await scrollSectionTo(page, 3, -200)
  await expect(page.locator(`${sec(3)}.stuck`)).toHaveCount(1)
  const bar3 = await rect(page, `${sec(3)} .sticky-prompt`)
  expect(Math.abs(bar3.top - hh)).toBeLessThanOrEqual(1)
  const gone = await rect(page, `${sec(2)} .sticky-prompt`)
  expect(gone.bottom).toBeLessThanOrEqual(hh + 1) // turn 2's bar is behind the header
})

test('stuck prompts shrink: an eight-line prompt shows at most two lines, cut with an ellipsis', async ({ page }) => {
  await goTo(page, 3)
  // in the flow the prompt is whole (collapsed to four lines behind "Read more")
  const inFlow = await rect(page, `${sec(3)} .user-prompt`)
  await scrollSectionTo(page, 3, -300)
  await expect(page.locator(`${sec(3)}.stuck`)).toHaveCount(1)
  const info = await page.evaluate(() => {
    const t = document.querySelector('section.turn[data-n="3"] .sp-text') as HTMLElement
    const cs = getComputedStyle(t)
    const lh = parseFloat(cs.lineHeight)
    return { h: t.getBoundingClientRect().height, lh, clamp: cs.getPropertyValue('-webkit-line-clamp') || cs.getPropertyValue('line-clamp'), overflow: cs.overflow, scroll: t.scrollHeight, text: t.textContent }
  })
  expect(info.h).toBeLessThanOrEqual(info.lh * 2 + 1)
  expect(info.clamp).toBe('2')
  expect(info.overflow).toBe('hidden')
  expect(inFlow.height).toBeGreaterThan(info.h)
})

test('stuck prompts: clicking one scrolls to the start of its turn, prompt in full', async ({ page }) => {
  await goTo(page, 3)
  await scrollSectionTo(page, 3, -900)
  await expect(page.locator(`${sec(3)}.stuck`)).toHaveCount(1)
  await page.locator(`${sec(3)} .sticky-prompt`).click()
  await settle(page, 500)
  const hh = await headerH(page)
  const s = await rect(page, sec(3))
  expect(Math.abs(s.top - (hh + 6))).toBeLessThanOrEqual(3)
  await expect(page.locator(`${sec(3)}.stuck`)).toHaveCount(0)
  await expect(page.locator(`${sec(3)} .user-prompt`)).toBeVisible()
  const p = await rect(page, `${sec(3)} .user-prompt`)
  expect(p.top).toBeGreaterThanOrEqual(hh)
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
})

test('read more: a long prompt collapses after four lines, the state is remembered', async ({ page }) => {
  const p = await open(page, c, session(6), '#turn-3')
  await settle(page, 700)
  const prompt = page.locator(`${sec(3)} .user-prompt`)
  const more = prompt.getByTestId('prompt-more')
  await expect(more).toHaveText('Read more')
  await expect(prompt).toHaveClass(/collapsed/)
  const lh = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('section.turn[data-n="3"] .prompt-body p, section.turn[data-n="3"] .prompt-text')!).lineHeight))
  const collapsedH = (await rect(page, `${sec(3)} .prompt-body`)).height
  // four lines of this prompt (blank-line separated paragraphs): at most four lines plus the paragraph gaps
  expect(collapsedH).toBeLessThan(lh * 4 + 3 * 20)
  await more.click()
  await expect(more).toHaveText('Show less')
  await expect(prompt).not.toHaveClass(/collapsed/)
  const openH = (await rect(page, `${sec(3)} .prompt-body`)).height
  expect(openH).toBeGreaterThan(collapsedH + lh)
  // across a live update (the last turn grows)
  await p.append([asst('another message')])
  await settle(page, 400)
  await expect(page.locator(`${sec(3)} .user-prompt`).getByTestId('prompt-more')).toHaveText('Show less')
  // across unmounting and mounting again
  await page.evaluate(() => (window as any).__list.ctrl.scrollToEnd())
  await settle(page, 600)
  expect(await page.locator(`${sec(3)}[data-mounted="true"]`).count()).toBe(0)
  await page.evaluate(() => (window as any).__list.ctrl.scrollToTurn(3))
  await settle(page, 700)
  await expect(page.locator(`${sec(3)} .user-prompt`).getByTestId('prompt-more')).toHaveText('Show less')
  await expect(page.locator(`${sec(3)} .user-prompt`)).not.toHaveClass(/collapsed/)
  // and it can be closed again
  await page.locator(`${sec(3)} .user-prompt`).getByTestId('prompt-more').click()
  await expect(page.locator(`${sec(3)} .user-prompt`)).toHaveClass(/collapsed/)
})

test('a short prompt has no Read more', async ({ page }) => {
  await goTo(page, 2)
  await expect(page.locator(`${sec(2)} .user-prompt`)).toBeVisible()
  await expect(page.locator(`${sec(2)} .user-prompt`).getByTestId('prompt-more')).toHaveCount(0)
})

test('current turn: scrolling into turn 12 updates the address, the counter and the turns list', async ({ page }) => {
  await open(page, c, session(), '#turn-1')
  await settle(page, 500)
  await expect(page.getByTestId('turn-counter')).toHaveText('Turn 1 / 14')
  await page.getByTestId('turns-btn').click()
  await expect(page.getByTestId('turns-panel')).toBeVisible()
  await expect(page.locator('[data-testid="turns-item"].active')).toHaveAttribute('data-n', '1')
  // go to turn 12 and read on until its prompt is stuck
  await page.evaluate(() => (window as any).__list.ctrl.scrollToTurn(12))
  await settle(page, 600)
  await page.mouse.move(700, 400)
  await page.mouse.wheel(0, 700)
  await settle(page, 400)
  await expect(page.getByTestId('turn-counter')).toHaveText('Turn 12 / 14')
  await expect(page.locator('[data-testid="turns-item"].active')).toHaveAttribute('data-n', '12')
  await expect(page.locator('[data-testid="turns-item"].active')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.dataset.currentTurn)).toBe('12')
  await expect.poll(() => new URL(page.url()).hash).toBe('#turn-12')
  // the turns list navigates
  await page.locator('[data-testid="turns-item"][data-n="5"] button').click()
  await settle(page, 600)
  await expect(page.getByTestId('turn-counter')).toHaveText('Turn 5 / 14')
  await expect.poll(() => new URL(page.url()).hash).toBe('#turn-5')
  const hh = await headerH(page)
  expect(Math.abs((await rect(page, sec(5))).top - (hh + 6))).toBeLessThanOrEqual(3)
  // back at the end the address loses the turn: a reload opens at the end again
  await page.evaluate(() => (window as any).__list.ctrl.scrollToEnd())
  await expect.poll(() => new URL(page.url()).hash).toBe('')
  await expect(page.getByTestId('turn-counter')).toHaveText('Turn 14 / 14')
})

/** The free space in turn n's prompt box above its first and below its last visible content (text, or a code block's frame). */
const space = (page: Page, n: number) => page.evaluate(n => {
  const box = document.querySelector(`section.turn[data-n="${n}"] .user-prompt`)!
  const b = box.getBoundingClientRect()
  const blocks = [...box.querySelectorAll('.md-block > *')]
  const edges = blocks.flatMap(el => {
    if (el.matches('.code-wrap')) return [el.getBoundingClientRect()]
    const lines = [...el.querySelectorAll('p, li')].filter(e => !e.querySelector('p, li'))
    return (lines.length ? lines : [el]).map(e => e.getBoundingClientRect())
  })
  return { above: Math.min(...edges.map(e => e.top)) - b.top, below: b.bottom - Math.max(...edges.map(e => e.bottom)), height: b.height }
}, n)

test('prompt box: the same space above and below the text, whatever the prompt ends with', async ({ page }) => {
  const prompts = ['yes', 'First.\n\nSecond.\n\nThird.', 'Do:\n\n- one\n- two', '- one\n\n- two\n\n  - deep\n\n  - deeper', 'Run:\n\n```sh\nls -la\n```']
  await open(page, c, prompts.flatMap(p => [user(p), asst('ok')]), '#turn-1')
  await expect(page.locator('.user-prompt .md-block')).not.toHaveCount(0)
  await expect(page.locator(`${sec(5)} .user-prompt .code-wrap`)).toHaveCount(1)
  await settle(page, 500)
  for (let n = 1; n <= prompts.length; n++) {
    const s = await space(page, n)
    expect(Math.abs(s.above - s.below), `prompt ${n}: ${JSON.stringify(s)}`).toBeLessThanOrEqual(2)
  }
  // paragraphs keep the space between them
  const gap = await page.evaluate(() => {
    const [a, b] = document.querySelectorAll('section.turn[data-n="2"] .user-prompt p')
    return b!.getBoundingClientRect().top - a!.getBoundingClientRect().bottom
  })
  expect(gap).toBeGreaterThan(10)
})

test('a turn at its start shows nothing of the previous turn\'s bar', async ({ page }) => {
  await goTo(page, 3)
  const hh = await headerH(page)
  expect(Math.abs((await rect(page, sec(3))).top - (hh + 6))).toBeLessThanOrEqual(3)
  expect((await rect(page, `${sec(2)} .sticky-prompt`)).bottom).toBeLessThanOrEqual(hh)
  // nor its shadow, which would fall on this turn's prompt; the bar of the turn being read has one
  const shadow = (n: number) => page.locator(`${sec(n)} .sticky-prompt`).evaluate(e => getComputedStyle(e).boxShadow)
  await expect.poll(() => shadow(2)).toBe('none')
  await scrollSectionTo(page, 3, -300)
  await expect.poll(() => shadow(3)).not.toBe('none')
})

test('a long table\'s header row sticks right under the stuck prompt', async ({ page }) => {
  const table = '| a | b |\n|---|---|\n' + Array.from({ length: 60 }, (_, i) => `| ${i} | x |`).join('\n')
  await open(page, c, [user('one'), asst(table), user('two'), asst(para(2, 1))], '#turn-1')
  await settle(page, 500)
  await scrollSectionTo(page, 1, -700)
  const bar = await rect(page, `${sec(1)} .sticky-prompt`)
  expect(Math.abs((await rect(page, `${sec(1)} th`)).top - bar.bottom)).toBeLessThanOrEqual(1)
})
