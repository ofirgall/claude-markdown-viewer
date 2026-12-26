// The font settings (composer-nvim 2): a set family reaches code, paths, diffs and a standalone document, ahead of the
// built-in stack; unset or unsafe values leave the built-in stack.
import fs from 'node:fs'
import path from 'node:path'
import { test, expect, type Page } from './test'
import { asst } from './fixtures'
import { editCall } from '../src/daemon/changes-fixtures'
import { socketPost } from './daemon'
import { setup, teardown, type Ctx } from './list-helpers'
import { openOn, reviewSession } from './review-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1400, height: 900 } })

const MD = '# Fonts\n\nSome `inline` code.\n\n```ts\nconst a = 1\n```\n'
const MONO = /^"?Courier New"?, ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace$/
const TEXT = /^Georgia, "?Times New Roman"?, serif, -apple-system, /
const family = (page: Page, sel: string) => page.locator(sel).first().evaluate(e => getComputedStyle(e).fontFamily)

async function session(page: Page, options: Record<string, unknown>) {
  const s = await reviewSession(page, c, { open: false, extra: [asst(MD, editCall('e13', path.join(c.dirs.base, 'ws', 'src/b.ts'), 'a\n', 'b\n'))] })
  await s.p.append([], { options })
  await page.goto(c.d.url(s.p.session))
  await expect(page.locator('.md pre code').first()).toBeAttached()
  return s
}
const CODE = ['.md pre code', '.md :not(pre) > code', '.tc-path']

test('set fonts reach code, inline code, paths, diffs and a document page', async ({ page }) => {
  const s = await session(page, { monoFont: 'Courier New', textFont: 'Georgia, "Times New Roman", serif' })
  expect(await family(page, 'body')).toMatch(TEXT)
  for (const sel of CODE) expect(await family(page, sel), sel).toMatch(MONO)
  expect(await family(page, 'header button.btn')).toMatch(TEXT) // a control with no font of its own
  await openOn(page, 't:2', s.file('src/a.ts'))
  await expect(page.locator('.diff-body').first()).toBeVisible()
  for (const sel of ['.diff-body', '.rv-fpath']) expect(await family(page, sel), sel).toMatch(MONO)

  const file = path.join(c.dirs.base, 'notes.md')
  fs.writeFileSync(file, MD)
  const { body } = await socketPost(path.join(c.dirs.runDir, 'ingest.sock'), '/doc', { path: file })
  await page.goto(`http://127.0.0.1:${c.d.port}/f/${body.hash}?k=${c.d.token}`)
  await expect(page.locator('.doc-body pre code')).toBeAttached()
  expect(await family(page, 'body')).toMatch(TEXT)
  for (const sel of ['.doc-body pre code', '.doc-body :not(pre) > code']) expect(await family(page, sel), sel).toMatch(MONO)
})

test('an unsafe value is ignored: the built-in stacks, and the other styles stay', async ({ page }) => {
  await session(page, { monoFont: 'x}body{display:none', textFont: 'url(https://example.com/f)', strongColor: '#ff0000' })
  expect(await family(page, 'body')).toMatch(/^-apple-system, /)
  for (const sel of CODE) expect(await family(page, sel), sel).toMatch(/^ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace$/)
  await expect(page.locator('body')).toBeVisible()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--strong'))).toBe('#ff0000')
})
