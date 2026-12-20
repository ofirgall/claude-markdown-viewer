// A file in the review (change-review 8.3, 8.4, 8.5): markers, files without a text diff, truncated and omitted diffs,
// net change and edits, context gaps, and the copy actions.
import path from 'node:path'
import { test, expect, type Page } from './test'
import { settle, setup, teardown, type Ctx } from './list-helpers'
import { asst, META, Pusher, user } from './fixtures'
import { editCall, lines } from '../src/daemon/changes-fixtures'
import { tool } from '../src/daemon/test-fixtures'
import type { ToolUseSummary } from '../src/shared/messages'
import { fileSections, openOn, reviewSession, stubGit, type GitStub } from './review-helpers'
import type { FileDiff } from '../src/shared/model'

let c: Ctx
test.beforeEach(async ({ context }) => { c = await setup(); await context.grantPermissions(['clipboard-read', 'clipboard-write']) })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const WS = '/w/proj'
const f = (n: string) => path.join(WS, n)
const sec = (page: Page, name: string) => fileSections(page).filter({ has: page.locator(`[data-testid=rv-fpath]:text-is("${name}")`) })
const clip = (page: Page) => page.evaluate(() => navigator.clipboard.readText())

const O0 = lines(40, 'o')
const O1 = O0.replace('o 5\n', 'o five\n')
const O1x = O1.replace('o 30\n', 'o thirty (formatted)\n') // a formatter ran between the edits
const O2 = O1x.replace('o 12\n', 'o twelve\n')
const O3 = O2.replace('o 20\n', 'o twenty\n')
const R0 = 'let a = old\nlet b = 1\n' + lines(20, 'pad') + 'let c = old\n'
const R1 = R0.replaceAll('old', 'new')
const U0 = lines(10, 'u'), U1 = U0.replace('u 3\n', 'u three (person)\n')

/** Turn 1 holds one file per marker; turn 2 a file whose net change is not known. */
async function markersSession(page: Page) {
  const nb: ToolUseSummary = { ...tool('nb', 'NotebookEdit', { notebook_path: f('n.ipynb'), cell_id: 'c9', new_source: 'x = 2\ny = 3' }, 'ok'), result: { edit_mode: 'replace', old_source: 'x = 1' } } as ToolUseSummary
  const m = [
    user('make the edits'),
    asst('Editing.',
      tool('u1', 'Edit', { file_path: f('unloc.ts'), old_string: 'alpha\nbeta', new_string: 'alpha\ngamma' }, 'ok'),
      editCall('um', f('user.ts'), U0, U1, { userModified: true }),
      editCall('ra', f('all.ts'), R0, R1, { replaceAll: true }),
      nb,
      tool('wp', 'Write', { file_path: f('prev.ts'), content: 'a\nb\n' }, 'ok'),
      editCall('o1', f('out.ts'), O0, O1), editCall('o2', f('out.ts'), O1x, O2), editCall('o3', f('out.ts'), O2, O3)),
    asst('Done.'),
    user('again'),
    asst('More.', tool('nn1', 'Edit', { file_path: f('nonet.ts'), old_string: 'one', new_string: 'two' }, 'ok'), tool('nn2', 'Edit', { file_path: f('nonet.ts'), old_string: 'two', new_string: 'three' }, 'ok')),
    asst('Done again.'),
    user('live'), asst('ok'),
  ]
  const p = new Pusher(c.d, 'markers')
  await p.push(m, { meta: { ...META, workspace: WS } })
  await page.goto(c.d.url('markers'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
}

test('markers in words: not located, person, replace all, notebook cell, previous unknown, outside change', async ({ page }) => {
  await markersSession(page)
  await openOn(page, 't:1')
  await expect(fileSections(page)).toHaveCount(6)
  const marker = (name: string, text: string) => expect(sec(page, name).getByTestId('rv-marker').filter({ hasText: text }).first()).toBeVisible()
  await marker('unloc.ts', 'position in file not known')
  await expect(sec(page, 'unloc.ts').locator('.diff-hunk-btn')).toHaveText('Position in file not known')
  expect(await sec(page, 'unloc.ts').locator('td.dn[data-n]').count()).toBe(0) // no line numbers
  await marker('user.ts', 'modified by the person')
  await marker('all.ts', 'replace all')
  await expect(sec(page, 'all.ts').locator('.diff-hunk')).toHaveCount(2)
  await marker('n.ipynb', 'cell c9 replace')
  await expect(sec(page, 'n.ipynb').locator('tr.dl[data-s="+"]').first()).toHaveAttribute('data-new', '1') // numbers count from the cell
  await marker('prev.ts', 'previous content unknown')
  await marker('out.ts', 'also changed outside Claude’s edits')
  // each marker explains itself on hover and to a screen reader
  await expect(sec(page, 'out.ts').getByTestId('rv-marker').first()).toHaveAttribute('title', /between Claude’s edits/)
  await expect(sec(page, 'out.ts').getByTestId('rv-marker').first()).toHaveAttribute('tabindex', '0')
})

test('net change and individual edits: net first, "3 edits" in order, and net not known with its reason', async ({ page }) => {
  await markersSession(page)
  await openOn(page, 't:1', f('out.ts'))
  const out = sec(page, 'out.ts')
  await expect(out.getByTestId('rv-view-net')).toHaveAttribute('aria-pressed', 'true')
  await expect(out.getByTestId('rv-view-edits')).toHaveText('3 edits')
  await expect(out.locator('tr[data-s="+"]')).toHaveCount(4) // five, twelve, twenty and the formatter's line
  await out.getByTestId('rv-view-edits').click()
  await expect(out.getByTestId('rv-edit')).toHaveCount(3)
  await expect(out.getByTestId('rv-edit').nth(0)).toHaveAttribute('data-call', 'o1')
  await expect(out.getByTestId('rv-edit').nth(2)).toHaveAttribute('data-call', 'o3')
  await expect(out.getByTestId('rv-show-in-conv')).toHaveCount(3)
  // turn 2: no recorded content, so no net change; the edits show in order under the reason
  await page.getByTestId('rv-turn-next').click()
  const nn = sec(page, 'nonet.ts')
  await expect(nn.getByTestId('rv-net-why')).toContainText('Net change not available')
  await expect(nn.getByTestId('rv-edit')).toHaveCount(2)
})

test('an edit left out of a large answer shows its counts and loads on request', async ({ page }) => {
  await markersSession(page)
  // the daemon leaves edits out past 20,000 lines; here the answer is cut by the test
  await page.route(/\/changes\/t\/1(\?|$)/, async route => {
    const u = new URL(route.request().url())
    const r = await route.fetch()
    const j = await r.json()
    if (!u.searchParams.has('path')) for (const fl of j.files) if (fl.path.endsWith('user.ts')) { fl.net = null; fl.netWhy = 'unknown'; fl.edits[0].omitted = true; delete fl.edits[0].hunks }
    await route.fulfill({ response: r, json: j })
  })
  await openOn(page, 't:1', f('user.ts'))
  const s = sec(page, 'user.ts')
  await expect(s.getByTestId('rv-omitted')).toContainText('+1 −1')
  const req = page.waitForRequest(r => r.url().includes('changes/t/1?') && r.url().includes('path='))
  await s.getByTestId('rv-load-omitted').click()
  await req
  await expect(s.locator('tr[data-s="+"]')).toHaveCount(1)
})

// ---- files without a text diff, and truncation, from git (stubbed answers)
function statesStub(): GitStub {
  const d = (p: string, extra: Partial<FileDiff>): FileDiff => ({ path: p, status: 'modified', add: 0, del: 0, hunks: [], expandable: false, ...extra })
  const big = Array.from({ length: 3000 }, (_, i) => `+gen ${i}`)
  const diffs = new Map<string, FileDiff>([
    ['img/logo.png', d('img/logo.png', { binary: true })],
    ['src/new-name.ts', d('src/new-name.ts', { status: 'renamed', oldPath: 'src/old-name.ts' })],
    ['src/gone.ts', d('src/gone.ts', { status: 'deleted', del: 3, hunks: [{ oldStart: 1, oldLines: 3, newStart: 0, newLines: 0, lines: ['-one', '-two', '-three'] }] })],
    ['data/huge.json', d('data/huge.json', { status: 'untracked', add: -1, del: -1 })],
    ['gen/out.ts', d('gen/out.ts', { status: 'added', add: 40000, hunks: [{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 3000, lines: big }], truncated: { lines: 40000 } })],
  ])
  return {
    summary: {
      root: '/repo', base: { kind: 'head', sha: 'abc1234', label: 'HEAD @ abc1234' }, total: diffs.size,
      files: [...diffs.values()].map(x => ({ path: x.path, ...(x.oldPath ? { oldPath: x.oldPath } : {}), status: x.status, add: x.add, del: x.del, ...(x.binary ? { binary: true as const } : {}) })),
    },
    diffs, requests: [],
  }
}

test('binary, pure rename, deleted, large untracked and truncated files', async ({ page }) => {
  const g = statesStub()
  await stubGit(page, g)
  await reviewSession(page, c)
  await openOn(page, 'g:head')
  await expect(page.getByTestId('rv-base')).toHaveText('Compared with HEAD @ abc1234')
  await expect(sec(page, 'img/logo.png').getByTestId('rv-binary')).toHaveText('Binary file')
  await expect(sec(page, 'img/logo.png').getByTestId('rv-show-full')).toHaveCount(0)
  await expect(sec(page, 'src/new-name.ts').getByTestId('rv-renamed')).toContainText('src/old-name.ts → src/new-name.ts')
  await expect(sec(page, 'src/new-name.ts').locator('.rv-old')).toHaveText('src/old-name.ts')
  // deleted: collapsed, opening shows its lines as removed
  const gone = sec(page, 'src/gone.ts')
  await expect(gone).toHaveClass(/collapsed/)
  await expect(gone.getByTestId('rv-status')).toHaveText('D')
  await gone.getByTestId('rv-collapse').click()
  await expect(gone.locator('tr[data-s="-"]')).toHaveCount(3)
  await expect(sec(page, 'data/huge.json').getByTestId('rv-too-large')).toBeVisible()
  await expect(sec(page, 'data/huge.json').getByTestId('rv-counts')).not.toContainText('+')
  // truncated: N of M lines and "show full"; past the hard cap it says so
  const gen = sec(page, 'gen/out.ts')
  await gen.getByTestId('rv-collapse').click() // 40,000 lines: starts collapsed
  await expect(gen.getByTestId('rv-truncated')).toContainText('Showing 3,000 of 40,000 lines')
  const req = page.waitForRequest(r => r.url().includes('git/file') && r.url().includes('full=1'))
  await gen.getByTestId('rv-show-full').click()
  await req
  await expect(gen.getByTestId('rv-beyond-cap')).toHaveText('The rest is too large to show.')
})

test('context gaps expand from one full-context fetch, keeping the pressed row in place; a not-located edit has none', async ({ page }) => {
  await reviewSession(page, c)
  const ctxReqs: string[] = []
  page.on('request', r => { if (r.url().includes('ctx=all')) ctxReqs.push(r.url()) })
  await openOn(page, 't:2')
  const a = fileSections(page).filter({ hasText: 'src/a.ts' })
  const gap = a.getByTestId('diff-gap').nth(1)
  await expect(gap).toContainText('103 unchanged lines')
  // after the last hunk (lines 125-161 of 161): offered before the file's length is known, downwards only
  const tail = a.locator('[data-testid="diff-gap"][data-trailing]')
  await expect(tail).toHaveText(/More lines below/)
  await expect(tail.getByTestId('gap-up')).toHaveCount(0)
  await expect(tail.getByTestId('gap-down')).toHaveText('↓ 20')
  const top0 = (await gap.boundingBox())!.y
  await gap.getByTestId('gap-down').click()
  await expect(a.getByTestId('diff-gap').nth(1)).toContainText('83 unchanged lines')
  expect(Math.abs((await a.getByTestId('diff-gap').nth(1).boundingBox())!.y - top0)).toBeLessThanOrEqual(1)
  await expect(a.locator('tr.dl[data-new="14"]')).toBeVisible()
  expect(ctxReqs).toHaveLength(1)
  await a.getByTestId('diff-gap').nth(1).getByTestId('gap-up').click()
  await expect(a.getByTestId('diff-gap').nth(1)).toContainText('63 unchanged lines')
  await expect(a.locator('tr.dl[data-new="116"]')).toHaveCount(1)
  // the one full-context answer gave the file's length: the gap after the last hunk says its count
  await expect(tail).toContainText('37 unchanged lines')
  await a.getByTestId('diff-gap').nth(1).getByTestId('gap-all').click()
  await expect(a.getByTestId('diff-gap')).toHaveCount(2) // the two hunks joined; the gaps above the first and after the last are left
  expect(ctxReqs).toHaveLength(1)
  // the lines after the last hunk: ↓ 20 keeps the pressed row in place, All shows the rest to line 161, and the row goes
  await tail.scrollIntoViewIfNeeded()
  await settle(page, 200)
  const tail0 = (await tail.boundingBox())!.y
  await tail.getByTestId('gap-down').click()
  await expect(tail).toContainText('17 unchanged lines')
  expect(Math.abs((await tail.boundingBox())!.y - tail0)).toBeLessThanOrEqual(1)
  await expect(a.locator('tr.dl[data-new="125"]')).toHaveCount(1)
  await expect(a.locator('tr.dl[data-new="144"]')).toHaveCount(1)
  await expect(a.locator('tr.dl[data-new="145"]')).toHaveCount(0)
  await tail.getByTestId('gap-all').click()
  await expect(tail).toHaveCount(0)
  await expect(a.locator('tr.dl[data-new="161"]')).toHaveCount(1)
  await expect(a.locator('tr.dl[data-new="161"] .dt')).toHaveText("export const value160 = compute(160, 'x') // line 160")
  await expect(a.locator('tr.dl[data-new="162"]')).toHaveCount(0)
  expect(ctxReqs).toHaveLength(1)
  // a reconstructed edit (old turns, headless sessions) has no expand control
  await markersSession(page)
  await openOn(page, 't:1', f('unloc.ts'))
  await expect(sec(page, 'unloc.ts').locator('tr.dl')).toHaveCount(4)
  await expect(sec(page, 'unloc.ts').locator('.diff-gap-btn')).toHaveCount(0)
})

test('copy a hunk\'s new lines, the hunk as a patch, and the file\'s relative path', async ({ page }) => {
  await reviewSession(page, c)
  await openOn(page, 't:2')
  const a = fileSections(page).filter({ hasText: 'src/a.ts' })
  await a.getByTestId('hunk-btn').first().click()
  await a.getByTestId('copy-new').first().click()
  await expect(a.getByTestId('copy-new').first()).toHaveText('Copied')
  expect(await clip(page)).toBe(Array.from({ length: 7 }, (_, i) => i + 7).map(n => n === 10 ? "export const valueTen = compute(10, 'x') // line 10" : `export const value${n} = compute(${n}, 'x') // line ${n}`).join('\n') + '\n')
  await a.getByTestId('copy-patch').first().click()
  const patch = await clip(page)
  expect(patch.split('\n')[0]).toBe('@@ -7,7 +7,7 @@')
  expect(patch).toContain("\n-export const value10 = compute(10, 'x') // line 10\n+export const valueTen")
  await page.keyboard.press('Escape') // closes the menu, not the review
  await expect(page.getByTestId('review-view')).toBeVisible()
  await a.getByTestId('rv-copy-path').click()
  await expect(a.getByTestId('rv-copy-path')).toHaveText('Copied')
  expect(await clip(page)).toBe('src/a.ts')
})
