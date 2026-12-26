// Agents in the conversation (subagent-view groups 9 and 10): rows, inline steps, nesting, live updates, the agent view, the list,
// the running indicator and "Show call", against a scratch daemon fed through e2e/agent-stub.ts.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, tool, user } from './fixtures'
import { createBridgeStub } from './bridge-stub'
import { stubPlugin } from './plugin'
import { AgentPusher, agentCall, chain, foreground, grower, manySteps, resumed, statusOnly } from './agent-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { NOTICE_COMPLETED } from '../src/daemon/test-fixtures'
import { editCall, lines } from '../src/daemon/changes-fixtures'
import type { SessionMessage } from '../src/shared/messages'

let dirs: Dirs
let d: DaemonHandle
const SESSION = 'agents-1'
test.use({ viewport: { width: 1280, height: 800 } })
test.beforeEach(async () => { dirs = makeDirs(); d = await startDaemon(dirs) })
test.afterEach(async () => { await d.kill(); rmDirs(dirs) })

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const rows = (page: Page) => page.getByTestId('agent-call')
const row = (page: Page, call: string) => page.locator(`[data-agent-call="${call}"]`).first()
const rowBtn = (page: Page, call: string) => row(page, call).getByTestId('agent-row').first()

async function load(page: Page) {
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}
/** Requests to the agent routes (`a/<id>…`, `agents`) the page made. */
function agentRequests(page: Page): string[] {
  const out: string[] = []
  page.on('request', r => { const u = new URL(r.url()); if (/\/api\/s\/[^/]+\/(a\/|agents$)/.test(u.pathname)) out.push(u.pathname + u.search) })
  return out
}

// ---- 9.2
test('stub smoke: the daemon lists the pushed agents and serves a run back', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('delegating', agentCall('toolu_A', 'a1'))], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A')
  await load(page)
  const body = await page.evaluate(async s => {
    const list = await (await fetch(`/api/s/${s}/agents`, { headers: { 'x-mdp': '1' } })).json()
    const run = await (await fetch(`/api/s/${s}/a/a1/r/1`, { headers: { 'x-mdp': '1' } })).json()
    return { list, run }
  }, SESSION)
  expect(body.list.agents.map((a: any) => [a.id, a.status, a.turn])).toEqual([['a1', 'completed', 1]])
  expect(body.run.prompt).toContain('Find every usage')
  expect(body.run.items.map((i: any) => i.kind)).toEqual(["text", "tools", "text"])
})

// ---- 9.3
test('Read, Agent, Bash give a group, a row and a group; the row shows type, description, model and status', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', tool('r1', 'Read', { file_path: '/a' }, 'x'), agentCall('toolu_A', 'a1', { description: 'find usages' }), tool('b1', 'Bash', { command: 'ls' }, 'y')), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A')
  await load(page)
  const kinds = await page.locator('section.turn[data-n="1"] .turn-items').evaluate(el => [...el.children].map(c => c.getAttribute('data-testid') ?? c.className))
  expect(kinds.filter(k => k === 'tool-group' || k === 'agent-call')).toEqual(['tool-group', 'agent-call', 'tool-group'])
  await expect(page.getByTestId('tool-group').first()).toContainText('1 tool call: Read')
  await expect(page.getByTestId('tool-group').nth(1)).toContainText('1 tool call: Bash')
  const r = row(page, 'toolu_A')
  await expect(r.getByTestId('agent-type')).toHaveText('Explore')
  await expect(r.getByTestId('agent-desc')).toHaveText('find usages')
  await expect(r).toContainText('Haiku 5.5')
  await expect(r.getByTestId('agent-status')).toHaveAttribute('data-status', 'done')
  await expect(r.getByTestId('agent-time')).toHaveText('2m 03s')
  await expect(rowBtn(page, 'toolu_A')).toHaveAttribute('aria-expanded', 'false')
  await expect(rowBtn(page, 'toolu_A')).toHaveAttribute('aria-label', 'Agent Explore, find usages, done, 2 minutes 3 seconds')
})

test('a running row\'s time advances; a background agent whose call returned shows running; a stopped one shows stopped', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1'), agentCall('toolu_B', 'a2', { description: 'bg' }, 'Async agent launched'), { ...agentCall('toolu_C', 'a3'), text: '[Request interrupted by user for tool use]', isError: true as const })], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('t'), asst('working')])
  await ap.start('a2', 'toolu_B', [user('t'), asst('working')], { background: true, description: 'bg' })
  await ap.start('a3', 'toolu_C', [user('t'), asst('working')])
  await ap.end('a3', [], { status: 'stopped', durationMs: 4000 })
  await load(page)
  const t1 = await row(page, 'toolu_A').getByTestId('agent-time').textContent()
  await expect.poll(async () => row(page, 'toolu_A').getByTestId('agent-time').textContent(), { timeout: 3000 }).not.toBe(t1)
  await expect(row(page, 'toolu_A').getByTestId('agent-status')).toHaveAttribute('data-status', 'running')
  await expect(row(page, 'toolu_B').getByTestId('agent-status')).toHaveAttribute('data-status', 'running')
  await expect(row(page, 'toolu_B').getByTestId('agent-mark')).toHaveText('background')
  await expect(row(page, 'toolu_C').getByTestId('agent-status')).toHaveAttribute('data-status', 'stopped')
})

test('`e` opens the groups and leaves the row closed, with no run request', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', tool('r1', 'Read', { file_path: '/a' }, 'x'), agentCall('toolu_A', 'a1'), tool('b1', 'Bash', { command: 'ls' }, 'y')), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A')
  const reqs = agentRequests(page)
  await load(page)
  // the row asks for its summary once when it renders before the agent table arrives: only what follows `e` counts
  await sleep(500)
  expect(reqs.filter(r => /\/r\//.test(r))).toEqual([])
  reqs.length = 0
  await page.keyboard.press('e')
  await expect(page.getByTestId('tool-group').first()).toHaveAttribute('open', '')
  await expect(page.getByTestId('tool-group').nth(1)).toHaveAttribute('open', '')
  await expect(rowBtn(page, 'toolu_A')).toHaveAttribute('aria-expanded', 'false')
  await sleep(300)
  expect(reqs.filter(r => /\/a\//.test(r))).toEqual([])
})

test('a daemon without index.agents shows the Agent call as a plain tool call', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1')), asst('ok')], { meta: META })
  await page.route('**/api/s/*/index', async route => {
    const r = await route.fetch()
    const j = await r.json()
    delete j.agents
    await route.fulfill({ response: r, json: j })
  })
  await page.route('**/api/s/*/events*', route => route.abort())
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('tool-group')).toContainText('1 tool call: Agent')
  await expect(rows(page)).toHaveCount(0)
  await expect(page.getByTestId('agents-btn')).toHaveCount(0)
})

// ---- 9.4
test('opening a finished agent shows the task, a three-call group and the reply; a nested Bash call\'s output loads', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1')), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A')
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  const body = row(page, 'toolu_A').getByTestId('agent-body')
  await expect(body.getByTestId('agent-task')).toContainText('Find every usage of the old API')
  await expect(body.getByTestId('tool-group')).toContainText('3 tool calls: Read, Grep, Bash')
  await expect(body.locator('.assistant-msg').last()).toContainText('Found 14 usages (a1).')
  await body.getByTestId('tool-group').locator('summary').first().click()
  await body.locator('[data-call="a1-b"] > summary').click()
  await expect(body.locator('[data-call="a1-b"]').getByTestId('call-output')).toContainText('nested-output')
  await expect(rowBtn(page, 'toolu_A')).toHaveAttribute('aria-expanded', 'true')
})

test('a 200-item run shows 40 with the control; "show earlier" keeps the row at the top within 2 px', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1')), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('Long task'), ...manySteps(200)])
  await ap.end('a1')
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  const body = row(page, 'toolu_A').getByTestId('agent-body')
  await expect(body.locator('.ag-steps > .assistant-msg')).toHaveCount(40)
  await expect(body.locator('.ag-steps .assistant-msg').first()).toContainText('Long step 161.')
  const earlier = body.getByTestId('agent-earlier')
  await expect(earlier).toHaveText('Show 40 earlier steps')
  // bring the control near the top of the screen, as a reader scrolling up to it would
  await page.keyboard.press('f') // the reader stops following
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  await page.mouse.move(640, 400)
  for (let i = 0; i < 3; i++) { // the steps' Markdown may still be rendering: settle near the top
    await page.mouse.wheel(0, await earlier.evaluate(el => el.getBoundingClientRect().top - 160))
    await sleep(300)
  }
  await expect(page.getByTestId('follow-btn')).not.toHaveClass(/active/)
  const marker = body.locator('.ag-steps .assistant-msg').first()
  const before = (await marker.boundingBox())!.y
  await earlier.click()
  await expect(body.locator('.ag-steps > .assistant-msg')).toHaveCount(80)
  await sleep(600)
  const after = (await page.locator('.assistant-msg', { hasText: 'Long step 161.' }).boundingBox())!.y
  expect(Math.abs(after - before)).toBeLessThan(2)
})

test('a resumed agent shows two run headers with the second open', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1'), { ...tool('toolu_S', 'SendMessage', { to: 'a1' }, 'sent'), agentId: 'a1' }), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await resumed(ap, 'a1', 'toolu_A')
  await load(page)
  await expect(row(page, 'toolu_S').locator('.ag-kind')).toHaveText('Message to')
  await expect(row(page, 'toolu_S').getByTestId('agent-status')).toHaveAttribute('data-status', 'running')
  await rowBtn(page, 'toolu_A').click()
  const heads = row(page, 'toolu_A').getByTestId('agent-run-head')
  await expect(heads).toHaveCount(2)
  await expect(heads.nth(0)).toHaveAttribute('aria-expanded', 'false')
  await expect(heads.nth(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(heads.nth(1)).toContainText('Run 2')
  await expect(row(page, 'toolu_A').getByTestId('agent-run')).toContainText('Second run reply.')
  await expect(row(page, 'toolu_A').getByTestId('agent-run')).not.toContainText('First reply.')
})

test('closing and reopening a sealed agent makes no request', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1')), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A')
  const reqs = agentRequests(page)
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  await expect(row(page, 'toolu_A').getByTestId('agent-task')).toBeVisible()
  const n = reqs.length
  expect(reqs.some(r => /\/a\/a1\/r\/1\?rev=/.test(r))).toBe(true)
  await rowBtn(page, 'toolu_A').click()
  await expect(row(page, 'toolu_A').getByTestId('agent-body')).toHaveCount(0)
  await rowBtn(page, 'toolu_A').click()
  await expect(row(page, 'toolu_A').getByTestId('agent-task')).toBeVisible()
  await sleep(300)
  expect(reqs.length).toBe(n)
})

test('scrolling the turn out of the rendered range and back keeps the agent and its nested call open', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const msgs = [user('go'), asst('', agentCall('toolu_A', 'a1')), asst('ok')]
  for (let i = 2; i <= 30; i++) msgs.push(user(`question ${i}`), asst(`Answer ${i}.\n\n` + 'Filler paragraph. '.repeat(80)))
  await p.push(msgs, { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A')
  await page.goto(d.url(SESSION, '#turn-1'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await rowBtn(page, 'toolu_A').click()
  const body = row(page, 'toolu_A').getByTestId('agent-body')
  await body.getByTestId('tool-group').locator('summary').first().click()
  await body.locator('[data-call="a1-b"] > summary').click()
  await expect(body.locator('[data-call="a1-b"]').getByTestId('call-output')).toContainText('nested-output')
  await page.keyboard.press('G')
  await expect(page.locator('section.turn[data-n="1"]')).toHaveAttribute('data-mounted', 'false', { timeout: 5000 })
  await page.keyboard.press('g')
  await expect(page.locator('section.turn[data-n="1"]')).toHaveAttribute('data-mounted', 'true')
  await expect(rowBtn(page, 'toolu_A')).toHaveAttribute('aria-expanded', 'true')
  await expect(row(page, 'toolu_A').locator('[data-call="a1-b"]')).toHaveAttribute('open', '')
  await expect(row(page, 'toolu_A').locator('[data-call="a1-b"]').getByTestId('call-output')).toContainText('nested-output')
})

// ---- 9.5
test('a chain of three: two levels nest with the left rules, the third opens the view, and the conversation holds no third block', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1', { description: 'outer work' })), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await chain(ap, ['a1', 'a2', 'a3'], 'toolu_A')
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  await rowBtn(page, 'a1-call').click()
  await expect(row(page, 'a1-call').getByTestId('agent-body')).toBeVisible()
  const rule = await row(page, 'a1-call').getByTestId('agent-body').evaluate(el => getComputedStyle(el).borderLeftWidth)
  expect(rule).toBe('2px')
  const deep = row(page, 'a2-call')
  await expect(deep.getByTestId('agent-row')).not.toHaveAttribute('aria-expanded', /.*/)
  await expect(deep.locator('.ag-caret')).toHaveText('›')
  await deep.getByTestId('agent-row').click()
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await expect(page.getByTestId('agent-view-title')).toContainText('inner work')
  await expect(page.getByTestId('agent-view')).toContainText('Inner reply text.')
  expect(await page.locator('#content .ag-body .ag-body .ag-body').count()).toBe(0)
})

// ---- 9.6
/** Three earlier turns of long text, then a live turn whose Agent call runs `a1` (a grower). */
async function liveSession() {
  const p = new Pusher(d, SESSION)
  const msgs = []
  for (let t = 1; t <= 3; t++) msgs.push(user(`Prompt ${t}`), asst(Array.from({ length: 6 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
  msgs.push(user('Delegate'), asst('', { ...tool('toolu_A', 'Agent', { description: 'watch the build' }), agentId: 'a1' }))
  await p.push(msgs, { meta: META })
  const ap = new AgentPusher(d, SESSION)
  const g = grower(ap, 'a1', 'toolu_A', { description: 'watch the build' })
  await g.start()
  await g.step()
  return { p, ap, g }
}

test('live steps: an opened nested output survives three pushes, new steps show within 2 s, the pill stays at 0', async ({ page }) => {
  const { g } = await liveSession()
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  const body = row(page, 'toolu_A').getByTestId('agent-body')
  await body.getByTestId('tool-group').first().locator('summary').click()
  await body.locator('[data-call="a1-s1"] > summary').click()
  const out = body.locator('[data-call="a1-s1"]').getByTestId('call-output')
  await expect(out).toContainText('out 1')
  const handle = await out.elementHandle()
  await page.keyboard.press('f') // follow off: news would count in the pill
  for (let i = 2; i <= 4; i++) {
    await g.step()
    await expect(body.locator('.assistant-msg', { hasText: `Step ${i} text.` })).toBeVisible({ timeout: 2000 })
  }
  expect(await handle!.evaluate(el => el.isConnected)).toBe(true)
  await expect(page.getByTestId('new-pill')).not.toHaveClass(/shown/)
})

test('live steps keep the reader\'s place: follow off holds the top paragraph within 2 px; follow on keeps the end in view', async ({ page }) => {
  const { g } = await liveSession()
  await load(page)
  await rowBtn(page, 'toolu_A').evaluate(el => (el as HTMLElement).click()) // (Playwright's click may scroll the page first)
  await expect(row(page, 'toolu_A').getByTestId('agent-task')).toBeVisible()
  await expect(page.getByTestId('follow-btn')).toHaveClass(/active/)
  // follow on: the end stays in view
  for (let i = 0; i < 3; i++) {
    await g.step()
    await sleep(400)
    expect(await page.evaluate(() => document.querySelector('.end-sentinel')!.getBoundingClientRect().top <= innerHeight + 1)).toBe(true)
  }
  // follow off, reading a paragraph just above the agent
  await page.mouse.wheel(0, -500)
  await sleep(400)
  const topPara = await page.evaluate(() => {
    const ps = [...document.querySelectorAll('#content .assistant-msg p')] as HTMLElement[]
    const p = ps.find(x => x.getBoundingClientRect().top > 120)!
    p.dataset.probe = '1'
    return p.getBoundingClientRect().top
  })
  for (let i = 0; i < 5; i++) {
    await g.step()
    await sleep(350)
    const now = await page.evaluate(() => document.querySelector<HTMLElement>('[data-probe]')!.getBoundingClientRect().top)
    expect(Math.abs(now - topPara)).toBeLessThan(2)
  }
})

test('after an offline period the row and the open steps match the daemon', async ({ page, context }) => {
  const { g, ap } = await liveSession()
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  await expect(row(page, 'toolu_A').locator('.assistant-msg', { hasText: 'Step 1 text.' })).toBeVisible()
  await context.setOffline(true)
  await sleep(500)
  await g.step()
  await g.step()
  await ap.end('a1', [asst('All steps done.')])
  await context.setOffline(false)
  await expect(row(page, 'toolu_A').getByTestId('agent-status')).toHaveAttribute('data-status', 'done', { timeout: 10000 })
  await expect(row(page, 'toolu_A').locator('.assistant-msg', { hasText: 'All steps done.' })).toBeVisible({ timeout: 5000 })
  await expect(row(page, 'toolu_A').locator('.assistant-msg', { hasText: 'Step 3 text.' })).toBeVisible()
})

// ---- 10.1
test('agent view: open from a row and close returns to the same scrollY; the browser\'s Back closes it', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const msgs = [user('go'), asst('', agentCall('toolu_A', 'a1')), asst('ok')]
  for (let i = 2; i <= 8; i++) msgs.push(user(`q ${i}`), asst('Filler paragraph. '.repeat(120)))
  await p.push(msgs, { meta: META })
  await foreground(new AgentPusher(d, SESSION), 'a1', 'toolu_A')
  await page.goto(d.url(SESSION, '#turn-1'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await rowBtn(page, 'toolu_A').click()
  await page.mouse.wheel(0, 120)
  await sleep(300)
  const y = await page.evaluate(() => scrollY)
  // a click in the page (Playwright's own click would scroll the button out from under the sticky prompt bar first)
  await row(page, 'toolu_A').getByTestId('agent-open').evaluate(el => (el as HTMLElement).click())
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await expect(page.getByTestId('agent-view-title')).toBeFocused()
  await expect(page.getByTestId('agent-view')).toContainText('Found 14 usages (a1).')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('agent-view')).toBeHidden()
  expect(await page.evaluate(() => scrollY)).toBe(y)
  await expect(row(page, 'toolu_A').getByTestId('agent-open')).toBeFocused()
  await row(page, 'toolu_A').getByTestId('agent-open').evaluate(el => (el as HTMLElement).click())
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await page.goBack()
  await expect(page.getByTestId('agent-view')).toBeHidden()
  expect(await page.evaluate(() => scrollY)).toBe(y)
})

test('agent view: a nested agent and back restores the parent\'s scroll', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1', { description: 'outer work' })), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('Outer task'), ...manySteps(30, 'Outer step'), asst('Delegating.', agentCall('a1-call', 'a2', { description: 'middle work' }, 'middle done')), ...manySteps(10, 'After')], { description: 'outer work' })
  await ap.start('a2', 'a1-call', [user('Middle task'), asst('Middle reply.')], { description: 'middle work', parent: 'a1' })
  await ap.end('a2'); await ap.end('a1')
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  await row(page, 'toolu_A').getByTestId('agent-open').click()
  const view = page.getByTestId('agent-view')
  await expect(view.locator('[data-agent-call="a1-call"]')).toBeVisible()
  await view.locator('[data-agent-call="a1-call"]').getByTestId('agent-row').click()
  await expect(view.locator('[data-agent-call="a1-call"]').getByTestId('agent-open')).toBeVisible()
  await view.locator('[data-agent-call="a1-call"]').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await sleep(300)
  const top = await view.evaluate(el => el.scrollTop)
  expect(top).toBeGreaterThan(100)
  await view.locator('[data-agent-call="a1-call"]').getByTestId('agent-open').evaluate(el => (el as HTMLElement).click())
  await expect(page.getByTestId('agent-view-title')).toContainText('middle work')
  await expect(page.getByTestId('agent-view-back')).toContainText('outer work')
  await page.getByTestId('agent-view-back').click()
  await expect(page.getByTestId('agent-view-title')).toContainText('outer work')
  await expect.poll(() => view.evaluate(el => el.scrollTop)).toBe(top)
  await page.keyboard.press('Escape')
  await expect(view).toBeHidden()
})

test('agent view: scrolled up, new steps do not move it and "Latest" returns to the end', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', { ...tool('toolu_A', 'Agent', { description: 'long' }), agentId: 'a1' })], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('Task'), ...manySteps(39)], { description: 'long' })
  const g = { i: 0, step: () => { g.i++; return ap.push('a1', [asst(`Fresh step ${g.i}.`)]) } }
  await load(page)
  await rowBtn(page, 'toolu_A').click()
  await row(page, 'toolu_A').getByTestId('agent-open').click()
  const view = page.getByTestId('agent-view')
  await expect(view).toContainText('Long step 39.')
  // a running agent opens at its end and follows it
  await g.step()
  await expect(view).toContainText('Fresh step 1.')
  await expect.poll(() => view.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(41)
  await view.hover()
  await page.mouse.wheel(0, -600)
  await sleep(300)
  const st = await view.evaluate(el => el.scrollTop)
  await g.step()
  await expect(view).toContainText('Fresh step 2.')
  await sleep(300)
  expect(Math.abs(await view.evaluate(el => el.scrollTop) - st)).toBeLessThan(2)
  await page.getByTestId('agent-view-latest').click()
  await expect.poll(() => view.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(2)
  await g.step()
  await expect(view).toContainText('Fresh step 3.')
  await expect.poll(() => view.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(41)
})

// ---- 10.2
test('agents list: running then finished, nested under the parent, status-only without a button; pinning the files panel closes it', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_T', 'tm'), agentCall('toolu_P', 'pane@session-1'), ...[1, 2, 3, 4, 5].map(i => agentCall(`toolu_F${i}`, `f${i}`)), agentCall('toolu_B', 'bg'), agentCall('toolu_A', 'a1')), asst('ok')], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  const t0 = Date.now() - 60_000
  await ap.start('tm', 'toolu_T', [user('t'), asst('hi')], { kind: 'teammate', type: 'teammate', name: 'helper', status: 'idle', startedAt: t0, description: 'teammate' })
  await statusOnly(ap, 'pane@session-1', 'toolu_P', { startedAt: t0 + 1, status: 'running' })
  for (const i of [1, 2, 3, 4, 5]) await foreground(ap, `f${i}`, `toolu_F${i}`, { startedAt: t0 + 10 + i, description: `finished ${i}` })
  await ap.start('bg', 'toolu_B', [user('t'), asst('w')], { background: true, startedAt: t0 + 100, description: 'background audit' })
  await chain(ap, ['a1', 'a2', 'a3'], 'toolu_A')
  await load(page)
  await expect(page.getByTestId('agents-btn')).toContainText('11')
  await page.getByTestId('agents-btn').click()
  const panel = page.getByTestId('agents-panel')
  await expect(panel).toBeVisible()
  const running = panel.getByTestId('agents-running-group').locator(':scope > ul > li > [data-testid=agent-entry]')
  await expect(running).toHaveCount(3)
  expect(await running.evaluateAll(es => es.map(e => (e as HTMLElement).dataset.agent))).toEqual(['bg', 'pane@session-1', 'tm'])
  const finished = panel.getByTestId('agents-finished-group')
  await expect(finished.locator(':scope > ul > li > [data-testid=agent-entry]')).toHaveCount(6) // five and the outer of the chain
  // the chain: a2 and a3 under a1, a3 naming its parent
  const a1 = finished.locator('li', { has: page.locator('[data-agent="a1"]') }).first()
  await expect(a1.locator('ul.ag-nested [data-agent="a2"]')).toHaveCount(1)
  await expect(a1.locator('ul.ag-nested [data-agent="a3"]')).toContainText('in middle work')
  // status-only: its note and no button
  const pane = panel.locator('[data-agent="pane@session-1"]')
  await expect(pane.getByTestId('agent-entry-note')).toHaveText('Steps are not recorded for this agent.')
  await expect(pane.locator('button')).toHaveCount(0)
  // finished entries: final statuses, nothing to stop
  await expect(finished.locator('[data-agent="f1"] [data-testid=agent-status]')).toHaveAttribute('data-status', 'done')
  await expect(panel.getByTestId('agent-stop')).toHaveCount(0)
  // an entry opens the view
  await panel.locator('[data-agent="bg"]').getByTestId('agent-entry-open').click()
  await expect(page.getByTestId('agent-view-title')).toContainText('background audit')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('agent-view')).toBeHidden()
  // pinning the files panel closes the agents list
  await page.keyboard.press('F')
  await expect(panel).not.toHaveClass(/open/)
})

test('the open list leaves the rows whole and the turn counter clear of it; closing it gives the column back', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const msgs = []
  for (let t = 1; t <= 6; t++) {
    msgs.push(user(`Prompt ${t}`))
    if (t === 5) msgs.push(asst('Delegating.', agentCall('toolu_A', 'a1', { description: 'a long description of what this agent was asked to do' })))
    msgs.push(asst(Array.from({ length: 5 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
  }
  await p.push(msgs, { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await foreground(ap, 'a1', 'toolu_A', { description: 'a long description of what this agent was asked to do' })
  for (const w of [1280, 1600]) {
    await page.setViewportSize({ width: w, height: 800 })
    await load(page)
    const before = (await page.locator('#content').boundingBox())!
    await page.keyboard.press('A')
    const panel = page.getByTestId('agents-panel')
    await expect(panel).toHaveClass(/open/)
    await page.mouse.move(300, 400)
    await page.mouse.wheel(0, -400) // the turn counter shows while scrolling
    await sleep(300)
    const pb = (await panel.boundingBox())!
    const r = row(page, 'toolu_A')
    await r.scrollIntoViewIfNeeded()
    for (const part of [r, r.getByTestId('agent-status'), r.locator('.ag-model')]) {
      const b = (await part.boundingBox())!
      expect(b.x + b.width, `${w}px: right edge left of the panel`).toBeLessThanOrEqual(pb.x + 1)
    }
    const tc = (await page.getByTestId('turn-counter').boundingBox())!
    expect(tc.x + tc.width, `${w}px: the turn counter is left of the panel`).toBeLessThanOrEqual(pb.x)
    await page.keyboard.press('A')
    await expect(panel).not.toHaveClass(/open/)
    await expect.poll(async () => Math.round((await page.locator('#content').boundingBox())!.width)).toBe(Math.round(before.width))
  }
})

// ---- 10.3
test('chip: a background agent alone shows it with no "Working…", and it goes within 2 s of the end', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_B', 'bg', { description: 'bg' }, 'Async agent launched')), asst('Started it.')], { meta: META, ended: true })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('bg', 'toolu_B', [user('t'), asst('w')], { background: true, description: 'bg' })
  await load(page)
  await expect(page.getByTestId('agents-chip')).toBeVisible()
  await expect(page.getByTestId('agents-chip')).toHaveText('1 agent running')
  await expect(page.getByTestId('working')).toHaveCount(0)
  await page.getByTestId('agents-chip').click()
  await expect(page.getByTestId('agents-panel')).toHaveClass(/open/)
  await ap.end('bg')
  await expect(page.getByTestId('agents-chip')).toHaveCount(0, { timeout: 2000 })
})

test('chip: with an ask open, a long composer draft and the pill showing, the pill, banner, turn counter and composer do not intersect, and the chip is in the composer', async ({ page }) => {
  // a daemon with a stand-in bridge behind it, so the composer shows
  await d.kill()
  const stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
  try {
    const p = new Pusher(d, SESSION)
    const msgs = []
    for (let t = 1; t <= 4; t++) msgs.push(user(`Prompt ${t}`), asst(Array.from({ length: 6 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
    msgs.push(user('Delegate'), asst('', agentCall('toolu_B', 'bg', { description: 'bg' }, 'Async agent launched')))
    await p.push(msgs, { meta: META })
    stubPlugin(stub, SESSION)
    await new AgentPusher(d, SESSION).start('bg', 'toolu_B', [user('t'), asst('w')], { background: true, description: 'bg' })
    await load(page)
    await expect(page.getByTestId('agents-chip')).toBeVisible()
    await page.getByTestId('composer-input').fill(Array.from({ length: 8 }, (_, i) => `draft line ${i + 1}`).join('\n'))
    await socketPost(path.join(d.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true })
    await expect(page.getByTestId('ask-banner')).toBeVisible()
    await page.mouse.move(640, 300)
    await page.mouse.wheel(0, -900)
    await sleep(300)
    await p.append([asst('More output while reading above.')])
    await expect(page.getByTestId('new-pill')).toHaveClass(/shown/)
    await sleep(300)
    const boxes = await page.evaluate(() => Object.fromEntries(['new-pill', 'ask-banner', 'turn-counter', 'composer'].map(t => {
      const el = document.querySelector(t === 'composer' ? '.composer' : `[data-testid="${t}"]`)!
      const r = el.getBoundingClientRect()
      return [t, { x: r.left, y: r.top, r: r.right, b: r.bottom }]
    })))
    await expect(page.getByTestId('composer').getByTestId('agents-chip')).toBeVisible()
    const names = Object.keys(boxes)
    for (const a of names) for (const b of names) {
      if (a >= b) continue
      const A = boxes[a]!, B = boxes[b]!
      const overlap = A.x < B.r - 1 && B.x < A.r - 1 && A.y < B.b - 1 && B.y < A.b - 1 // a sub-pixel seam between docked bars is not an overlap
      expect(overlap, `${a} and ${b} overlap: ${JSON.stringify([A, B])}`).toBe(false)
    }
  } finally { await stub.dispose() }
})

// ---- 10.4
test('Show call: from turn 12 to an agent of turn 4, the row in view and marked; a nested agent shows its outermost row opened', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const msgs = []
  for (let t = 1; t <= 12; t++) {
    msgs.push(user(`Prompt ${t}`))
    if (t === 4) msgs.push(asst('Delegating.', agentCall('toolu_A', 'a1', { description: 'audit' }), agentCall('toolu_C', 'c1', { description: 'outer work' })))
    msgs.push(asst(Array.from({ length: t === 12 ? 14 : 5 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
  }
  await p.push(msgs, { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('t'), asst('w')], { background: true, description: 'audit' })
  await chain(ap, ['c1', 'c2', 'c3'], 'toolu_C')
  await load(page)
  await expect.poll(() => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))).toBe(12)
  await page.keyboard.press('A')
  await page.getByTestId('agents-panel').locator('[data-agent="a1"]').getByTestId('agent-show-call').click()
  await expect(row(page, 'toolu_A')).toBeInViewport()
  await expect(row(page, 'toolu_A')).toHaveClass(/ag-jumped/)
  await page.getByTestId('agents-panel').locator('[data-agent="c3"]').getByTestId('agent-show-call').click()
  await expect(row(page, 'toolu_C')).toBeInViewport()
  await expect(rowBtn(page, 'toolu_C')).toHaveAttribute('aria-expanded', 'true')
  await expect(rowBtn(page, 'c1-call')).toHaveAttribute('aria-expanded', 'true')
})

/** A background parent woken by its child's notification: run 1 holds the nested Agent call, run 2 is the wake. It lived 29 s, its last run 3 s. */
async function wokenParent(page: Page) {
  const p = new Pusher(d, SESSION)
  const msgs = []
  for (let t = 1; t <= 8; t++) {
    msgs.push(user(`Prompt ${t}`))
    if (t === 3) msgs.push(asst('Delegating.', agentCall('toolu_P', 'p1', { description: 'outer agent' }, 'Async agent launched')))
    msgs.push(asst(Array.from({ length: t === 8 ? 14 : 5 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
  }
  await p.push(msgs, { meta: META })
  const ap = new AgentPusher(d, SESSION)
  const t0 = Date.now() - 60_000
  await ap.start('p1', 'toolu_P', [user('Outer task'), asst('Delegating.', agentCall('p1-call', 'c1', { description: 'inner agent' }, 'Async agent launched'))],
    { background: true, description: 'outer agent', startedAt: t0 })
  await ap.start('c1', 'p1-call', [user('Inner task'), asst('Inner reply text.')], { background: true, description: 'inner agent', parent: 'p1', type: 'general-purpose', startedAt: t0 + 1000 })
  await ap.end('c1', [], { durationMs: 27_000 })
  await ap.end('p1', [], { durationMs: 2000, endedAt: t0 + 2000 })
  await ap.push('p1', [user('Agent "inner agent" finished'), asst('Both done.')], { info: { status: 'running', endedAt: null, runStartedAt: t0 + 26_000 } })
  await ap.end('p1', [], { durationMs: 3000, endedAt: t0 + 29_064 })
  await load(page)
}

test('a parent woken by its child shows how long it lived; Show call on the child opens the parent\'s earlier run and marks the child\'s row', async ({ page }) => {
  await wokenParent(page)
  // bug 5: the row, the list entry and the accessible name say 29 s (end − start), not the last run's 3 s
  await expect(row(page, 'toolu_P').getByTestId('agent-time')).toHaveText('29s')
  await expect(rowBtn(page, 'toolu_P')).toHaveAttribute('aria-label', /done, 29 seconds$/)
  await page.keyboard.press('A')
  const panel = page.getByTestId('agents-panel')
  await expect(panel.locator('[data-agent="p1"] [data-testid=agent-time]').first()).toHaveText('29s')
  // bug 6: from turn 8, Show call on the nested agent opens the outer row and run 1 (closed by default), and marks the nested row in view
  await expect.poll(() => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))).toBe(8)
  await panel.locator('[data-agent="c1"]').getByTestId('agent-show-call').click()
  await expect(rowBtn(page, 'toolu_P')).toHaveAttribute('aria-expanded', 'true')
  const heads = row(page, 'toolu_P').getByTestId('agent-run-head')
  await expect(heads).toHaveCount(2)
  await expect(heads.nth(0)).toHaveAttribute('aria-expanded', 'true')
  await expect(row(page, 'p1-call')).toBeVisible()
  await expect(row(page, 'p1-call')).toHaveClass(/ag-jumped/)
  await expect(row(page, 'p1-call')).toBeInViewport()
})

// ---- 11.1 Stop
const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/sv-ui2'
const stopReqs = (stub: ControlStub, agent?: string) => stub.requests.filter(r => r.op === 'stop-agent' && (!agent || r.args.agent === agent))

/** One turn with a foreground agent (and a nested one in its run), a background one, a finished one and three more running ones. */
async function stopSession(page: Page) {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('Delegating.',
    agentCall('toolu_A', 'a1', { description: 'find usages' }), agentCall('toolu_B', 'bg1', { description: 'background audit' }, 'Async agent launched'),
    agentCall('toolu_F', 'f1', { description: 'finished one' }), agentCall('toolu_X', 'x1', { description: 'ends first' }),
    agentCall('toolu_D', 'd1', { description: 'double' }), agentCall('toolu_S', 's1', { description: 'slow answer' }))], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('Find every usage'), asst('Delegating.', agentCall('a1-n', 'n1', { description: 'nested work' }))])
  await ap.start('n1', 'a1-n', [user('Nested task'), asst('Working.')], { description: 'nested work', parent: 'a1', type: 'general-purpose' })
  await ap.start('bg1', 'toolu_B', [user('Audit'), asst('Auditing.')], { background: true, description: 'background audit' })
  await foreground(ap, 'f1', 'toolu_F', { description: 'finished one' })
  for (const [id, call, desc] of [['x1', 'toolu_X', 'ends first'], ['d1', 'toolu_D', 'double'], ['s1', 'toolu_S', 'slow answer']] as const) {
    await ap.start(id, call, [user('t'), asst('w')], { description: desc })
  }
  const stub = createControlStub(d, SESSION)
  await stub.connect()
  await load(page)
  return { ap, stub }
}

test('Stop: the texts by case, Esc cancels with the focus back, confirm reads "Stopping…" then stopped; 503, not-running and one request per double click', async ({ page }) => {
  const { ap, stub } = await stopSession(page)
  try {
    await rowBtn(page, 'toolu_A').click()
    const stopA = row(page, 'toolu_A').getByTestId('agent-actions').first().getByTestId('agent-stop')
    await expect(stopA).toHaveText('Stop')
    // a finished agent has none
    await rowBtn(page, 'toolu_F').click()
    await expect(row(page, 'toolu_F').getByTestId('agent-stop')).toHaveCount(0)
    // the foreground text names Claude seeing the call as interrupted; Esc cancels with no request and the focus back on Stop
    await stopA.click()
    const dlg = page.getByRole('alertdialog')
    await expect(dlg).toBeVisible()
    await expect(dlg.getByTestId('agent-stop-who')).toHaveText('Explore · find usages')
    await expect(dlg.getByTestId('agent-stop-text')).toContainText('Claude sees the Agent call as interrupted and may ask you what to do next')
    await expect(dlg.getByTestId('agent-stop-cancel')).toBeFocused()
    await page.screenshot({ path: `${SHOTS}/stop-confirmation.png` })
    await page.keyboard.press('Escape')
    await expect(dlg).toHaveCount(0)
    await expect(stopA).toBeFocused()
    expect(stopReqs(stub)).toEqual([])
    // the nested text names the parent
    await rowBtn(page, 'a1-n').click()
    await row(page, 'a1-n').getByTestId('agent-stop').click()
    await expect(dlg.getByTestId('agent-stop-text')).toContainText('The agent that started it, “find usages”, sees its call as interrupted')
    await dlg.getByTestId('agent-stop-cancel').click()
    // the background text
    await row(page, 'toolu_B').getByTestId('agent-row').click()
    await row(page, 'toolu_B').getByTestId('agent-stop').click()
    await expect(dlg.getByTestId('agent-stop-text')).toContainText('Claude is told that it was stopped')
    await page.keyboard.press('Escape')
    expect(stopReqs(stub)).toEqual([])

    // confirm → "Stopping…" → the row reads stopped and Stop is gone
    let release!: () => void
    const held = new Promise<void>(r => { release = r })
    stub.handle(async r => {
      if (r.op !== 'stop-agent' || r.args.agent !== 'a1') return undefined
      await held
      await ap.end('a1', [], { status: 'stopped', durationMs: 9000 })
      return { ok: true, result: 'stopped' }
    })
    await stopA.click()
    await dlg.getByTestId('agent-stop-ok').click()
    await expect(stopA).toHaveText('Stopping…')
    await expect(stopA).toBeDisabled()
    expect(stopReqs(stub, 'a1')).toHaveLength(1)
    expect(stopReqs(stub, 'a1')[0]!.args.from).toBe('desktop')
    const t0 = Date.now()
    release()
    await expect(row(page, 'toolu_A').getByTestId('agent-status').first()).toHaveAttribute('data-status', 'stopped', { timeout: 2000 })
    expect(Date.now() - t0).toBeLessThan(2000)
    await expect(row(page, 'toolu_A').getByTestId('agent-actions').first().getByTestId('agent-stop')).toHaveCount(0)
    stub.handle(undefined)

    // a 503: nothing was stopped, with "Try again"
    stub.failNext('unavailable', 'the session cannot be controlled right now', 'stop-agent')
    const stopB = row(page, 'toolu_B').getByTestId('agent-stop')
    await stopB.click()
    await dlg.getByTestId('agent-stop-ok').click()
    const noteB = row(page, 'toolu_B').getByTestId('agent-stop-note')
    await expect(noteB).toContainText('Claude Code is not reachable: nothing was stopped.')
    await expect(noteB.getByTestId('agent-stop-retry')).toHaveText('Try again')
    await expect(stopB).toHaveText('Stop')
    await noteB.getByTestId('agent-stop-retry').click()
    await expect.poll(() => stopReqs(stub, 'bg1').length).toBe(2)

    // not-running: "It had already finished."
    stub.handle(r => (r.op === 'stop-agent' && r.args.agent === 'x1' ? { ok: true, result: 'not-running' } : undefined))
    await rowBtn(page, 'toolu_X').click()
    await row(page, 'toolu_X').getByTestId('agent-stop').click()
    await dlg.getByTestId('agent-stop-ok').click()
    await expect(row(page, 'toolu_X').getByTestId('agent-stop-note')).toHaveText('It had already finished.')
    await ap.end('x1')
    await expect(row(page, 'toolu_X').getByTestId('agent-status').first()).toHaveAttribute('data-status', 'done')
    stub.handle(undefined)

    // a double click sends one request (on Stop, then on the confirmation's button)
    await rowBtn(page, 'toolu_D').click()
    await row(page, 'toolu_D').getByTestId('agent-stop').dblclick()
    await expect(dlg).toHaveCount(1)
    await dlg.getByTestId('agent-stop-ok').dblclick()
    await sleep(500)
    expect(stopReqs(stub, 'd1')).toHaveLength(1)

    // no Stop with the control stream closed
    await rowBtn(page, 'toolu_S').click()
    await expect(row(page, 'toolu_S').getByTestId('agent-stop')).toHaveCount(1)
    await stub.disconnect()
    await expect(page.getByTestId('agent-stop')).toHaveCount(0)
  } finally { await stub.disconnect() }
})

// ---- 11.2 notice turns
const NOTICE_ID = 'ad0fc96011231b37d'
test('a notice turn: the label as a notice with "Open agent", no raw notification anywhere; the turns list and the sticky bar carry the mark; h and l stop at it', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const prose = (t: number) => asst(Array.from({ length: 6 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n'))
  await p.push([user('Start the audit'), asst('', agentCall('toolu_B', NOTICE_ID, { description: 'bg long' }, 'Async agent launched')), prose(1)], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start(NOTICE_ID, 'toolu_B', [user('Audit'), asst('Auditing.')], { background: true, description: 'bg long' })
  await ap.end(NOTICE_ID, [asst('BG-FINISHED')], { durationMs: 23_097 })
  await p.append([user(NOTICE_COMPLETED), prose(2), user('Prompt 3'), prose(3)])
  await load(page)
  const sec2 = page.locator('section.turn[data-n="2"]')
  await page.keyboard.press('g')
  const notice = sec2.getByTestId('notice-prompt')
  await notice.scrollIntoViewIfNeeded()
  await expect(notice.getByTestId('notice-label')).toHaveText('Background agent "bg long" finished')
  await expect(notice.getByTestId('agent-notice-mark')).toHaveAttribute('aria-label', 'agent notice')
  await expect(notice.getByTestId('notice-text')).toContainText('BG-FINISHED')
  await expect(notice.getByTestId('notice-time')).toHaveText('23s')
  await expect(sec2.getByTestId('user-prompt')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.textContent!.includes('task-notification'))).toBe(false)
  await notice.evaluate(e => e.scrollIntoView({ block: 'center' }))
  await sleep(400)
  await page.screenshot({ path: `${SHOTS}/notice-turn.png` })
  // the sticky bar and the turns list
  await expect(sec2.getByTestId('sticky-prompt').getByTestId('agent-notice-mark')).toHaveCount(1)
  await expect(page.locator('section.turn[data-n="1"]').getByTestId('sticky-prompt').getByTestId('agent-notice-mark')).toHaveCount(0)
  await page.keyboard.press('t')
  const item = page.getByTestId('turns-item').nth(1)
  await expect(item).toContainText('Background agent "bg long" finished')
  await expect(item.getByTestId('agent-notice-mark')).toHaveCount(1)
  await expect(page.getByTestId('turns-item').first().getByTestId('agent-notice-mark')).toHaveCount(0)
  await page.keyboard.press('t')
  // h and l stop at the notice turn
  const cur = () => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
  await page.keyboard.press('g')
  await expect.poll(cur).toBe(1)
  await page.keyboard.press('l')
  await expect.poll(cur).toBe(2)
  await page.keyboard.press('l')
  await expect.poll(cur).toBe(3)
  await page.keyboard.press('h')
  await expect.poll(cur).toBe(2)
  await sleep(400)
  await page.keyboard.press('h')
  await expect.poll(cur).toBe(1)
  // "Open agent" opens it
  await sec2.getByTestId('notice-open').click()
  await expect(page.getByTestId('agent-view-title')).toContainText('bg long')
})

// ---- 11.4 review
async function reviewTurn4(page: Page) {
  const p = new Pusher(d, SESSION)
  const msgs: SessionMessage[] = []
  for (let t = 1; t <= 6; t++) {
    msgs.push(user(`Prompt ${t}`))
    if (t === 4) msgs.push(asst('Delegating.', editCall('e4', '/w/src/main.ts', 'a\n', 'b\n'), agentCall('toolu_E1', 'ed1', { description: 'edit one' }),
      agentCall('toolu_E2', 'ed2', { description: 'edit two' }), agentCall('toolu_N', 'ne1', { description: 'no edits' })))
    msgs.push(asst(Array.from({ length: 5 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
  }
  await p.push(msgs, { meta: { ...META, workspace: '/w' } })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('ed1', 'toolu_E1', [user('Edit one'), asst('Editing.', editCall('ed1-e', '/w/src/one.ts', lines(6, 'one'), lines(6, 'one').replace('one 3\n', 'one three\n'))), asst('Edited.')], { description: 'edit one' })
  await ap.end('ed1')
  await ap.start('ed2', 'toolu_E2', [user('Edit two'), asst('Editing.', editCall('ed2-a', '/w/src/two.ts', 'x\n', 'y\n'), editCall('ed2-b', '/w/src/main.ts', 'b\n', 'c\n')), asst('Edited.')], { description: 'edit two' })
  await ap.end('ed2')
  await foreground(ap, 'ne1', 'toolu_N', { description: 'no edits' })
  await load(page)
}

test('review: turn 4 shows Claude\'s and two agents\' parts and no note; "Changes" lands on its part; none without edits; an Edit inside an agent opens to its diff', async ({ page }) => {
  await reviewTurn4(page)
  await page.evaluate(() => (window as any).__review.openReview({ scope: 't:4' }))
  const rv = page.getByTestId('review-view')
  await expect(rv).toBeVisible()
  await expect(rv.getByTestId('rv-claude-head')).toHaveText('Claude · 1 file')
  await expect(rv.getByTestId('rv-agent-head')).toHaveCount(2)
  // the bar counts every file section, Claude's and the agents' (live check bug 7)
  await expect(rv.getByTestId('rv-totals')).toContainText('4 files')
  await expect(rv.getByTestId('rv-viewed-count')).toContainText('0 of 4 viewed')
  await expect(rv.getByTestId('rv-agent-head').first()).toContainText('Explore: edit one · 1 file +1 −1')
  await expect(rv.getByTestId('rv-agent-head').nth(1)).toContainText('Explore: edit two · 2 files')
  await expect(rv.getByTestId('rv-subagent')).toHaveCount(0)
  await expect(rv.locator('[data-agent-part="ed2"] section.rv-file')).toHaveCount(2)
  await expect(rv.locator('.rv-files section.rv-file')).toHaveCount(1)
  expect(await page.evaluate(() => performance.getEntriesByType('resource').map(e => new URL(e.name).pathname).filter(p => p.includes('/changes/a/')))).toEqual(
    expect.arrayContaining(['/api/s/agents-1/changes/a/ed1', '/api/s/agents-1/changes/a/ed2']))
  await page.keyboard.press('Escape')
  await expect(rv).toBeHidden()
  // "Changes · N" from the list lands on the agent's part; an agent without edits has no control
  await page.keyboard.press('A')
  const panel = page.getByTestId('agents-panel')
  await expect(panel.locator('[data-agent="ne1"]').getByTestId('agent-changes')).toHaveCount(0)
  await expect(panel.locator('[data-agent="ed2"]').getByTestId('agent-changes')).toHaveText('Changes · 2')
  await panel.locator('[data-agent="ed2"]').getByTestId('agent-changes').click()
  await expect(rv).toBeVisible()
  const part = rv.locator('[data-agent-part="ed2"]')
  await expect.poll(async () => {
    const bar = await rv.getByTestId('rv-bar').boundingBox()
    const b = await part.boundingBox()
    return b && bar ? Math.round(b.y - (bar.y + bar.height)) : null
  }).toBeLessThanOrEqual(2)
  await page.screenshot({ path: `${SHOTS}/agent-changes-review.png` })
  await page.keyboard.press('Escape')
  await expect(rv).toBeHidden()
  // an Edit inside an opened agent shows its diff
  await rowBtn(page, 'toolu_E1').click()
  const body = row(page, 'toolu_E1').getByTestId('agent-body')
  await body.getByTestId('tool-group').locator('summary').first().click()
  await body.locator('[data-call="ed1-e"] > summary').click()
  await expect(body.locator('[data-call="ed1-e"]').getByTestId('inline-diff').locator('tr.dl').first()).toBeVisible()
  await expect(body.locator('[data-call="ed1-e"]').getByTestId('inline-diff')).toContainText('one three')
  await expect(body.locator('[data-call="ed1-e"]').getByTestId('call-counts')).toHaveText('+1 −1')
})

test('review: a turn whose only edits are an agent\'s counts its file in the bar, and the agent\'s "Show in conversation" lands on its row', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  const msgs: SessionMessage[] = []
  for (let t = 1; t <= 6; t++) {
    msgs.push(user(`Prompt ${t}`))
    if (t === 2) msgs.push(asst('Delegating.', agentCall('toolu_E1', 'ed1', { description: 'edit data' })))
    msgs.push(asst(Array.from({ length: 5 }, (_, i) => `Paragraph ${i} of turn ${t}. ` + 'lorem ipsum dolor sit amet '.repeat(14)).join('\n\n')))
  }
  await p.push(msgs, { meta: { ...META, workspace: '/w' } })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('ed1', 'toolu_E1', [user('Edit data'), asst('Editing.', editCall('ed1-e', '/w/data.txt', 'alpha\nbeta\n', 'ALPHA\nbeta\n')), asst('Edited.')], { description: 'edit data' })
  await ap.end('ed1')
  await load(page)
  await page.evaluate(() => (window as any).__review.openReview({ scope: 't:2' }))
  const rv = page.getByTestId('review-view')
  await expect(rv).toBeVisible()
  await expect(rv.getByTestId('rv-claude-head')).toContainText('no files changed')
  await expect(rv.getByTestId('rv-totals')).toContainText('1 file')
  await expect(rv.getByTestId('rv-totals')).not.toContainText('0 files')
  await expect(rv.getByTestId('rv-viewed-count')).toContainText('0 of 1 viewed')
  await rv.locator('[data-agent-part="ed1"]').getByTestId('rv-viewed').check()
  await expect(rv.getByTestId('rv-viewed-count')).toContainText('1 of 1 viewed')
  await rv.locator('[data-agent-part="ed1"]').getByTestId('rv-agent-show').click()
  await expect(rv).toBeHidden()
  await expect(row(page, 'toolu_E1')).toBeInViewport()
  await expect(row(page, 'toolu_E1')).toHaveClass(/ag-jumped/)
})

// ---- 13.2 themes and motion
/** The WCAG contrast of each row's status word on the row, composited from the page's background up (as review-appearance.spec.ts). */
function statusContrast(page: Page) {
  return page.evaluate(() => {
    type RGBA = [number, number, number, number]
    const parse = (s: string): RGBA => {
      const srgb = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(s)
      if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, srgb[4] === undefined ? 1 : Number(srgb[4])]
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
    const out: Record<string, number> = {}
    for (const w of document.querySelectorAll('#content [data-testid=agent-row] .ag-word')) {
      const bg = bgOf(w)
      const fg = over(parse(getComputedStyle(w).color), bg)
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x)
      out[w.textContent!] = Math.round(((a! + 0.05) / (b! + 0.05)) * 100) / 100
    }
    return out
  })
}
async function statusSession(page: Page) {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_R', 'r1', { description: 'runs' }), agentCall('toolu_C', 'c1'), agentCall('toolu_F', 'fl1'),
    agentCall('toolu_S', 'st1'), agentCall('toolu_U', 'ghost'), agentCall('toolu_I', 'id1'))], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('r1', 'toolu_R', [user('t'), asst('w')], { description: 'runs' })
  await foreground(ap, 'c1', 'toolu_C')
  await ap.start('fl1', 'toolu_F', [user('t'), asst('w')])
  await ap.end('fl1', [], { status: 'failed' })
  await ap.start('st1', 'toolu_S', [user('t'), asst('w')])
  await ap.end('st1', [], { status: 'stopped' })
  await ap.start('id1', 'toolu_I', [user('t'), asst('w')], { kind: 'teammate', status: 'idle', name: 'mate' })
  await load(page)
  await expect(page.locator('#content [data-status="unknown"]')).toHaveCount(1)
}
for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme })
    test(`each status word reaches 4.5:1 on its row (${scheme})`, async ({ page }) => {
      await statusSession(page)
      expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(scheme)
      const r = await statusContrast(page)
      console.log(`agent status contrast (${scheme}):`, JSON.stringify(r))
      expect(Object.keys(r).sort()).toEqual(['done', 'failed', 'idle', 'running', 'stopped', 'unknown'])
      for (const [w, v] of Object.entries(r)) expect(v, `${scheme} ${w}`).toBeGreaterThanOrEqual(4.5)
      if (scheme === 'dark') {
        await rowBtn(page, 'toolu_C').click()
        await expect(row(page, 'toolu_C').locator('.assistant-msg').last()).toContainText('Found 14 usages')
        await page.screenshot({ path: `${SHOTS}/dark-theme.png` })
      }
    })
  })
}

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('no animation or transition on the running mark, the list, the view or a jumped-to row; the elapsed time still changes', async ({ page }) => {
    const p = new Pusher(d, SESSION)
    await p.push([user('go'), asst('', agentCall('toolu_R', 'r1', { description: 'runs' }))], { meta: META })
    const ap = new AgentPusher(d, SESSION)
    await ap.start('r1', 'toolu_R', [user('t'), asst('w')], { description: 'runs' })
    await load(page)
    // (the agents' surfaces only: the header's own buttons and the turn counter keep their short colour transitions)
    const running = () => page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running'
      && !!((a.effect as KeyframeEffect | null)?.target as Element | null)?.closest('.agent-call, .agents-panel, .agent-view, .agents-chip, .ag-spin')).map(a => {
      const t = (a.effect as KeyframeEffect | null)?.target as Element | null
      return `${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? a.constructor.name} on ${t?.className ?? '?'}`
    }))
    const spin = row(page, 'toolu_R').locator('.ag-spin')
    expect(await spin.evaluate(e => getComputedStyle(e).animationName)).toBe('none')
    const t1 = await row(page, 'toolu_R').getByTestId('agent-time').textContent()
    // the list (a side panel that slides in otherwise)
    await page.keyboard.press('A')
    await expect(page.getByTestId('agents-panel')).toHaveClass(/open/)
    expect(await running()).toEqual([])
    // the view (it fades in otherwise)
    await page.getByTestId('agents-panel').locator('[data-agent="r1"]').getByTestId('agent-entry-open').click()
    await expect(page.getByTestId('agent-view')).toBeVisible()
    expect(await running()).toEqual([])
    // a jumped-to row: an outline, no flash
    await page.getByTestId('agent-view').getByTestId('agent-show-call').click()
    await expect(row(page, 'toolu_R')).toHaveClass(/ag-jumped/)
    expect(await running()).toEqual([])
    expect(await row(page, 'toolu_R').evaluate(e => getComputedStyle(e).boxShadow)).not.toBe('none')
    await expect.poll(() => row(page, 'toolu_R').getByTestId('agent-time').textContent(), { timeout: 3000 }).not.toBe(t1)
  })
})

// ---- 13.3 accessibility
test('a11y: a collapsed running row, one announcement for a failure and none for steps, the alertdialog, and a keyboard-only stop', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('go'), asst('', agentCall('toolu_A', 'a1', { description: 'find usages' }), agentCall('toolu_G', 'g1', { description: 'grows' }))], { meta: META })
  const ap = new AgentPusher(d, SESSION)
  await ap.start('a1', 'toolu_A', [user('t'), asst('w')])
  const g = grower(ap, 'g1', 'toolu_G', { description: 'grows' })
  await g.start()
  const stub = createControlStub(d, SESSION)
  await stub.connect()
  try {
    await load(page)
    await expect(rowBtn(page, 'toolu_A')).toMatchAriaSnapshot('- button "Agent Explore, find usages, running" [expanded=false]')
    // what the live region says: steps say nothing, a failure once
    await page.evaluate(() => {
      const el = document.querySelector('[data-testid=agents-live]')!
      const said: string[] = ((window as any).__said = [])
      new MutationObserver(() => { const t = el.textContent!.trim(); if (t) said.push(t) }).observe(el, { childList: true, subtree: true, characterData: true })
    })
    await rowBtn(page, 'toolu_G').click()
    await g.step()
    await g.step()
    await expect(row(page, 'toolu_G').locator('.assistant-msg', { hasText: 'Step 2 text.' })).toBeVisible()
    await ap.end('g1', [], { status: 'failed' })
    await expect(row(page, 'toolu_G').getByTestId('agent-status').first()).toHaveAttribute('data-status', 'failed')
    await sleep(800)
    expect(await page.evaluate(() => (window as any).__said)).toEqual(['Agent Explore, grows: failed'])
    // keyboard only: open the row, the view, stop the agent and come back
    stub.handle(async r => {
      if (r.op !== 'stop-agent') return undefined
      await ap.end('a1', [], { status: 'stopped' })
      return { ok: true, result: 'stopped' }
    })
    await rowBtn(page, 'toolu_A').focus()
    await page.keyboard.press('Enter')
    await expect(rowBtn(page, 'toolu_A')).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Tab')
    await expect(row(page, 'toolu_A').getByTestId('agent-open')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('agent-view')).toBeVisible()
    await expect(page.getByTestId('agent-view-title')).toBeFocused()
    const vstop = page.getByTestId('agent-view-bar').getByTestId('agent-stop')
    for (let i = 0; i < 8 && !(await vstop.evaluate(e => e === document.activeElement)); i++) await page.keyboard.press('Tab')
    await expect(vstop).toBeFocused()
    await page.keyboard.press('Enter')
    const dlg = page.getByRole('alertdialog')
    await expect(dlg).toBeVisible()
    await expect(dlg).toHaveAttribute('aria-modal', 'true')
    await expect(dlg.getByTestId('agent-stop-cancel')).toBeFocused()
    await expect(dlg).toMatchAriaSnapshot(`
      - alertdialog "Stop this agent?":
        - heading "Stop this agent?"
        - paragraph: /Explore · find usages.*Claude is waiting for this agent/
        - button "Cancel"
        - button "Stop the agent"`)
    await page.keyboard.press('Tab')
    await expect(dlg.getByTestId('agent-stop-ok')).toBeFocused()
    await page.keyboard.press('Tab') // the focus stays in the dialog
    await expect(dlg.getByTestId('agent-stop-cancel')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('agent-view-bar').getByTestId('agent-status')).toHaveAttribute('data-status', 'stopped')
    await expect.poll(() => page.evaluate(() => (window as any).__said as string[])).toContain('Agent Explore, find usages: stopped')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('agent-view')).toBeHidden()
    await expect(row(page, 'toolu_A').getByTestId('agent-open')).toBeFocused()
  } finally { await stub.disconnect() }
})
