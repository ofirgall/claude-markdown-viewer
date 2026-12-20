import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, META, Pusher, tool, user } from './fixtures'
import { pushAll } from './fixtures/big'
import type { SessionMessage } from '../src/shared/messages'
import { settle, setup, teardown, type Ctx } from './list-helpers'

let c: Ctx
let ws: string
test.beforeEach(async () => { c = await setup(); ws = path.join(c.dirs.base, 'ws'); fs.mkdirSync(path.join(ws, 'docs'), { recursive: true }) })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(14)
const reply = (k: number) => asst(Array.from({ length: 24 }, (_, i) => para(k, i)).join('\n\n'))
const long = (v: string) => `# ${v}\n\n` + Array.from({ length: 80 }, (_, i) => `Line ${i} of the plan. ` + 'word '.repeat(20)).join('\n\n') + '\n'

async function openSession(page: Page, hash: string) {
  const plan = path.join(ws, 'docs', 'plan.md'), notes = path.join(ws, 'notes.txt'), old = path.join(ws, 'old.md')
  fs.writeFileSync(plan, long('Plan v1')); fs.writeFileSync(notes, 'plain'); fs.writeFileSync(old, '# Old file\n')
  const m: SessionMessage[] = []
  for (let t = 1; t <= 14; t++) {
    m.push(user(`Prompt of turn ${t}`))
    const edits = t === 12
      ? [tool('w1', 'Write', { file_path: plan, content: 'x' }, 'ok'), tool('e1', 'Edit', { file_path: notes }, 'ok')]
      : t === 3 ? [tool('e3', 'Edit', { file_path: old }, 'ok')] : []
    m.push(asst(`Working on turn ${t}.`, ...edits), reply(t))
  }
  const p = new Pusher(c.d, 'files-1')
  await pushAll(p, m, 40, { meta: { ...META, workspace: ws } })
  await page.goto(c.d.url('files-1', hash))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  return { p, plan, notes, old }
}

const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const secTop = (page: Page, n: number) => page.evaluate(k => document.querySelector(`section.turn[data-n="${k}"]`)!.getBoundingClientRect().top, n)
const follow = (page: Page) => page.getByTestId('follow-btn').evaluate(b => b.classList.contains('active'))
const panel = (page: Page) => page.getByTestId('files-panel')

test('the panel lists the current turn\'s files; hover peeks, F pins', async ({ page }) => {
  await openSession(page, '#turn-12')
  await expect.poll(() => cur(page)).toBe(12)
  await page.mouse.move(400, 400)
  await expect(panel(page)).not.toHaveClass(/open/)
  await page.getByTestId('files-edge').hover()
  await expect(panel(page)).toHaveClass(/open/)
  const items = page.getByTestId('files-item')
  await expect(items).toHaveCount(2)
  await expect(items.nth(0)).toContainText('docs/plan.md')
  await expect(items.nth(0)).toContainText('Write')
  await expect(items.nth(1)).toContainText('notes.txt')
  await expect(items.nth(1)).toContainText('Edit')
  // the daemon serves changes: every row offers its diff, and a file that is not Markdown is no longer tagged so
  await expect(items.nth(1)).not.toContainText('not Markdown')
  await expect(page.getByTestId('files-diff')).toHaveCount(2)
  expect(await items.nth(0).innerText()).not.toContain(ws) // relative to the workspace
  await page.getByTestId('files-all').click()
  await expect(items).toHaveCount(3)
  await page.getByTestId('files-all').click()
  // leaving closes the peek
  await page.mouse.move(400, 400)
  await expect(panel(page)).not.toHaveClass(/open/)
  // F pins; the pointer leaving does not close it; F again does
  await page.keyboard.press('F')
  await expect(panel(page)).toHaveClass(/pinned/)
  await expect(panel(page)).toHaveClass(/open/)
  await page.mouse.move(300, 300); await settle(page, 500)
  await expect(panel(page)).toHaveClass(/open/)
  await page.keyboard.press('F')
  await expect(panel(page)).not.toHaveClass(/open/)
  // the header button pins too, and hovering it peeks
  await page.getByTestId('files-btn').hover()
  await expect(panel(page)).toHaveClass(/open/)
  await page.mouse.move(300, 300)
  await expect(panel(page)).not.toHaveClass(/open/)
  await page.getByTestId('files-btn').click()
  await expect(panel(page)).toHaveClass(/pinned/)
  await page.getByTestId('files-btn').click()
  await page.mouse.move(300, 300)
  await expect(panel(page)).not.toHaveClass(/open/)
  // scrolling into turn 3 changes the list
  await page.keyboard.press('g')
  await expect.poll(() => cur(page)).toBe(1)
  await page.keyboard.press('l')
  await expect.poll(() => cur(page)).toBe(2)
  await page.keyboard.press('l')
  await expect.poll(() => cur(page)).toBe(3)
  await page.keyboard.press('F')
  await expect(items).toHaveCount(1)
  await expect(items.first()).toContainText('old.md')
})

test('open a Markdown file, edit it on disk, the page updates within 1 s; Esc and browser Back restore the position', async ({ page }) => {
  const { plan } = await openSession(page, '#turn-12')
  await expect.poll(() => cur(page)).toBe(12)
  await page.mouse.move(640, 500)
  await page.mouse.wheel(0, 900)
  await settle(page, 600)
  const before = { y: await page.evaluate(() => scrollY), top: await secTop(page, 12), cur: await cur(page), follow: await follow(page) }
  expect(before.follow).toBe(false)

  await page.getByTestId('files-edge').hover()
  await page.getByTestId('files-item').first().click()
  const view = page.getByTestId('file-view')
  await expect(view).toBeVisible()
  await expect(page.getByTestId('file-path')).toHaveText('docs/plan.md')
  await expect(page.getByTestId('file-doc')).toContainText('Plan v1')

  // live: the page shows the new content within a second of the write
  const t0 = Date.now()
  fs.writeFileSync(plan, long('Plan v2 edited'))
  await expect(page.getByTestId('file-doc')).toContainText('Plan v2 edited', { timeout: 1000 })
  console.log(`file update visible after ${Date.now() - t0} ms`)

  // gated: the conversation keymap and search are off; j/G scroll the file, not the page
  await page.mouse.move(640, 500)
  await page.keyboard.press('/')
  await expect(page.getByTestId('search-btn')).not.toHaveClass(/active/)
  await page.keyboard.press('G')
  await expect.poll(() => view.evaluate(e => e.scrollTop)).toBeGreaterThan(500)
  await page.keyboard.press('j')
  await page.keyboard.press('g')
  await expect.poll(() => view.evaluate(e => e.scrollTop)).toBe(0)
  await page.mouse.wheel(0, -300)
  await settle(page, 300)
  expect(await page.evaluate(() => scrollY)).toBe(before.y)
  expect(await follow(page)).toBe(false)

  const same = async () => {
    await settle(page, 300)
    expect(Math.abs((await secTop(page, 12)) - before.top)).toBeLessThanOrEqual(2)
    expect(Math.abs((await page.evaluate(() => scrollY)) - before.y)).toBeLessThanOrEqual(2)
    expect(await cur(page)).toBe(before.cur)
    expect(await follow(page)).toBe(before.follow)
    await expect(view).toBeHidden()
  }
  await page.keyboard.press('Escape')
  await same()
  expect(page.url()).toContain('#turn-12') // the address is unchanged

  // browser Back and Forward
  await page.getByTestId('files-edge').hover()
  await page.getByTestId('files-item').first().click()
  await expect(view).toBeVisible()
  await page.goBack()
  await same()
  await page.goForward()
  await expect(view).toBeVisible()
  await page.getByTestId('file-back').click() // the button
  await same()
  // a file that is not Markdown opens its diff: the review of its turn, over the conversation as the file view is
  await page.getByTestId('files-edge').hover()
  await page.getByTestId('files-item').nth(1).click()
  await expect(page.getByTestId('review-view')).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 12')
  await page.keyboard.press('Escape')
  await same()
})

test('back restores follow when the conversation is followed', async ({ page }) => {
  await openSession(page, '')
  await page.waitForFunction(() => { const e = document.scrollingElement!; return e.scrollHeight - e.clientHeight - e.scrollTop <= 2 })
  expect(await follow(page)).toBe(true)
  await page.getByTestId('files-btn').click() // pinned; turn 14 has no files, so use All
  await page.getByTestId('files-all').click()
  await page.getByTestId('files-item').first().click()
  await expect(page.getByTestId('file-view')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('file-view')).toBeHidden()
  await settle(page, 400)
  expect(await follow(page)).toBe(true)
  expect(await page.evaluate(() => { const e = document.scrollingElement!; return e.scrollHeight - e.clientHeight - e.scrollTop })).toBeLessThanOrEqual(2)
})
