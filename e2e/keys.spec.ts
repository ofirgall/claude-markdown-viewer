import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import { AgentPusher, foreground, manySteps } from './agent-stub'
import type { SessionMessage } from '../src/shared/messages'
import { bigSession } from './fixtures/big'
import { atBottom, headerH, open, settle, setup, teardown, topOf, type Ctx } from './list-helpers'
import path from 'node:path'
import { startDaemon } from './daemon'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { stubPlugin } from './plugin'
import { createControlStub, type ControlStub } from './control-stub'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(14)
const prose = (k: number, paras = 14) => Array.from({ length: paras }, (_, i) => para(k, i))
const CODE = (tag: string) => '```ts\nexport const ' + tag + ' = 1\n```'
const FLOW = (tag: string) => '```mermaid\ngraph TD\n  A[' + tag + '] --> B[Next]\n```'

const N = 14
/** Turns of long prose; code blocks in turns 3 (two) and 6 (one); diagrams in turns 2 (one) and 5 (two). */
function session(): SessionMessage[] {
  const m: SessionMessage[] = []
  for (let t = 1; t <= N; t++) {
    m.push(user(`Prompt of turn ${t}`))
    const p = prose(t)
    if (t === 3) p.splice(3, 0, CODE('three_a')), p.splice(9, 0, CODE('three_b'))
    if (t === 6) p.splice(5, 0, CODE('six_a'))
    if (t === 2) p.splice(4, 0, FLOW('two'))
    if (t === 5) p.splice(2, 0, FLOW('five_a')), p.splice(8, 0, FLOW('five_b'))
    m.push(asst(p.join('\n\n')))
  }
  return m
}

const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const y = (page: Page) => page.evaluate(() => window.scrollY)
const followOn = (page: Page) => page.getByTestId('follow-btn').evaluate(b => b.classList.contains('active'))
/** True once turn n's top sits at the start position (under the header). */
const atStart = async (page: Page, n: number) => Math.abs((await topOf(page, n)) - (await headerH(page)) - 6) <= 3
async function goTo(page: Page, n: number) { await open(page, c, session(), `#turn-${n}`); await settle(page, 600) }
const ptop = (page: Page, text: string) =>
  page.evaluate(t => {
    const p = [...document.querySelectorAll('.assistant-msg p')].find(e => e.textContent!.startsWith(t))
    return p ? p.getBoundingClientRect().top : null
  }, text)
const barBottom = (page: Page) => page.evaluate(() => {
  const hh = document.querySelector('header')!.getBoundingClientRect().height
  return hh + 8 + 2.9 * parseFloat(getComputedStyle(document.documentElement).fontSize)
})

test.describe('turn keys', () => {
  test('l: the next turn at the top, follow off', async ({ page }) => {
    await goTo(page, 10)
    expect(await cur(page)).toBe(10)
    await page.keyboard.press('l')
    await expect.poll(() => atStart(page, 11)).toBe(true)
    await expect.poll(() => cur(page)).toBe(11)
    expect(await followOn(page)).toBe(false)
  })

  test('arrows work like h and l', async ({ page }) => {
    await goTo(page, 10)
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => atStart(page, 11)).toBe(true)
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => atStart(page, 10)).toBe(true)
  })

  test('h from the middle goes to the start of the turn, a second h to the previous turn', async ({ page }) => {
    await goTo(page, 10)
    await page.mouse.move(640, 400)
    await page.mouse.wheel(0, 900)
    await settle(page, 400)
    expect(await atStart(page, 10)).toBe(false)
    await page.keyboard.press('h')
    await expect.poll(() => atStart(page, 10)).toBe(true)
    await page.keyboard.press('h')
    await expect.poll(() => atStart(page, 9)).toBe(true)
    await expect.poll(() => cur(page)).toBe(9)
  })

  test('l on the newest turn goes to the end and turns follow on', async ({ page }) => {
    await goTo(page, N)
    await page.mouse.move(640, 400)
    await page.mouse.wheel(0, 300)
    await settle(page, 300)
    await page.keyboard.press('l')
    await expect.poll(() => atBottom(page)).toBe(true)
    await expect.poll(() => followOn(page)).toBe(true)
  })

  test('G goes to the end with follow on; g to the start of the first turn', async ({ page }) => {
    await goTo(page, 5)
    await page.keyboard.press('G')
    await expect.poll(() => atBottom(page)).toBe(true)
    await expect.poll(() => followOn(page)).toBe(true)
    await page.keyboard.press('g')
    await expect.poll(() => atStart(page, 1) || y(page).then(v => v === 0)).toBe(true)
    await expect.poll(() => cur(page)).toBe(1)
    expect(await followOn(page)).toBe(false)
  })

  test('f when off goes to the end and on; f again turns it off', async ({ page }) => {
    await goTo(page, 5)
    expect(await followOn(page)).toBe(false)
    await page.keyboard.press('f')
    await expect.poll(() => atBottom(page)).toBe(true)
    expect(await followOn(page)).toBe(true)
    await page.keyboard.press('f')
    await expect.poll(() => followOn(page)).toBe(false)
  })
})

test.describe('scrolling', () => {
  test('hold j: monotonic, many small steps, stops on keyup', async ({ page }) => {
    await goTo(page, 4)
    const start = await y(page)
    await page.evaluate(() => {
      const w = window as any
      w.__ys = []
      w.__run = true
      const tick = () => { w.__ys.push([performance.now(), window.scrollY]); if (w.__run) requestAnimationFrame(tick) }
      requestAnimationFrame(tick)
    })
    await page.keyboard.down('j')
    for (let i = 0; i < 8; i++) { await settle(page, 100); await page.keyboard.down('j') } // auto-repeat
    await page.keyboard.up('j')
    await settle(page, 300)
    const rest = await y(page)
    await settle(page, 300)
    expect(await y(page)).toBe(rest) // stopped
    const ys: [number, number][] = await page.evaluate(() => { (window as any).__run = false; return (window as any).__ys })
    const moves = ys.slice(1).map((s, i) => s[1] - ys[i]![1])
    expect(rest - start).toBeGreaterThan(400)
    expect(Math.min(...moves)).toBeGreaterThanOrEqual(0) // never backwards
    expect(Math.max(...moves)).toBeLessThanOrEqual(110) // no jumps
    const moving = moves.filter(m => m > 0).length
    expect(moving).toBeGreaterThan(20) // continuous: many frames, not a few big steps
  })

  test('a tap on j scrolls a few lines; k goes back up', async ({ page }) => {
    await goTo(page, 4)
    const a = await y(page)
    await page.keyboard.press('j')
    await expect.poll(async () => (await y(page)) - a).toBeGreaterThanOrEqual(60)
    await settle(page, 300)
    const b = await y(page)
    expect(b - a).toBeLessThan(250)
    await page.keyboard.press('k')
    await expect.poll(async () => b - (await y(page))).toBeGreaterThanOrEqual(60)
  })

  test('d and u scroll half the viewport', async ({ page }) => {
    await goTo(page, 4)
    const a = await y(page)
    await page.keyboard.press('d')
    await expect.poll(async () => Math.abs((await y(page)) - a - 400)).toBeLessThanOrEqual(3)
    await page.keyboard.press('u')
    await expect.poll(async () => Math.abs((await y(page)) - a)).toBeLessThanOrEqual(3)
  })

  test('Space: the line that was at the bottom lands just below the stuck prompt; Shift+Space goes back', async ({ page }) => {
    await goTo(page, 4)
    await page.mouse.move(640, 400)
    await page.mouse.wheel(0, 700)
    await settle(page, 500)
    const bb = await barBottom(page)
    // put the first line of paragraph 6 on the bottom line of the viewport (one line, 24 px, above the bottom edge)
    const t0 = (await ptop(page, 'Paragraph 6 of turn 4'))!
    await page.evaluate(d => window.scrollBy(0, d), t0 - (800 - 24))
    await settle(page, 400)
    expect(Math.abs((await ptop(page, 'Paragraph 6 of turn 4'))! - (800 - 24))).toBeLessThanOrEqual(2)
    await page.keyboard.press('Space')
    await expect.poll(async () => Math.abs((await ptop(page, 'Paragraph 6 of turn 4'))! - bb)).toBeLessThanOrEqual(4)
    // and back: the line just below the bar returns to the bottom of the viewport
    await page.keyboard.press('Shift+Space')
    await expect.poll(async () => Math.abs((await ptop(page, 'Paragraph 6 of turn 4'))! - (800 - 24))).toBeLessThanOrEqual(4)
  })
})

test.describe('code and diagram stepping', () => {
  const line = async (page: Page) => (await barBottom(page)) + 6
  const top = (page: Page, sel: string, i: number) => page.evaluate(([s, k]) => (document.querySelectorAll(s as string)[k as number]?.getBoundingClientRect().top ?? 1e9), [sel, i] as const)

  test(']: through a turn, then into the next turn that has code (skipping turns without)', async ({ page }) => {
    await goTo(page, 3)
    // turn 3: two blocks, then turn 6's one (turns 4 and 5 have none)
    await page.keyboard.press(']')
    await expect(page.locator('section[data-n="3"] .code-wrap')).toHaveCount(2)
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="3"] .code-wrap', 0)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press(']')
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="3"] .code-wrap', 1)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press(']') // past the last block of turn 3
    await expect.poll(() => cur(page)).toBe(6)
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="6"] .code-wrap', 0)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press(']') // none after turn 6: stays
    await settle(page, 400)
    expect(await cur(page)).toBe(6)
    // and back with [
    await page.keyboard.press('[')
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="3"] .code-wrap', 1)) - (await line(page)))).toBeLessThanOrEqual(3)
    await expect.poll(() => cur(page)).toBe(3)
  })

  test('}: next diagram, into the next turn; {: previous, into the previous turn', async ({ page }) => {
    await goTo(page, 1)
    await page.keyboard.press('}')
    await expect.poll(() => cur(page)).toBe(2)
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="2"] .mermaid-block', 0)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press('}') // turn 5's first
    await expect.poll(() => cur(page)).toBe(5)
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="5"] .mermaid-block', 0)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press('}')
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="5"] .mermaid-block', 1)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press('{')
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="5"] .mermaid-block', 0)) - (await line(page)))).toBeLessThanOrEqual(3)
    await page.keyboard.press('{') // back into turn 2
    await expect.poll(() => cur(page)).toBe(2)
    await expect.poll(async () => Math.abs((await top(page, 'section[data-n="2"] .mermaid-block', 0)) - (await line(page)))).toBeLessThanOrEqual(3)
  })
})

test.describe('toggles and yielding', () => {
  test('t, e, w, F, / and r', async ({ page }) => {
    await goTo(page, 3)
    await page.keyboard.press('t')
    await expect(page.getByTestId('turns-panel')).toBeVisible()
    await page.keyboard.press('t')
    await expect(page.getByTestId('turns-panel')).toHaveCount(0)

    await page.keyboard.press('e')
    await expect(page.getByTestId('tools-btn')).toHaveClass(/active/)
    await page.keyboard.press('e')
    await expect(page.getByTestId('tools-btn')).not.toHaveClass(/active/)

    const w = await page.getByTestId('width-label').textContent()
    await page.keyboard.press('w')
    await expect(page.getByTestId('width-label')).not.toHaveText(w!)

    await page.keyboard.press('Shift+F')
    await expect(page.locator('body.files-pinned')).toHaveCount(1)
    await page.keyboard.press('Shift+F')
    await expect(page.locator('body.files-pinned')).toHaveCount(0)

    await page.keyboard.press('/')
    await expect(page.getByTestId('search-input')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('search-bar')).toHaveCount(0)
    await page.keyboard.press('Control+f')
    await expect(page.getByTestId('search-input')).toBeFocused()
    await page.keyboard.press('Escape')

    const loaded = page.waitForEvent('load')
    await page.keyboard.press('r')
    await loaded
  })

  test('typing l in the search field types it and does not change the turn', async ({ page }) => {
    await goTo(page, 5)
    const before = await y(page)
    await page.keyboard.press('/')
    await page.keyboard.type('lhj k')
    await expect(page.getByTestId('search-input')).toHaveValue('lhj k')
    await settle(page, 500)
    expect(await cur(page)).toBe(5)
    expect(await y(page)).toBe(before)
  })

  test('Ctrl, Alt and Meta combinations do nothing', async ({ page }) => {
    await goTo(page, 5)
    for (const k of ['Control+l', 'Alt+l', 'Meta+l', 'Control+j', 'Alt+t']) await page.keyboard.press(k)
    await settle(page, 400)
    expect(await cur(page)).toBe(5)
    await expect(page.getByTestId('turns-panel')).toHaveCount(0)
  })

  test('a full-screen diagram owns the arrows: → steps diagrams and the turn does not change', async ({ page }) => {
    await goTo(page, 5)
    const blocks = page.locator('section[data-n="5"] .mermaid-block')
    await expect(blocks.locator('svg')).toHaveCount(2)
    await blocks.nth(0).locator('svg').dblclick({ force: true })
    const ov = page.getByTestId('mmd-overlay')
    await expect(ov).toBeVisible()
    await expect(page.getByTestId('mmd-count')).toContainText('1 / 2')
    const before = { turn: await cur(page), y: await y(page) }
    await page.keyboard.press('ArrowRight')
    await expect(page.getByTestId('mmd-count')).toContainText('2 / 2')
    await page.keyboard.press('l') // the keymap yields while it is open
    await page.keyboard.press('j')
    await page.keyboard.press('t')
    await settle(page, 400)
    expect(await cur(page)).toBe(before.turn)
    expect(await y(page)).toBe(before.y)
    await expect(page.getByTestId('turns-panel')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(ov).toHaveCount(0)
    // closed: the keys work again
    await page.keyboard.press('l')
    await expect.poll(() => atStart(page, 6)).toBe(true)
  })
})

test('holding j, d, ] and turn keys on a 2 MB session cause no long task over 50 ms', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(90_000)
  await open(page, c, bigSession(60), '#turn-30')
  await settle(page, 800)
  await page.evaluate(() => {
    const w = window as any
    w.__long = []
    new PerformanceObserver(l => { for (const e of l.getEntries()) w.__long.push(e.duration) }).observe({ type: 'longtask' })
  })
  await page.keyboard.down('j')
  await settle(page, 1500)
  await page.keyboard.up('j')
  for (const k of ['d', 'd', 'Space', 'u', ']', ']', '}', 'l', 'l', 'h']) { await page.keyboard.press(k); await settle(page, 400) }
  await page.keyboard.press('G')
  await settle(page, 600)
  const long = await page.evaluate(() => (window as any).__long as number[])
  expect(long.filter(d => d > 50)).toEqual([])
})

// ---- the session controls' keys (composer-controls 12.4, U16): a bridge stub for the field and a stand-in mod on the control channel
test.describe('control keys', () => {
  let stub: BridgeStub
  let ctl: ControlStub
  test.beforeEach(async ({ page }) => {
    // the daemon must find the bridge when it starts: restart it in the same dirs with the stub's bridge.json in place
    await c.d.kill()
    stub = await createBridgeStub({ dir: c.dirs.bridgeDir })
    c.d = await startDaemon(c.dirs, { webRoot: path.join(c.dirs.base, 'web') })
    await open(page, c, session(), '#turn-5')
    await settle(page, 600)
    stubPlugin(stub, 'list-1', ['read', 'fill', 'submit'])
    ctl = createControlStub(c.d, 'list-1')
    await ctl.connect()
    await expect(page.getByTestId('mode-chip')).toBeVisible()
  })
  test.afterEach(async () => { await ctl.disconnect(); await stub.dispose() })

  test('m, ArrowDown, Enter requests the next mode; Esc gives the focus back to the chip', async ({ page }) => {
    await page.keyboard.press('m')
    await expect(page.getByTestId('mode-picker')).toBeVisible()
    await expect(page.getByTestId('mode-opt-default')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByTestId('mode-opt-acceptEdits')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('mode-picker')).toHaveCount(0)
    await expect(page.getByTestId('mode-chip')).toHaveText('Accept edits', { timeout: 5000 })
    expect(ctl.requests.map(r => [r.op, r.args.value])).toEqual([['mode', 'acceptEdits']])
    await page.keyboard.press('m')
    await expect(page.getByTestId('mode-picker')).toHaveAttribute('role', 'menu')
    await expect(page.getByTestId('mode-opt-acceptEdits')).toHaveAttribute('role', 'menuitemradio')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('mode-picker')).toHaveCount(0)
    await expect(page.getByTestId('mode-chip')).toBeFocused()
    await page.keyboard.press('M')
    await expect(page.getByTestId('model-picker')).toBeVisible()
    await expect(page.getByTestId('model-opt-opus')).toBeFocused()
    await expect(page.getByTestId('thinking-switch')).toHaveAttribute('role', 'switch')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('model-chip')).toBeFocused()
  })

  test('the page keys stand down while a picker is open; m typed in the composer is text', async ({ page }) => {
    await page.keyboard.press('m')
    await expect(page.getByTestId('mode-picker')).toBeVisible()
    const before = await y(page)
    await page.keyboard.down('j')
    await settle(page, 400)
    await page.keyboard.up('j')
    expect(await y(page)).toBe(before)
    await page.keyboard.press('Escape')
    await page.keyboard.press('i')
    await expect(page.getByTestId('composer-input')).toBeFocused()
    await page.keyboard.type('mM')
    await expect(page.getByTestId('composer-input')).toHaveValue('mM')
    await expect(page.getByTestId('mode-picker')).toHaveCount(0)
    await expect(page.getByTestId('model-picker')).toHaveCount(0)
    // the tools follow the field in the tab order: attach (when this daemon takes uploads), then the chips
    await page.keyboard.press('Tab')
    if (await page.getByTestId('attach-button').count()) {
      await expect(page.getByTestId('attach-button')).toBeFocused()
      await page.keyboard.press('Tab')
    }
    await expect(page.getByTestId('mode-chip')).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(page.getByTestId('model-chip')).toBeFocused()
  })
})

// ---- the agents keys (subagent-view 10.5): A toggles the list; arrows, Enter and Esc in it; the agent view owns the scrolling keys
test.describe('agents keys', () => {
  let stub: BridgeStub
  test.beforeEach(async ({ page }) => {
    await c.d.kill()
    stub = await createBridgeStub({ dir: c.dirs.bridgeDir })
    c.d = await startDaemon(c.dirs, { webRoot: path.join(c.dirs.base, 'web') })
    const m = session()
    // turn 2 delegates to three agents, the second with many steps (its view scrolls)
    m.splice(3, 1, asst(m[3]!.text, ...['a1', 'a2', 'a3'].map((a, i) => ({ ...tool(`toolu_${a}`, 'Agent', { description: `agent ${i + 1}` }, 'done'), agentId: a }))))
    await open(page, c, m, '#turn-5')
    stubPlugin(stub, 'list-1', ['read', 'fill', 'submit'])
    const ap = new AgentPusher(c.d, 'list-1')
    const t0 = Date.now() - 60_000
    await foreground(ap, 'a1', 'toolu_a1', { description: 'agent 1', startedAt: t0 + 3 })
    await ap.start('a2', 'toolu_a2', [user('Long task'), ...manySteps(60)], { description: 'agent 2', startedAt: t0 + 2 })
    await ap.end('a2')
    await foreground(ap, 'a3', 'toolu_a3', { description: 'agent 3', startedAt: t0 + 1 })
    await expect(page.getByTestId('agents-btn')).toContainText('3')
    await settle(page, 400)
  })
  test.afterEach(async () => { await stub.dispose() })

  test('A, ↓, Enter opens the second entry\'s view with the focus inside; Esc closes it and restores the focus', async ({ page }) => {
    await page.keyboard.press('A')
    await expect(page.getByTestId('agents-panel')).toHaveClass(/open/)
    const entries = page.getByTestId('agent-entry-open')
    await expect(entries.first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(entries.nth(1)).toBeFocused()
    await expect(entries.nth(1)).toContainText('agent 2')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('agent-view')).toBeVisible()
    await expect(page.getByTestId('agent-view-title')).toContainText('agent 2')
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-testid=agent-view]'))).toBe(true)
    // j scrolls the view, not the page
    await expect(page.getByTestId('agent-view')).toContainText('Long step 60.')
    const pageY = await y(page)
    await page.keyboard.press('j')
    await expect.poll(() => page.getByTestId('agent-view').evaluate(el => el.scrollTop)).toBeGreaterThan(0)
    expect(await y(page)).toBe(pageY)
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('agent-view')).toBeHidden()
    await expect(entries.nth(1)).toBeFocused()
    // Esc in the list closes it and gives the focus back
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('agents-panel')).not.toHaveClass(/open/)
  })

  test('A typed in the composer is a letter', async ({ page }) => {
    await page.keyboard.press('i')
    await expect(page.getByTestId('composer-input')).toBeFocused()
    await page.keyboard.type('A')
    await expect(page.getByTestId('composer-input')).toHaveValue('A')
    await expect(page.getByTestId('agents-panel')).not.toHaveClass(/open/)
  })
})
