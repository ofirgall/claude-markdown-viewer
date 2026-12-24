// Held motion keys in cursor mode (cursor-copy-annotate 3.9): no task over 50 ms, and every repeat moves the cursor, over the big
// session, a selection up to its 30-turn cap and the largest diff. A page with cursor mode off does none of that work.
import { test, expect, type Page } from './test'
import { asst, META, Pusher, user } from './fixtures'
import { bigSession, manyTurns, pushAll } from './fixtures/big'
import { lines, writeCall } from '../src/daemon/changes-fixtures'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { box, type } from './cursor-helpers'
import { fileSections, openOn } from './review-helpers'
import type { SessionMessage } from '../src/shared/messages'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

/** Before the page's own listeners: at each press, where the cursor was left by the one before, and how long this one took. */
const probe = () => {
  const w = window as any
  w.__keys = []
  const ch = new MessageChannel()
  const t0: number[] = [], cost: number[] = []
  w.__cost = cost
  ch.port1.onmessage = () => cost.push(performance.now() - t0.shift()!)
  window.addEventListener('keydown', e => {
    if (e.key === 'Control') return
    t0.push(performance.now())
    ch.port2.postMessage(0)
    const b = document.querySelector<HTMLElement>('.cursor-box')
    // the review's box only while it is open: it stays in the page, at 0, after it closes
    const scroller = (document.body.classList.contains('review-open') && document.querySelector('.review-view')) || document.scrollingElement!
    w.__keys.push(b ? `${b.style.transform},${Math.round(scroller.scrollTop)}` : '')
  }, true)
}

/** Hold `key` for `n` repeats at the rate of a keyboard, and say what the page did meanwhile. */
/**
 * `allow`: a case where the browser's own repainting of a native selection of about 736,000 characters (thirty big turns)
 * costs over 50 ms a few times: when the selection is painted on letting go, and when the list picks a new scroll anchor.
 * Accepted for that case only (cursor-copy-annotate 3.9); each key must still be answered at once.
 */
async function hold(page: Page, name: string, key: string, n: number, o: { ctrl?: boolean; still?: boolean; allow?: { count: number; max: number } } = {}) {
  await page.evaluate(() => {
    const w = window as any
    w.__keys.length = 0
    w.__cost.length = 0
    w.__long = []
    w.__po = new PerformanceObserver(l => { for (const e of l.getEntries()) w.__long.push(e.duration) })
    w.__po.observe({ type: 'longtask' })
    let last = performance.now()
    w.__frame = 0
    const step = () => { const now = performance.now(); w.__frame = Math.max(w.__frame, now - last); last = now; w.__raf = requestAnimationFrame(step) }
    w.__raf = requestAnimationFrame(step)
  })
  if (o.ctrl) await page.keyboard.down('Control')
  for (let i = 0; i < n; i++) {
    await page.keyboard.down(key)
    await page.waitForTimeout(30)
  }
  await page.keyboard.up(key)
  if (o.ctrl) await page.keyboard.up('Control')
  await settle(page, 300)
  const r = await page.evaluate(() => {
    const w = window as any
    w.__po.disconnect()
    cancelAnimationFrame(w.__raf)
    const keys = w.__keys as string[]
    const cost = [...(w.__cost as number[])].sort((a, b) => a - b)
    return {
      keys: keys.length,
      stalls: keys.filter((k, i) => i > 0 && k === keys[i - 1]).length,
      p50: Math.round(cost[cost.length >> 1] ?? 0), max: Math.round(cost.at(-1) ?? 0),
      frame: Math.round(w.__frame),
      long: (w.__long as number[]).map(Math.round),
    }
  })
  console.log('held', name, JSON.stringify(r))
  const over = r.long.filter(d => d > 50)
  if (o.allow) {
    expect.soft(over.length, `${name}: tasks over 50 ms`).toBeLessThanOrEqual(o.allow.count)
    expect.soft(Math.max(0, ...over), `${name}: the longest task`).toBeLessThanOrEqual(o.allow.max)
  } else expect.soft(over, `${name}: tasks over 50 ms`).toEqual([])
  // no backlog: a key is handled about when it is pressed
  expect.soft(r.p50, `${name}: median time to handle a key`).toBeLessThan(50)
  // at the end of what a selection may hold, the cursor stays where it is
  if (!o.still) expect.soft(r.stalls, `${name}: repeats that moved nothing`).toBeLessThanOrEqual(0)
}

async function openBig(page: Page, msgs: SessionMessage[], hash: string): Promise<void> {
  await page.addInitScript(probe)
  const p = new Pusher(c.d, 'cursor-perf')
  await pushAll(p, msgs, 40, { meta: META })
  await page.goto(c.d.url('cursor-perf', hash))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await settle(page, 1500)
}
const enter = async (page: Page) => {
  await page.keyboard.press('v') // selects nothing yet: cursor mode
  await expect(box(page)).toBeVisible()
}

test('held w, j and k over a 2 MB session', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(120_000)
  await openBig(page, bigSession(60), '#turn-30')
  await enter(page)
  await hold(page, 'w', 'w', 300)
  await hold(page, 'j', 'j', 300)
  // back up, and over the turn's start into the one before
  await type(page, '30G')
  await settle(page, 1000)
  await hold(page, 'k', 'k', 150)
  await hold(page, 'b', 'b', 150)
})

test('held Ctrl+D over a 2 MB session', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(120_000)
  await openBig(page, bigSession(60), '#turn-10')
  await enter(page)
  await hold(page, 'Ctrl+D', 'd', 200, { ctrl: true })
})

test('held j with a selection over big turns, up to the 30-turn cap', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(120_000)
  await openBig(page, bigSession(60), '#turn-1')
  await enter(page)
  await type(page, 'gg')
  await settle(page, 800)
  await type(page, 'v')
  await hold(page, 'v j', 'j', 200)
  // thirty turns held
  await type(page, '30G')
  await settle(page, 6000)
  await hold(page, 'v j, 30 turns held', 'j', 200, { allow: { count: 6, max: 150 } })
  await type(page, 'G')
  await expect(page.getByTestId('cursor-notice')).toHaveText('A selection holds at most 30 turns', { timeout: 20_000 })
  await settle(page, 1500)
  await hold(page, 'v j at the cap', 'j', 60, { still: true })
})

test('held j with a selection across 30 small turns', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(120_000)
  await openBig(page, manyTurns(200), '#turn-60')
  await enter(page)
  await type(page, 'v')
  await hold(page, 'v j over turns', 'j', 90)
  await hold(page, 'v j past the cap', 'j', 60, { still: true })
  await expect(page.getByTestId('cursor-notice')).toHaveText('A selection holds at most 30 turns')
})

test('held j and w down a 3,000-line diff', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(150_000)
  await page.addInitScript(probe)
  const p = new Pusher(c.d, 'big-diff')
  const big = lines(3000, "export function step(input: Record<string, number>, key = 'k'): number { return (input[key] ?? 0) * 2 } //")
  await p.push([user('write it'), asst('Writing.', writeCall('wb', '/w/big.ts', null, big)), asst('Done.'), user('next'), asst('ok')], { meta: { ...META, workspace: '/w' } })
  await page.goto(c.d.url('big-diff'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await openOn(page, 't:1')
  await fileSections(page).first().getByTestId('rv-collapse').click()
  const body = fileSections(page).first().locator('.diff-body')
  await expect(body).toHaveAttribute('data-hl', '1', { timeout: 15000 })
  await page.getByTestId('diff-more').click()
  await expect(body.locator('tr.dl')).toHaveCount(3000)
  await settle(page, 800)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  await enter(page)
  await hold(page, 'diff j', 'j', 200)
  await hold(page, 'diff w', 'w', 100)
  await type(page, '2500G')
  await settle(page, 800)
  await hold(page, 'diff j, far down', 'j', 200)
  await type(page, 'v')
  await hold(page, 'diff v j', 'j', 100)
})

test('with cursor mode off, no observer of cursor mode watches the page, before and after its use', { tag: '@perf' }, async ({ page }) => {
  // cursor mode's observers are the ones that watch `hidden`: which of them are connected, and how often they fired
  await page.addInitScript(() => {
    const w = window as any
    const live = new Set<MutationObserver>()
    w.__watching = () => live.size
    const { observe, disconnect } = MutationObserver.prototype
    MutationObserver.prototype.observe = function (node, o) {
      if (o?.attributeFilter?.includes('hidden')) live.add(this)
      observe.call(this, node, o)
    }
    MutationObserver.prototype.disconnect = function () { live.delete(this); disconnect.call(this) }
  })
  const p = new Pusher(c.d, 'cursor-perf')
  await pushAll(p, bigSession(12), 40, { meta: META })
  await page.goto(c.d.url('cursor-perf'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await settle(page, 1000)
  const watching = () => page.evaluate(() => (window as any).__watching() as number)
  expect(await watching()).toBe(0)
  await enter(page)
  await type(page, 'wwwjjj')
  expect(await watching()).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(box(page)).toHaveCount(0)
  // a motion still on its way when Esc came reads the text once more: that read is let go a task later
  await expect.poll(watching).toBe(0)
  // a mouse selection reads the text with the mode off: what that leaves goes with the next change to the page
  await page.locator('.assistant-msg p').last().selectText()
  await page.keyboard.press('y')
  await p.append([asst('A change to the page.')])
  await expect(page.locator('.assistant-msg p').filter({ hasText: 'A change to the page.' })).toBeAttached()
  await settle(page, 300)
  expect(await watching()).toBe(0)
})
