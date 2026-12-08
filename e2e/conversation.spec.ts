import { test, expect, type Page } from '@playwright/test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { BASIC, META, Pusher, asst, user } from './fixtures'

let dirs: Dirs
let d: DaemonHandle

test.beforeEach(async () => {
  dirs = makeDirs()
  d = await startDaemon(dirs)
})
test.afterEach(async () => {
  await d.kill()
  rmDirs(dirs)
})

const SESSION = 'fixture-1'
const turns = (page: Page) => page.getByTestId('turn')

test('header shows title, workspace, branch, PR and id; turns render', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const p = new Pusher(d, SESSION)
  await p.push(BASIC, { meta: META })
  await page.goto(d.url(SESSION))

  await expect(page.getByTestId('title')).toHaveText('Fixture conversation')
  const meta = page.getByTestId('meta')
  await expect(meta.locator('.meta-ws')).toHaveText('fixture-repo')
  await expect(meta.locator('.meta-branch')).toHaveText('feature/header-test')
  await expect(meta.locator('.meta-branch')).toHaveAttribute('href', 'https://github.com/acme/fixture-repo/tree/feature/header-test')
  await expect(meta.locator('.meta-pr')).toHaveText('#42')
  await expect(meta.locator('.meta-pr')).toHaveClass(/pr-open/)
  await expect(meta.locator('.meta-pr')).toHaveAttribute('href', 'https://github.com/acme/fixture-repo/pull/42')
  await expect(meta.locator('.meta-id')).toHaveText('abcdef12')
  await meta.locator('.meta-id').click()
  await expect(meta.locator('.meta-id')).toHaveClass(/copied/)
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(META.id)
  // no files edited: the files button is hidden
  await expect(page.getByTestId('files-btn')).toHaveCount(0)

  await expect(turns(page)).toHaveCount(3)
  await expect(turns(page).nth(0).locator('.user-prompt')).toContainText('first question')
  await expect(turns(page).nth(0).locator('h4')).toHaveText(/Answer one/) // heading demoted below the turn level
  await expect(turns(page).nth(1).getByTestId('tool-group')).toContainText('Bash')
  await expect(turns(page).nth(2)).toContainText('Live answer.')
})

test('theme toggle switches data-theme and is remembered; width is remembered', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push(BASIC, { meta: META })
  await page.goto(d.url(SESSION))
  await expect(turns(page)).toHaveCount(3)

  const root = page.locator('html')
  const before = await root.getAttribute('data-theme')
  expect(['dark', 'light']).toContain(before)
  const other = before === 'dark' ? 'light' : 'dark'
  await page.getByTestId('theme-btn').click()
  await expect(root).toHaveAttribute('data-theme', other)
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', other)
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(bg)

  await expect(page.getByTestId('width-label')).toHaveText('70%')
  await page.getByTestId('width-btn').click()
  await expect(page.getByTestId('width-label')).toHaveText('95%')
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--w'))).toBe('0.95')
  await page.reload()
  await expect(page.getByTestId('width-label')).toHaveText('95%')
  await page.getByTestId('width-btn').hover() // the slider shows on hover
  await page.getByTestId('width-slider').fill('60')
  await expect(page.getByTestId('width-label')).toHaveText('60%')
  await page.reload()
  await expect(page.getByTestId('width-label')).toHaveText('60%')
})

test('configured theme: theme.css sets the start mode; a style event swaps it in place', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push(BASIC, { meta: META, options: { theme: 'catppuccin-latte' } })
  await page.goto(d.url(SESSION))
  await expect(turns(page)).toHaveCount(3)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(239, 241, 245)')
  await page.evaluate(() => { (window as any).__marker = 1 })

  await p.append([], { options: { theme: 'tokyo-night' } })
  // the other palette: dark, its own background, without a reload
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(26, 27, 38)')
  expect(await page.evaluate(() => (window as any).__marker)).toBe(1)
  await expect(page.locator('link[data-mdp="theme"]')).toHaveCount(1)
})

test('live turn updates splice the tail and keep earlier items\' DOM', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push([user('q'), asst('first part')], { meta: META })
  await page.goto(d.url(SESSION))
  await expect(turns(page).first()).toContainText('first part')
  await page.evaluate(() => { document.querySelector('.assistant-msg')!.setAttribute('data-keep', '1') })

  await p.push([asst('first part'), ], {}, 1) // unchanged
  await p.push([asst('first part', { tool_use_id: 'x', tool: 'Read', input: { file_path: '/a' } })], {}, 1)
  await p.push([asst('first part', { tool_use_id: 'x', tool: 'Read', input: { file_path: '/a' }, text: 'ok' }), asst('second part')], {}, 1)
  await expect(turns(page).first()).toContainText('second part')
  await expect(turns(page).first().getByTestId('tool-group')).toContainText('Read')
  await expect(page.locator('.assistant-msg[data-keep="1"]')).toHaveCount(1)
  await expect(page.locator('.assistant-msg[data-keep="1"]')).toContainText('first part')
})

test('daemon killed and restarted: the page catches up without a full reload', async ({ page }) => {
  const p = new Pusher(d, SESSION)
  await p.push(BASIC, { meta: META })
  const navs: string[] = []
  page.on('framenavigated', f => { if (f === page.mainFrame()) navs.push(f.url()) })
  await page.goto(d.url(SESSION))
  await expect(turns(page)).toHaveCount(3)
  await page.evaluate(() => { (window as any).__marker = 'alive' })
  const navsBefore = navs.length

  const port = d.port
  await d.kill()
  await expect(page.getByTestId('conn')).toContainText('offline')
  d = await startDaemon(dirs)
  expect(d.port).toBe(port) // the daemon takes its old port back, so the page's address still works

  // The page retries with a growing delay (400 ms doubling up to 8 s, data/sse.ts), so on a slow machine it can be up to
  // 8 s before it reconnects: wait for the reconnect itself with that bound, not for the default 5 s.
  await expect(page.getByTestId('conn')).toHaveCount(0, { timeout: 15_000 })
  // the new message arrives over the reconnected stream
  await p.append([user('fourth question'), asst('Fourth answer, after the restart.')])
  await expect(turns(page)).toHaveCount(4)
  await expect(turns(page).nth(3)).toContainText('Fourth answer, after the restart.')
  expect(await page.evaluate(() => (window as any).__marker)).toBe('alive')
  expect(navs.length).toBe(navsBefore)
})

test('a new build after a restart reloads the page (version hash differs)', async ({ page }) => {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const webRoot = path.join(dirs.base, 'web')
  fs.cpSync(path.resolve(import.meta.dirname, '..', 'dist', 'web'), webRoot, { recursive: true })
  await d.kill()
  d = await startDaemon(dirs, { webRoot })
  const p = new Pusher(d, SESSION)
  await p.push(BASIC, { meta: META })
  await page.goto(d.url(SESSION))
  await expect(turns(page)).toHaveCount(3)
  await page.evaluate(() => { (window as any).__marker = 'alive' })

  await d.kill()
  fs.writeFileSync(path.join(webRoot, 'assets', 'zz-new-build.js'), '// changed')
  d = await startDaemon(dirs, { webRoot })
  await expect.poll(() => page.evaluate(() => (window as any).__marker ?? 'gone'), { timeout: 15_000 }).toBe('gone')
  await expect(turns(page)).toHaveCount(3)
})
