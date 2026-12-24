// Ask forms and the "asking" banner (mobile-viewer 5.1), with a stand-in for the mod: it publishes over the daemon's
// ingest socket (POST /ask), listens on GET /ask/<id>/wait for the answer and reports POST /ask/<id>/done.
import http from 'node:http'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, socketPost, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'

let dirs: Dirs
let d: DaemonHandle
const SESSION = 'ask-1'
const sock = () => path.join(d.runDir, 'ingest.sock')
test.use({ viewport: { width: 1280, height: 800 } })

test.beforeEach(async () => { dirs = makeDirs(); d = await startDaemon(dirs) })
test.afterEach(async () => { await d.kill(); rmDirs(dirs) })

const publish = (id: string, kind: string, payload: unknown, answerable = true) => socketPost(sock(), '/ask', { session: SESSION, id, kind, payload, answerable })
const done = (id: string, by: string, outcome = 'answered') => socketPost(sock(), `/ask/${id}/done`, { by, outcome })
/** The mod's wait stream: resolves with the answer line once one arrives (or null when the ask is closed without one). */
function waitFor(id: string): Promise<{ answer: any; from: string } | null> {
  return new Promise(resolve => {
    http.get({ socketPath: sock(), path: `/ask/${id}/wait?session=${SESSION}` }, res => {
      let t = ''
      res.on('data', c => (t += c))
      res.on('end', () => resolve(t.trim() ? JSON.parse(t.trim().split('\n')[0]!) : null))
    }).on('error', () => resolve(null))
  })
}
/** Publish and have the waiter listening. */
async function open(id: string, kind: string, payload: unknown, answerable = true) {
  await publish(id, kind, payload, answerable)
  const w = waitFor(id)
  await new Promise(r => setTimeout(r, 80))
  return w
}

async function start(page: Page) {
  const p = new Pusher(d, SESSION)
  await p.push([user('hi'), asst('hello there '.repeat(20))], { meta: META })
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}
const banner = (page: Page) => page.getByTestId('ask-banner')
const overlay = (page: Page) => page.getByTestId('ask-overlay')
const Q2 = {
  questions: [
    { question: 'Which checks?', header: 'Checks', multiSelect: true, options: [{ label: 'lint' }, { label: 'types' }, { label: 'tests' }] },
    { question: 'Which branch?', options: ['main', 'dev'] },
  ],
}
const ONE = { questions: [{ question: 'Which one?', options: ['alpha', 'beta', 'gamma'] }] }

test('a question shows the banner at once; `Enter` opens the form with its first choice focused; multi-select with Other is answered like the terminal', async ({ page }) => {
  await start(page)
  await expect(banner(page)).toHaveCount(0)
  const answered = open('q1', 'question', Q2)
  await expect(banner(page)).toBeVisible({ timeout: 2000 })
  await expect(banner(page)).toContainText('Which checks?')
  // it does not cover the end of the newest turn: the list's bottom inset includes it
  const gap = await page.evaluate(() => {
    const last = [...document.querySelectorAll('section.turn')].at(-1)!
    return document.querySelector('[data-testid=ask-banner]')!.getBoundingClientRect().top - last.getBoundingClientRect().bottom
  })
  expect(gap).toBeGreaterThanOrEqual(0)
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  await expect(page.getByTestId('ask-option').first()).toBeFocused()
  await page.keyboard.press('Space') // lint
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Space') // tests
  await page.getByTestId('ask-other').nth(1).fill('release/2')
  await page.getByTestId('ask-other').nth(1).press('Enter')
  const a = await answered
  expect(a!.from).toBe('desktop')
  expect(a!.answer).toEqual({ answers: [{ question: 'Which checks?', labels: ['lint', 'tests'] }, { question: 'Which branch?', labels: [], other: 'release/2' }] })
  await expect(overlay(page)).toHaveCount(0)
  await expect(banner(page)).toHaveCount(0) // sent: no longer pending here
})

test('pressing a digit picks that option of a single-select question and sends the answer', async ({ page }) => {
  await start(page)
  const answered = open('q2', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  await page.keyboard.press('2')
  expect((await answered)!.answer).toEqual({ answers: [{ question: 'Which one?', labels: ['beta'] }] })
  await expect(overlay(page)).toHaveCount(0)
})

test('Esc closes the form and leaves the ask open; the page keys are off while it is open and back after', async ({ page }) => {
  await start(page)
  void open('q3', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  const y0 = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('g') // would go to the first turn
  await page.keyboard.press('i') // would focus the composer
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.scrollY)).toBe(y0)
  await page.keyboard.press('Escape')
  await expect(overlay(page)).toHaveCount(0)
  await expect(banner(page)).toBeVisible()
  expect((await page.request.get(`${d.url(SESSION).replace(/\/s\/.*/, '')}/api/s/${SESSION}/index?k=${d.token}`).then(r => r.json())).asks).toHaveLength(1)
  await page.keyboard.press('Enter') // and it opens again
  await expect(overlay(page)).toBeVisible()
})

test('the form closes within 2 s when another surface answers, saying where; the banner goes too', async ({ page }) => {
  await start(page)
  void open('q4', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  await done('q4', 'phone')
  await expect(page.getByTestId('ask-ended')).toHaveText('Answered on the phone', { timeout: 1500 })
  await expect(banner(page)).toHaveCount(0)
  await expect(overlay(page)).toHaveCount(0, { timeout: 2500 })
})

test('answered in the terminal says "computer"; a cancelled ask says so', async ({ page }) => {
  await start(page)
  void open('q5', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  await done('q5', 'terminal')
  await expect(page.getByTestId('ask-ended')).toHaveText('Answered on the computer')
  await expect(overlay(page)).toHaveCount(0, { timeout: 2500 })
  void open('q6', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await done('q6', 'terminal', 'cancelled')
  await expect(page.getByTestId('ask-ended')).toHaveText('This ask was cancelled')
})

test('a second answer is refused: the form says already answered (409)', async ({ page }) => {
  await start(page)
  const answered = open('q7', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  // the phone's answer lands first (the ask is delivering, not yet done)
  const r = await page.evaluate(async ([k, s]) => (await fetch(`/api/s/${s}/asks/q7/answer?k=${k}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mdp': '1' }, body: JSON.stringify({ answer: 'phone', from: 'phone' }) })).status, [d.token, SESSION] as const)
  expect(r).toBe(200)
  expect((await answered)!.from).toBe('phone')
  await page.getByTestId('ask-option').nth(1).click()
  await page.getByTestId('ask-submit').click()
  await expect(page.getByTestId('ask-error')).toContainText('Already answered')
  await expect(overlay(page)).toBeVisible()
})

test('an answer to an ask that already closed shows that it is closed (410)', async ({ page }) => {
  await start(page)
  void open('q8', 'question', ONE)
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ask-form')).toBeVisible()
  // simulate the ask being unknown to the daemon: reply 410 to the answer
  await page.route('**/asks/q8/answer', r => r.fulfill({ status: 410, contentType: 'application/json', body: '{"error":"closed"}' }))
  await page.keyboard.press('1')
  await expect(page.getByTestId('ask-error')).toContainText('closed')
})

test('an ask that cannot be answered remotely shows its content and "answer on the computer", with no Submit', async ({ page }) => {
  await start(page)
  await publish('q9', 'question', ONE, false)
  await expect(banner(page)).toContainText('answer on the computer')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ask-readonly')).toContainText('Which one?')
  await expect(page.getByTestId('ask-readonly')).toContainText('beta')
  await expect(page.getByTestId('ask-computer')).toBeVisible()
  await expect(page.getByTestId('ask-submit')).toHaveCount(0)
  await expect(page.getByTestId('ask-option')).toHaveCount(0)
})

test('several asks step through in order', async ({ page }) => {
  await start(page)
  const w1 = open('s1', 'permission', { tool: 'Bash', summary: 'rm -rf build' })
  void open('s2', 'question', ONE)
  await expect(page.getByTestId('ask-count')).toHaveText('2 asks')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ask-pos')).toHaveText('1 of 2')
  await expect(page.getByTestId('ask-tool')).toHaveText('Bash')
  await page.getByTestId('ask-next').click()
  await expect(page.getByTestId('ask-pos')).toHaveText('2 of 2')
  await expect(page.getByTestId('ask-option').first()).toBeVisible()
  await page.getByTestId('ask-prev').click()
  await page.keyboard.press('1') // allow once
  expect((await w1)!.answer).toEqual({ choice: 'allow_once' })
  // the second is next: the form stays open on it
  await expect(page.getByTestId('ask-form')).toHaveAttribute('data-kind', 'question')
  await expect(page.getByTestId('ask-pos')).toHaveCount(0)
})

test('plan: approve, or reject with feedback; elicitation: required fields then accept', async ({ page }) => {
  await start(page)
  const w = open('p1', 'plan', { plan: '# Plan\n\n- step one\n- step 3' })
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ask-form')).toHaveAttribute('data-kind', 'plan')
  await expect(page.locator('.ask-plan')).toContainText('step one')
  await page.getByTestId('ask-feedback').fill('split step 3')
  await page.getByTestId('ask-reject').click()
  expect((await w)!.answer).toEqual({ decision: 'reject', feedback: 'split step 3' })
  await expect(overlay(page)).toHaveCount(0)

  const w2 = open('e1', 'elicitation', { message: 'Pick a repo', fields: [{ name: 'repo', label: 'Repo', type: 'string', required: true }, { name: 'n', type: 'number' }, { name: 'dry', type: 'boolean' }] })
  await expect(banner(page)).toBeVisible()
  await page.keyboard.press('Enter')
  await page.getByTestId('ask-accept').click()
  await expect(page.locator('.ask-form .ask-err')).toContainText('Repo is required')
  await page.getByTestId('ask-field').first().fill('claude-markdown-viewer')
  await page.getByTestId('ask-field').nth(1).fill('3')
  await page.getByTestId('ask-field').nth(2).check()
  await page.getByTestId('ask-accept').click()
  expect((await w2)!.answer).toEqual({ action: 'accept', values: { repo: 'claude-markdown-viewer', n: 3, dry: true } })
})

// ---- the key that opens a form never answers it (design D12)

/** Presses `Enter` down and keeps it down past a second; every `down` after the first is marked as a repeat. */
async function hold(page: Page) {
  for (let i = 0; i < 30; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(50) }
}
const PERM = { tool: 'Bash', summary: 'rm -rf build' }
/** Records the answers the page posts. */
function posts(page: Page): string[] {
  const out: string[] = []
  page.on('request', r => { if (r.method() === 'POST' && r.url().includes('/answer')) out.push(r.postData() ?? '') })
  return out
}

test('holding Enter on a permission ask opens the form and answers nothing until it is pressed again; a then does nothing', async ({ page }) => {
  await start(page)
  const answered = open('h1', 'permission', PERM)
  await expect(banner(page)).toBeVisible()
  await expect(banner(page).locator('kbd')).toHaveText('Enter')
  await page.keyboard.press('a')
  await expect(overlay(page)).toHaveCount(0)
  const sent = posts(page)
  await hold(page)
  await expect(page.getByTestId('ask-form')).toBeVisible()
  await expect(page.getByTestId('ask-choice').first()).toBeFocused()
  await page.keyboard.up('Enter')
  expect(sent).toEqual([])
  await expect(page.getByTestId('ask-form')).toBeVisible()
  await page.keyboard.press('Enter')
  expect((await answered)!.answer).toEqual({ choice: 'allow_once' })
  expect(sent).toHaveLength(1)
})

test('holding Enter on the focused banner button answers nothing either', async ({ page }) => {
  await start(page)
  const answered = open('h2', 'permission', PERM)
  await page.getByTestId('ask-open').focus()
  await expect(banner(page).locator('kbd')).toHaveText('Enter')
  const sent = posts(page)
  await hold(page)
  await expect(page.getByTestId('ask-choice').first()).toBeFocused()
  await page.keyboard.up('Enter')
  expect(sent).toEqual([])
  await page.keyboard.press('Enter')
  expect((await answered)!.answer).toEqual({ choice: 'allow_once' })
})

for (const [kind, payload, answer] of [
  ['question', ONE, null],
  ['plan', { plan: '# Plan' }, { decision: 'approve', choice: 'approve' }],
  ['elicitation', { message: 'Go?', fields: [{ name: 'repo', type: 'string' }] }, { action: 'accept', values: {} }],
  ['elicitation', { message: 'Go?', fields: [] }, { action: 'accept', values: {} }], // its first control is the Accept button
] as const) {
  test(`holding Enter on a ${kind} ask (${JSON.stringify(payload).length} B) sends nothing`, async ({ page }) => {
    await start(page)
    const answered = open('h3', kind, payload)
    await expect(banner(page)).toBeVisible()
    const sent = posts(page)
    await hold(page)
    await expect(page.getByTestId('ask-form')).toBeVisible()
    await page.keyboard.up('Enter')
    expect(sent).toEqual([])
    await expect(page.locator('.ask-form .ask-err')).toHaveCount(0) // no submit was even tried
    if (answer) {
      await page.keyboard.press('Enter')
      expect((await answered)!.answer).toEqual(answer)
    }
  })
}

test('a held Enter that answers one ask does not answer the next; stepping then takes the first press', async ({ page }) => {
  await start(page)
  const w1 = open('h4', 'permission', PERM)
  const w2 = open('h5', 'permission', { tool: 'Bash', summary: 'make' })
  await expect(page.getByTestId('ask-count')).toHaveText('2 asks')
  await banner(page).locator('.ask-banner-text').click()
  await expect(page.getByTestId('ask-choice').first()).toBeFocused()
  const sent = posts(page)
  await hold(page) // the first press answers the form a click opened, as before
  await page.keyboard.up('Enter')
  expect((await w1)!.answer).toEqual({ choice: 'allow_once' })
  expect(sent).toHaveLength(1)
  await expect(page.getByTestId('ask-input')).toHaveText('make')
  await page.keyboard.press('Enter')
  expect((await w2)!.answer).toEqual({ choice: 'allow_once' })
})

test('Enter on a focused button or link does not open the form, and the banner names no key then', async ({ page }) => {
  await start(page)
  void open('h6', 'permission', PERM)
  await expect(banner(page).locator('kbd')).toHaveText('Enter')
  await page.getByTestId('follow-btn').focus()
  await expect(banner(page).locator('kbd')).toHaveCount(0)
  await page.keyboard.press('Enter')
  await page.evaluate(() => {
    const a = document.createElement('a'); a.href = '#x'; a.id = 'lnk'; a.textContent = 'x'
    const b = document.createElement('div'); b.setAttribute('role', 'button'); b.tabIndex = 0; b.id = 'rb'
    document.body.append(a, b)
  })
  for (const id of ['#lnk', '#rb']) { await page.locator(id).focus(); await page.keyboard.press('Enter') }
  await page.waitForTimeout(200)
  await expect(overlay(page)).toHaveCount(0)
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  await expect(banner(page).locator('kbd')).toHaveText('Enter')
  await page.keyboard.press('Enter')
  await expect(overlay(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(banner(page).locator('kbd')).toHaveText('Enter') // the form's removed choice had the focus
})

test('after stepping to another ask by its button, the first Enter press answers it', async ({ page }) => {
  await start(page)
  void open('h7', 'permission', PERM)
  const w2 = open('h8', 'permission', { tool: 'Bash', summary: 'make' })
  await expect(page.getByTestId('ask-count')).toHaveText('2 asks')
  await banner(page).locator('.ask-banner-text').click()
  await page.getByTestId('ask-next').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('ask-input')).toHaveText('make')
  await expect(page.getByTestId('ask-choice').first()).toBeFocused()
  await page.keyboard.press('Enter')
  expect((await w2)!.answer).toEqual({ choice: 'allow_once' })
})
