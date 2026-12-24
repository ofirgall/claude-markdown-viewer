// The keys into notes, and cursor mode around them (cursor-copy-annotate 5.2, 5.6, D10): `aa`, `Enter`, `a` and a label,
// `Enter` on a passage, what comes back after the field, the overlays that own the keys meanwhile, and the prompt Claude gets.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, tool, user } from './fixtures'
import { socketPost, startDaemon } from './daemon'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { createControlStub, type ControlStub } from './control-stub'
import { stubPlugin, type StubPlugin } from './plugin'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { at, box, clickText, mode, openPage, press, selected, SESSION, type } from './cursor-helpers'
import { openOn, reviewSession } from './review-helpers'

let c: Ctx
let stub: BridgeStub | undefined
let ctl: ControlStub | undefined
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await ctl?.disconnect(); ctl = undefined; await teardown(c); await stub?.dispose(); stub = undefined })
test.use({ viewport: { width: 1280, height: 900 } })

const field = (page: Page) => page.getByTestId('note-field')
const input = (page: Page) => page.getByTestId('note-input')
const quote = (page: Page) => page.getByTestId('note-field-quote')
const label = (page: Page) => page.getByTestId('label')
const marks = (page: Page) => page.getByTestId('note-mark')
const stored = (page: Page) => page.evaluate(k => JSON.parse(sessionStorage.getItem(k) ?? '[]'), `mdp:notes:${SESSION}`)
const tinted = (page: Page) => page.evaluate(() => [...((CSS as any).highlights.get('note') ?? [])].map((r: any) => String(r.toString())))
/** the letters of the label nearest the start of the element */
const lettersOn = (page: Page, selector: string) => page.evaluate(sel => {
  const t = document.querySelector(sel)!.getBoundingClientRect()
  const all = [...document.querySelectorAll<HTMLElement>('[data-testid=label]')]
  const far = (l: Element) => { const r = l.getBoundingClientRect(); return Math.abs(r.left + 4 - t.left) + Math.abs(r.top + r.height / 2 - (t.top + 10)) * 3 }
  return all.sort((a, b) => far(a) - far(b))[0]!.textContent!
}, selector)
async function save(page: Page, text: string) {
  await expect(input(page)).toBeFocused()
  await input(page).fill(text)
  await input(page).press('Enter')
  await expect(field(page)).toHaveCount(0)
}
/** the composer needs an agent that can be reached */
async function reachable(): Promise<() => StubPlugin> {
  await c.d.kill()
  stub = await createBridgeStub({ dir: c.dirs.bridgeDir })
  c.d = await startDaemon(c.dirs, { webRoot: path.join(c.dirs.base, 'web') })
  return () => stubPlugin(stub!, SESSION, ['read', 'fill', 'submit', 'steer'])
}

test('aa and Enter open the field on the cursor’s selection, vap only selects; the cursor comes back', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 600)
  await page.keyboard.press('v')
  await clickText(page, '.assistant-msg pre', 'const')
  await type(page, 'vap')
  // a paragraph in code is the lines between empty ones
  await expect(mode(page)).toHaveText(/^Visual/)
  await expect.poll(() => selected(page)).toContain('return call')
  await expect(field(page)).toHaveCount(0)
  await press(page, 'Escape')

  await clickText(page, '.assistant-msg pre', 'function')
  const was = await at(page)
  await type(page, 'Vjaa')
  await expect(quote(page)).toHaveText('function greet(name: string) {\n  const path = "src/app.ts"')
  // not saved: the selection is still there
  await press(page, 'Escape')
  await expect(field(page)).toHaveCount(0)
  await expect(mode(page)).toHaveText('Visual line')
  await expect.poll(() => selected(page)).toContain('const path')
  // output arriving does not take the caret out of the field
  await press(page, 'Enter')
  await expect(input(page)).toBeFocused()
  await type(page, 'first')
  await page.evaluate(() => document.querySelector('#content section.turn .assistant-msg')!.appendChild(document.createElement('p')).append('more'))
  await settle(page, 200)
  await type(page, ' line')
  await expect(input(page)).toHaveValue('first line')
  await press(page, 'Enter')
  await expect(field(page)).toHaveCount(0)
  await expect(mode(page)).toHaveText('Cursor')
  await expect.poll(() => selected(page)).toBe('')
  await expect(marks(page)).toHaveText(['1'])
  await press(page, 'j')
  await expect(box(page)).toBeVisible()
  expect(await at(page)).not.toBe(was)

  // Enter on the passage opens its note, and the cursor comes back
  await clickText(page, '.assistant-msg pre', 'greet')
  const here = await at(page)
  await press(page, 'Enter')
  await expect(input(page)).toHaveValue('first line')
  await input(page).fill('second')
  await press(page, 'Enter')
  await expect(field(page)).toHaveCount(0)
  await expect(mode(page)).toHaveText('Cursor')
  expect(await at(page)).toBe(here)
  expect((await stored(page))[0].text).toBe('second')
  await press(page, 'l')
  expect(await at(page)).not.toBe(here)
  // beside the passage, `Enter` opens nothing
  await clickText(page, '.assistant-msg pre', 'return')
  await press(page, 'Enter')
  await expect(field(page)).toHaveCount(0)
})

test('a on a mouse selection keeps it when the note is not saved', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 600)
  await page.evaluate(() => getSelection()!.selectAllChildren(document.querySelector('.assistant-msg p')!))
  await press(page, 'a')
  await expect(quote(page)).toHaveText('Intro paragraph here.')
  await press(page, 'Escape')
  await expect.poll(() => selected(page)).toBe('Intro paragraph here.')
  await press(page, 'a')
  await save(page, 'n')
  await expect.poll(() => selected(page)).toBe('')
  await expect(box(page)).toHaveCount(0)
})

test('a and a label, on the page and in cursor mode; with an ask pending the labels show and no form', async ({ page }) => {
  await openPage(page, c)
  await settle(page, 600)
  await socketPost(path.join(c.dirs.runDir, 'ingest.sock'), '/ask', { session: SESSION, id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which?', options: ['a', 'b'] }] }, answerable: true })
  await expect(page.getByTestId('ask-banner')).toBeVisible()
  await press(page, 'a')
  await expect(page.getByTestId('label-hint')).toContainText('Note')
  await expect(page.getByTestId('ask-overlay')).toHaveCount(0)
  await type(page, await lettersOn(page, '.assistant-msg p'))
  await expect(quote(page)).toHaveText('Intro paragraph here.')
  await save(page, 'whole paragraph')
  await expect(marks(page)).toHaveText(['1'])
  await expect(box(page)).toHaveCount(0)

  await press(page, 'v')
  await clickText(page, '.assistant-msg pre', 'return')
  const was = await at(page)
  await press(page, 'a')
  await type(page, await lettersOn(page, '.assistant-msg li'))
  await expect(quote(page)).toHaveText('item one')
  await press(page, 'Escape')
  await expect(mode(page)).toHaveText('Cursor')
  expect(await at(page)).toBe(was)
})

const MERMAID = 'graph TD\n  A-->B'
const COMMAND = `echo ${'a-very-long-argument '.repeat(12)}end`

test('a label on a diagram is marked; on a shortened command it quotes all of it, or says it cannot', async ({ page }) => {
  await openPage(page, c, [user('q'), asst(`Text.\n\n\`\`\`mermaid\n${MERMAID}\n\`\`\``, tool('t1', 'Bash', { command: COMMAND }, 'ok'))])
  await expect(page.locator('.mermaid-block svg')).toBeVisible()
  await page.getByTestId('tool-group').locator('summary').first().click()
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await settle(page, 600)
  await press(page, 'a')
  await type(page, await lettersOn(page, '.mermaid-block'))
  await expect(quote(page)).toHaveText(MERMAID)
  await save(page, 'add C')
  await expect(marks(page)).toHaveText(['1'])
  expect((await stored(page))[0].place).toEqual({ kind: 'conversation', turn: 1, part: 'reply' })

  await page.route('**/blob/**', r => r.fulfill({ status: 500, body: 'no' }))
  await press(page, 'a')
  await type(page, await lettersOn(page, '.tool-call > summary'))
  await expect(page.getByTestId('cursor-notice')).toHaveText('Could not load the text')
  await expect(field(page)).toHaveCount(0)
  await page.unroute('**/blob/**')
  await press(page, 'a')
  await type(page, await lettersOn(page, '.tool-call > summary'))
  await expect(quote(page)).toHaveText(COMMAND)
  await save(page, 'too long')
  expect((await stored(page))[1]).toMatchObject({ quote: COMMAND, place: { kind: 'conversation', turn: 1, part: 'tool', tool: 'Bash' } })
  await expect(marks(page)).toHaveText(['1', '2'])
})

test('a picker, the slash list and a full-screen diagram own the keys over cursor mode, and it goes on', async ({ page }) => {
  const plugin = await reachable()
  await openPage(page, c, [user('q'), asst(`Some words to move over.\n\n\`\`\`mermaid\n${MERMAID}\n\`\`\``)])
  plugin()
  ctl = createControlStub(c.d, SESSION)
  await ctl.connect()
  await ctl.commands([{ name: 'compact', description: 'Compact the conversation', source: 'builtin' }])
  await expect(page.getByTestId('model-chip')).toBeVisible()
  await expect(page.locator('.mermaid-block svg')).toBeVisible()
  await settle(page, 600)
  await press(page, 'v')
  await clickText(page, '.assistant-msg p', 'words')
  const was = await at(page)
  const goesOn = async () => {
    await expect(mode(page)).toHaveText('Cursor')
    expect(await at(page)).toBe(was)
    await expect(label(page)).toHaveCount(0)
    await expect(field(page)).toHaveCount(0)
  }
  const quiet = async () => {
    await press(page, 'y', 'a', 'j', 'v')
    await expect(label(page)).toHaveCount(0)
    await expect(field(page)).toHaveCount(0)
  }

  await page.getByTestId('model-chip').click()
  await expect(page.getByTestId('model-picker')).toBeVisible()
  await quiet()
  await press(page, 'Escape')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await goesOn()

  await press(page, 'i')
  await type(page, '/')
  await expect(page.getByTestId('complete-list')).toBeVisible()
  await quiet()
  await expect(page.getByTestId('composer-input')).toHaveValue('/yajv')
  await page.getByTestId('composer-input').fill('')
  await press(page, 'Escape')
  await goesOn()

  await page.locator('.mermaid-block svg').dblclick({ force: true })
  await expect(page.getByTestId('mmd-overlay')).toBeVisible()
  await quiet()
  await press(page, 'Escape')
  await expect(page.getByTestId('mmd-overlay')).toHaveCount(0)
  // the double click may have moved the cursor or selected: cursor mode is still on and takes its keys
  await expect(mode(page)).toBeVisible()
  await press(page, 'Escape')
  if (await mode(page).count()) await press(page, 'Escape')
  await expect(box(page)).toHaveCount(0)
})

// the README shows this prompt (Notes)
const PROMPT = `Please fix these.

Notes:

1. Turn 1, reply
> Intro paragraph here.
Say what it is for.

2. Turn 1, reply
> function greet(name: string) {
>   const path = "src/app.ts"
Take the path as an argument.`

test('the prompt Claude gets for text and two notes is the one the README shows', async ({ page }) => {
  const plugin = await reachable()
  await openPage(page, c)
  const sends = plugin()
  await expect(page.getByTestId('composer-input')).toBeVisible()
  await settle(page, 600)
  await press(page, 'v')
  await clickText(page, '.assistant-msg p', 'Intro')
  await type(page, 'Vaa')
  await save(page, 'Say what it is for.')
  await clickText(page, '.assistant-msg pre', 'function')
  await type(page, 'Vjaa')
  await save(page, 'Take the path as an argument.')
  await page.getByTestId('composer-input').fill('Please fix these.')
  await page.getByTestId('composer-send').click()
  await expect.poll(() => sends.calls.map(x => x.args.text)).toEqual([PROMPT])
  expect((await import('node:fs')).readFileSync('README.md', 'utf8')).toContain(PROMPT)
})

test('in the review a label notes a file’s path and a hunk, and both are marked', async ({ page }) => {
  await reviewSession(page, c)
  await openOn(page, 's', 'src/a.ts')
  const file = '[data-testid=rv-file][data-path$="src/a.ts"]'
  await expect(page.locator(`${file} .diff-body[data-hl]`)).toBeVisible()
  await settle(page, 600)
  await press(page, 'a')
  await type(page, await lettersOn(page, `${file} [data-testid=rv-fpath]`))
  await expect(quote(page)).toHaveText('src/a.ts')
  await save(page, 'rename it')
  await expect(marks(page)).toHaveText(['1'])
  await press(page, 'a')
  await type(page, await lettersOn(page, `${file} .diff-hunk-head > .diff-hunk-btn`))
  await expect(quote(page)).toContainText('valueTen')
  await save(page, 'why?')
  await expect(marks(page)).toHaveText(['1', '2'])
  const all = await page.evaluate(() => JSON.parse(sessionStorage.getItem('mdp:notes:review-1') ?? '[]'))
  expect(all[0].place).toEqual({ kind: 'diff', path: 'src/a.ts', scope: 'session' })
  expect(all[1].place).toMatchObject({ kind: 'diff', path: 'src/a.ts', scope: 'session', side: 'new' })
  expect((await tinted(page))[0]).toBe('src/a.ts')
})
