// Shared by the cursor mode specs (cursor-copy-annotate 3.x): a session with prose, code and tool calls, and reading where the
// block cursor is.
import { expect, type Page } from './test'
import { asst, META, Pusher, tool, user } from './fixtures'
import { pushAll } from './fixtures/big'
import type { SessionMessage } from '../src/shared/messages'
import type { Ctx } from './list-helpers'

export const SESSION = 'cursor-1'

export const LONG = 'Alpha bravo charlie delta echo foxtrot golf hotel. ' + 'lorem ipsum dolor sit amet consectetur adipiscing elit '.repeat(9).trim() + '.'
export const WIDE = `const wide = [${Array.from({ length: 70 }, (_, i) => `'item${i}'`).join(', ')}]`
export const CODE = ['```ts', 'function greet(name: string) {', '  const path = "src/app.ts"', '  return call(name, [1, 2])', '}', '', WIDE, '```'].join('\n')

export function basic(): SessionMessage[] {
  return [
    user('First prompt'),
    asst(['Intro paragraph here.', LONG, CODE, '- item one\n- item two', '| name | value |\n|---|---|\n| a | 1 |', 'Closing words with a [link](https://example.com/x) inside.'].join('\n\n'),
      tool('t1', 'Bash', { command: 'echo hidden-output' }, 'hidden-output')),
    asst('After the tools.'),
    user('Second prompt'),
    asst('Short reply.\n\n```ts\nconst second = 2\n```\n\nThe very end.'),
  ]
}

export async function openPage(page: Page, c: Ctx, msgs: SessionMessage[] = basic(), o: { hash?: string; session?: string; meta?: object } = {}): Promise<Pusher> {
  const id = o.session ?? SESSION
  const p = new Pusher(c.d, id)
  await pushAll(p, msgs, 40, { meta: { ...META, ...o.meta } })
  await page.goto(c.d.url(id, o.hash ?? '#turn-1'))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.locator('section.turn[data-ready="true"]').first()).toBeAttached()
  return p
}

export const box = (page: Page) => page.getByTestId('cursor-box')
export const mode = (page: Page) => page.getByTestId('cursor-mode')

/** the text from the character under the cursor to the end of its text node */
export const at = (page: Page): Promise<string> => page.evaluate(() => {
  const b = document.querySelector('.cursor-box')?.getBoundingClientRect()
  if (!b) return '(no cursor)'
  const r = document.caretRangeFromPoint(b.left + Math.min(1, b.width / 4), b.top + b.height / 2)
  if (!r) return '(nothing)'
  return (r.startContainer.textContent ?? '').slice(r.startOffset)
})
export const boxAt = async (page: Page) => (await box(page).boundingBox())!

export async function press(page: Page, ...keys: string[]): Promise<void> {
  for (const k of keys) await page.keyboard.press(k)
}
/** type a command, one key at a time */
export const type = (page: Page, s: string) => page.keyboard.type(s)

export const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText())
export const selected = (page: Page) => page.evaluate(() => document.getSelection()!.toString())

/** Click the first character of `text` (in the element `selector`), so the cursor lands there. */
export async function clickText(page: Page, selector: string, text: string): Promise<void> {
  let pt: { x: number; y: number } | null = null
  // until the character is where a click would reach it: what scrolls near takes its real height a moment later
  await expect.poll(async () => {
    pt = await page.evaluate(([sel, t]) => {
      for (const el of document.querySelectorAll(sel!)) {
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const i = n.textContent!.indexOf(t!)
          if (i < 0) continue
          const r = document.createRange()
          r.setStart(n, i); r.setEnd(n, i + 1)
          const b = r.getBoundingClientRect()
          const p = { x: b.left + 1, y: b.top + b.height / 2 }
          if (b.height && n.parentElement!.contains(document.elementFromPoint(p.x, p.y))) return p
          n.parentElement!.scrollIntoView({ block: 'center' })
          return null
        }
      }
      return null
    }, [selector, text])
    return pt !== null
  }, { message: `${text} in ${selector}` }).toBe(true)
  await page.mouse.click(pt!.x, pt!.y)
  await page.waitForTimeout(50)
}
