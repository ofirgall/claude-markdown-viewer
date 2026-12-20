// Shared by the phone specs: a daemon serving a snapshot of dist/web and a session whose content is wide on purpose.
import fs from 'node:fs'
import path from 'node:path'
import type { SessionMessage } from '../src/shared/messages'
import { expect, type Page } from './test'
import { META, Pusher, asst, tool, user } from './fixtures'
import { setup, teardown, type Ctx } from './list-helpers'

export { setup, teardown, type Ctx }
export const SESSION = 'phone-1'
/** The page address with the phone layout asked for explicitly (the window width never chooses it). */
export const phoneUrl = (c: Ctx, session = SESSION, hash = ''): string => c.d.url(session, hash).replace('?k=', '?layout=phone&k=')

const para = (k: number, i: number) => `Paragraph ${i} of turn ${k}. ` + 'lorem ipsum dolor sit amet consectetur '.repeat(12)
const WIDE_CODE = '```ts\n' + `const wide = "${'x'.repeat(220)}"\n` + '```'
const WIDE_TABLE = '| a | b | c | d | e | f |\n|---|---|---|---|---|---|\n' + `| ${Array.from({ length: 6 }, () => 'y'.repeat(30)).join(' | ')} |\n`
export const MERMAID = '```mermaid\ngraph TD\n  A[Start] --> B{Cached?}\n  B -- yes --> C[Reuse]\n  B -- no --> D[Measure]\n  D --> C\n```'
export const MERMAID2 = '```mermaid\ngraph LR\n  X[One] --> Y[Two]\n  Y --> Z[Three]\n```'

export interface Opts { turns?: number; ws?: string; diagrams?: boolean }
export function messages(o: Opts = {}): SessionMessage[] {
  const m: SessionMessage[] = []
  for (let t = 1; t <= (o.turns ?? 8); t++) {
    m.push(user(`Prompt of turn ${t}`))
    const edits = o.ws && t === 2 ? [tool('w1', 'Write', { file_path: path.join(o.ws, 'plan.md'), content: 'x' }, 'ok')] : []
    m.push(asst(`Working on turn ${t}.`, ...edits))
    m.push(asst([para(t, 0), WIDE_CODE, WIDE_TABLE, ...(o.diagrams && t === 3 ? [MERMAID, 'between', MERMAID2] : []), para(t, 1), para(t, 2), para(t, 3)].join('\n\n')))
  }
  return m
}

/** Push the session and open the page in the phone layout; resolves once the list has started. */
export async function openPhone(page: Page, c: Ctx, o: Opts & { hash?: string; session?: string; before?: () => void } = {}): Promise<Pusher> {
  const id = o.session ?? SESSION
  if (o.ws) { fs.mkdirSync(o.ws, { recursive: true }); fs.writeFileSync(path.join(o.ws, 'plan.md'), '# Plan\n\nFirst version.\n') }
  const p = new Pusher(c.d, id)
  await p.push(messages(o), { meta: { ...META, workspace: o.ws ?? META.workspace } })
  o.before?.()
  await page.goto(phoneUrl(c, id, o.hash))
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  return p
}

export const hOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)

// ---- touch gestures through the devtools protocol (Playwright's touchscreen only taps)
type Pt = { x: number; y: number }
async function cdpOf(page: Page) { return page.context().newCDPSession(page) }
const send = (cdp: Awaited<ReturnType<typeof cdpOf>>, type: string, pts: Pt[]) =>
  cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, id) => ({ x: p.x, y: p.y, id })) })
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

/** One finger from `from` to `to`, in `steps` moves. */
export async function swipe(page: Page, from: Pt, to: Pt, steps = 8): Promise<void> {
  const cdp = await cdpOf(page)
  await send(cdp, 'touchStart', [from])
  for (let i = 1; i <= steps; i++) await send(cdp, 'touchMove', [lerp(from, to, i / steps)])
  await send(cdp, 'touchEnd', [])
  await cdp.detach()
}

/** Two fingers: both go from (a0, b0) to (a1, b1). */
export async function pinch(page: Page, a0: Pt, b0: Pt, a1: Pt, b1: Pt, steps = 8): Promise<void> {
  const cdp = await cdpOf(page)
  await send(cdp, 'touchStart', [a0, b0])
  for (let i = 1; i <= steps; i++) await send(cdp, 'touchMove', [lerp(a0, a1, i / steps), lerp(b0, b1, i / steps)])
  await send(cdp, 'touchEnd', [])
  await cdp.detach()
}

/** One finger down and up at `at`, `times` times in a row (a double-tap is 2), quicker than any double-tap window. */
export async function touchTap(page: Page, at: Pt, times = 1): Promise<void> {
  const cdp = await cdpOf(page)
  for (let i = 0; i < times; i++) {
    await send(cdp, 'touchStart', [at])
    await send(cdp, 'touchEnd', [])
  }
  await cdp.detach()
}
