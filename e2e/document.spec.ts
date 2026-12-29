import { test, expect } from './test'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'

let dirs: Dirs
let d: DaemonHandle
let docDir: string
let file: string

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

function register(body: object): Promise<string> {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body)
    const req = http.request({ socketPath: path.join(dirs.runDir, 'ingest.sock'), path: '/doc', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } }, res => {
      const c: Buffer[] = []
      res.on('data', x => c.push(x))
      res.on('end', () => resolve(JSON.parse(Buffer.concat(c).toString()).hash))
    })
    req.on('error', reject)
    req.end(data)
  })
}
const pageUrl = (hash: string) => `http://127.0.0.1:${d.port}/f/${hash}?k=${d.token}`

function source(tail = 'The end.'): string {
  const parts = ['# Fixture document\n\nIntro text.\n\n![pic](img/pic.png)\n\n[sibling](other.md)\n']
  for (let i = 1; i <= 30; i++) parts.push(`## Section ${i}\n\n${'Filler paragraph for scrolling. '.repeat(30)}\n`)
  parts.push(`## Last\n\n${tail}\n`)
  return parts.join('\n')
}
const replaceFile = (text: string) => { fs.writeFileSync(file + '.tmp', text); fs.renameSync(file + '.tmp', file) }

test.beforeEach(async () => {
  dirs = makeDirs()
  d = await startDaemon(dirs)
  docDir = fs.mkdtempSync('/tmp/mdp-doc-')
  fs.mkdirSync(path.join(docDir, 'img'))
  fs.writeFileSync(path.join(docDir, 'img', 'pic.png'), PNG)
  file = path.join(docDir, 'notes.md')
  fs.writeFileSync(file, source())
})
test.afterEach(async () => {
  await d.kill()
  rmDirs(dirs)
  fs.rmSync(docDir, { recursive: true, force: true })
})

test('renders the file with its name as title, and the relative image shows', async ({ page }) => {
  await page.goto(pageUrl(await register({ path: file })))
  await expect(page.locator('h1').nth(1)).toContainText('Fixture document') // header h1 then the document's
  await expect(page).toHaveTitle('notes.md')
  await expect(page.getByTestId('title')).toHaveText('notes.md')
  const img = page.locator('.doc-body img')
  await expect(img).toHaveAttribute('src', /\/api\/f\/[0-9a-f]{16}\/rel\/img\/pic\.png$/)
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBe(1)
  await expect(page.getByTestId('toc').locator('a')).toHaveCount(32)
})

test('the header is one row above the document, and stays at the top on scroll', async ({ page }) => {
  await page.goto(pageUrl(await register({ path: file })))
  await expect(page.getByTestId('doc')).toContainText('The end.')
  const box = async (id: string) => (await page.getByTestId(id).boundingBox())!
  const [toc, title, width, theme] = [await box('toc-btn'), await box('title'), await box('width-btn'), await box('theme-btn')]
  const mid = (b: { y: number; height: number }) => b.y + b.height / 2
  for (const b of [title, width, theme]) expect(Math.abs(mid(b) - mid(toc))).toBeLessThan(4)
  expect(theme.x).toBeGreaterThan(page.viewportSize()!.width - 100) // the controls sit at the right
  const bar = (await page.locator('.header-bar').boundingBox())!
  expect((await page.locator('.doc-body h1').boundingBox())!.y).toBeGreaterThanOrEqual(bar.y + bar.height)
  await page.evaluate(() => scrollTo({ top: 2500 }))
  await expect.poll(async () => (await page.locator('.header-bar').boundingBox())!.y).toBe(0)
})

test('a live edit shows within 1 s and keeps the scroll position', async ({ page }) => {
  await page.goto(pageUrl(await register({ path: file })))
  await expect(page.getByTestId('doc')).toContainText('The end.')
  await page.evaluate(() => scrollTo({ top: 2500 }))
  const y = await page.evaluate(() => scrollY)
  expect(y).toBeGreaterThan(2000)
  const before = await page.locator('.doc-body h2').nth(3).elementHandle()
  replaceFile(source('Changed ending.')) // as an editor that replaces the file
  await expect(page.getByTestId('doc')).toContainText('Changed ending.', { timeout: 1000 })
  expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThanOrEqual(2)
  // unchanged blocks keep their DOM nodes
  expect(await before!.evaluate(n => n.isConnected)).toBe(true)
})

test('clicking a heading in the list scrolls to it; t toggles the list', async ({ page }) => {
  await page.goto(pageUrl(await register({ path: file })))
  await expect(page.getByTestId('toc').locator('a')).toHaveCount(32)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.getByTestId('toc').getByRole('link', { name: 'Section 20', exact: true }).click()
  const top = await page.locator('.doc-body h2', { hasText: 'Section 20' }).evaluate(h => h.getBoundingClientRect().top)
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000)
  expect(top).toBeGreaterThanOrEqual(0)
  expect(top).toBeLessThan(150)
  await expect(page.getByTestId('toc')).toHaveClass(/open/)
  await page.keyboard.press('t')
  await expect(page.getByTestId('toc')).not.toHaveClass(/open/)
})

test('deleting the file shows the gone banner and keeps the content', async ({ page }) => {
  await page.goto(pageUrl(await register({ path: file })))
  await expect(page.getByTestId('doc')).toContainText('The end.')
  await expect(page.getByTestId('gone')).toHaveCount(0)
  fs.unlinkSync(file)
  await expect(page.getByTestId('gone')).toBeVisible({ timeout: 2000 })
  await expect(page.getByTestId('doc')).toContainText('The end.')
  replaceFile(source('Back again.'))
  await expect(page.getByTestId('gone')).toHaveCount(0, { timeout: 2000 })
  await expect(page.getByTestId('doc')).toContainText('Back again.')
})

test('a piped snapshot renders and says so', async ({ page }) => {
  await page.goto(pageUrl(await register({ snapshot: { name: 'stdin.md', md: '# Piped\n\nhello' } })))
  await expect(page.getByTestId('doc')).toContainText('hello')
  await expect(page.getByTestId('meta')).toContainText('snapshot')
})
