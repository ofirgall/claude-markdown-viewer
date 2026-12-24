// Acting from cursor mode: search with / n N, ] [, Enter, i and back, and keys that other overlays own (cursor-copy-annotate 3.7).
import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import { socketPost, startDaemon } from './daemon'
import { AgentPusher, agentCall, foreground } from './agent-stub'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { stubPlugin } from './plugin'
import path from 'node:path'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { at, box, clickText, CODE, mode, openPage, press, selected, SESSION, type } from './cursor-helpers'

let c: Ctx
let stub: BridgeStub | undefined
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c); await stub?.dispose(); stub = undefined })
test.use({ viewport: { width: 1280, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] })

const P = '.assistant-msg p'
const filler = 'Nothing to find in this line of text. '.repeat(30)
const many = () => Array.from({ length: 30 }, (_, i) => [user(`Question ${i + 1}`), asst([filler, i % 10 === 2 ? `Here is the needle number ${i + 1}.` : 'Plain.', filler, i === 4 ? CODE : i === 20 ? '```sh\nrun last\n```' : 'x'].join('\n\n'))]).flat()
const turnAt = (page: Page) => page.evaluate(() => {
  const b = document.querySelector('.cursor-box')?.getBoundingClientRect()
  return b ? Number(document.elementFromPoint(b.left + 1, b.top + b.height / 2)?.closest<HTMLElement>('section.turn')?.dataset.n ?? 0) : 0
})

async function searchAll(page: Page, q: string) {
  await page.keyboard.press('/')
  await expect(page.getByTestId('search-input')).toBeFocused()
  const all = page.getByTestId('search-scope')
  if (!await all.isChecked()) await page.locator('.search-switch').click()
  await page.getByTestId('search-input').fill(q)
  await page.keyboard.press('Enter')
}

test('/ a word, Enter, n: the cursor is on the second match, and the bar still shows the count; n extends a selection', async ({ page }) => {
  await openPage(page, c, many())
  await settle(page, 500)
  await page.keyboard.press('v')
  await searchAll(page, 'needle')
  await expect.poll(() => at(page), { timeout: 10_000 }).toBe('needle number 3.')
  await expect(page.getByTestId('search-input')).not.toBeFocused()
  await expect(mode(page)).toHaveText('Cursor')
  await page.keyboard.press('n')
  await expect.poll(() => at(page), { timeout: 10_000 }).toBe('needle number 13.')
  await expect(page.getByTestId('search-count')).toHaveText('2/3')
  await page.keyboard.press('N')
  await expect.poll(() => at(page), { timeout: 10_000 }).toBe('needle number 3.')
  await page.keyboard.press('v')
  await page.keyboard.press('n')
  await expect.poll(() => turnAt(page), { timeout: 10_000 }).toBe(13)
  await expect.poll(() => selected(page).then(s => s.startsWith('needle number 3.') && s.includes('Question 9') && s.endsWith('n'))).toBe(true)
  // Esc leaves the selection, then cursor mode, and only then closes the search
  await press(page, 'Escape', 'Escape')
  await expect(box(page)).toHaveCount(0)
  await expect(page.getByTestId('search-bar')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('search-bar')).toHaveCount(0)
})

test('] and [ go to the next and previous code block, across turns', async ({ page }) => {
  await openPage(page, c, many())
  await settle(page, 500)
  await page.keyboard.press('v')
  await page.keyboard.press(']')
  await expect.poll(() => at(page), { timeout: 10_000 }).toBe('function')
  expect(await turnAt(page)).toBe(5)
  await page.keyboard.press(']')
  await expect.poll(() => turnAt(page), { timeout: 10_000 }).toBe(21)
  await expect.poll(() => at(page)).toMatch(/^run/)
  await page.keyboard.press('[')
  await expect.poll(() => turnAt(page), { timeout: 10_000 }).toBe(5)
  await expect(mode(page)).toHaveText('Cursor')
  expect(await page.getByTestId('follow-btn').evaluate(b => b.classList.contains('active'))).toBe(false)
})

test('Enter does what a click does: a tool call, a long prompt, an agent row, a link', async ({ page }) => {
  const long = Array.from({ length: 12 }, (_, i) => `line ${i} of the prompt`).join('\n\n')
  await openPage(page, c, [
    user(long),
    asst('See [the docs](https://example.com/x).', tool('t1', 'Bash', { command: 'echo out' }, 'the-output-here'), agentCall('c1', 'a1')),
    asst('After.'),
  ])
  await foreground(new AgentPusher(c.d, SESSION), 'a1', 'c1')
  await settle(page, 700)
  await page.keyboard.press('v')
  // the cursor reaches four lines of the collapsed prompt, then the reply
  await expect(page.getByTestId('prompt-more')).toHaveText('Read more')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('prompt-more')).toHaveText('Show less')
  await clickText(page, '.tool-group > summary', 'tool call')
  const group = page.locator('details.tool-group')
  await expect(group).toHaveAttribute('open', '') // the click itself
  await page.keyboard.press('Enter')
  await expect(group).not.toHaveAttribute('open', '')
  expect(await at(page)).toContain('tool call')
  await page.keyboard.press('Enter')
  await expect(group).toHaveAttribute('open', '')
  // closed, the call is one line, and the text after follows
  await page.keyboard.press('Enter')
  await page.keyboard.press('j')
  const row = page.getByTestId('agent-row')
  expect(await at(page)).toContain('Agent')
  await page.keyboard.press('Enter')
  await expect(row).toHaveAttribute('aria-expanded', 'true')
  expect(await at(page)).toContain('Agent')
  await page.keyboard.press('Enter')
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await page.context().route('https://example.com/**', r => r.fulfill({ body: 'docs' }))
  await clickText(page, P, 'See')
  await type(page, '2w')
  const popup = page.waitForEvent('popup', { timeout: 3000 }).catch(() => null)
  const nav = page.waitForURL('https://example.com/x', { timeout: 3000 }).then(() => true, () => false)
  await page.keyboard.press('Enter')
  expect((await popup) !== null || await nav).toBe(true)
})

test('i writes in the composer with cursor keys off; Esc there returns to the cursor where it was', async ({ page }) => {
  await c.d.kill()
  stub = await createBridgeStub({ dir: c.dirs.bridgeDir })
  c.d = await startDaemon(c.dirs, { webRoot: path.join(c.dirs.base, 'web') })
  await openPage(page, c)
  stubPlugin(stub, SESSION, ['read', 'fill', 'submit'])
  const input = page.getByTestId('composer-input')
  await expect(input).toBeVisible()
  await page.keyboard.press('v')
  await type(page, 'jw')
  const was = await at(page)
  await page.keyboard.press('i')
  await expect(input).toBeFocused()
  await type(page, 'jjv hello')
  await expect(input).toHaveValue('jjv hello')
  await page.keyboard.press('Escape')
  await expect(input).not.toBeFocused()
  await expect(mode(page)).toHaveText('Cursor')
  expect(await at(page)).toBe(was)
  await type(page, 'w')
  expect(await at(page)).not.toBe(was)
})

test('an open ask form owns the keys, then cursor mode goes on; Enter answers nothing by itself', async ({ page }) => {
  await openPage(page, c)
  await page.keyboard.press('v')
  await socketPost(path.join(c.dirs.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which?', options: ['alpha', 'beta'] }] }, answerable: true })
  const banner = page.getByTestId('ask-banner')
  await expect(banner).toBeVisible()
  await expect(banner.locator('kbd')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ask-overlay')).toHaveCount(0)
  const was = await at(page)
  await banner.click()
  await expect(page.getByTestId('ask-overlay')).toBeVisible()
  await type(page, 'jjv')
  await expect(mode(page)).toHaveText('Cursor')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('ask-overlay')).toHaveCount(0)
  await expect(mode(page)).toHaveText('Cursor')
  expect(await at(page)).toBe(was)
  await page.keyboard.press('j')
  expect(await at(page)).not.toBe(was)
})

test('from the page y and a show labels without starting cursor mode, and Esc takes them down', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 500)
  for (const [key, hint] of [['y', 'Copy'], ['a', 'Note']] as const) {
    await press(page, key)
    await expect(page.getByTestId('label-hint')).toContainText(hint)
    await expect(box(page)).toHaveCount(0)
    await press(page, 'Escape')
    await expect(page.getByTestId('label')).toHaveCount(0)
  }
})
