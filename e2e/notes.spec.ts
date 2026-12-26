// Notes on passages (cursor-copy-annotate 5.2–5.4): the field, the marks in the four views, the row and its list, and going to a
// note. A passage is selected by script, as a mouse drag would, and `a` opens the field (notes-keys.spec.ts has the other ways in).
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, META, Pusher, tool, user } from './fixtures'
import { setup, teardown, type Ctx } from './list-helpers'
import { openOn, reviewEl, reviewSession } from './review-helpers'
import { AgentPusher, agentCall, foreground } from './agent-stub'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import { stubPlugin } from './plugin'
import { socketPost } from './daemon'
import { postStatus, statusReport } from './status-helpers'

let c: Ctx
let bridge: BridgeStub | undefined
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c); await bridge?.dispose(); bridge = undefined })
test.use({ viewport: { width: 1280, height: 800 } })

/** Select `text` inside the first element matching `within`, as a mouse drag would. */
async function select(page: Page, within: string, text: string) {
  await expect.poll(() => page.evaluate(([sel, t]) => {
    for (const root of document.querySelectorAll(sel!)) {
      const nodes: Text[] = []
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      for (let n = w.nextNode(); n; n = w.nextNode()) if (!(n as Element).parentElement!.closest('.sr-only')) nodes.push(n as Text)
      const all = nodes.map(n => n.data).join('')
      const at = all.indexOf(t!)
      if (at < 0) continue
      const point = (off: number, end: boolean) => {
        for (const n of nodes) { if (off < n.length || (end && off === n.length)) return [n, off] as const; off -= n.length }
        return [nodes.at(-1)!, nodes.at(-1)!.length] as const
      }
      const a = point(at, false), b = point(at + t!.length, true)
      // a real drag takes the focus off whatever had it
      ;(document.activeElement as HTMLElement | null)?.blur?.()
      a[0].parentElement!.scrollIntoView({ block: 'center' })
      getSelection()!.setBaseAndExtent(a[0], a[1], b[0], b[1])
      return true
    }
    return false
  }, [within, text])).toBe(true)
}
const field = (page: Page) => page.getByTestId('note-field')
const input = (page: Page) => page.getByTestId('note-input')
const marks = (page: Page) => page.getByTestId('note-mark')
const rowToggle = (page: Page) => page.getByTestId('notes-toggle')
const tinted = (page: Page) => page.evaluate(() => [...((CSS as any).highlights.get('note') ?? [])].map((r: any) => String(r.toString())))
const stored = (page: Page, session: string) => page.evaluate(k => JSON.parse(sessionStorage.getItem(k) ?? '[]'), `mdp:notes:${session}`)

async function annotate(page: Page, within: string, text: string, note: string) {
  // a block still rendering can replace the selected nodes: select again then
  await expect(async () => {
    await select(page, within, text)
    await page.keyboard.press('a')
    await expect(field(page)).toBeVisible({ timeout: 1000 })
  }).toPass({ timeout: 5000 })
  await expect(input(page)).toBeFocused()
  await input(page).fill(note)
  await input(page).press('Enter')
  await expect(field(page)).toHaveCount(0)
}
async function goTo(page: Page, i: number) {
  await rowToggle(page).press('Enter')
  await page.getByTestId('notes-go').nth(i).press('Enter')
}
/** the passage is on screen, under the header and above the bottom bars */
const inView = (page: Page, text: string) => expect.poll(() => page.evaluate(t => {
  const r = [...((CSS as any).highlights.get('note') ?? [])].find((x: any) => x.toString() === t) as Range | undefined
  if (!r) return 'not marked'
  const b = r.getBoundingClientRect()
  return b.top > 40 && b.bottom < innerHeight - 20 && b.height > 0 ? 'in view' : `${b.top}`
}, text)).toBe('in view')

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k} says unique-${k}-${i}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(8)
async function talk(page: Page, session: string, o: { composer?: boolean } = {}) {
  const p = new Pusher(c.d, session)
  const msgs = []
  for (let t = 1; t <= 30; t++) msgs.push(user(`Prompt ${t}`), asst(Array.from({ length: 12 }, (_, i) => para(t, i)).join('\n\n'),
    ...(t === 2 ? [tool('b1', 'Bash', { command: 'echo secret-output-here' }, 'secret-output-here')] : [])))
  await p.push(msgs, { meta: META })
  if (o.composer !== false) {
    bridge = await createBridgeStub({ dir: c.dirs.bridgeDir })
    stubPlugin(bridge, session, ['read', 'fill', 'submit', 'steer'])
  }
  await page.goto(c.d.url(session))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  if (o.composer !== false) await expect(page.getByTestId('composer-input')).toBeVisible()
  return p
}

test('a note on a reply: field, mark and row; it survives a reload and a turn that unmounts and returns', async ({ page }) => {
  await talk(page, 'n-talk')
  await select(page, '#content section.turn[data-n="30"]', 'unique-30-11')
  await page.keyboard.press('a')
  await expect(field(page)).toBeVisible()
  await expect(page.getByTestId('note-field-quote')).toHaveText('unique-30-11')
  // the passage is tinted while the note is written, and the field is inside what shows
  await expect.poll(() => tinted(page)).toEqual(['unique-30-11'])
  const box = (await field(page).boundingBox())!, bar = (await page.getByTestId('composer').boundingBox())!
  expect(box.y).toBeGreaterThan(40)
  expect(box.y + box.height).toBeLessThanOrEqual(bar.y)
  await input(page).press('j') // typed, not a page key
  await input(page).press('Shift+Enter')
  await input(page).press('k')
  await input(page).press('Enter')
  await expect(field(page)).toHaveCount(0)
  await expect(marks(page)).toHaveText(['1'])
  await expect(marks(page)).toHaveAttribute('aria-label', /^Note 1: j\nk/)
  await expect(rowToggle(page)).toHaveText('▸ 1 note')
  expect((await stored(page, 'n-talk'))[0]).toMatchObject({ quote: 'unique-30-11', text: 'j\nk', place: { kind: 'conversation', turn: 30, part: 'reply' } })
  // the page's inset follows the row
  await expect.poll(() => page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue('--composer-h')) - (window.innerHeight - document.querySelector('.composer')!.getBoundingClientRect().top))).toBeCloseTo(0, 0)

  await page.reload()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(marks(page)).toHaveText(['1'])
  await expect.poll(() => tinted(page)).toEqual(['unique-30-11'])

  await page.keyboard.press('g')
  await expect(page.locator('section.turn[data-n="30"]')).toHaveAttribute('data-mounted', 'false')
  await expect(marks(page)).toHaveCount(0)
  await page.keyboard.press('G')
  await expect(marks(page)).toHaveText(['1'])
  // the number sits at the end of its passage, and moves with the text
  const off = () => page.evaluate(() => {
    const r = [...(CSS as any).highlights.get('note')][0] as Range
    const b = document.querySelector('.note-mark')!.getBoundingClientRect(), t = r.getBoundingClientRect()
    return Math.abs(b.left - t.right) + Math.abs(b.top - (t.top - 7))
  })
  await expect.poll(off).toBeLessThan(3)
  await page.mouse.wheel(0, -150)
  await expect.poll(off).toBeLessThan(3)
  await page.setViewportSize({ width: 900, height: 700 })
  await expect.poll(off).toBeLessThan(3)
})

test('the field: empty is not saved, Esc leaves the saved note, composing Enter does not save, the mark edits and deletes', async ({ page }) => {
  await talk(page, 'n-field')
  await select(page, '#content section.turn[data-n="30"]', 'unique-30-10')
  await page.keyboard.press('a')
  await input(page).press('Enter')
  await expect(field(page)).toHaveCount(0)
  await expect(page.getByTestId('notes-row')).toHaveCount(0)
  await expect.poll(() => tinted(page)).toEqual([])

  await annotate(page, '#content section.turn[data-n="30"]', 'unique-30-10', 'first')
  await marks(page).focus()
  await marks(page).press('Enter')
  await expect(input(page)).toHaveValue('first')
  await input(page).fill('changed')
  await input(page).dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(field(page)).toBeVisible()
  // a press outside does nothing and the focus stays; Tab goes round the field
  await page.mouse.click(20, 300)
  await expect(input(page)).toBeFocused()
  await input(page).press('Shift+Tab')
  await expect(page.getByTestId('note-field-save')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(field(page)).toHaveCount(0)
  await expect(marks(page)).toBeFocused()
  expect((await stored(page, 'n-field'))[0].text).toBe('first')

  await marks(page).click()
  await input(page).fill('second')
  await input(page).press('Enter')
  await expect(marks(page)).toBeFocused()
  expect((await stored(page, 'n-field'))[0].text).toBe('second')
  await marks(page).click()
  await page.getByTestId('note-field-delete').click()
  await expect(marks(page)).toHaveCount(0)
  await expect(page.getByTestId('notes-row')).toHaveCount(0)
  await expect.poll(() => tinted(page)).toEqual([])
})

test('a refused note keeps its text in the field, with the reason', async ({ page }) => {
  const many = Array.from({ length: 50 }, (_, i) => ({ id: `n${i}`, at: i, place: { kind: 'conversation', turn: 1, part: 'reply' }, quote: 'q', text: 't' }))
  await page.addInitScript(v => sessionStorage.setItem('mdp:notes:n-full', v), JSON.stringify(many))
  await talk(page, 'n-full')
  await select(page, '#content section.turn[data-n="30"]', 'unique-30-9')
  await page.keyboard.press('a')
  await input(page).fill('one too many')
  await input(page).press('Enter')
  await expect(page.getByTestId('note-error')).toContainText('At most 50 notes')
  await expect(input(page)).toHaveValue('one too many')
  await expect(input(page)).toBeFocused()
})

test('the list by keyboard: places, go to a turn that is not rendered and a closed tool call, edit, delete with the focus kept', async ({ page }) => {
  await talk(page, 'n-list')
  await annotate(page, '#content section.turn[data-n="30"]', 'unique-30-11', 'last turn')
  await page.keyboard.press('g')
  await page.evaluate(() => (window as any).__list.ctrl.scrollToTurn(2))
  await expect(page.locator('section.turn[data-n="2"]')).toHaveAttribute('data-ready', 'true')
  await page.locator('section.turn[data-n="2"] details.tool-group > summary').click()
  await page.locator('section.turn[data-n="2"] details.tool-call > summary').click()
  await annotate(page, '[data-call="b1"] [data-testid=call-output]', 'secret-output-here', 'in a call')
  await expect(marks(page)).toHaveText(['2'])
  // closed again, and far away
  await page.locator('section.turn[data-n="2"] details.tool-group > summary').click()
  await expect(marks(page)).toHaveCount(0)
  await page.keyboard.press('G')

  await rowToggle(page).press('Enter')
  await expect(page.getByTestId('notes-place')).toHaveText(['Turn 30, reply', 'Turn 2, Bash call'])
  await expect(page.getByTestId('notes-go').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByTestId('notes-go').nth(1)).toBeFocused()
  await page.keyboard.press('Enter')
  await inView(page, 'secret-output-here')
  await expect(page.getByTestId('notes-list')).toHaveCount(0)
  await expect(page.locator('.note-mark:focus')).toHaveText('2')
  await expect(page.getByTestId('notes-changed')).toHaveCount(0)

  await goTo(page, 0)
  await inView(page, 'unique-30-11')

  await rowToggle(page).press('Enter')
  await page.getByTestId('notes-edit').first().press('Enter')
  await expect(input(page)).toHaveValue('last turn')
  await input(page).press('Escape')
  await expect(page.getByTestId('notes-edit').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('notes-list')).toHaveCount(0)
  await expect(rowToggle(page)).toBeFocused()

  await rowToggle(page).press('Enter')
  await page.getByTestId('notes-delete').first().press('Enter')
  await expect(page.getByTestId('notes-delete')).toHaveCount(1)
  await expect(page.getByTestId('notes-delete')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('notes-row')).toHaveCount(0)
  await expect(page.getByTestId('composer-input')).toBeFocused()
  await expect(marks(page)).toHaveCount(0)
})

test('the review: place with lines and side, marks in both layouts, go to from the conversation, and its row behaves like the composer', async ({ page }) => {
  const s = await reviewSession(page, c, { open: false })
  await page.goto(c.d.url('review-1'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await openOn(page, 't:2', s.file('src/a.ts'))
  const a = '[data-testid=rv-file][data-path$="src/a.ts"]'
  await expect(page.locator(`${a} .diff-body[data-hl]`)).toBeVisible()
  await annotate(page, `${a} tr.dl[data-s="+"]`, 'valueTen', 'rename')
  await annotate(page, `${a} tr.dl[data-s="-"]`, 'value120 = compute', 'old one')
  const [n1, n2] = await stored(page, 'review-1')
  expect(n1.place).toEqual({ kind: 'diff', path: 'src/a.ts', scope: 'turn 2', lines: [10, 10], side: 'new' })
  expect(n2.place).toEqual({ kind: 'diff', path: 'src/a.ts', scope: 'turn 2', lines: [120, 120], side: 'old' })
  await expect(marks(page)).toHaveText(['1', '2'])
  // no composer: the row stands alone, over the review, at the bottom
  const row = (await page.getByTestId('notes-alone').boundingBox())!
  expect(row.y + row.height).toBe(800)
  expect(await page.getByTestId('notes-alone').evaluate(e => e.contains(document.elementFromPoint(20, 790)))).toBe(true)
  await page.getByTestId('rv-split').click()
  await expect(page.locator(`${a} table.split`).first()).toBeVisible()
  await expect.poll(() => tinted(page)).toEqual(['valueTen', 'value120 = compute'])
  await expect(marks(page)).toHaveText(['1', '2'])
  // the list's Esc closes the list, not the review
  await rowToggle(page).press('Enter')
  await page.keyboard.press('Escape')
  await expect(reviewEl(page)).toBeVisible()
  await page.getByTestId('rv-unified').click()

  await page.getByTestId('review-back').click()
  await expect(reviewEl(page)).toBeHidden()
  await expect(marks(page)).toHaveCount(0)
  await goTo(page, 1)
  await expect(reviewEl(page)).toBeVisible()
  await inView(page, 'value120 = compute')
  await expect(page.locator('.note-mark:focus')).toHaveText('2')
  await expect(page.getByTestId('notes-changed')).toHaveCount(0)
  // a collapsed file is opened
  await page.locator(`${a} [data-testid=rv-collapse]`).click()
  await expect(marks(page)).toHaveCount(0)
  await goTo(page, 0)
  await inView(page, 'valueTen')
  // another scope does not carry the notes of this one
  await page.getByTestId('rv-scope-session').click()
  await expect(page.getByTestId('rv-title')).toContainText('Session')
  await expect(marks(page)).toHaveCount(0)
  await goTo(page, 0)
  await expect(page.getByTestId('rv-title')).toContainText('Turn 2')
  await inView(page, 'valueTen')

  // revealed context: go to opens the gap again after a reload, and it is not called changed
  const gaps = page.locator(`${a} [data-testid=gap-all]`)
  await gaps.nth(1).click() // the lines between the two hunks
  await annotate(page, `${a} .diff-gap-wrap tr.dl`, 'value60 = compute', 'context')
  await page.reload()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await goTo(page, 2)
  await inView(page, 'value60 = compute')
  await expect(page.getByTestId('notes-changed')).toHaveCount(0)

  // an edit call's own diff in the conversation is a diff too
  await page.goto(c.d.url('review-1', '#turn-2'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const turn = page.locator('section.turn[data-n="2"]')
  await turn.locator('details.tool-group > summary').first().click()
  await turn.locator('details[data-call="e2a"] > summary').click()
  await expect(turn.locator('[data-call="e2a"] .diff-body[data-hl]')).toBeVisible()
  await annotate(page, 'section.turn[data-n="2"] [data-call="e2a"] tr.dl[data-s="+"]', 'valueTen', 'inline')
  expect((await stored(page, 'review-1'))[3].place).toEqual({ kind: 'diff', path: 'src/a.ts', scope: 'turn 2', lines: [10, 10], side: 'new' })
})

test('the file view: a note, go to from the conversation, and a changed file keeps the note with its quote', async ({ page }) => {
  const ws = path.join(c.dirs.base, 'ws')
  fs.mkdirSync(ws, { recursive: true })
  const plan = path.join(ws, 'plan.md')
  const doc = (word: string) => `# Plan\n\n${Array.from({ length: 60 }, (_, i) => `Line ${i} of the plan.`).join('\n\n')}\n\nThe ${word} sentence here.\n\nAfter it.\n`
  fs.writeFileSync(plan, doc('marked'))
  const p = new Pusher(c.d, 'n-file')
  await p.push([user('go'), asst('writing', tool('w1', 'Write', { file_path: plan, content: 'x' }, 'ok'))], { meta: { ...META, workspace: ws } })
  await page.goto(c.d.url('n-file'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const openPlan = async () => {
    await page.getByTestId('files-btn').click()
    await page.getByTestId('files-item').first().click()
    await expect(page.getByTestId('file-doc')).toContainText('After it.')
  }
  await openPlan()
  await annotate(page, '[data-testid=file-doc]', 'The marked sentence', 'reword')
  expect((await stored(page, 'n-file'))[0].place).toEqual({ kind: 'file', path: 'plan.md' })
  await expect(marks(page)).toHaveText(['1'])
  await page.getByTestId('file-back').click()
  await expect(marks(page)).toHaveCount(0)
  await goTo(page, 0)
  await inView(page, 'The marked sentence')

  fs.writeFileSync(plan, doc('rewritten'))
  await expect(page.getByTestId('file-doc')).toContainText('The rewritten sentence', { timeout: 10_000 })
  await expect(marks(page)).toHaveCount(0)
  await rowToggle(page).click()
  await expect(page.getByTestId('notes-changed')).toHaveText(' · its text has changed')
  await expect(page.getByTestId('notes-quote')).toHaveText('The marked sentence')
  // go to still lands near where it was
  await page.getByTestId('notes-go').press('Enter')
  await expect(page.getByTestId('notes-said')).toHaveText('Its text has changed')
  await expect(page.getByTestId('file-doc').getByText('The rewritten sentence here.')).toBeInViewport()
})

test('an agent step: annotated in the agent view, found from the conversation, marked inline too', async ({ page }) => {
  const p = new Pusher(c.d, 'n-agent')
  await p.push([user('go'), asst('delegating', agentCall('toolu_A', 'a1', { description: 'find usages', subagent_type: 'Explore', prompt: 'Find every usage of it.' })), asst('done')], { meta: META })
  await foreground(new AgentPusher(c.d, 'n-agent'), 'a1', 'toolu_A')
  await page.goto(c.d.url('n-agent'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.locator('[data-agent-call="toolu_A"] [data-testid=agent-row]').click()
  const inline = '#content [data-testid=agent-run] .ag-steps .assistant-msg'
  const words = 'Looking.'
  await expect(page.locator(inline).first()).toContainText(words)
  await annotate(page, inline, words, 'inline')
  const [n] = await stored(page, 'n-agent')
  expect(n.place).toEqual({ kind: 'agent', agentId: 'a1', description: 'find usages' })
  await expect(marks(page)).toHaveText(['1'])
  // the row closed: not shown, not "changed"; go to opens it
  await page.locator('[data-agent-call="toolu_A"] [data-testid=agent-row]').click()
  await expect(marks(page)).toHaveCount(0)
  await goTo(page, 0)
  await inView(page, words)
  await expect(page.getByTestId('notes-changed')).toHaveCount(0)

  // the agent view shows the same passage
  await page.locator('[data-agent-call="toolu_A"] [data-testid=agent-open]').first().click()
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await expect(marks(page)).toHaveText(['1'])
  await annotate(page, '[data-testid=agent-view] [data-testid=agent-task]', 'usage', 'in the view')
  await expect(marks(page)).toHaveText(['1', '2'])
  await page.getByTestId('agent-view-back').click()
  await goTo(page, 1)
  await expect(page.getByTestId('agent-view')).toBeVisible()
  await inView(page, 'usage')
})

test('without a composer the row stands at the bottom, under the ask banner, and Copy all copies what a send would add', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const notes = [
    { id: 'n1', at: 1, place: { kind: 'conversation', turn: 1, part: 'reply' }, quote: 'lorem ipsum', text: 'Shorter.' },
    { id: 'n2', at: 2, place: { kind: 'file', path: 'a.md' }, quote: 'x', text: 'Name it.' },
  ]
  await page.addInitScript(v => sessionStorage.setItem('mdp:notes:n-ended', v), JSON.stringify(notes))
  await talk(page, 'n-ended', { composer: false })
  await expect(page.getByTestId('composer')).toHaveCount(0)
  await expect(rowToggle(page)).toHaveText('▸ 2 notes')
  const row = (await page.getByTestId('notes-alone').boundingBox())!
  expect(row.y + row.height).toBe(800)
  expect(await page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue('--composer-h')))).toBeCloseTo(row.height, 0)
  // the newest line is above it
  await page.keyboard.press('G')
  await expect.poll(async () => (await page.getByText('unique-30-11').boundingBox())!.y).toBeLessThan(row.y)
  // the status line and the ask banner stack on the row, and the page's inset has all three
  await postStatus(c.d, 'n-ended', statusReport(c.dirs.base))
  await socketPost(path.join(c.dirs.runDir, 'ingest.sock'), '/ask', { session: 'n-ended', id: 'q1', kind: 'permission', payload: { tool: 'Bash', input: { command: 'ls' } }, answerable: true })
  const top = async (id: string) => { const b = (await page.getByTestId(id).boundingBox())!; return { top: b.y, bottom: b.y + b.height } }
  await expect(page.getByTestId('status-strip')).toBeVisible()
  await expect(page.getByTestId('ask-banner')).toBeVisible()
  await expect.poll(async () => Math.abs(Math.round((await top('status-strip')).bottom - (await top('notes-alone')).top))).toBe(0)
  await expect.poll(async () => Math.abs(Math.round((await top('ask-banner')).bottom - (await top('status-strip')).top))).toBe(0)
  // the list opens over both
  await rowToggle(page).click()
  expect(await page.getByTestId('notes-list').evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + 40, r.bottom - 6)) })).toBe(true)
  await rowToggle(page).click()

  await page.getByTestId('notes-copy').press('Enter')
  await expect(page.getByTestId('notes-said')).toHaveText('Copied 2 notes')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Notes:\n\n1. Turn 1, reply\n> lorem ipsum\nShorter.\n\n2. a.md\n> x\nName it.')
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); document.execCommand = () => false })
  await page.getByTestId('notes-copy').click()
  await expect(page.getByTestId('notes-said')).toHaveText('Could not copy the notes')
})

test('both themes: the field, the marks and the list are readable', async ({ page }, info) => {
  await talk(page, 'n-theme')
  await annotate(page, '#content section.turn[data-n="30"]', 'unique-30-9', 'First note, about this word.')
  await annotate(page, '#content section.turn[data-n="30"]', 'unique-30-10', 'Second\nwith two lines.')
  for (const theme of ['one', 'two']) {
    await rowToggle(page).click()
    await page.screenshot({ path: info.outputPath(`list-${theme}.png`) })
    await rowToggle(page).click()
    await select(page, '#content section.turn[data-n="30"]', 'unique-30-11')
    await page.keyboard.press('a')
    await page.screenshot({ path: info.outputPath(`field-${theme}.png`) })
    await input(page).press('Escape')
    await page.getByTestId('theme-btn').click()
  }
})
