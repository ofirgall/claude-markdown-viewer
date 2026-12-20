import { test, expect, type Page } from './test'
import { asst, results, tool, user } from './fixtures'
import { open, settle, setup, teardown, type Ctx } from './list-helpers'
import { editCall, lines, writeCall } from '../src/daemon/changes-fixtures'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const blobRequests = (page: Page) => {
  const urls: string[] = []
  page.on('request', r => { if (r.url().includes('/blob/')) urls.push(r.url()) })
  return urls
}

test('a group shows count, names, failures and the running call', async ({ page }) => {
  await open(page, c, [
    user('q'),
    asst('Working.', tool('a', 'Bash', { command: 'ls' }, 'a.txt'), tool('b', 'Read', { file_path: '/x' }, 'nope', true), tool('c', 'Bash', { command: 'sleep 9' })),
  ])
  const g = page.getByTestId('tool-group')
  await expect(g.locator('summary').first()).toContainText('3 tool calls: Bash ×2, Read')
  await expect(g.getByTestId('tg-failed')).toContainText('1 failed')
  await expect(g.getByTestId('tg-running')).toContainText('running: Bash — sleep 9')
})

test('no blob is requested until a call opens; input and output then load', async ({ page }) => {
  const urls = blobRequests(page)
  await open(page, c, [user('q'), asst('Working.', tool('a', 'Bash', { command: 'echo hello-input' }, 'hello-output\nline two'))])
  await settle(page, 500)
  await page.getByTestId('tool-group').locator('summary').first().click() // opening the group shows the calls, still no blobs
  await expect(page.getByTestId('tool-call')).toHaveCount(1)
  await settle(page, 400)
  expect(urls).toEqual([])
  await page.getByTestId('tool-call').locator('summary').click()
  await expect(page.getByTestId('call-input')).toContainText('hello-input')
  await expect(page.getByTestId('call-output')).toContainText('hello-output')
  expect(urls).toHaveLength(2)
  // closing and opening again does not fetch again (blobs are immutable)
  await page.getByTestId('tool-call').locator('summary').click()
  await page.getByTestId('tool-call').locator('summary').click()
  await expect(page.getByTestId('call-output')).toContainText('hello-output')
  expect(urls).toHaveLength(2)
})

test('a truncated blob says so and loads in full on request', async ({ page }) => {
  const urls = blobRequests(page)
  const big = ('x'.repeat(99) + '\n').repeat(12_000) // 1.2 MB, over the daemon's 1 MB cut
  await open(page, c, [user('q'), asst('Big.', tool('a', 'Bash', { command: 'cat big' }, big))])
  await page.getByTestId('tool-group').locator('summary').first().click()
  await page.getByTestId('tool-call').locator('summary').click()
  const note = page.getByTestId('call-truncated')
  await expect(note).toContainText('of 1.1 MB')
  expect(urls.some(u => u.endsWith('?full=1'))).toBe(false)
  await page.getByTestId('call-full').click()
  await expect(note).toHaveCount(0, { timeout: 15_000 })
  expect(urls.some(u => u.endsWith('?full=1'))).toBe(true)
})

test('expand all and collapse all from the header; open state survives remount', async ({ page }) => {
  const msgs = [user('first'), asst('Run.', tool('a', 'Bash', { command: 'run-a' }, 'out-a'), tool('b', 'Read', { file_path: '/b' }, 'out-b'))]
  for (let i = 2; i <= 30; i++) msgs.push(user(`q${i}`), asst(`${'Filler paragraph so each turn is tall. '.repeat(40)}`, tool(`t${i}`, 'Bash', { command: `c${i}` }, `o${i}`)))
  await open(page, c, msgs, '#turn-1')
  const turn1 = page.locator('section.turn[data-n="1"]')
  await expect(turn1.getByTestId('tool-group')).toBeAttached()

  // the header button opens every group and call, and closes them again
  await page.getByTestId('tools-btn').click()
  await expect(turn1.getByTestId('tool-group')).toHaveAttribute('open', '')
  await expect(turn1.getByTestId('tool-call').first()).toHaveAttribute('open', '')
  await expect(turn1.getByTestId('call-output').first()).toContainText('out-a')
  await page.getByTestId('tools-btn').click()
  await expect(turn1.getByTestId('tool-group')).not.toHaveAttribute('open', '')

  // open the group and its second call by hand
  await turn1.getByTestId('tool-group').locator('summary').first().click()
  await turn1.getByTestId('tool-call').nth(1).locator('summary').click()
  await expect(turn1.getByTestId('call-output')).toContainText('out-b')

  // scroll far away until turn 1 is a stand-in, then back: still open
  await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight))
  await expect(turn1).toHaveAttribute('data-mounted', 'false', { timeout: 10_000 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(turn1).toHaveAttribute('data-mounted', 'true')
  await expect(turn1.getByTestId('tool-group')).toHaveAttribute('open', '')
  await expect(turn1.getByTestId('tool-call').nth(1)).toHaveAttribute('open', '')
  await expect(turn1.getByTestId('tool-call').nth(0)).not.toHaveAttribute('open', '')
  await expect(turn1.getByTestId('call-output')).toContainText('out-b')
})

test('a running call opened by hand fills in when it finishes, and stays open', async ({ page }) => {
  const p = await open(page, c, [user('q'), asst('Run.', tool('r', 'Bash', { command: 'run-r' }))])
  await page.getByTestId('tool-group').locator('summary').first().click()
  await page.getByTestId('tool-call').locator('summary').click()
  await expect(page.getByTestId('call-running')).toBeVisible()
  await p.append([results({ id: 'r', text: 'finished-r' })])
  await expect(page.getByTestId('call-output')).toContainText('finished-r')
  await expect(page.locator('.tool-call.call-done')).toHaveCount(1)
  await expect(page.getByTestId('tool-call')).toHaveAttribute('open', '')
  await expect(page.getByTestId('tg-running')).toHaveCount(0)
})

// ---- edit calls (change-review 10.2): counts on the row and the group, the diff inside, the raw input and output one step further
const WS = '/home/me/projects/fixture-repo'
const E0 = lines(40, 'e')
const E1 = E0.replace('e 10\ne 11\ne 12\n', lines(12, 'E')) // +12 −3
const editTurn = () => [
  user('q'),
  asst('Editing.', editCall('ed', `${WS}/src/e.ts`, E0, E1), writeCall('wr', `${WS}/src/long.ts`, null, lines(200, 'w')),
    tool('fx', 'Edit', { file_path: `${WS}/src/e.ts`, old_string: 'nope', new_string: 'x' }, 'String to replace not found in file.', true)),
  asst('Done.'),
]
const call = (page: Page, id: string) => page.locator(`[data-call="${id}"]`)

test('an edit call shows +12 −3 on its row and the group its total, with nothing fetched; opening shows its diff with line numbers', async ({ page }) => {
  const urls: string[] = []
  page.on('request', r => { if (/\/(blob|changes)\//.test(r.url())) urls.push(r.url()) })
  await open(page, c, editTurn())
  const g = page.getByTestId('tool-group')
  await expect(g.getByTestId('tg-counts')).toHaveText('+212 −3')
  await g.locator('summary').first().click()
  await expect(call(page, 'ed').getByTestId('call-counts')).toHaveText('+12 −3')
  await expect(call(page, 'wr').getByTestId('call-counts')).toHaveText('+200 −0')
  await settle(page, 400)
  expect(urls).toEqual([])
  await call(page, 'ed').locator('summary').first().click()
  const diff = call(page, 'ed').getByTestId('inline-diff')
  await expect(diff.locator('tr.dl[data-s="+"]')).toHaveCount(12)
  await expect(diff.locator('tr.dl[data-s="-"]')).toHaveCount(3)
  await expect(diff.locator('.dn[data-n="10"]').first()).toBeAttached() // line numbers are known
  expect(urls.filter(u => u.includes('/blob/'))).toHaveLength(1) // the change record, not the input or output
  await expect(call(page, 'ed').getByTestId('call-input')).toHaveCount(0)
  // the raw input and output, one step further
  await call(page, 'ed').getByTestId('call-raw').locator('summary').click()
  await expect(call(page, 'ed').getByTestId('call-input')).toContainText('old_string')
  await expect(call(page, 'ed').getByTestId('call-output')).toContainText('updated successfully')
  await call(page, 'ed').locator('summary').first().evaluate(e => window.scrollBy({ top: e.getBoundingClientRect().top - 160, behavior: 'instant' }))
  await settle(page, 300)
  await page.screenshot({ path: '/private/tmp/claude-501/s/059002734234/scratchpad/cr-ui2/inline-diff.png' })
})

test('a long edit shows its first 120 lines and opens the rest in the review; a failed edit opens as other calls do', async ({ page }) => {
  await open(page, c, editTurn())
  await page.getByTestId('tool-group').locator('summary').first().click()
  await call(page, 'wr').locator('summary').first().click()
  const diff = call(page, 'wr').getByTestId('inline-diff')
  await expect(diff.locator('tr.dl')).toHaveCount(120)
  await expect(diff.getByTestId('inline-more')).toHaveText(/80 more lines/)
  // the failed call: no counts, its input and output as before
  await expect(call(page, 'fx').getByTestId('call-counts')).toHaveCount(0)
  await call(page, 'fx').locator('summary').first().click()
  await expect(call(page, 'fx').getByTestId('call-output')).toContainText('not found')
  await expect(call(page, 'fx').getByTestId('inline-diff')).toHaveCount(0)
  // "Open in review": the turn's review on that file
  await diff.getByTestId('call-open-review').click()
  await expect(page.getByTestId('review-view')).toBeVisible()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 1')
  await expect(page.locator(`.rv-li[data-path="${WS}/src/long.ts"]`)).toHaveAttribute('aria-current', 'true')
})

test('an edit call from a turn stored before the feature takes its diff from the turn\'s changes', async ({ page }) => {
  // the turn resource as an older daemon stored it: the calls carry no change
  await page.route(/\/api\/s\/[^/]+\/t\/1(\?|$)/, async route => {
    const r = await route.fetch()
    const t = await r.json()
    for (const it of t.items) if (it.kind === 'tools') for (const cl of it.calls) delete cl.change
    await route.fulfill({ response: r, json: t })
  })
  const urls: string[] = []
  page.on('request', r => { if (r.url().includes('/changes/')) urls.push(r.url()) })
  await open(page, c, editTurn())
  await expect(page.getByTestId('tg-counts')).toHaveCount(0)
  await page.getByTestId('tool-group').locator('summary').first().click()
  await expect(call(page, 'ed').getByTestId('call-counts')).toHaveCount(0)
  await call(page, 'ed').locator('summary').first().click()
  await expect(call(page, 'ed').getByTestId('inline-diff').locator('tr.dl[data-s="+"]')).toHaveCount(12)
  expect(urls.some(u => /\/changes\/t\/1\b/.test(u))).toBe(true)
})
