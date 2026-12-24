// The cursor and a selection stay on their text while the page changes under them (cursor-copy-annotate 3.6).
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst, META, Pusher, tool, user } from './fixtures'
import { pushAll } from './fixtures/big'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { at, boxAt, clickText, mode, openPage, press, selected, SESSION, type } from './cursor-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const P = '.assistant-msg p'
const para = (i: number) => `Block ${i} text. ` + 'words that fill a few rows of the page '.repeat(6)
const paras = (n: number, from = 0) => Array.from({ length: n }, (_, i) => para(from + i)).join('\n\n')

test('a growing reply: the cursor stays on the same character and the view does not move', async ({ page }) => {
  const p = await openPage(page, c, [user('Go'), asst(paras(8))])
  await settle(page, 500)
  await page.keyboard.press('v')
  await clickText(page, P, 'Block 6')
  await type(page, 'w')
  const was = await at(page), where = await boxAt(page), y = await page.evaluate(() => scrollY)
  await p.append([asst(paras(10, 8))])
  await expect(page.locator(P).filter({ hasText: 'Block 17 text' })).toBeAttached()
  await settle(page, 700)
  expect(await at(page)).toBe(was)
  expect(await boxAt(page)).toEqual(where)
  expect(await page.evaluate(() => scrollY)).toBe(y)
  // a selection too, while the last block itself changes
  await clickText(page, P, 'Block 17')
  await type(page, 'vee')
  const sel = await selected(page)
  expect(sel).toBe('Block 17')
  await p.append([asst('Another paragraph at the very end.')])
  await settle(page, 700)
  expect(await selected(page)).toBe(sel)
  await expect(mode(page)).toHaveText('Visual')
})

test('the open file changes: the cursor follows its text; when the text is gone a selection ends', async ({ page }) => {
  const ws = path.join(c.dirs.base, 'ws')
  fs.mkdirSync(ws, { recursive: true })
  const plan = path.join(ws, 'plan.md')
  const doc = (head: string, mid: string) => `# Plan\n\n${head}\n\n${mid}\n\nThe last line stays.\n`
  fs.writeFileSync(plan, doc('Opening words.', 'The middle sentence to hold on to.'))
  const pusher = new Pusher(c.d, SESSION)
  await pushAll(pusher, [user('Edit'), asst('Done.', tool('w1', 'Write', { file_path: plan, content: 'x' }, 'ok'))], 40, { meta: { ...META, workspace: ws } })
  await page.goto(c.d.url(SESSION))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.keyboard.press('F')
  await page.getByTestId('files-item').filter({ hasText: 'plan.md' }).click()
  await expect(page.getByTestId('file-doc')).toContainText('middle sentence')
  await page.keyboard.press('v')
  await clickText(page, '.doc-body p', 'sentence')
  const change = async (text: string, expects: string) => {
    fs.writeFileSync(plan, text)
    // the daemon announces a change on disk when the session pushes
    await pusher.append([asst('Edited.', tool(`w${Math.random()}`, 'Write', { file_path: plan, content: text }, 'ok'))])
    await expect(page.getByTestId('file-doc')).toContainText(expects, { timeout: 10_000 })
    await settle(page, 400)
  }
  await change(doc('Opening words.\n\nA new paragraph above.', 'The middle sentence to hold on to.'), 'A new paragraph above')
  expect(await at(page)).toBe('sentence to hold on to.')
  await type(page, 'veee')
  expect(await selected(page)).toBe('sentence to hold')
  await change(doc('Opening words.', 'Something else entirely now.'), 'Something else entirely')
  await expect(mode(page)).toHaveText('Cursor')
  expect(await selected(page)).toBe('')
  await press(page, 'j')
  await expect(mode(page)).toHaveText('Cursor')
})
