// Going away right after typing in vim mode saves every key (composer-nvim D5), in both engines.
import { test, expect } from './test'
import { ready, start, useNvim } from './nvim-helpers'

const c = useNvim()
for (const how of ['close', 'navigate'] as const) {
  test(`${how} mid-word saves the word`, async ({ page }) => {
    await start(c, page)
    await ready(page)
    await page.keyboard.type('saved on close')
    if (how === 'close') await page.close()
    else await page.goto('about:blank')
    await expect.poll(() => c.editor.get().text).toBe('saved on close')
    // and nothing older is written after it
    await new Promise(r => setTimeout(r, 700))
    expect(c.editor.get().text).toBe('saved on close')
  })
}
