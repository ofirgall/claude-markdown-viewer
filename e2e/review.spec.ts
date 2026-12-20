// The review view on the desktop page (change-review 9.1–9.5): over the conversation and back, the file list and the
// stacked sections, the four scopes, live updates that keep the reader's place, viewed marks.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { asst, results, tool, user } from './fixtures'
import { editCall, lines } from '../src/daemon/changes-fixtures'
import { A1, A2, bigGitStub, fileSections, openOn, reviewEl, reviewSession, SESSION, stubGit, type GitStub } from './review-helpers'
import { structuredPatch } from 'diff'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const SHOTS = '/private/tmp/claude-501/s/059002734234/scratchpad/cr-ui'
const cur = (page: Page) => page.evaluate(() => Number(document.documentElement.dataset.currentTurn))
const secTop = (page: Page, n: number) => page.evaluate(k => document.querySelector(`section.turn[data-n="${k}"]`)!.getBoundingClientRect().top, n)
const follow = (page: Page) => page.getByTestId('follow-btn').evaluate(b => b.classList.contains('active'))
const rvScroll = (page: Page) => reviewEl(page).evaluate(e => e.scrollTop)
const sec = (page: Page, path: string) => page.locator(`section.rv-file[data-path="${path}"]`)

test('opens over a turn mid-conversation and returns by button, Esc and Back to the same place and follow state', async ({ page }) => {
  await reviewSession(page, c, { hash: '#turn-6' })
  await expect.poll(() => cur(page)).toBe(6)
  await page.mouse.move(640, 500)
  await page.mouse.wheel(0, 700)
  await settle(page, 600)
  const before = { y: await page.evaluate(() => scrollY), top: await secTop(page, 6), cur: await cur(page), follow: await follow(page) }
  expect(before.follow).toBe(false)
  const len = await page.evaluate(() => history.length)
  const same = async () => {
    await expect(reviewEl(page)).toBeHidden()
    await settle(page, 300)
    expect(Math.abs((await page.evaluate(() => scrollY)) - before.y)).toBeLessThanOrEqual(2)
    expect(Math.abs((await secTop(page, 6)) - before.top)).toBeLessThanOrEqual(2)
    expect(await cur(page)).toBe(before.cur)
    expect(await follow(page)).toBe(before.follow)
  }
  // open on turn 2: one history entry, focus on the heading, the composer still there
  await openOn(page, 't:2')
  expect(await page.evaluate(() => history.length)).toBe(len + 1)
  await expect(page.getByTestId('rv-title')).toBeFocused()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 2')
  // under the composer (z-index 14), which stays visible while reviewing
  expect(await reviewEl(page).evaluate(e => getComputedStyle(e).zIndex)).toBe('13')
  expect(await page.evaluate(() => document.body.classList.contains('review-open'))).toBe(true)
  await page.screenshot({ path: `${SHOTS}/review-desktop.png` })
  await page.getByTestId('review-back').click()
  await same()
  await openOn(page, 't:2')
  await page.keyboard.press('Escape')
  await same()
  await openOn(page, 't:2')
  await page.goBack()
  await same()
  await page.goForward()
  await expect(reviewEl(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await same()
  // the address names the reader's turn (the wheel may have moved it off turn 6)
  await expect.poll(() => new URL(page.url()).hash).toBe(`#turn-${before.cur}`)
})

test('reopening restores the scope, file, scroll and collapsed files; new output underneath does not move the review', async ({ page }) => {
  const s = await reviewSession(page, c)
  await openOn(page, 's')
  await expect(fileSections(page)).toHaveCount(3)
  await sec(page, s.file('src/new.ts')).getByTestId('rv-collapse').click()
  await reviewEl(page).evaluate(e => { e.scrollTop = 220 })
  await settle(page, 300)
  const y = await rvScroll(page)
  const top = await sec(page, s.file('docs/b.md')).evaluate(e => e.getBoundingClientRect().top)
  // Claude writes while the review is open: the conversation takes it, the review does not move
  await s.p.append([asst('More live text. '.repeat(200)), asst('And more.')])
  await expect(page.locator('section.turn[data-n="13"]')).toContainText('And more.', { timeout: 5000 })
  await settle(page, 400)
  expect(await rvScroll(page)).toBe(y)
  expect(await sec(page, s.file('docs/b.md')).evaluate(e => e.getBoundingClientRect().top)).toBe(top)
  await page.keyboard.press('Escape')
  await expect(reviewEl(page)).toBeHidden()
  await page.keyboard.press('c') // the last scope
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Session')
  await expect(sec(page, s.file('src/new.ts'))).toHaveClass(/collapsed/)
  await expect.poll(() => rvScroll(page)).toBe(y)
})

test('a 300-file branch: all listed, few file requests, the 200th file chosen comes to the top', async ({ page }) => {
  const g = bigGitStub(300)
  await stubGit(page, g)
  await reviewSession(page, c)
  await openOn(page, 'g:branch')
  await expect(page.getByTestId('rv-li')).toHaveCount(300)
  await expect(page.getByTestId('rv-totals')).toContainText('300 files +900 −600')
  await settle(page, 1200)
  const files = g.requests.filter(r => r.startsWith('file:'))
  expect(files.length).toBeGreaterThan(0)
  expect(files.length).toBeLessThan(15)
  await page.screenshot({ path: `${SHOTS}/review-300-files.png` })
  const li = page.getByTestId('rv-li').nth(199)
  await li.click()
  const target = sec(page, 'src/mod200.ts')
  await expect(target.locator('tr.dl').first()).toBeVisible()
  await settle(page, 1200)
  const d = await page.evaluate(() => {
    const bar = document.querySelector('.rv-bar')!.getBoundingClientRect().bottom
    return document.querySelector('section.rv-file[data-path="src/mod200.ts"]')!.getBoundingClientRect().top - bar
  })
  expect(Math.abs(d)).toBeLessThanOrEqual(2)
  await expect(li).toHaveAttribute('aria-current', 'true')
  // only the files near what was scrolled through were fetched
  expect(g.requests.filter(r => r.startsWith('file:')).length).toBeLessThan(40)
})

test('scopes: turn stepping, working tree with its base, session by turn, subagent note, and not a repository', async ({ page }) => {
  const sub = [user('use a subagent'), asst('Delegating.', tool('t1', 'Task', { prompt: 'x' }, 'done'), editCall('e14', '/tmp/x/sub.ts', 'a\n', 'b\n')), asst('ok')]
  const s = await reviewSession(page, c, { extra: sub })
  await openOn(page, 't:8')
  await expect(page.getByTestId('rv-li')).toHaveCount(2)
  await page.getByTestId('rv-turn-prev').click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 2')
  await expect(page.getByTestId('rv-turn-prev')).toBeDisabled()
  await page.getByTestId('rv-turn-next').click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 8')
  await page.getByTestId('rv-turn-next').click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 14')
  await expect(page.getByTestId('rv-subagent')).toHaveCount(0) // (subagent-view U16: subagents' edits are listed per agent, the note is gone)
  // the workspace is not a git repository: the git scope says so with a retry, the others still work
  await page.getByTestId('rv-scope-head').click()
  await expect(page.getByTestId('rv-unavailable')).toContainText(/not a git repository|not-a-repo/i)
  await expect(page.getByTestId('rv-retry')).toBeVisible()
  await page.getByTestId('rv-scope-session').click()
  await expect(page.getByTestId('rv-li')).toHaveCount(4)
  // session scope: a file's change over the session and each turn's, which opens that turn on the file
  const a = sec(page, s.file('src/a.ts'))
  await expect(a.getByTestId('rv-byturn-btn')).toHaveCount(2)
  await a.getByTestId('rv-byturn-btn').nth(1).click()
  await expect(page.getByTestId('rv-title')).toHaveText('Changes: Turn 8')
  await expect(page.locator('.rv-li.current')).toHaveAttribute('data-path', s.file('src/a.ts'))
})

test('the working tree of a real repository shows its base label and a file changed by a shell command', async ({ page }) => {
  const s = await reviewSession(page, c, { open: false })
  const git = (...a: string[]) => execFileSync('git', ['-C', s.ws, ...a], { stdio: 'pipe', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } })
  fs.mkdirSync(`${s.ws}/src`, { recursive: true })
  fs.writeFileSync(`${s.ws}/src/a.ts`, A1)
  git('init', '-q', '-b', 'main'); git('add', '.'); git('commit', '-qm', 'init')
  fs.writeFileSync(`${s.ws}/src/a.ts`, A2) // as a Bash command would
  fs.writeFileSync(`${s.ws}/untracked.txt`, 'new\n')
  await page.goto(c.d.url(SESSION))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await openOn(page, 't:2')
  await page.getByTestId('rv-scope-head').click()
  await expect(page.getByTestId('rv-base')).toContainText('HEAD')
  await expect(page.getByTestId('rv-li')).toHaveCount(2)
  await expect(sec(page, 'src/a.ts').locator('tr[data-s="+"]')).toHaveCount(1)
  await expect(sec(page, 'untracked.txt').getByTestId('rv-status')).toHaveText('U')
  await expect(page.getByTestId('rv-ago')).toContainText('fetched')
})

test('unavailable through the host, and a git timeout with a retry that leaves the turn scope working', async ({ page }) => {
  await reviewSession(page, c)
  await page.route(/\/api\/s\/[^/]+\/git\?/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ unavailable: 'timeout', message: 'The git diff timed out.' }) }))
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-unavailable')).toContainText('The git diff timed out.')
  await page.getByTestId('rv-scope-turn').click()
  await expect(page.getByTestId('rv-li').first()).toBeVisible()
  // a host that forwards none of the change routes
  await page.route(/\/api\/s\/[^/]+\/(changes|git)/, r => r.fulfill({ status: 404, body: 'not found' }))
  await page.getByTestId('rv-turn-prev').click()
  await expect(page.getByTestId('rv-unavailable')).toContainText('not available through this app version')
})

test('"Show in conversation" closes the review and opens the call in its turn', async ({ page }) => {
  const s = await reviewSession(page, c)
  await openOn(page, 's', s.file('src/a.ts'))
  const a = sec(page, s.file('src/a.ts'))
  await a.getByTestId('rv-view-edits').click()
  await a.getByTestId('rv-show-in-conv').nth(1).click()
  await expect(reviewEl(page)).toBeHidden()
  const call = page.locator('details.tool-call[data-call="e8a"]')
  await expect(call).toHaveAttribute('open', '')
  await expect(call).toBeInViewport()
  await expect.poll(() => cur(page)).toBe(8)
})

// ---- live updates (9.4) and viewed marks (9.5), on a git stub the test changes and a Bash call that makes the daemon hint
const patch = (a: string, b: string) => structuredPatch('f', 'f', a, b, undefined, undefined, { context: 3 }).hunks
function grow(g: GitStub, path: string, extra: number) {
  const a = lines(60, path)
  const b = a.replace(`${path} 5\n`, `${path} five\n` + lines(extra, 'grown'))
  const hunks = patch(a, b)
  const add = extra + 1
  g.diffs.set(path, { path, status: 'modified', add, del: 1, hunks, expandable: false })
  g.summary.files = g.summary.files.map(f => (f.path === path ? { ...f, add, del: 1 } : f))
}
async function bash(s: { p: import('./fixtures').Pusher }, id: string) {
  await s.p.append([asst('Running.', tool(id, 'Bash', { command: 'fmt' })), results({ id, text: 'ok' })])
}

test('a change above the reader keeps the reader\'s row in place; the update is announced', async ({ page }) => {
  const g = bigGitStub(6)
  for (const f of g.summary.files) grow(g, f.path, 10)
  await stubGit(page, g)
  const s = await reviewSession(page, c)
  await openOn(page, 'g:head', 'src/mod004.ts')
  const row = sec(page, 'src/mod004.ts').locator('tr.dl').nth(4)
  await expect(row).toBeVisible()
  await settle(page, 1300)
  const top0 = await row.evaluate(e => e.getBoundingClientRect().top)
  grow(g, 'src/mod001.ts', 40) // 30 lines more in the first file
  await bash(s, 'b1')
  await expect(sec(page, 'src/mod001.ts').getByTestId('rv-counts')).toContainText('+41', { timeout: 5000 })
  await settle(page, 600)
  expect(Math.abs((await row.evaluate(e => e.getBoundingClientRect().top)) - top0)).toBeLessThanOrEqual(1)
  await expect(page.getByTestId('rv-live')).toHaveText(/Updated: \d file/)
  // the page coming back into view refreshes too
  const n = g.requests.filter(r => r.startsWith('summary')).length
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) })
  await expect.poll(() => g.requests.filter(r => r.startsWith('summary')).length).toBe(n + 1)
})

test('a new file in the live turn joins the turn\'s review', async ({ page }) => {
  const s = await reviewSession(page, c)
  await openOn(page, 't:13')
  await expect(page.getByTestId('rv-no-changes')).toBeVisible()
  await s.p.append([asst('Creating.', editCall('e13', s.file('src/live.ts'), 'x\n', 'y\n'))])
  await expect(page.getByTestId('rv-li')).toHaveCount(1, { timeout: 5000 })
  await expect(page.getByTestId('rv-li')).toContainText('live.ts')
  // the list's change is announced politely, though no diff on screen changed
  await expect(page.getByTestId('rv-live')).toHaveText('Updated: 1 file changed')
})

test('the review bar sits at the very top under a collapsed header; the pill and turn counter do not float over the review', async ({ page }) => {
  await reviewSession(page, c, { hash: '#turn-6' })
  await expect(page.getByTestId('turn-counter')).toHaveClass(/shown/)
  await openOn(page, 't:2')
  for (const id of ['new-pill', 'turn-counter']) expect(await page.getByTestId(id).evaluate(e => getComputedStyle(e).display), id).toBe('none')
  // pinned (as these specs start): the review sits right under the header
  await expect(page.getByTestId('header')).toHaveClass(/pinned/)
  const hh = (await page.getByTestId('header').boundingBox())!.height
  expect(Math.abs((await page.getByTestId('rv-bar').boundingBox())!.y - hh)).toBeLessThanOrEqual(1)
  // collapsed to its 10 px strip: no sliver of the conversation shows above the bar, which starts at the very top
  await page.getByTestId('header-pin').click()
  await page.mouse.move(700, 500)
  await expect(page.getByTestId('header')).not.toHaveClass(/pinned/)
  await expect.poll(async () => (await page.getByTestId('rv-bar').boundingBox())!.y).toBe(0)
  expect((await reviewEl(page).boundingBox())!.y).toBe(0)
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('.header-bar')!).opacity)).toBe('0')
  for (const y of [1, 5, 9, 11]) {
    expect(await page.evaluate(y => document.elementFromPoint(300, y)?.closest('section.turn, #content, .turn-items') ?? null, y), `y=${y}`).toBeNull()
    expect(await page.evaluate(y => !!document.elementFromPoint(300, y)?.closest('[data-testid="review-view"], [data-testid="header"]'), y), `y=${y}`).toBe(true)
  }
  // the collapsed header still opens over the review on hover
  await page.mouse.move(700, 4)
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('.header-bar')!).opacity)).toBe('1')
  await page.mouse.move(700, 500)
  // closed: the turn counter is back
  await page.keyboard.press('Escape')
  await expect(reviewEl(page)).toBeHidden()
  await expect(page.getByTestId('turn-counter')).toHaveCSS('display', /block|inline|flex/)
})

test('viewed marks: two of five collapse and count, survive closing, and a changed file loses its mark', async ({ page }) => {
  const g = bigGitStub(5)
  await stubGit(page, g)
  const s = await reviewSession(page, c)
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-li')).toHaveCount(5)
  for (const p of ['src/mod001.ts', 'src/mod003.ts']) {
    await expect(sec(page, p).getByTestId('rv-viewed')).toBeEnabled()
    await sec(page, p).getByTestId('rv-viewed').check()
    await expect(sec(page, p)).toHaveClass(/collapsed/)
  }
  await expect(page.getByTestId('rv-viewed-count')).toContainText('2 of 5 viewed')
  await page.keyboard.press('Escape')
  await page.keyboard.press('c')
  await expect(page.getByTestId('rv-viewed-count')).toContainText('2 of 5 viewed')
  grow(g, 'src/mod003.ts', 5)
  await bash(s, 'b2')
  await expect(page.getByTestId('rv-viewed-count')).toContainText('1 of 5 viewed', { timeout: 5000 })
  await expect(sec(page, 'src/mod003.ts').getByTestId('rv-viewed')).not.toBeChecked()
})
