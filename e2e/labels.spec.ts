// Quick copy's targets and labels (cursor-copy-annotate 4.1, 4.3): `y` on the real page, and what each label copies.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, META, Pusher, tool, user } from './fixtures'
import { pushAll } from './fixtures/big'
import { open, SESSION, settle, setup, teardown, type Ctx } from './list-helpers'
import { agentCall, AgentPusher, foreground } from './agent-stub'
import { openOn, reviewSession } from './review-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] })

const label = (page: Page) => page.getByTestId('label')
/** each label's letters and the thing it is on, by index */
const shown = (page: Page) => label(page).evaluateAll(els => els.map(e => ({ i: Number((e as HTMLElement).dataset.key), letters: e.textContent!, r: e.getBoundingClientRect().toJSON() })))
const layout = (page: Page) => page.evaluate(() => [...document.querySelectorAll('#content *:not(svg, svg *, .cursor-layer, .cursor-layer *)')].map(e => { const r = e.getBoundingClientRect(); return `${r.x},${r.y},${r.width},${r.height}` }).join(';') + `|${scrollY}|${document.documentElement.scrollHeight}`)
const notice = (page: Page) => page.getByTestId('cursor-notice')
const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText())
const put = (page: Page, text: string) => page.evaluate(t => navigator.clipboard.writeText(t), text)

async function openLabels(page: Page) {
  await page.keyboard.press('y')
  await expect(label(page).first()).toBeVisible()
}
/** type a label's letters and read what arrived */
async function pick(page: Page, letters: string) {
  await put(page, '(nothing)')
  await page.keyboard.type(letters)
  await expect(label(page)).toHaveCount(0)
  await expect.poll(() => clipboard(page)).not.toBe('(nothing)')
  return clipboard(page)
}
/** every thing in view, in reading order: what its label says was copied, and the text */
async function everything(page: Page): Promise<[string, string][]> {
  await openLabels(page)
  const all = (await shown(page)).sort((a, b) => a.i - b.i)
  await page.keyboard.press('Escape')
  const out: [string, string][] = []
  for (const l of all) {
    await openLabels(page)
    const text = await pick(page, l.letters)
    out.push([(await notice(page).textContent())!.replace('Copied ', ''), text])
  }
  return out
}

const PROSE = [
  '## Install it', '',
  'Run `npm ci` then `npm test`, see [the docs](docs/guide.md).', '',
  '```bash', 'npm ci', 'npm test', '```', '',
  '- first item', '- second with `x`', '  - nested', '',
  '| name | value |', '| --- | --- |', '| a | 1 |', '',
  '```mermaid', 'graph TD', '  A-->B', '```',
].join('\n')
const COMMAND = `echo ${'a-very-long-argument '.repeat(12)}end`

async function prose(page: Page) {
  // tall enough for the whole reply, so nothing starts above the view
  await page.setViewportSize({ width: 1280, height: 1800 })
  await open(page, c, [user('how do I install it?'), asst(PROSE, tool('t1', 'Bash', { command: COMMAND }, 'ok'))])
  await page.getByTestId('tool-group').locator('summary').first().click()
  await expect(page.locator('.mermaid-block svg')).toBeVisible()
  await settle(page, 400)
}

test('y labels each kind of thing once, in reading order, and each copies what it should', async ({ page }) => {
  await prose(page)
  const base = await page.evaluate(() => location.origin)
  expect(await everything(page)).toEqual([
    ['prompt', 'how do I install it?'],
    ['heading', 'Install it'],
    ['paragraph', 'Run npm ci then npm test, see the docs.'],
    ['code', 'npm ci'],
    ['code', 'npm test'],
    ['link address', `${base}/s/docs/guide.md`],
    ['code', 'npm ci\nnpm test'],
    ['list item', 'first item'],
    ['list item', 'second with x'],
    ['code', 'x'],
    ['list item', 'nested'],
    ['table row', 'name\tvalue'],
    ['table row', 'a\t1'],
    ['diagram source', 'graph TD\n  A-->B'],
    ['tool call', COMMAND],
  ])
  // the page shows the command shortened
  await expect(page.getByTestId('tool-call')).not.toContainText('end')
})

test('under the stuck prompt, the composer or an overlay, and in a closed part, nothing is labelled', async ({ page }) => {
  const filler = Array.from({ length: 30 }, (_, i) => `Filler ${i} here.`).join('\n\n')
  await open(page, c, [user('q'), asst(`Target paragraph.\n\n${filler}`, tool('t', 'Bash', { command: 'hidden-command' }, 'o'))])
  await settle(page, 300)
  const texts = async () => (await everything(page)).map(t => t[1])
  // the group is closed: its call is not a thing
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await settle(page, 300)
  expect(await texts()).not.toContain('hidden-command')
  // put the first paragraph's start behind the stuck prompt
  const para = page.getByText('Target paragraph.')
  await para.evaluate(el => scrollTo(0, scrollY + el.getBoundingClientRect().top - (document.querySelector('header')!.getBoundingClientRect().bottom + 20)))
  await settle(page, 400)
  await expect(page.getByTestId('sticky-prompt').first()).toBeVisible()
  const under = await texts()
  expect(under).not.toContain('Target paragraph.')
  expect(under).toContain('Filler 0 here.')
  // behind something that covers the lower half, as the composer does
  await page.evaluate(() => {
    const d = document.createElement('div')
    d.id = 'cover'
    d.style.cssText = 'position:fixed;left:0;right:0;top:450px;bottom:0;background:#000;z-index:50'
    document.body.appendChild(d)
  })
  await openLabels(page)
  const low = (await shown(page)).map(l => l.r.y)
  expect(low.length).toBeGreaterThan(3)
  expect(Math.max(...low)).toBeLessThan(450)
})

test('labels change no layout, hide no other, say what they are for and take their keys', async ({ page }) => {
  // the working indicator's spinner would otherwise turn between the two readings
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prose(page)
  const before = await layout(page)
  await openLabels(page)
  await expect(label(page)).toHaveCount(15)
  expect(await layout(page)).toBe(before)
  await expect(page.getByTestId('label-status')).toHaveText('15 labels to copy')
  await expect(page.getByTestId('label-hint')).toContainText('Copy')
  const all = await shown(page)
  for (const [k, a] of all.entries()) {
    for (const b of all.slice(k + 1)) expect(a.r.x < b.r.right && b.r.x < a.r.right && a.r.y < b.r.bottom && b.r.y < a.r.bottom, `${a.letters}/${b.letters}`).toBe(false)
  }
  // the page's keys are the labels': `t` does not open the turns list, and the letter that is no label takes them down
  await page.keyboard.press('Enter')
  await expect(label(page)).toHaveCount(0)
  await openLabels(page)
  // the command's label copies the command, and the notice says so
  expect(await pick(page, all.find(l => l.i === 14)!.letters)).toBe(COMMAND)
  await expect(notice(page)).toHaveText('Copied tool call')
  await expect.poll(() => page.evaluate(() => (CSS as any).highlights.has('cursor-yank'))).toBe(true)
  expect(await layout(page)).toBe(before)

  await page.keyboard.press('a')
  await expect(page.getByTestId('label-status')).toHaveText('15 labels to annotate')
  await expect(page.getByTestId('label-hint')).toContainText('Note')
  await page.keyboard.press('Escape')
  await expect(label(page)).toHaveCount(0)

  // cursor mode's `y`: two letters, none starting with a key that can follow `y`
  await page.keyboard.press('v')
  await page.keyboard.press('y')
  const two = await shown(page)
  expect(two.every(l => l.letters.length === 2 && 'sdcmopqruvxz'.includes(l.letters[0]!))).toBe(true)
  await page.keyboard.press(two[0]!.letters[0]!)
  await expect(label(page)).toHaveCount(two.filter(l => l.letters[0] === two[0]!.letters[0]).length)
  await expect(label(page).first()).toHaveText(two[0]!.letters[1]!)
  await page.keyboard.press('Backspace')
  await expect(label(page)).toHaveCount(two.length)
  await page.keyboard.press('Escape')
  await expect(label(page)).toHaveCount(0)
})

test('another key, a click, the reader’s scroll and a resize take the labels down and do nothing else', async ({ page }) => {
  const filler = Array.from({ length: 60 }, (_, i) => `Filler ${i} here.`).join('\n\n')
  await open(page, c, [user('q'), asst(`See [elsewhere](https://example.com/x).\n\n${filler}`)])
  await settle(page, 300)
  await page.evaluate(() => scrollTo(0, 0))
  await settle(page, 300)
  await openLabels(page)
  await page.keyboard.press('1')
  await expect(label(page)).toHaveCount(0)

  await openLabels(page)
  const pages: unknown[] = []
  page.context().on('page', p => pages.push(p))
  await page.getByRole('link', { name: 'elsewhere' }).click()
  await expect(label(page)).toHaveCount(0)
  await settle(page, 300)
  expect(pages).toEqual([])

  await openLabels(page)
  await page.mouse.move(600, 400)
  await page.mouse.wheel(0, 300)
  await expect(label(page)).toHaveCount(0)

  await settle(page, 300)
  await openLabels(page)
  // a scroll with no new content (a dragged scrollbar)
  await page.evaluate(() => scrollBy(0, 100))
  await expect(label(page)).toHaveCount(0)

  await openLabels(page)
  await page.setViewportSize({ width: 1100, height: 900 })
  await expect(label(page)).toHaveCount(0)
})

test('output arriving keeps each label on its thing, or takes it away with it', async ({ page }) => {
  const p = await open(page, c, [user('q'), asst('Stays put.\n\nAlso `here`.')])
  await settle(page, 300)
  await openLabels(page)
  const before = await shown(page)
  const code = before.find(l => l.i === 3)!
  const gap = () => page.evaluate(i => document.querySelector(`[data-testid="label"][data-key="${i}"]`)!.getBoundingClientRect().top - document.querySelector('.assistant-msg code')!.getBoundingClientRect().top, code.i)
  const was = await gap()
  // follow mode scrolls the page as the reply grows: the labels move with their things
  await p.append([asst(Array.from({ length: 12 }, (_, i) => `More ${i}.`).join('\n\n'))])
  await expect(page.getByText('More 11.')).toBeVisible()
  await settle(page, 400)
  await expect.poll(async () => Math.abs((await gap()) - was)).toBeLessThan(2)
  expect(await pick(page, code.letters)).toBe('here')

  // an element that is replaced takes its label with it
  await openLabels(page)
  const n = await label(page).count()
  await page.evaluate(() => { const el = document.querySelector('.assistant-msg code')!; el.replaceWith(el.cloneNode(true)) })
  await expect(label(page)).toHaveCount(n - 1)
})

test('the review: paths and hunks, labels readable over added and removed lines in both themes', async ({ page }) => {
  await reviewSession(page, c)
  await openOn(page, 's', 'src/a.ts')
  await expect(page.locator('.diff-hunk tr.dl').first()).toBeVisible()
  await settle(page, 600)
  const found = await everything(page)
  expect(found.find(t => t[0] === 'path')![1]).toBe('src/a.ts')
  const hunk = found.find(t => t[0] === 'new lines')![1]
  expect(hunk).toContain('export const valueTen')
  expect(hunk).not.toContain('export const value10 =')
  // the same text the hunk's own menu gives
  await page.getByTestId('hunk-btn').first().click()
  await page.getByTestId('copy-new').first().click()
  await expect.poll(() => clipboard(page)).toBe(hunk)
  await page.keyboard.press('Escape')
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())

  for (const theme of ['dark', 'light']) {
    await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme)
    await openLabels(page)
    const ratio = await label(page).first().evaluate(el => {
      const lum = (c: string) => {
        const [r, g, b] = c.match(/[\d.]+/g)!.slice(0, 3).map(v => Number(v) / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      }
      const s = getComputedStyle(el)
      const [a, b] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x)
      return { ratio: (a! + 0.05) / (b! + 0.05), alpha: s.backgroundColor.startsWith('rgb('), font: s.fontFamily, animation: s.animationName }
    })
    expect(ratio.ratio).toBeGreaterThanOrEqual(4.5)
    expect(ratio.alpha).toBe(true)
    expect(ratio.font).toContain('monospace')
    expect(ratio.animation).toBe('none')
    await page.screenshot({ path: `test-results/labels-${theme}.png` })
    await page.keyboard.press('Escape')
    // Esc took the labels only
    await expect(page.getByTestId('review-view')).toBeVisible()
  }
  // another view in front ends them
  await openLabels(page)
  await page.evaluate(() => (window as any).__review.closeReview())
  await expect(label(page)).toHaveCount(0)
})

test('the agent view: its task, its steps and a nested call', async ({ page }) => {
  await open(page, c, [user('q'), asst('Agent.', agentCall('ag1', 'agent-x', { description: 'find usages', prompt: 'long task' }))])
  const ap = new AgentPusher(c.d, SESSION)
  await foreground(ap, 'agent-x', 'ag1')
  await settle(page, 500)
  // in the conversation: the agent's row, whose label copies what it was asked in short
  await expect(page.getByTestId('agent-row')).toBeVisible()
  expect((await everything(page)).filter(t => t[0] === 'agent call').map(t => t[1])).toEqual(['find usages'])
  await page.getByTestId('agent-row').click()
  await page.getByTestId('agent-actions').getByTestId('agent-open').first().click()
  const view = page.getByTestId('agent-view')
  await expect(view).toBeVisible()
  await view.getByTestId('tool-group').locator('summary').first().click()
  await settle(page, 500)
  const found = await everything(page)
  expect(found.filter(t => t[0] === 'prompt').map(t => t[1])).toEqual(['Find every usage of the old API'])
  expect(found.filter(t => t[0] === 'tool call').map(t => t[1])).toEqual(['/w/a.ts', 'old', 'echo nested-output'])
  // only the front view's things: every label is over it
  await openLabels(page)
  const box = (await view.boundingBox())!
  for (const l of await shown(page)) expect(l.r.x).toBeGreaterThanOrEqual(box.x - 8)
})

test('the file view: the file’s own things, not those under it', async ({ page }) => {
  const ws = path.join(c.dirs.base, 'ws')
  fs.mkdirSync(ws, { recursive: true })
  const file = path.join(ws, 'plan.md')
  fs.writeFileSync(file, '# The plan\n\nSee `step one`.\n')
  const pusher = new Pusher(c.d, SESSION)
  await pushAll(pusher, [user('q'), asst('Wrote.', tool('w', 'Write', { file_path: file, content: 'x' }, 'ok'))], 40, { meta: { ...META, workspace: ws } })
  await page.goto(c.d.url(SESSION))
  await page.getByTestId('files-btn').click()
  await page.getByTestId('files-item').click()
  await expect(page.getByTestId('file-doc')).toContainText('step one')
  await page.keyboard.press('F')
  await settle(page, 500)
  expect(await everything(page)).toEqual([['heading', 'The plan'], ['paragraph', 'See step one.'], ['code', 'step one']])
})

test('finding the things on a full screen is quick @perf', async ({ page }) => {
  const row = (i: number) => `Line ${i} with \`code ${i}\` and [link](https://example.com/${i}).`
  const msgs = Array.from({ length: 40 }, (_, t) => [user(`q${t}`), asst(Array.from({ length: 30 }, (_, i) => row(i)).join('\n\n'), tool(`t${t}`, 'Bash', { command: 'ls' }, 'x'))]).flat()
  await open(page, c, msgs)
  await settle(page, 800)
  const ms = await page.evaluate(async () => {
    const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    const times: number[] = []
    let n = 0
    for (let k = 0; k < 7; k++) {
      await new Promise(r => requestAnimationFrame(r))
      // the whole key press: finding the things, building the view's lines and drawing
      const t0 = performance.now()
      press('y')
      times.push(performance.now() - t0)
      n = document.querySelectorAll('[data-testid=label]').length
      press('Escape')
    }
    return { n, median: times.sort((a, b) => a - b)[3], max: times.at(-1) }
  })
  console.log('labels', JSON.stringify(ms))
  expect(ms.n).toBeGreaterThan(30)
  expect(ms.max).toBeLessThan(50)
})
