// Sessions with recorded edit calls for the review specs (change-review groups 8, 9), and git stubs for the git scopes.
import fs from 'node:fs'
import path from 'node:path'
import { expect, type Page, type Route } from './test'
import { asst, META, Pusher, user } from './fixtures'
import { pushAll } from './fixtures/big'
import { editCall, lines, writeCall } from '../src/daemon/changes-fixtures'
import type { SessionMessage } from '../src/shared/messages'
import type { FileDiff, Hunk, WorktreeSummary } from '../src/shared/model'
import { structuredPatch } from 'diff'
import type { Ctx } from './list-helpers'

export const SESSION = 'review-1'
const prose = (k: number) => asst(Array.from({ length: 10 }, (_, i) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(12)).join('\n\n'))

/** `a.ts` before and after turn 2: one identifier changed near the top and a block near line 120 (two hunks, a gap between). */
export const A0 = Array.from({ length: 160 }, (_, i) => `export const value${i + 1} = compute(${i + 1}, 'x') // line ${i + 1}\n`).join('')
export const A1 = A0.replace("export const value10 = compute(10, 'x')", "export const valueTen = compute(10, 'x')")
  .replace("export const value120 = compute(120, 'x') // line 120\n", "export const value120 = compute(120, 'y') // line 120\nexport const extra = 1\n")
export const A2 = A1.replace("export const value40 = compute(40, 'x')", "export const value40 = compute(40, 'z')")
export const B0 = '# Notes\n\nOne.\n'
export const B1 = '# Notes\n\nOne.\nTwo.\n'
export const NEW = lines(12, 'fresh')

export interface Session { p: Pusher; ws: string; file: (name: string) => string }

/**
 * Turns: 1 prose; 2 edits a.ts and creates new.ts; 3-7 prose; 8 edits a.ts and b.md; 9-12 prose; 13 live.
 * The workspace is a temporary directory (not a git repository unless `git` is set up by the spec).
 */
export async function reviewSession(page: Page, c: Ctx, o: { hash?: string; extra?: SessionMessage[]; open?: boolean } = {}): Promise<Session> {
  const ws = path.join(c.dirs.base, 'ws')
  fs.mkdirSync(ws, { recursive: true })
  const file = (n: string) => path.join(ws, n)
  const m: SessionMessage[] = []
  for (let t = 1; t <= 13; t++) {
    m.push(user(`Prompt of turn ${t}`))
    if (t === 2) m.push(asst('Editing.', editCall('e2a', file('src/a.ts'), A0, A1), writeCall('w2n', file('src/new.ts'), null, NEW)), prose(t))
    else if (t === 8) m.push(asst('More edits.', editCall('e8a', file('src/a.ts'), A1, A2), editCall('e8b', file('docs/b.md'), B0, B1)), prose(t))
    else if (t === 13) m.push(asst('Live answer.'))
    else m.push(prose(t))
  }
  m.push(...(o.extra ?? []))
  const p = new Pusher(c.d, SESSION)
  await pushAll(p, m, 40, { meta: { ...META, workspace: ws } })
  if (o.open !== false) {
    await page.goto(c.d.url(SESSION, o.hash ?? ''))
    await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  }
  return { p, ws, file }
}

export const reviewEl = (page: Page) => page.getByTestId('review-view')
export const fileSections = (page: Page) => page.getByTestId('rv-file')
/** Open the review with `c` (from the conversation) and wait for its list. */
export async function pressC(page: Page) {
  await page.locator('body').click({ position: { x: 5, y: 300 } }).catch(() => {})
  await page.keyboard.press('c')
  await expect(reviewEl(page)).toBeVisible()
}
/** Open the review on a target through the page's own API (the entry points of group 10 call the same). */
export async function openOn(page: Page, scope: string, p?: string) {
  await page.evaluate(([s, f]) => (window as any).__review.openReview({ scope: s, ...(f ? { path: f } : {}) }), [scope, p] as const)
  await expect(reviewEl(page)).toBeVisible()
}

// ---- git stubs: a summary and per-file diffs served by the test instead of the daemon
export interface GitStub { summary: WorktreeSummary; diffs: Map<string, FileDiff>; requests: string[] }
const patch = (a: string, b: string): Hunk[] => structuredPatch('f', 'f', a, b, undefined, undefined, { context: 3 }).hunks

export function bigGitStub(n = 300): GitStub {
  const files: WorktreeSummary['files'] = []
  const diffs = new Map<string, FileDiff>()
  for (let i = 1; i <= n; i++) {
    const p = `src/mod${String(i).padStart(3, '0')}.ts`
    const a = lines(30, `m${i}`)
    const b = a.replace(`m${i} 5\n`, `m${i} five\n`).replace(`m${i} 20\n`, `m${i} twenty\nadded ${i}\n`)
    const hunks = patch(a, b)
    files.push({ path: p, status: 'modified', add: 3, del: 2 })
    diffs.set(p, { path: p, status: 'modified', add: 3, del: 2, hunks, expandable: false })
  }
  return { summary: { root: '/repo', base: { kind: 'head', sha: 'a1b2c3d4e5', label: 'HEAD @ a1b2c3d' }, files, total: n }, diffs, requests: [] }
}

export async function stubGit(page: Page, g: GitStub): Promise<void> {
  await page.route(/\/api\/s\/[^/]+\/git(\/file)?\?/, async (route: Route) => {
    const u = new URL(route.request().url())
    g.requests.push(u.pathname.endsWith('/git/file') ? `file:${u.searchParams.get('path')}` : `summary:${u.searchParams.get('base')}`)
    if (u.pathname.endsWith('/git/file')) {
      const d = g.diffs.get(u.searchParams.get('path') ?? '')
      if (!d) return route.fulfill({ status: 404, body: 'not found' })
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...d, base: { sha: g.summary.base.sha } }) })
    }
    const base = u.searchParams.get('base') as 'head' | 'branch'
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...g.summary, base: { ...g.summary.base, kind: base } }) })
  })
}
