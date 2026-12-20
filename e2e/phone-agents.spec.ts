// Agents on the phone (subagent-view group 12) at 375×812 with `?layout=phone`: two-line rows with one inline level, the full-screen agent
// sheet with its stack, the agents sheet and its entry points, the indicator next to the bottom bars, touch targets and the stop flow by taps.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { stubPlugin } from './plugin'
import { messages, phoneUrl, swipe } from './phone-helpers'
import { AgentPusher, agentCall, manySteps } from './agent-stub'
import { createControlStub } from './control-stub'
import { editCall, lines } from '../src/daemon/changes-fixtures'

let dirs: Dirs
let d: DaemonHandle
let bridge: BridgeStub
const SESSION = 'phone-ag1'
const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/sv-ui2'
test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true })
test.beforeEach(async () => {
  dirs = makeDirs()
  const webRoot = path.join(dirs.base, 'web')
  fs.cpSync(path.resolve(import.meta.dirname, '..', 'dist', 'web'), webRoot, { recursive: true })
  bridge = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs, { webRoot })
})
test.afterEach(async () => { await d.kill(); await bridge.dispose(); rmDirs(dirs) })

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const row = (page: Page, call: string) => page.locator(`#content [data-agent-call="${call}"]`).first()
const rowBtn = (page: Page, call: string) => row(page, call).getByTestId('agent-row').first()
const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const box = async (page: Page, sel: string) => page.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } })
const WIDE_CODE = '```ts\n' + `const wide = "${'x'.repeat(260)}"\n` + '```'
const LONG = 'find every usage of the old configuration API across the services and write down which ones still read the legacy keys'

/** Six turns of wide content, then turn 7 with a running agent (a nested one inside its run), a finished one and a background one. */
async function session(page: Page, o: { session?: string; agents?: boolean; plugin?: boolean } = {}) {
  const id = o.session ?? SESSION
  const p = new Pusher(d, id)
  const m = messages({ turns: 6 })
  if (o.agents !== false) {
    m.push(user('Delegate the audit'), asst('Delegating.', agentCall('toolu_A', 'a1', { description: LONG.slice(0, 120) }),
      agentCall('toolu_F', 'f1', { description: 'finished one' }), agentCall('toolu_B', 'bg1', { description: 'background audit' }, 'Async agent launched')), asst('Started them.'))
    m.push(...messages({ turns: 1 }).map(x => x)) // turn 8: long enough for turn 7 to reach the top
  }
  await p.push(m, { meta: META })
  if (o.agents !== false) {
    const ap = new AgentPusher(d, id)
    await ap.start('a1', 'toolu_A', [user('Audit the config readers'), asst(`Reading.\n\n${WIDE_CODE}`),
      ...manySteps(10, 'Early step'), asst('Delegating the nested part.', agentCall('a1-n', 'n1', { description: 'nested work' })), ...manySteps(34, 'Audit step')], { description: LONG.slice(0, 120) })
    await ap.start('n1', 'a1-n', [user('Nested task'), asst('Nested reply text.'), asst('Going deeper.', agentCall('n1-n', 'n2', { description: 'deepest work' }))], { description: 'nested work', parent: 'a1', type: 'general-purpose' })
    await ap.start('n2', 'n1-n', [user('Deepest task'), asst('Deepest reply text.')], { description: 'deepest work', parent: 'n1', type: 'general-purpose' })
    await ap.start('f1', 'toolu_F', [user('t'), asst('Finished reply.')], { description: 'finished one' })
    await ap.end('f1')
    await ap.start('bg1', 'toolu_B', [user('Audit'), asst('Auditing.')], { background: true, description: 'background audit' })
  }
  if (o.plugin) stubPlugin(bridge, id)
  await page.goto(phoneUrl({ d } as any, id))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  return p
}
async function toTurn7(page: Page) {
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(6).tap()
  await expect.poll(() => cur(page)).toBe(7)
  await rowBtn(page, 'toolu_A').scrollIntoViewIfNeeded()
}

// ---- 12.1
test('rows: a 120-character description takes at most two lines with the status in full; no sideways scroll with a wide block inside; a nested row opens the sheet', async ({ page }) => {
  await session(page)
  await toTurn7(page)
  const r = await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-row]')
  const st = await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-row] [data-testid=agent-status]')
  const desc = await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-row] [data-testid=agent-desc]')
  const lineH = await page.locator('#content [data-agent-call="toolu_A"] [data-testid=agent-row]').first().evaluate(e => parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.2)
  // two lines: the status on the first, the description on the second, cut with an ellipsis
  expect(desc.y).toBeGreaterThanOrEqual(st.b - 2)
  expect(r.h).toBeLessThanOrEqual(2 * lineH + 20)
  expect(st.r).toBeLessThanOrEqual(r.r + 0.5)
  expect(await page.locator('#content [data-agent-call="toolu_A"] [data-testid=agent-row] [data-testid=agent-status]').first().evaluate(e => e.scrollWidth <= e.clientWidth + 0.5)).toBe(true)
  const cut = await page.locator('#content [data-agent-call="toolu_A"] [data-testid=agent-row] [data-testid=agent-desc]').first().evaluate(e => ({ over: e.scrollWidth > e.clientWidth, ell: getComputedStyle(e).textOverflow }))
  expect(cut).toEqual({ over: true, ell: 'ellipsis' })
  // open, with a wide code block in its steps: the page stays 375 wide
  await rowBtn(page, 'toolu_A').tap()
  await page.getByTestId('agent-earlier').first().tap()
  await expect(row(page, 'toolu_A').locator('.code-wrap', { hasText: 'const wide' })).toBeAttached()
  await sleep(300)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  // one level at most 12 px in: the nested steps' left edge against the row's
  const inner = await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-body]')
  const content = await page.locator('#content [data-agent-call="toolu_A"] [data-testid=agent-body]').first().evaluate(e => { const cs = getComputedStyle(e); return e.getBoundingClientRect().left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft) })
  expect(content - r.x).toBeLessThanOrEqual(12)
  expect(inner.x).toBeGreaterThanOrEqual(r.x - 1)
  // a nested row opens the sheet; the conversation gets no nested block
  await row(page, 'a1-n').scrollIntoViewIfNeeded()
  await expect(row(page, 'a1-n')).toHaveClass(/deep/)
  await rowBtn(page, 'a1-n').tap()
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await expect(page.getByTestId('agent-view-title')).toContainText('nested work')
  await expect(page.locator('#content [data-agent-call="a1-n"] [data-testid=agent-body]')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

// ---- 12.2
test('the agent sheet: open, a nested agent, back twice to the parent and the same scrollY; an ask shows its banner over it; a swipe in it does not change the turn', async ({ page }) => {
  await session(page)
  await toTurn7(page)
  await rowBtn(page, 'toolu_A').tap()
  const y0 = await page.evaluate(() => window.scrollY)
  await row(page, 'toolu_A').getByTestId('agent-open').tap()
  const view = page.getByTestId('agent-view')
  await expect(view).toBeVisible()
  await sleep(250) // (the 160 ms slide)
  const vb = await box(page, '[data-testid=agent-view]')
  expect([vb.x, vb.y, vb.w, Math.round(vb.h)]).toEqual([0, 0, 375, 812])
  expect(await view.evaluate(e => getComputedStyle(e).zIndex)).toBe('40')
  for (const t of ['composer', 'new-pill', 'agents-chip']) {
    const el = page.getByTestId(t)
    if (await el.count()) await expect(el.first()).toBeHidden()
  }
  const back = page.getByTestId('agent-view-back')
  const bb = await box(page, '[data-testid=agent-view-back]')
  expect(bb.w).toBeGreaterThanOrEqual(43.9)
  expect(bb.h).toBeGreaterThanOrEqual(43.9)
  await expect(page.getByTestId('agent-view-bar').getByTestId('agent-stop')).toHaveCount(0) // no control channel here
  await page.getByTestId('agent-view-more').tap()
  await expect(page.getByTestId('agent-view-menu').getByTestId('agent-show-call')).toBeVisible()
  await page.getByTestId('agent-view-more').tap()
  // the parent's scroll position comes back after a nested agent (the reader scrolls by touch: the view stops following its end)
  const sv = page.getByTestId('agent-view')
  await sv.getByTestId('agent-earlier').first().tap()
  await swipe(page, { x: 200, y: 300 }, { x: 200, y: 700 })
  await sleep(300)
  const nested = sv.locator('[data-agent-call="a1-n"] [data-testid=agent-row]')
  await nested.evaluate(e => e.scrollIntoView({ block: 'center' }))
  await sleep(300)
  const keep = await sv.evaluate(e => e.scrollTop)
  expect(keep).toBeGreaterThan(0)
  await nested.tap()
  await expect(page.getByTestId('agent-view-title')).toContainText('nested work')
  await expect(sv.getByTestId('agent-run').first()).toContainText('Nested reply text.')
  await page.screenshot({ path: `${SHOTS}/phone-agent-sheet.png` })
  // a swipe in the sheet does not change the conversation's turn
  const t0 = await cur(page)
  await swipe(page, { x: 320, y: 500 }, { x: 40, y: 505 })
  await swipe(page, { x: 40, y: 500 }, { x: 330, y: 505 })
  await sleep(300)
  expect(await cur(page)).toBe(t0)
  // an ask opened meanwhile: its banner over the sheet
  await socketPost(path.join(d.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true })
  const banner = page.getByTestId('ask-banner')
  await expect(banner).toBeVisible()
  const ab = await box(page, '[data-testid=ask-banner]')
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('[data-testid=ask-banner]'), [ab.x + ab.w / 2, ab.y + ab.h / 2])).toBe(true)
  // back: the parent where it was, then the conversation where it was
  await back.tap()
  await expect(page.getByTestId('agent-view-title')).toContainText('find every usage')
  await expect.poll(() => sv.evaluate(e => e.scrollTop)).toBeGreaterThan(keep - 3)
  expect(Math.abs((await sv.evaluate(e => e.scrollTop)) - keep)).toBeLessThanOrEqual(2)
  await back.tap()
  await expect(view).toBeHidden()
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y0)).toBeLessThanOrEqual(2)
})

// ---- 12.3
test('the agents sheet: the header unchanged, the menu row opens it, an entry opens the agent sheet and closes it; the chip hides with the composer focused and stays clear of "12 new"', async ({ page }) => {
  // the header of a session without agents, for comparison
  await session(page, { session: 'phone-plain', agents: false })
  const plain = await page.evaluate(() => ({ buttons: document.querySelectorAll('[data-testid=header] .ph-row button').length, h: Math.round(document.querySelector('[data-testid=header]')!.getBoundingClientRect().height) }))
  const p = await session(page, { plugin: true })
  const withAgents = await page.evaluate(() => ({ buttons: document.querySelectorAll('[data-testid=header] .ph-row button').length, h: Math.round(document.querySelector('[data-testid=header]')!.getBoundingClientRect().height) }))
  expect(withAgents).toEqual(plain)
  // the menu row
  await page.getByTestId('more-btn').tap()
  await expect(page.getByTestId('more-agents')).toHaveText('⚇Agents · 4 running')
  await page.getByTestId('more-agents').tap()
  const panel = page.getByTestId('agents-panel')
  await expect(panel).toHaveClass(/open/)
  await expect(page.getByTestId('sheet-backdrop')).toBeVisible()
  await sleep(250)
  const pb = await box(page, '[data-testid=agents-panel]')
  expect([Math.round(pb.x), Math.round(pb.w), Math.round(pb.b)]).toEqual([0, 375, 812])
  expect(pb.h).toBeLessThanOrEqual(812 * 0.72 + 1)
  for (const e of await panel.getByTestId('agent-entry-open').all()) expect((await e.boundingBox())!.height).toBeGreaterThanOrEqual(56)
  await page.screenshot({ path: `${SHOTS}/phone-agents-sheet.png` })
  // an entry opens the agent sheet and closes the list
  await panel.locator('[data-agent="bg1"]').getByTestId('agent-entry-open').tap()
  await expect(page.getByTestId('agent-view-title')).toContainText('background audit')
  await expect(panel).not.toHaveClass(/open/)
  await page.getByTestId('agent-view-back').tap()
  await expect(page.getByTestId('agent-view')).toBeHidden()
  // the chip: hidden while the composer has the focus
  const chip = page.getByTestId('agents-chip')
  await expect(chip).toBeVisible()
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('composer-input')).toBeFocused()
  await expect(chip).toHaveCount(0)
  await page.getByTestId('composer-input').evaluate(e => (e as HTMLElement).blur())
  await expect(chip).toBeVisible()
  // the chip and "↓ 12 new" do not meet
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(1).tap()
  for (let i = 0; i < 12; i++) await p.append([asst(`New message ${i}.`)])
  await expect(page.getByTestId('new-pill')).toContainText('12 new')
  await sleep(300)
  const a = await box(page, '[data-testid=agents-chip]')
  const b = await box(page, '[data-testid=new-pill]')
  expect(a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b, JSON.stringify([a, b])).toBe(false)
})

// ---- 12.4
test('touch targets of 44 px, the entry\'s open target ending before Stop, and the stop flow by taps', async ({ page }) => {
  const stub = createControlStub(d, SESSION)
  try {
    await session(page)
    await stub.connect()
    const ap = new AgentPusher(d, SESSION)
    stub.handle(async r => {
      if (r.op !== 'stop-agent') return undefined
      await sleep(300)
      await ap.end(String(r.args.agent), [], { status: 'stopped' })
      return { ok: true, result: 'stopped' }
    })
    // (a box can measure a hair under its CSS size: 43.99998)
    const min44 = (b: { w: number; h: number }, what: string) => { expect(b.h, what).toBeGreaterThanOrEqual(43.9); expect(b.w, what).toBeGreaterThanOrEqual(43.9) }
    // the chip's target is its ::before
    const chipT = await page.getByTestId('agents-chip').evaluate(e => {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e, '::before')
      return { w: r.width - parseFloat(cs.left) - parseFloat(cs.right), h: r.height - parseFloat(cs.top) - parseFloat(cs.bottom) }
    })
    min44(chipT, 'chip')
    await toTurn7(page)
    min44(await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-row]'), 'row')
    await rowBtn(page, 'toolu_A').tap()
    min44(await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-earlier]'), 'show earlier steps')
    min44(await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-stop]'), 'stop in the row')
    min44(await box(page, '#content [data-agent-call="toolu_A"] [data-testid=agent-open]'), 'full screen')
    // the list: entries, and Stop apart from the open target
    await page.getByTestId('agents-chip').tap()
    const panel = page.getByTestId('agents-panel')
    await expect(panel).toHaveClass(/open/)
    await sleep(250)
    const entry = panel.locator('[data-agent="bg1"]')
    const open = (await entry.getByTestId('agent-entry-open').boundingBox())!
    const stop = (await entry.getByTestId('agent-stop').boundingBox())!
    min44({ w: open.width, h: open.height }, 'entry')
    min44({ w: stop.width, h: stop.height }, 'stop in the list')
    expect(open.x + open.width).toBeLessThanOrEqual(stop.x - 8 + 0.5)
    // the stop flow by taps: Stop → the confirmation (its buttons 44 px) → "Stopping…" → stopped
    await entry.getByTestId('agent-stop').tap()
    const dlg = page.getByRole('alertdialog')
    await expect(dlg).toBeVisible()
    await expect(dlg.getByTestId('agent-stop-cancel')).toBeFocused()
    for (const t of ['agent-stop-cancel', 'agent-stop-ok']) { const b = (await dlg.getByTestId(t).boundingBox())!; min44({ w: b.width, h: b.height }, t) }
    await dlg.getByTestId('agent-stop-ok').tap()
    await expect(entry.getByTestId('agent-stop')).toHaveText('Stopping…')
    expect(stub.requests.filter(r => r.op === 'stop-agent').map(r => [r.args.agent, r.args.from])).toEqual([['bg1', 'phone']])
    await expect(panel.locator('[data-agent="bg1"]').getByTestId('agent-status')).toHaveAttribute('data-status', 'stopped', { timeout: 2000 })
    await expect(panel.locator('[data-agent="bg1"]').getByTestId('agent-stop')).toHaveCount(0)
    // the sheet's back
    await panel.locator('[data-agent="a1"]').getByTestId('agent-entry-open').tap()
    min44(await box(page, '[data-testid=agent-view-back]'), 'back')
    min44(await box(page, '[data-testid=agent-view-bar] [data-testid=agent-stop]'), 'stop in the sheet')
  } finally { await stub.disconnect() }
})

// ---- 11.4 on the phone: "Changes" in the sheet's ⋯ opens the review with the agent's part listed apart; its file opens on its own screen
test('the phone review lists an agent\'s files under its own heading, reached from the sheet\'s ⋯ menu', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const m = messages({ turns: 2 })
  m.push(user('Delegate an edit'), asst('Delegating.', editCall('e3', '/w/src/main.ts', 'a\n', 'b\n'), agentCall('toolu_E', 'ed1', { description: 'edit one' })), asst('Done.'))
  await p.push(m, { meta: { ...META, workspace: '/w' } })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('ed1', 'toolu_E', [user('Edit'), asst('Editing.', editCall('ed1-e', '/w/src/one.ts', lines(4, 'one'), lines(4, 'one').replace('one 2\n', 'one two\n'))), asst('Edited.')], { description: 'edit one' })
  await ap.end('ed1')
  await page.goto(phoneUrl({ d } as any, SESSION))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.getByTestId('more-btn').tap()
  await page.getByTestId('more-agents').tap()
  await page.getByTestId('agents-panel').locator('[data-agent="ed1"]').getByTestId('agent-entry-open').tap()
  await page.getByTestId('agent-view-more').tap()
  await expect(page.getByTestId('agent-view-menu').getByTestId('agent-changes')).toHaveText('Changes · 1')
  await page.getByTestId('agent-view-menu').getByTestId('agent-changes').tap()
  const rv = page.getByTestId('review-view')
  await expect(rv).toBeVisible()
  await expect(page.getByTestId('agent-view')).toBeHidden()
  await expect(rv.getByTestId('rv-claude-head')).toHaveText('Claude · 1 file')
  const part = rv.locator('[data-agent-part="ed1"]')
  await expect(part.getByTestId('rv-agent-head')).toContainText('Explore: edit one · 1 file')
  await expect(part.getByTestId('rv-li')).toHaveCount(1)
  await expect(rv.getByTestId('rv-subagent')).toHaveCount(0)
  // the bar counts Claude's file and the agent's (live check bug 7)
  await expect(rv.getByTestId('rv-totals')).toContainText('2 files')
  await expect(rv.getByTestId('rv-viewed-count')).toContainText('0 of 2 viewed')
  await part.getByTestId('rv-li').tap()
  await expect(page.getByTestId('rvp-path')).toHaveText('src/one.ts')
  await expect(page.locator('[data-testid="rvp-file"] tr.dl', { hasText: 'one two' })).toBeVisible()
  await expect(page.getByTestId('rvp-pos')).toHaveText('1 / 1')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  // the part's "Show in conversation" closes the review and brings the agent's row into view, marked
  await page.getByTestId('rvp-back-list').tap()
  await part.getByTestId('rv-agent-show').tap()
  await expect(rv).toBeHidden()
  await expect(row(page, 'toolu_E')).toBeInViewport()
  await expect(row(page, 'toolu_E')).toHaveClass(/ag-jumped/)
})
