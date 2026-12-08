import { test, expect } from '@playwright/test'
import { asst, tool, user } from './fixtures'
import { manyTurns } from './fixtures/big'
import { atBottom, mounted, open, scrollY, setup, settle, teardown, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

test('500 turns: mounted turns stay bounded while scrolling top to bottom, and stand-ins hold no DOM', async ({ page }) => {
  await open(page, c, manyTurns(500), '#turn-1')
  await expect(page.getByTestId('turn')).toHaveCount(500)
  let max = 0
  const total = await page.evaluate(() => document.scrollingElement!.scrollHeight)
  for (let y = 0; y < total; y += 700) {
    await page.evaluate(y => window.scrollTo(0, y), y)
    await page.waitForTimeout(40)
    max = Math.max(max, await mounted(page))
  }
  await settle(page)
  max = Math.max(max, await mounted(page))
  console.log('max mounted turns', max, 'of 500, page height', total)
  expect(max).toBeGreaterThan(2)
  expect(max).toBeLessThanOrEqual(60) // ~290 px turns: nine screens (4 each way) is about 25; the bound leaves room for shorter ones
  // a stand-in has no body at all
  const standin = await page.evaluate(() => {
    const s = document.querySelectorAll('section.turn[data-mounted="false"]')
    return { n: s.length, withKids: [...s].filter(e => e.children.length !== 1).length }
  })
  expect(standin.n).toBeGreaterThan(300)
  expect(standin.withKids).toBe(0)
})

test('opening a live session: the end is in view and new output keeps it there', async ({ page }) => {
  const p = await open(page, c, manyTurns(60))
  await expect(page.getByTestId('turn').last()).toContainText('Answer 60.')
  await expect.poll(() => atBottom(page)).toBe(true)
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
  for (let i = 0; i < 3; i++) {
    await p.append([asst(`Live ${i}\n\n` + 'more text\n\n'.repeat(30))])
    await expect(page.getByTestId('turn').last()).toContainText(`Live ${i}`)
    await expect.poll(() => atBottom(page)).toBe(true)
  }
})

test('#turn-N opens with that prompt at the top, follow off', async ({ page }) => {
  await open(page, c, manyTurns(60), '#turn-20')
  const bar = await page.evaluate(() => document.querySelector('header')!.getBoundingClientRect().bottom)
  await expect.poll(async () => Math.round(await page.evaluate(() => document.querySelector('section.turn[data-n="20"]')!.getBoundingClientRect().top - document.querySelector('header')!.getBoundingClientRect().bottom))).toBeLessThan(30)
  expect(bar).toBeGreaterThan(20)
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  await expect(page.getByTestId('turn').nth(19).locator('.user-prompt')).toBeVisible()
  await settle(page, 500)
  expect(await atBottom(page)).toBe(false)
  expect(new URL(page.url()).hash).toBe('#turn-20')
})

test('follow: scroll up turns it off and output no longer moves the viewport; the end turns it back on', async ({ page }) => {
  const p = await open(page, c, manyTurns(60))
  await expect.poll(() => atBottom(page)).toBe(true)
  await page.mouse.move(600, 400)
  await page.mouse.wheel(0, -1500)
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  await settle(page)
  const y = await scrollY(page)
  await p.append([asst('A fresh message\n\n' + 'x\n\n'.repeat(40))])
  await expect(page.getByTestId('turn').last()).toBeAttached()
  await settle(page, 400)
  expect(Math.abs((await scrollY(page)) - y)).toBeLessThanOrEqual(1)
  // scroll back down to the end
  await page.mouse.wheel(0, 100000)
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
  await expect.poll(() => atBottom(page)).toBe(true)
  await p.append([asst('Another one')])
  await expect(page.getByTestId('turn').last()).toContainText('Another one')
  await expect.poll(() => atBottom(page)).toBe(true)
})

test('keys and the header button move follow', async ({ page }) => {
  await open(page, c, manyTurns(60))
  await expect.poll(() => atBottom(page)).toBe(true)
  await page.keyboard.press('PageUp')
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  await page.getByTestId('follow-btn').click()
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
  await expect.poll(() => atBottom(page)).toBe(true)
  await page.getByTestId('follow-btn').click()
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
})

test('pill: scroll up, push two messages -> "↓ 2 new"; clicking follows', async ({ page }) => {
  const p = await open(page, c, manyTurns(60))
  await expect.poll(() => atBottom(page)).toBe(true)
  await expect(page.getByTestId('new-pill')).toBeHidden()
  await page.mouse.move(600, 400)
  await page.mouse.wheel(0, -2000)
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  await p.append([asst('first new')])
  await p.append([asst('second new')])
  await expect(page.getByTestId('new-pill')).toHaveText('↓ 2 new')
  await expect(page.getByTestId('new-pill')).toBeVisible()
  await page.getByTestId('new-pill').click()
  await expect(page.getByTestId('new-pill')).toBeHidden()
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
  await expect.poll(() => atBottom(page)).toBe(true)
})

test('pill counts tool calls and a new turn, not a call finishing', async ({ page }) => {
  const { tool } = await import('./fixtures')
  const p = await open(page, c, manyTurns(60))
  await page.mouse.move(600, 400)
  await page.mouse.wheel(0, -2000)
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  await p.append([asst('with a call', tool('c1', 'Bash', { command: 'ls' }))])
  await expect(page.getByTestId('new-pill')).toHaveText('↓ 2 new') // the message and the call
  await p.push([asst('with a call', tool('c1', 'Bash', { command: 'ls' }, 'out'))], {}, 120)
  await settle(page, 300)
  await expect(page.getByTestId('new-pill')).toHaveText('↓ 2 new')
  await p.append([user('next question'), asst('next answer')])
  await expect(page.getByTestId('new-pill')).toHaveText('↓ 4 new') // the earlier two, the new prompt and its message
})

test('scrolling toward turns not loaded yet: they are fetched and rendered before they enter the viewport', async ({ page }) => {
  await open(page, c, manyTurns(200), '#turn-1')
  await settle(page, 500)
  await page.mouse.move(640, 400)
  for (let i = 0; i < 25; i++) {
    await page.mouse.wheel(0, 350)
    await page.waitForTimeout(110)
    // every section that is in the viewport has its body (no skeleton, text rendered)
    const bad = await page.evaluate(() => [...document.querySelectorAll('section.turn')].filter(s => {
      const r = s.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return false
      return s.getAttribute('data-mounted') !== 'true' || !!s.querySelector('.turn-skeleton')
    }).map(s => s.getAttribute('data-n')))
    expect(bad).toEqual([])
  }
})

test('live tail diff: nodes, open tool groups and diagram state survive growth', async ({ page }) => {
  const p = await open(page, c, [
    user('q'),
    asst('Intro paragraph.\n\n```mermaid\ngraph TD; A-->B\n```\n\nTail one.', tool('c1', 'Bash', { command: 'ls' })),
  ])
  const mermaid = page.locator('.mermaid-block')
  await expect(mermaid).toHaveCount(1)
  await expect(page.getByTestId('tool-group')).toHaveCount(1)
  await page.evaluate(() => {
    const m = document.querySelector('.mermaid-block') as any
    m.__same = 'yes' // identity marker
    m.setAttribute('data-zoom', '1.75') // stands in for pan/zoom state
    ;(document.querySelector('[data-testid="tool-group"]') as any).__same = 'yes'
    ;(document.querySelector('.assistant-msg') as any).__same = 'yes'
  })
  await page.getByTestId('tool-group').locator('summary').click()
  await expect(page.getByTestId('tool-group')).toHaveAttribute('open', '')

  // the message grows at its tail, the call finishes, a new message follows
  await p.push([asst('Intro paragraph.\n\n```mermaid\ngraph TD; A-->B\n```\n\nTail one. And more at the tail.', tool('c1', 'Bash', { command: 'ls' }, 'a.txt')), asst('A brand new message.')], {}, 1)
  await expect(page.locator('.assistant-msg').nth(1)).toContainText('A brand new message.')
  await expect(page.locator('.assistant-msg').first()).toContainText('And more at the tail.')
  await expect(page.locator('[data-testid="tool-group"] .call-done')).toHaveCount(1) // status changed in place

  const kept = await page.evaluate(() => ({
    mermaid: (document.querySelector('.mermaid-block') as any).__same,
    zoom: document.querySelector('.mermaid-block')!.getAttribute('data-zoom'),
    tools: (document.querySelector('[data-testid="tool-group"]') as any).__same,
    msg: (document.querySelector('.assistant-msg') as any).__same,
    open: document.querySelector('[data-testid="tool-group"]')!.hasAttribute('open'),
    mermaids: document.querySelectorAll('.mermaid-block').length,
  }))
  expect(kept).toEqual({ mermaid: 'yes', zoom: '1.75', tools: 'yes', msg: 'yes', open: true, mermaids: 1 })
})
