// Images pasted in the terminal, end to end (terminal-prompt-images task 5.1): the real daemon reads a made-up transcript under its
// own projects root, and the open page shows chips and thumbnails without a reload.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { png } from '../src/daemon/attachment-fixtures'
import { companion, jsonl, pasted, reply, userRow } from '../src/daemon/transcript-fixtures'
import { asst, META, Pusher, user } from './fixtures'
import { startDaemon } from './daemon'
import { setup, teardown, type Ctx } from './list-helpers'

const SESSION = 'term-1'
let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })

/** Append rows to the session's transcript. */
function record(rows: object[], sid = SESSION) {
  const dir = path.join(c.dirs.projectsDir, '-home-me')
  fs.mkdirSync(dir, { recursive: true })
  fs.appendFileSync(path.join(dir, `${sid}.jsonl`), jsonl(rows))
}
const sec = (page: Page, n: number) => page.locator(`section.turn[data-n="${n}"]`)
const chips = (page: Page, n: number) => sec(page, n).locator('.img-chip')
const tiles = (page: Page, n: number) => sec(page, n).getByTestId('att-tile')
const loaded = (page: Page, n: number) => expect.poll(() => tiles(page, n).locator('img').evaluateAll(l => l.filter(i => (i as HTMLImageElement).naturalWidth > 0).length))

test('images recorded after the prompt appear on the open page while the reply streams, and stay', async ({ page }) => {
  const p = new Pusher(c.d, SESSION)
  record([userRow('hello'), reply()])
  await p.push([user('hello'), asst('Hi.')], { meta: META })
  await page.goto(c.d.url(SESSION))
  await expect(sec(page, 1)).toContainText('Hi.')
  await page.evaluate(() => { (window as any).__same = true })

  const prompt = 'current style [Image #1], new section [Image #2]'
  await p.append([user(prompt), asst('Looking')])
  await expect(sec(page, 2)).toContainText('Looking')
  await expect(chips(page, 2)).toHaveCount(0)
  await expect(sec(page, 2).getByTestId('user-prompt')).toContainText(prompt)

  record([pasted(prompt, [png(40, 30), png(50, 20)], [1, 2], { promptId: 'p2' })])
  for (let i = 1; i <= 12; i++) { // the reply goes on: each push names the seq it was last answered
    await p.push([asst(`Looking ${'.'.repeat(i)} step ${i}`)], {}, p.sent - 1)
    await page.waitForTimeout(100)
  }
  await expect(chips(page, 2)).toHaveText(['[Image #1]', '[Image #2]'])
  await expect(tiles(page, 2)).toHaveCount(2)
  await loaded(page, 2).toBe(2)
  await expect(sec(page, 2)).toContainText('step 12')

  await p.append([user('thanks'), asst('Done.')], { ended: true })
  await expect(sec(page, 3)).toContainText('Done.')
  await expect(chips(page, 2)).toHaveCount(2)
  expect(await page.evaluate(() => (window as any).__same)).toBe(true) // never reloaded

  await c.d.kill()
  c.d = await startDaemon(c.dirs, { webRoot: path.join(c.dirs.base, 'web') })
  await page.goto(c.d.url(SESSION))
  await expect(chips(page, 2)).toHaveCount(2)
  await loaded(page, 2).toBe(2)
})

test('a conversation recorded without its images gets them when opened; a typed marker stays text', async ({ page }) => {
  const p = new Pusher(c.d, SESSION)
  const command = '<command-message>review</command-message>\n<command-name>/review</command-name>\n<command-args>this [Image #3]</command-args>'
  await p.push([user(command), asst('One.'), user('in the terminal you see [Image #1]'), asst('Two.')], { meta: META, ended: true })
  record([userRow(command), companion([png(40, 30)]), reply(), userRow('in the terminal you see [Image #1]', { promptId: 'p2' }), reply()])
  await page.goto(c.d.url(SESSION))
  await expect(chips(page, 1)).toHaveText(['[Image #3]'])
  await expect(tiles(page, 1)).toHaveCount(1)
  await loaded(page, 1).toBe(1)
  await expect(sec(page, 2).getByTestId('user-prompt')).toContainText('[Image #1]')
  await expect(chips(page, 2)).toHaveCount(0)
  await expect(tiles(page, 2)).toHaveCount(0)
})
