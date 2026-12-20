import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import type { SessionMessage } from '../src/shared/messages'
import { open, settle, setup, teardown, SESSION, type Ctx } from './list-helpers'
import { AgentPusher, agentCall } from './agent-stub'
import { bigSession } from './fixtures/big'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(14)
const prose = (k: number, paras = 12) => Array.from({ length: paras }, (_, i) => para(k, i))

const N = 30
/** Thirty long turns, with words that occur in one place each (see the tests). */
function session(): SessionMessage[] {
  const m: SessionMessage[] = []
  for (let t = 1; t <= N; t++) {
    const p = prose(t)
    let prompt = `Prompt of turn ${t}`
    if (t === 3) prompt = 'Prompt of turn 3 about the quokka'
    if (t === 20) p.splice(5, 0, 'The zebrafish swims upstream.')
    if (t === 25) p.splice(4, 0, 'A quokka smiles here.')
    if (t === 8) p.splice(6, 0, '```ts\nconst wombat = 1\n```')
    if (t === 15) p.splice(3, 0, '```mermaid\ngraph TD\n  A[narwhal] --> B[Next]\n```')
    if (t === 30) p.splice(2, 0, 'First alpacaword here.'), p.splice(9, 0, 'Second alpacaword there.')
    m.push(user(prompt))
    m.push(t === 12
      ? asst(p.join('\n\n'), tool('t12', 'Bash', { command: 'cat notes' }, 'the marmoset-output line\nand more'))
      : asst(p.join('\n\n')))
  }
  return m
}

const bar = (page: Page) => page.getByTestId('search-bar')
const input = (page: Page) => page.getByTestId('search-input')
const count = (page: Page) => page.getByTestId('search-count')
const hl = (page: Page, name: string) => page.evaluate(n => [...(CSS.highlights.get(n) ?? [])].map(r => (r as Range).toString()), name)
const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const mountedTurns = (page: Page) => page.evaluate(() => (window as any).__list.ctrl.mountedTurns() as number[])
/** The current match is on screen, under the header and the stuck bar and above the bottom edge. */
const currentVisible = (page: Page) => page.evaluate(() => {
  const set = CSS.highlights.get('search-current')
  const r = set && ([...set][0] as Range | undefined)
  if (!r) return false
  const b = r.getBoundingClientRect()
  const hh = document.querySelector('header')!.getBoundingClientRect().bottom
  return b.height > 0 && b.top >= hh && b.bottom <= window.innerHeight
})
async function search(page: Page, text: string) {
  await page.keyboard.press('/')
  await expect(input(page)).toBeFocused()
  await input(page).fill(text)
}
async function openAll(page: Page) {
  await open(page, c, session())
  await settle(page, 500)
  await page.keyboard.press('/')
  await page.getByTestId('search-scope').setChecked(true, { force: true })
}

test('a match in an unrendered turn: stepping scrolls there, renders the turn and marks it', async ({ page }) => {
  const turnFetches: string[] = []
  const searches: string[] = []
  page.on('request', r => { if (/\/t\/\d+/.test(r.url())) turnFetches.push(r.url()); if (r.url().includes('/search?')) searches.push(r.url()) })
  await open(page, c, session())
  await settle(page, 600)
  expect(await mountedTurns(page)).not.toContain(20)
  const fetchedBefore = turnFetches.length
  await page.keyboard.press('/')
  await page.getByTestId('search-scope').setChecked(true, { force: true })
  await input(page).fill('zebrafish')
  await expect(count(page)).toHaveText('1/1')
  expect(searches.length).toBeGreaterThan(0) // the daemon searched; the page did not render every turn
  await expect.poll(() => mountedTurns(page)).toContain(20)
  await expect.poll(() => hl(page, 'search-current')).toEqual(['zebrafish'])
  await expect.poll(() => currentVisible(page)).toBe(true)
  expect(await cur(page)).toBe(20)
  expect(turnFetches.length - fetchedBefore).toBeLessThan(12)
  expect((await mountedTurns(page)).length).toBeLessThan(10)
})

test('Enter and Shift+Enter step through matches across turns, wrapping around', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 500)
  await page.keyboard.press('/')
  await page.getByTestId('search-scope').setChecked(true, { force: true })
  await input(page).fill('quokka')
  await expect(count(page)).toHaveText('1/2')
  // from the end nothing follows: it wraps to the first match, the prompt of turn 3
  await expect.poll(() => cur(page)).toBe(3)
  await expect.poll(() => hl(page, 'search-current')).toEqual(['quokka'])
  await input(page).press('Enter')
  await expect.poll(() => cur(page)).toBe(25)
  await expect(count(page)).toHaveText('2/2')
  await expect.poll(() => currentVisible(page)).toBe(true)
  await input(page).press('Enter')
  await expect.poll(() => cur(page)).toBe(3) // wrapped
  await expect(count(page)).toHaveText('1/2')
  await input(page).press('Shift+Enter')
  await expect.poll(() => cur(page)).toBe(25)
  await expect.poll(() => currentVisible(page)).toBe(true)
})

test('two matches in one turn: counted and stepped in order; Escape clears the marks', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 500)
  await search(page, 'alpacaword') // scope: this turn (the newest)
  await expect(count(page)).toHaveText('1/2')
  await expect.poll(() => hl(page, 'search-current')).toEqual(['alpacaword'])
  expect(await hl(page, 'search-hit')).toHaveLength(1) // the other one
  await input(page).press('Enter')
  await expect(count(page)).toHaveText('2/2')
  await input(page).press('Enter')
  await expect(count(page)).toHaveText('1/2')
  await input(page).press('Shift+Enter')
  await expect(count(page)).toHaveText('2/2')
  await page.keyboard.press('Escape')
  await expect(bar(page)).toHaveCount(0)
  expect(await hl(page, 'search-current')).toEqual([])
  expect(await hl(page, 'search-hit')).toEqual([])
})

test('scope: "this turn" ignores matches in other turns; all turns finds them', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 500)
  await search(page, 'zebrafish') // newest turn only
  await expect(count(page)).toHaveText('0/0')
  await input(page).press('Alt+a') // the scope shortcut
  await expect(page.getByTestId('search-scope')).toBeChecked()
  await expect(count(page)).toHaveText('1/1')
  await expect.poll(() => cur(page)).toBe(20)
})

test('filters with Alt shortcuts: prompts, responses, tools, code, diagrams', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 500)
  await page.keyboard.press('/')
  await input(page).press('Alt+a')
  await input(page).fill('quokka')
  await expect(count(page)).toHaveText(/^\d\/2$/)
  await input(page).press('Alt+p') // prompts off: only the response in turn 25
  await expect(page.getByTestId('search-kind-prompts')).not.toBeChecked()
  await expect(count(page)).toHaveText('1/1')
  await input(page).press('Alt+p')
  await expect(count(page)).toHaveText(/^\d\/2$/)
  await input(page).press('Alt+r') // responses off: only the prompt in turn 3
  await expect(page.getByTestId('search-kind-responses')).not.toBeChecked()
  await expect(count(page)).toHaveText('1/1')
  await input(page).press('Alt+r')

  await input(page).fill('wombat')
  await expect(count(page)).toHaveText('1/1')
  await input(page).press('Alt+c') // code off
  await expect(count(page)).toHaveText('0/0')
  await input(page).press('Alt+c')
  await expect(count(page)).toHaveText('1/1')

  await input(page).fill('narwhal')
  await expect(count(page)).toHaveText('1/1')
  await input(page).press('Alt+d')
  await expect(count(page)).toHaveText('0/0')
  await input(page).press('Alt+d')

  await input(page).fill('marmoset-output')
  await expect(count(page)).toHaveText('1/1')
  await input(page).press('Alt+t')
  await expect(count(page)).toHaveText('0/0')
})

test('a match in a tool call opens the call', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 500)
  await page.keyboard.press('/')
  await input(page).press('Alt+a')
  await input(page).fill('marmoset-output')
  await expect(count(page)).toHaveText('1/1')
  await expect.poll(() => cur(page)).toBe(12)
  const call = page.locator('section[data-n="12"] details.tool-call')
  await expect(call).toHaveAttribute('open', '')
  await expect(page.locator('section[data-n="12"] [data-testid="call-output"]')).toContainText('marmoset-output')
  await expect.poll(() => hl(page, 'search-current')).toEqual(['marmoset-output'])
  await expect.poll(() => currentVisible(page)).toBe(true)
})

test('a diagram is matched by its source and outlined', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 500)
  await page.keyboard.press('/')
  await input(page).press('Alt+a')
  await input(page).fill('narwhal')
  await expect(count(page)).toHaveText('1/1')
  await expect(page.locator('section[data-n="15"] .mermaid-block.search-hit-block.current')).toHaveCount(1)
  await expect.poll(async () => page.evaluate(() => {
    const r = document.querySelector('.mermaid-block.current')!.getBoundingClientRect()
    return r.top >= 50 && r.top < window.innerHeight
  })).toBe(true)
})

test('tips: the hovered option says what it covers', async ({ page }) => {
  await open(page, c, session())
  await page.keyboard.press('/')
  await expect(page.getByTestId('search-tip')).toHaveCount(0)
  await page.locator('.search-chip', { hasText: 'Tools' }).hover()
  await expect(page.getByTestId('search-tip')).toContainText('Tool calls: the name and summary line')
  await page.locator('.search-switch').hover()
  await expect(page.getByTestId('search-tip')).toContainText('Scope: this turn')
})

test('the keys do not fire in the field, and Esc closes the bar', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 300)
  const t = await cur(page)
  await search(page, 'jklhl')
  await expect(input(page)).toHaveValue('jklhl')
  await settle(page, 300)
  expect(await cur(page)).toBe(t)
  await input(page).press('Escape')
  await expect(bar(page)).toHaveCount(0)
})

test('without the CSS Custom Highlight API, hits are marked with <mark> and removed on close', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'Highlight', { value: undefined, configurable: true }) })
  await open(page, c, session())
  await settle(page, 500)
  await search(page, 'alpacaword')
  await expect(count(page)).toHaveText('1/2')
  await expect(page.locator('mark.search-hit')).toHaveCount(2)
  await expect(page.locator('mark.search-hit.current')).toHaveCount(1)
  await input(page).press('Enter')
  await expect(count(page)).toHaveText('2/2')
  await expect(page.locator('mark.search-hit')).toHaveCount(2)
  await expect(page.locator('mark.search-hit.current')).toHaveText('alpacaword')
  await page.keyboard.press('Escape')
  await expect(page.locator('mark.search-hit')).toHaveCount(0)
  // the Markdown blocks are intact
  await expect(page.locator('section[data-n="30"] .md-block').first()).toBeVisible()
})

test('searching and stepping through a 2 MB session causes no long task over 50 ms', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(90_000)
  await open(page, c, bigSession(60))
  await settle(page, 800)
  await page.evaluate(() => {
    const w = window as any
    w.__long = []
    new PerformanceObserver(l => { for (const e of l.getEntries()) w.__long.push(e.duration) }).observe({ type: 'longtask' })
  })
  await page.keyboard.press('/')
  await page.getByTestId('search-scope').setChecked(true, { force: true })
  await input(page).fill('offset') // a word in most turns, in prose, code and tool output
  await expect(count(page)).toHaveText(/^\d+\/\d+$/, { timeout: 20_000 })
  await expect.poll(() => hl(page, 'search-current'), { timeout: 20_000 }).toHaveLength(1)
  for (let i = 0; i < 8; i++) { await input(page).press('Enter'); await settle(page, 500) }
  await input(page).press('Shift+Enter')
  await settle(page, 800)
  expect(await currentVisible(page)).toBe(true)
  const long = await page.evaluate(() => (window as any).__long as number[])
  expect(long.filter(d => d > 50)).toEqual([])
})

// ---- agents (subagent-view 11.3, U11): an Agent call's task and report are searched as tool text; the agent's own steps are not
async function agentSession(page: Page) {
  const m = session().slice(0, 10)
  m.push(user('Delegate the survey'), asst('Delegating.', agentCall('toolu_A', 'a1', { description: 'survey', subagent_type: 'Explore', prompt: 'Survey the zoo' }, 'Final report: the capybara enclosure is fine.')), asst('Done.'))
  const p = await open(page, c, m)
  const ap = new AgentPusher(c.d, SESSION)
  await ap.start('a1', 'toolu_A', [user('Survey the zoo'), asst('Looking.', tool('a1-b', 'Bash', { command: 'ls pens' }, 'okapi-nested pen list')), asst('Final report: the capybara enclosure is fine.')], { description: 'survey' })
  await ap.end('a1')
  await settle(page, 300)
  return p
}

test('agents: a match in an agent\'s report steps to it with the row and its raw part open', async ({ page }) => {
  await agentSession(page)
  await page.keyboard.press('/')
  await page.getByTestId('search-scope').setChecked(true, { force: true })
  await expect(page.getByTestId('search-agents-note')).toHaveText('Agents\' steps are not searched.')
  await input(page).fill('capybara')
  await expect.poll(() => cur(page)).toBe(6)
  const r = page.locator('[data-agent-call="toolu_A"]')
  await expect(r.getByTestId('agent-row')).toHaveAttribute('aria-expanded', 'true')
  await expect(r.getByTestId('agent-raw')).toHaveAttribute('open', '')
  await expect(r.getByTestId('agent-raw').getByTestId('call-output')).toContainText('capybara')
  // the report also shows as the agent's last step: only the raw part's copy is a match
  await expect(count(page)).toHaveText('1/1')
  await expect.poll(() => hl(page, 'search-current')).toEqual(['capybara'])
  await expect.poll(() => currentVisible(page)).toBe(true)
})

test('agents: text only in an agent\'s own steps finds nothing, and the bar says steps are not searched', async ({ page }) => {
  await agentSession(page)
  // the agent open, its nested call's output on the page
  await page.locator('[data-agent-call="toolu_A"]').getByTestId('agent-row').click()
  const body = page.locator('[data-agent-call="toolu_A"]').getByTestId('agent-body')
  await body.getByTestId('tool-group').locator('summary').first().click()
  await body.locator('[data-call="a1-b"] > summary').click()
  await expect(body.locator('[data-call="a1-b"]').getByTestId('call-output')).toContainText('okapi-nested')
  for (const all of [false, true]) {
    await page.keyboard.press('/')
    await page.getByTestId('search-scope').setChecked(all, { force: true })
    await input(page).fill('okapi-nested')
    await expect(count(page)).toHaveText('0/0')
    await expect(page.getByTestId('search-agents-note')).toBeVisible()
    expect(await hl(page, 'search-hit')).toEqual([])
    await page.keyboard.press('Escape')
  }
})

test('agents: the note is absent in a session without agents', async ({ page }) => {
  await open(page, c, session())
  await settle(page, 300)
  await page.keyboard.press('/')
  await input(page).fill('quokka')
  await expect(count(page)).not.toHaveText('')
  await expect(page.getByTestId('search-agents-note')).toHaveCount(0)
})
