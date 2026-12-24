// Cursor mode, labels and notes in the embed's desktop layout (cursor-copy-annotate 6.2): unmounting at any point leaves no
// listener, observer, layer, live region or highlight behind, and a second mount works.
import { test, expect, type Page } from './test'

test.use({ viewport: { width: 1280, height: 800 } })

/** what the harness still sees, without the one listener Mermaid's library adds when its chunk loads, once per document */
const listeners = async (page: Page) => (await page.evaluate(() => (window as any).__host.leftover() as string[])).filter(l => l !== 'window:load')

test('v works in the mounted desktop layout, and unmounting leaves nothing', async ({ page }) => {
  await page.goto('/dev/embed-harness.html')
  const mount = () => page.evaluate(() => (window as any).__host.mount({ layout: 'desktop' }).then(() => undefined))
  const host = <T,>(fn: string) => page.evaluate(f => (window as any).__host[f](), fn) as Promise<T>
  await mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.locator('section.turn[data-ready="true"] .assistant-msg .md-block').first()).toBeAttached()
  await page.keyboard.press('v')
  await expect(page.getByTestId('cursor-box')).toBeVisible()
  await page.keyboard.press('j')
  await page.keyboard.press('V')
  await page.keyboard.press('y')
  // the yank is written first: unmounting in the middle of it is not this test's
  await expect(page.getByTestId('cursor-notice')).toBeVisible()
  await page.keyboard.press('v')
  await host('unmount')
  expect(await listeners(page)).toEqual([])
  expect(await host<number>('observers')).toBe(0)
  expect(await page.evaluate(() => [document.querySelectorAll('.cursor-box, .cursor-indicator, .cursor-host').length, CSS.highlights.size])).toEqual([0, 0])
  // and it mounts again with cursor mode off
  await mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.getByTestId('cursor-box')).toHaveCount(0)
})

const MADE = '.cursor-box, .cursor-indicator, .cursor-host, .cursor-layer, .labels, .label, .note-field, .note-layer, .note-mark, .notes-row, .notes-alone, [aria-live], [data-testid=cursor-live], [data-testid=label-status]'

test('unmounting with labels open, the note field open or a selection leaves nothing, and a second mount works', async ({ page }) => {
  await page.goto('/dev/embed-harness.html')
  const host = <T,>(fn: string) => page.evaluate(f => (window as any).__host[f](), fn) as Promise<T>
  const mount = async () => {
    await page.evaluate(() => (window as any).__host.mount({ layout: 'desktop' }).then(() => undefined))
    await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
    await expect(page.locator('section.turn[data-ready="true"] .assistant-msg .md-block').first()).toBeAttached()
    // the newest turns take their real heights first: a scroll of the page's own would take labels down
    await page.waitForTimeout(800)
  }
  const unmount = async () => {
    await host('unmount')
    expect(await listeners(page)).toEqual([])
    expect(await host<number>('observers')).toBe(0)
    expect(await host<number>('intervals')).toBe(0)
    expect(await page.evaluate(sel => [document.querySelectorAll(sel).length, CSS.highlights.size, document.documentElement.style.getPropertyValue('--composer-h')], MADE)).toEqual([0, 0, ''])
  }
  const select = () => page.evaluate(() => getSelection()!.selectAllChildren([...document.querySelectorAll('.assistant-msg p')].find(p => { const r = p.getBoundingClientRect(); return r.top > 80 && r.bottom < innerHeight - 100 })!))

  // labels open
  await mount()
  await page.keyboard.press('y')
  await expect(page.getByTestId('label').first()).toBeVisible()
  await unmount()

  // a saved note, its mark, and the note field open
  await mount()
  await select()
  await page.keyboard.press('a')
  await page.getByTestId('note-input').fill('one')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('note-mark')).toHaveCount(1)
  await select()
  await page.keyboard.press('a')
  await expect(page.getByTestId('note-field')).toBeVisible()
  await unmount()

  // cursor mode with a selection
  await mount()
  await page.keyboard.press('v')
  await page.keyboard.press('V')
  await page.keyboard.press('j')
  await expect(page.getByTestId('cursor-mode')).toHaveText('Visual line')
  await unmount()

  // and everything works again
  await mount()
  await page.keyboard.press('y')
  await expect(page.getByTestId('label').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('v')
  await expect(page.getByTestId('cursor-box')).toBeVisible()
  await page.keyboard.press('a')
  await expect(page.getByTestId('label-hint')).toContainText('Note')
  await unmount()
})
