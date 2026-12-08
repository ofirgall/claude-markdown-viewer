import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { asst, user } from './fixtures'
import { makeDirs, rmDirs, startDaemon } from './daemon'
import { open, settle, setup, teardown, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

const FLOW = (tag: string) => '```mermaid\ngraph TD\n  A[' + tag + '] --> B[Next]\n```'
const FILLER = 'Filler paragraph so each turn is tall. '.repeat(40)
const probe = (page: Page) => page.evaluate(() => (window as any).__mermaid ?? { loaded: false, renders: 0 }) as Promise<{ loaded: boolean; renders: number }>
const chunkRequests = (page: Page) => {
  const urls: string[] = []
  page.on('request', r => { if (/\/assets\/(mermaid-engine|mermaid\.core|flowDiagram|dagre|cytoscape)/.test(r.url())) urls.push(r.url()) })
  return urls
}

function tall(diagramAt = 1, n = 30) {
  const m = []
  for (let i = 1; i <= n; i++) m.push(user(`q${i}`), asst(i === diagramAt ? `Diagram turn.\n\n${FLOW('far')}\n\n${FILLER}` : FILLER))
  return m
}

test('Mermaid is not loaded while no diagram is near; it loads, once, when one comes near', async ({ page }) => {
  const urls = chunkRequests(page)
  await open(page, c, tall(1)) // opens at the end: the only diagram is 29 turns away
  await settle(page, 1200)
  expect(await probe(page)).toEqual({ loaded: false, renders: 0 })
  expect(urls).toEqual([])
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('.mermaid-block svg')).toHaveCount(1)
  expect(urls.length).toBeGreaterThan(0)
  expect(await probe(page)).toEqual({ loaded: true, renders: 1 })
})

test('a remounted diagram is not rendered again; the theme toggle renders the other theme once', async ({ page }) => {
  await open(page, c, tall(1), '#turn-1')
  await expect(page.locator('.mermaid-block svg')).toHaveCount(1)
  expect((await probe(page)).renders).toBe(1)
  const turn1 = page.locator('section.turn[data-n="1"]')
  await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight))
  await expect(turn1).toHaveAttribute('data-mounted', 'false', { timeout: 10_000 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(turn1).toHaveAttribute('data-mounted', 'true')
  await expect(page.locator('.mermaid-block svg')).toHaveCount(1)
  await settle(page, 600)
  expect((await probe(page)).renders).toBe(1)

  const before = await page.evaluate(() => document.documentElement.dataset.theme)
  await page.getByTestId('theme-btn').click()
  await expect.poll(async () => (await probe(page)).renders).toBe(2)
  await expect(page.locator('.mermaid-block svg')).toHaveCount(1)
  await page.getByTestId('theme-btn').click() // back: from the cache
  await settle(page, 600)
  expect((await probe(page)).renders).toBe(2)
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(before)
})

test('title from the closest heading, pan/zoom buttons, and full screen with stepping', async ({ page }) => {
  const md = `## Alpha\n\n${FLOW('one')}\n\n### Beta\n\n${FLOW('two')}\n\n${FLOW('three')}`
  await open(page, c, [user('q'), asst(md)])
  const blocks = page.locator('.mermaid-block')
  await expect(blocks.locator('svg')).toHaveCount(3)
  await expect(blocks.nth(0).locator('.mmd-title')).toHaveText('Alpha')
  await expect(blocks.nth(1).locator('.mmd-title')).toHaveText('Beta')
  await expect(blocks.nth(2).locator('.mmd-title')).toHaveText('Beta')

  await blocks.nth(0).locator('.mmd-tools button', { hasText: '+' }).click({ force: true })
  await expect(blocks.nth(0).locator('.mmd-pct')).toHaveText('125%')

  await blocks.nth(0).locator('.mmd-tools button', { hasText: '⛶' }).click({ force: true })
  const ov = page.getByTestId('mmd-overlay')
  await expect(ov).toBeVisible()
  await expect(ov.getByTestId('mmd-count')).toContainText('Diagram 1 / 3')
  await expect(ov.getByTestId('mmd-count')).toContainText('Alpha')
  await page.keyboard.press('ArrowRight')
  await expect(ov.getByTestId('mmd-count')).toContainText('Diagram 2 / 3')
  await page.keyboard.press('ArrowRight')
  await expect(ov.getByTestId('mmd-count')).toContainText('Diagram 3 / 3')
  await page.keyboard.press('ArrowRight') // at the end: nothing
  await expect(ov.getByTestId('mmd-count')).toContainText('Diagram 3 / 3')
  await page.keyboard.press('ArrowLeft')
  await expect(ov.getByTestId('mmd-count')).toContainText('Diagram 2 / 3')
  await page.keyboard.press('Escape')
  await expect(ov).toHaveCount(0)
  // a double-click opens it too, and closes it
  await blocks.nth(1).locator('svg').dblclick({ force: true })
  await expect(ov).toBeVisible()
  await ov.locator('.mermaid-block').dblclick({ position: { x: 40, y: 200 } })
  await expect(ov).toHaveCount(0)
})

test('stepping renders a diagram that was not near yet', async ({ page }) => {
  // two diagrams in one turn, far apart
  const md = `${FLOW('first')}\n\n${FILLER.repeat(8)}\n\n${FLOW('second')}`
  await open(page, c, [user('q'), asst(md)], '#turn-1')
  await expect(page.locator('.mermaid-block svg')).toHaveCount(1)
  await page.locator('.mermaid-block').first().locator('.mmd-tools button', { hasText: '⛶' }).click({ force: true })
  const ov = page.getByTestId('mmd-overlay')
  await page.keyboard.press('ArrowRight')
  await expect(ov.getByTestId('mmd-count')).toContainText('Diagram 2 / 2')
  await expect(ov.locator('svg')).toHaveCount(1)
  expect((await probe(page)).renders).toBe(2)
})

test('error view: message, source with the bad line marked, copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page, c, [user('q'), asst('```mermaid\ngraph TD\n  A --> B\n  B ---> ]]]\n  C --> D\n```')])
  const err = page.getByTestId('mermaid-error')
  await expect(err).toBeVisible()
  await expect(err).toContainText('Mermaid error')
  await expect(err.locator('.mmd-err-src')).toContainText('B ---> ]]]')
  await expect(err.locator('.mmd-err-src .bad')).toHaveCount(1)
  await expect(err.locator('.mmd-err-src .bad')).toContainText('B ---> ]]]')
  await err.locator('.mmd-err-copy').click()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain('Mermaid error:')
  expect(text).toContain('```mermaid\ngraph TD')
  // Mermaid leaves nothing behind in the page
  expect(await page.locator('body > [id^="dmmd"], body > svg[id^="mmd"]').count()).toBe(0)
})

test('contrast: a fill made for the other theme gets a label that reads on it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await open(page, c, [user('q'), asst('```mermaid\ngraph TD\n  A[Light node] --> B[Dark node]\n  style A fill:#ffffff,stroke:#999\n  style B fill:#111111,stroke:#999\n```')])
  await expect(page.locator('.mermaid-block svg')).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark')
  // dark theme, white node: its label turns dark
  const color = await page.evaluate(() => {
    const n = [...document.querySelectorAll('.mermaid-block .node')].find(x => /Light/.test(x.textContent ?? ''))!
    const l = n.querySelector<HTMLElement>('.nodeLabel, foreignObject span, foreignObject div, text, tspan')!
    return (l.style.color || l.style.fill || '').replace(/\s/g, '')
  })
  expect(color).toMatch(/#1f2328|rgb\(31,35,40\)/i)
})

test('the document page renders diagrams from the same chunk', async () => {
  const dirs = makeDirs()
  const d = await startDaemon(dirs)
  const docDir = fs.mkdtempSync('/tmp/mdp-doc-')
  try {
    const file = path.join(docDir, 'd.md')
    fs.writeFileSync(file, `# Doc\n\n## Flow\n\n${FLOW('doc')}\n`)
    const hash: string = await new Promise((resolve, reject) => {
      const data = JSON.stringify({ path: file })
      const req = http.request({ socketPath: path.join(dirs.runDir, 'ingest.sock'), path: '/doc', method: 'POST', headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) } }, res => {
        const ch: Buffer[] = []
        res.on('data', x => ch.push(x))
        res.on('end', () => resolve(JSON.parse(Buffer.concat(ch).toString()).hash))
      })
      req.on('error', reject)
      req.end(data)
    })
    const { chromium } = await import('@playwright/test')
    const browser = await chromium.launch()
    const page = await browser.newPage()
    await page.goto(`http://127.0.0.1:${d.port}/f/${hash}?k=${d.token}`)
    await expect(page.locator('.doc-body .mermaid-block svg')).toHaveCount(1)
    await expect(page.locator('.doc-body .mmd-title')).toHaveText('Flow')
    await browser.close()
  } finally {
    await d.kill()
    rmDirs(dirs)
    fs.rmSync(docDir, { recursive: true, force: true })
  }
})
