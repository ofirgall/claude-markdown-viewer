// Vim mode on the real page against a real nvim (composer-nvim 6.2-6.9): what is drawn, floats, the mouse, coming and
// going, and what assistive technology is told.
import { test, expect, type Locator, type Page } from './test'
import { box, config, enter, ex, mode, normal, nvims, open, ready, start as startOn, useNvim } from './nvim-helpers'

const c = useNvim()
const start = (page: Page, nvimCommand?: string) => startOn(c, page, nvimCommand)

const view = (page: Page) => page.getByTestId('nvim-view')
const rows = (page: Page) => view(page).locator('.nv-row')
const cursor = (page: Page) => page.getByTestId('nvim-cursor')
const rect = async (l: Locator) => (await l.boundingBox())!
const caret = (page: Page) => box(page).evaluate((e: HTMLTextAreaElement) => [e.selectionStart, e.selectionEnd])
const selected = (page: Page) => box(page).evaluate((e: HTMLTextAreaElement) => e.value.slice(e.selectionStart, e.selectionEnd))
const draft = () => expect.poll(() => c.editor.get().text)

/** the character drawn under the middle of the cursor, and the row it is on */
const drawn = (page: Page) => page.evaluate(() => {
  const cur = document.querySelector('[data-testid="nvim-view"] .nv-cursor')!.getBoundingClientRect()
  const x = cur.left + Math.min(cur.width / 2, 3), y = cur.top + cur.height / 2
  const all = [...document.querySelectorAll('[data-testid="nvim-view"] .nv-row')]
  for (const [row, el] of all.entries()) {
    const b = el.getBoundingClientRect()
    if (y < b.top || y >= b.bottom) continue
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      for (let i = 0; i < n.textContent!.length; i++) {
        const r = document.createRange()
        r.setStart(n, i)
        r.setEnd(n, i + 1)
        const q = r.getBoundingClientRect()
        if (x >= q.left && x < q.right) return { row, char: n.textContent![i]!, dx: Math.abs(q.left - cur.left) }
      }
    }
    return { row, char: '', dx: 0 }
  }
  return null
})
/** typed in insert mode, then normal mode at the first character */
async function write(page: Page, text: string) {
  await ready(page)
  await page.keyboard.insertText(text)
  await expect(box(page)).toHaveValue(text)
  await normal(page)
  await page.keyboard.type('gg0')
  await expect.poll(() => caret(page)).toEqual([0, 0])
}

const PARA = Array.from({ length: 60 }, (_, i) => `w${String(i).padStart(2, '0')}abcd`).join(' ')

test.describe('rows and cursor', () => {
  test('gj goes one drawn row down inside a wrapped paragraph', async ({ page }) => {
    await start(page)
    await write(page, PARA)
    expect(await rows(page).count()).toBeGreaterThan(2)
    const first = await rect(cursor(page))
    await page.keyboard.type('gj')
    await expect.poll(async () => (await rect(cursor(page))).y).toBeGreaterThan(first.y)
    const second = await rect(cursor(page))
    expect(second.y - first.y).toBeCloseTo((await rect(rows(page).first())).height, 0)
    expect(second.x).toBeCloseTo(first.x, 0)
    const [at] = await caret(page)
    expect(at).toBe((await rows(page).first().textContent())!.trimEnd().length + 1)
    expect(await drawn(page)).toMatchObject({ row: 1, char: PARA[at!] })
  })

  test('a $ block marks each line to its own end, and A appends to each', async ({ page }) => {
    await start(page)
    await write(page, 'a\nbbbbbb\ncc')
    await page.keyboard.press('Control+v')
    await page.keyboard.type('jj$')
    await expect(mode(page)).toHaveText('V-Block')
    // nvim leaves the cursor's own cell unmarked
    await expect.poll(() => rows(page).evaluateAll(all => all.map(r => [...r.querySelectorAll('.nv-visual')].map(m => m.textContent).join(''))))
      .toEqual(['a', 'bbbbbb', 'cc'])
    await page.keyboard.type('A!')
    await page.keyboard.press('Escape')
    await expect(box(page)).toHaveValue('a!\nbbbbbb!\ncc!')
  })

  test('the cursor on an emoji covers the whole of it', async ({ page }) => {
    await start(page)
    await write(page, 'a👨‍👩‍👧b 🎉 c')
    const narrow = (await rect(cursor(page))).width
    await page.keyboard.type('l')
    await expect.poll(async () => (await rect(cursor(page))).width).toBeCloseTo(narrow * 2, 0)
    await expect(cursor(page)).toHaveText('👨‍👩‍👧')
    expect(await caret(page)).toEqual([1, 1])
    await page.keyboard.type('v')
    await expect.poll(() => selected(page)).toBe('👨‍👩‍👧')
    await page.keyboard.press('Escape')
    await page.keyboard.type('f🎉')
    await expect(cursor(page)).toHaveText('🎉')
    expect((await rect(cursor(page))).width).toBeCloseTo(narrow * 2, 0)
  })

  test('a narrower window wraps again and keeps the cursor on its character', async ({ page }) => {
    await start(page)
    await write(page, PARA)
    await page.keyboard.type('fdfw') // a `w` some way along
    await page.keyboard.type('12fw')
    const at = 13 * 8 // the `w` of the fourteenth word
    await expect.poll(() => caret(page)).toEqual([at, at])
    await expect(cursor(page)).toHaveText('w')
    const before = await rows(page).count()
    await page.setViewportSize({ width: 700, height: 800 })
    await expect.poll(() => rows(page).count()).toBeGreaterThan(before)
    expect(await caret(page)).toEqual([at, at])
    await expect.poll(async () => (await drawn(page))?.char).toBe('w')
    expect((await drawn(page))!.dx).toBeLessThan(1.5)
    const [cur, area] = [await rect(cursor(page)), await rect(view(page))]
    expect(cur.x >= area.x && cur.x + cur.width <= area.x + area.width).toBe(true)
  })
})

test('the mode row shows the command line, errors, messages and a recording, and the prompt stays where it is', async ({ page }) => {
  await start(page)
  await write(page, 'foo bar foo\nsecond')
  const places = async () => [await rect(box(page)), await rect(rows(page).first()), await rect(page.getByTestId('composer'))].map(r => [r.x, r.y, r.width, r.height])
  const still = await places()
  const same = async () => expect(await places()).toEqual(still)
  const line = page.getByTestId('nvim-cmdline')
  const message = page.getByTestId('nvim-message')

  await page.keyboard.type(':s/foo/baz')
  await expect(line).toHaveText(/^:s\/foo\/baz\s*$/)
  // the preview is in the text nvim shows, and marked
  await expect(rows(page).first()).toContainText('baz bar')
  await expect(view(page).locator('.nv-search, .nv-current-search').first()).toBeAttached()
  await same()
  await page.keyboard.press('Escape')
  await expect(line).toHaveCount(0)
  await expect(box(page)).toHaveValue('foo bar foo\nsecond')

  await ex(page, 'nosuchcommand')
  await expect(message).toContainText('E492')
  await expect(message).toHaveClass(/nv-error/)
  await same()

  await ex(page, 'echom "kept for later"')
  await expect(message).toContainText('kept for later')
  await ex(page, 'messages')
  const panel = page.getByTestId('nvim-panel')
  await expect(panel).toContainText('kept for later')
  await same()
  await page.getByTestId('nvim-panel-close').click()
  await expect(panel).toHaveCount(0)
  await expect(box(page)).toBeFocused()

  await page.keyboard.type('qa')
  await expect(page.getByTestId('nvim-recording')).toHaveText('recording @a')
  await same()
  await page.keyboard.type('A!')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('nvim-recording')).toBeVisible()
  await page.keyboard.type('q')
  await expect(page.getByTestId('nvim-recording')).toHaveCount(0)
  await page.keyboard.type('j@a')
  await expect(box(page)).toHaveValue('foo bar foo!\nsecond!')
  await same()
})

const FLOATS = `
local function float(lines, o, focus)
  local b = vim.api.nvim_create_buf(false, true)
  vim.api.nvim_buf_set_lines(b, 0, -1, false, lines)
  o.style, o.border = 'minimal', 'single'
  return vim.api.nvim_open_win(b, focus or false, o)
end
local function many(n, text) local t = {}; for i = 1, n do t[i] = text .. ' ' .. i end; return t end
vim.keymap.set('n', 'gH', function() float({ 'at the cursor' }, { relative = 'cursor', row = 1, col = 0, width = 20, height = 1 }) end)
vim.keymap.set('n', 'gE', function() float(many(30, 'near the edge and rather long'), { relative = 'cursor', row = 1, col = 0, width = 70, height = 30 }) end)
vim.keymap.set('n', 'gT', function()
  local w = float({ 'takes the cursor', 'second line' }, { relative = 'cursor', row = 1, col = 0, width = 24, height = 2 }, true)
  vim.keymap.set('n', 'q', function() vim.api.nvim_win_close(w, true) end, { buffer = true, nowait = true })
end)
vim.keymap.set('n', 'gX', function()
  for _, w in ipairs(vim.api.nvim_list_wins()) do if vim.api.nvim_win_get_config(w).relative ~= '' then vim.api.nvim_win_close(w, true) end end
end)
`
const inside = async (page: Page, l: Locator) => {
  const r = await rect(l), v = page.viewportSize()!
  return r.x >= 0 && r.y >= 0 && r.x + r.width <= v.width && r.y + r.height <= v.height
}

test.describe('floats', () => {
  test('one at the cursor is beside it, and goes when nvim closes it', async ({ page }) => {
    await start(page, config(c, FLOATS))
    await write(page, 'hello world')
    await page.keyboard.type('wgH')
    const float = page.getByTestId('nvim-float')
    await expect(float).toContainText('at the cursor')
    const [f, cur] = [await rect(float), await rect(cursor(page))]
    // below the cursor, or above it where there is no room below: never over it
    expect(f.y >= cur.y + cur.height - 1 || f.y + f.height <= cur.y + 1).toBe(true)
    expect(Math.abs(f.x - cur.x)).toBeLessThan(12)
    expect(await inside(page, float)).toBe(true)
    await page.keyboard.type('gX')
    await expect(float).toHaveCount(0)
  })

  test('one that would leave the page is kept inside and scrolls', async ({ page }) => {
    await start(page, config(c, FLOATS))
    await write(page, 'x'.repeat(90))
    await page.keyboard.type('$gE')
    const float = page.getByTestId('nvim-float')
    await expect(float).toContainText('near the edge and rather long 1')
    expect(await inside(page, float)).toBe(true)
    // all of it can be read
    await float.evaluate(e => { e.scrollTop = e.scrollHeight })
    await expect(float.getByText('near the edge and rather long 30')).toBeInViewport()
    await expect(box(page)).toBeFocused()
  })

  test('one that takes the cursor shows it, and the keys go to it', async ({ page }) => {
    await start(page, config(c, FLOATS))
    await write(page, 'prompt text')
    await page.keyboard.type('gT')
    const float = page.getByTestId('nvim-float')
    await expect(float.locator('.nv-cursor')).toBeVisible()
    await expect(cursor(page)).toBeHidden()
    const top = (await rect(float.locator('.nv-cursor'))).y
    await page.keyboard.type('j')
    await expect.poll(async () => (await rect(float.locator('.nv-cursor'))).y).toBeGreaterThan(top)
    await page.keyboard.type('q')
    await expect(float).toHaveCount(0)
    await expect(cursor(page)).toBeVisible()
    await expect(box(page)).toHaveValue('prompt text')
  })
})

test.describe('mouse', () => {
  test('a drag selects from where it began to where it ends', async ({ page }) => {
    await start(page)
    await write(page, 'alpha bravo charlie')
    const [r, cur] = [await rect(rows(page).first()), await rect(cursor(page))]
    const at = (i: number) => ({ x: cur.x + cur.width * (i + 0.5), y: r.y + r.height / 2 })
    await page.mouse.move(at(6).x, at(6).y)
    await page.mouse.down()
    await page.mouse.move(at(10).x, at(10).y, { steps: 6 })
    await page.mouse.up()
    await expect(mode(page)).toHaveText('Visual')
    await expect.poll(() => selected(page)).toBe('bravo')
    await expect(box(page)).toBeFocused()
  })

  test('the wheel scrolls a prompt longer than the composer', async ({ page }) => {
    await start(page)
    await write(page, Array.from({ length: 60 }, (_, i) => `line ${i + 1}`).join('\n'))
    await expect(rows(page).first()).toHaveText('line 1')
    const thumb = page.getByTestId('nvim-scroll')
    await expect(thumb).toBeVisible()
    // grown to a third of the window, then it scrolls
    const height = (await rect(box(page))).height
    expect(height > 800 / 3 - 40 && height < 800 / 3 + 20).toBe(true)
    const top = (await rect(thumb)).y
    const scroller = await page.evaluate(() => window.scrollY)
    await view(page).hover()
    await page.mouse.wheel(0, 400)
    await expect(rows(page).first()).not.toHaveText('line 1')
    await expect.poll(async () => (await rect(thumb)).y).toBeGreaterThan(top)
    expect(await page.evaluate(() => window.scrollY)).toBe(scroller)
    await page.mouse.wheel(0, -2000)
    await expect(rows(page).first()).toHaveText('line 1')
  })
})

test.describe('leaving and coming back', () => {
  for (const [button, theirs] of [['keep-mine', false], ['take-theirs', true]] as const) {
    test(`a draft conflict: ${button}`, async ({ page }) => {
      await start(page)
      await ready(page)
      await page.keyboard.type('mine')
      await expect(box(page)).toHaveValue('mine')
      c.editor.put('theirs')
      await normal(page)
      await page.keyboard.press('Escape')
      await expect(page.getByTestId('composer-conflict')).toBeVisible()
      await expect(page.getByTestId('conflict-mine')).toHaveText('mine')
      await expect(page.getByTestId('conflict-theirs')).toHaveText('theirs')
      await page.getByTestId(button).click()
      await expect(page.getByTestId('composer-conflict')).toHaveCount(0)
      await draft().toBe(theirs ? 'theirs' : 'mine')
      await expect(box(page)).toHaveValue(theirs ? 'theirs' : 'mine')
      await ready(page)
      await normal(page)
      await expect(rows(page).first()).toHaveText(theirs ? 'theirs' : 'mine')
      if (theirs) {
        await page.keyboard.type('u')
        await expect(box(page)).toHaveValue('mine')
      }
    })
  }

  test('another window and back keeps normal mode', async ({ page }) => {
    await start(page)
    await write(page, 'stay normal')
    // what the browser fires at a window switch: the element stays the active one
    await box(page).evaluate(e => {
      for (const t of [e, window]) t.dispatchEvent(new FocusEvent('blur'))
      for (const t of [window, e]) t.dispatchEvent(new FocusEvent('focus'))
    })
    await draft().toBe('stay normal')
    await page.keyboard.type('x')
    await expect(box(page)).toHaveValue('tay normal')
    await expect(mode(page)).toHaveText('Normal')
  })

  test('i from cursor mode, and Esc back into it', async ({ page }) => {
    await start(page)
    const cursorMode = page.getByTestId('cursor-mode')
    await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
    await expect(page.locator('section.turn[data-ready="true"]').first()).toBeAttached()
    await page.keyboard.press('v')
    await expect(cursorMode).toBeVisible()
    await ready(page)
    await page.keyboard.type('from cursor mode')
    await normal(page)
    await page.keyboard.press('Escape')
    await expect(box(page)).not.toBeFocused()
    await expect(cursorMode).toBeVisible()
    await draft().toBe('from cursor mode')
    // the keys are cursor mode's again
    const at = await rect(page.getByTestId('cursor-box'))
    await page.keyboard.press('l')
    await expect.poll(async () => (await rect(page.getByTestId('cursor-box'))).x).toBeGreaterThan(at.x)
  })

  test(':q then i keeps the text, undo and registers', async ({ page }) => {
    await start(page)
    await write(page, 'first second')
    await page.keyboard.type('"ayiwdw')
    await expect(box(page)).toHaveValue('second')
    await ex(page, 'q')
    await expect(box(page)).not.toBeFocused()
    await draft().toBe('second')
    const [pid] = nvims(c)
    await ready(page)
    await normal(page)
    await page.keyboard.type('$"ap')
    await expect(box(page)).toHaveValue('secondfirst')
    await page.keyboard.type('uu')
    await expect(box(page)).toHaveValue('first second')
    expect(nvims(c)).toEqual([pid])
  })

  test(':qa then i starts another nvim with the same text', async ({ page }) => {
    await start(page)
    await write(page, 'still here')
    const [pid] = nvims(c)
    await ex(page, 'qa')
    await expect(box(page)).not.toBeFocused()
    await expect(box(page)).toHaveValue('still here')
    await draft().toBe('still here')
    await expect(page.getByTestId('nvim-failed')).toHaveCount(0)
    await ready(page)
    await page.keyboard.type('!')
    await expect(box(page)).toHaveValue('still here!')
    await expect(rows(page).first()).toHaveText('still here!')
    expect(nvims(c)).not.toContain(pid)
  })

  test('the event stream drops and comes back: what nvim did meanwhile shows', async ({ page }) => {
    await page.addInitScript(() => {
      const Real = window.EventSource
      const w = window as any
      w.__streams = []
      window.EventSource = class extends Real {
        constructor(url: string | URL) { super(w.__down ? '/nowhere' : url); w.__streams.push(this) }
      }
      w.__drop = () => {
        w.__down = true
        const es = w.__streams.at(-1)
        es.close()
        es.onerror(new Event('error'))
      }
    })
    await start(page)
    await write(page, 'one')
    // a change of nvim's own, which only an event could tell
    await ex(page, "lua vim.defer_fn(function() vim.api.nvim_buf_set_lines(0, -1, -1, false, { 'late' }) end, 700)")
    await expect(page.getByTestId('nvim-cmdline')).toHaveCount(0)
    await page.evaluate(() => (window as any).__drop())
    await expect(page.getByTestId('conn')).toContainText('offline')
    await page.waitForTimeout(900)
    await expect(box(page)).toHaveValue('one')
    await page.evaluate(() => { (window as any).__down = false })
    await expect(page.getByTestId('conn')).toHaveCount(0, { timeout: 15_000 }) // the retry's delay has grown up to 8 s
    await expect(box(page)).toHaveValue('one\nlate')
    await expect(rows(page)).toHaveText(['one', 'late'])
    await expect(mode(page)).toHaveText('Normal')
    // and events arrive again
    await ex(page, "lua vim.defer_fn(function() vim.api.nvim_buf_set_lines(0, -1, -1, false, { 'live' }) end, 100)")
    await expect(box(page)).toHaveValue('one\nlate\nlive')
  })

  test('Esc while Claude is mid-turn does not stop it', async ({ page }) => {
    await start(page)
    await c.ctl.push({ status: 'busy', turn: true })
    await expect(page.getByTestId('composer-stop')).toBeVisible()
    await ready(page)
    await page.keyboard.type('mid turn')
    await normal(page)
    await page.keyboard.type('v')
    await page.keyboard.press('Escape')
    await expect(mode(page)).toHaveText('Normal')
    await page.keyboard.press('Escape')
    await expect(box(page)).not.toBeFocused()
    await draft().toBe('mid turn')
    expect(c.ctl.requests.filter(r => r.op === 'stop')).toEqual([])
  })

  test('a second tab has its own mode and cursor', async ({ page, context }) => {
    await start(page)
    await write(page, 'shared words')
    await page.keyboard.type('ve')
    await expect(mode(page)).toHaveText('Visual')
    await expect.poll(() => selected(page)).toBe('shared')
    const other = await context.newPage()
    await other.addInitScript(() => localStorage.setItem('cp-header', 'pinned'))
    await open(c, other)
    await ready(other)
    await other.keyboard.type(' typed there')
    await expect(box(other)).toHaveValue(/typed there/)
    expect(nvims(c)).toHaveLength(2)
    await expect(mode(page)).toHaveText('Visual')
    expect(await selected(page)).toBe('shared')
    await normal(other)
    await expect(mode(page)).toHaveText('Visual')
  })
})

test.describe('accessibility', () => {
  /** every text a live region of the composer takes on, in order */
  const listen = (page: Page) => page.evaluate(() => {
    const w = window as any
    w.__said = []
    const last = new Map<Element, string>()
    const read = () => {
      for (const e of document.querySelectorAll('[data-testid="composer"] :is([aria-live], [role="alert"], [role="status"])')) {
        const t = e.textContent!.trim()
        if (t === (last.get(e) ?? '')) continue
        last.set(e, t)
        if (t) w.__said.push(t)
      }
    }
    read()
    w.__said = []
    new MutationObserver(read).observe(document.querySelector('[data-testid="composer"]')!, { subtree: true, childList: true, characterData: true })
  })
  const said = (page: Page) => page.evaluate(() => (window as any).__said.splice(0) as string[])

  /** the field as a screen reader gets it from the browser's tree */
  async function field(page: Page) {
    const cdp = await page.context().newCDPSession(page)
    const { result } = await cdp.send('Runtime.evaluate', { expression: 'document.querySelector("[data-testid=composer-input]")' })
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId!, fetchRelatives: false })
    await cdp.detach()
    const n = nodes[0]!
    return { role: n.role?.value, name: n.name?.value, value: n.value?.value ?? '' }
  }

  test('a labelled field whose value, caret and selection are nvim’s', async ({ page }) => {
    await start(page)
    await ready(page)
    await page.keyboard.type('read me aloud')
    await expect(box(page)).toHaveValue('read me aloud')
    expect(await field(page)).toEqual({ role: 'combobox', name: 'Next prompt', value: 'read me aloud' })
    await expect(page.getByRole('combobox', { name: 'Next prompt' })).toBeFocused()
    // the drawing is not read twice
    await expect(view(page)).toHaveAttribute('aria-hidden', 'true')
    await normal(page)
    await page.keyboard.type('0w')
    await expect.poll(() => caret(page)).toEqual([5, 5])
    await page.keyboard.type('ve')
    await expect.poll(() => caret(page)).toEqual([5, 7])
    await page.keyboard.type('d')
    await expect.poll(async () => (await field(page)).value).toBe('read  aloud')
  })

  test('one announcement per mode change, none for the way through a dw, and errors', async ({ page }) => {
    await start(page)
    await write(page, 'one two three')
    await listen(page)
    await page.keyboard.type('i')
    await expect(mode(page)).toHaveText('Insert')
    expect(await said(page)).toEqual(['Insert'])
    await page.keyboard.type('x')
    await expect(box(page)).toHaveValue('xone two three')
    await normal(page)
    expect(await said(page)).toEqual(['Normal'])
    await page.keyboard.type('d')
    await expect(mode(page)).toHaveText('Pending')
    await page.keyboard.type('w')
    await expect(mode(page)).toHaveText('Normal')
    await expect(box(page)).not.toHaveValue(/^x?one/)
    expect(await said(page)).toEqual([])
    await page.keyboard.type('v')
    await expect(mode(page)).toHaveText('Visual')
    expect(await said(page)).toEqual(['Visual'])
    await page.keyboard.press('Escape')
    await expect(mode(page)).toHaveText('Normal')
    expect(await said(page)).toEqual(['Normal'])
    await ex(page, 'nosuchcommand')
    await expect(page.getByTestId('nvim-message')).toContainText('E492')
    await expect(mode(page)).toHaveText('Normal')
    const heard = await said(page)
    expect(heard.filter(t => t.includes('E492'))).toHaveLength(1)
    await expect(page.getByTestId('nvim-live-error')).toHaveAttribute('aria-live', 'polite')
    await expect(page.getByTestId('nvim-live-mode')).toHaveAttribute('aria-live', 'polite')
  })

  test('with reduced motion nothing of the cursor blinks or slides', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await start(page)
    await ready(page)
    for (const l of [cursor(page), view(page)]) {
      expect(await l.evaluate(e => [getComputedStyle(e).animationName, getComputedStyle(e).transitionDuration])).toEqual(['none', '0s'])
    }
    expect(await view(page).evaluate(e => e.getAnimations({ subtree: true }).length)).toBe(0)
  })
})

test.describe('lists, keys and the clipboard', () => {
  const list = (page: Page) => page.getByTestId('complete-list')

  test('words and skills complete in insert and replace mode, and no list is open in another', async ({ page }) => {
    await startOn(c, page, undefined, 'Look at queryIndex and queueDepth.')
    await ready(page)
    await page.keyboard.type('rename que')
    await expect(list(page)).toHaveAttribute('aria-label', 'Words')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(box(page)).toHaveValue(/^rename (queryIndex|queueDepth) ?$/)
    await expect(mode(page)).toHaveText('Insert')
    await normal(page)
    await page.keyboard.type('u')
    await expect(box(page)).toHaveValue('')

    await page.keyboard.type('i')
    await page.keyboard.type('then use /prop')
    await expect(list(page)).toHaveAttribute('aria-label', 'Skills')
    await page.keyboard.press('Escape')
    await expect(list(page)).toHaveCount(0)
    await expect(mode(page)).toHaveText('Insert')
    // the word under the cursor offers nothing outside insert and replace
    await normal(page)
    for (const [keys, name] of [['', 'Normal'], ['v', 'Visual'], [':', 'Command']] as const) {
      await page.keyboard.type(keys)
      await expect(mode(page)).toHaveText(name)
      await expect(list(page)).toHaveCount(0)
      if (keys) await normal(page)
    }
    await page.keyboard.type('ccsee xxxxxx')
    await normal(page)
    await page.keyboard.type('0wR@Compo')
    await expect(mode(page)).toHaveText('Replace')
    await expect(page.getByTestId('complete-row').first()).toContainText('Composer.tsx')
    await page.keyboard.press('Enter')
    await expect(box(page)).toHaveValue(/^see @src\/web\/conversation\/Composer\.tsx /)
    await expect(mode(page)).toHaveText('Replace')
  })

  test('Alt with no mapping: the layout’s character in insert mode, the plain key in normal mode', async ({ page }) => {
    await start(page)
    await ready(page)
    const cdp = await page.context().newCDPSession(page)
    // Option+X as macOS gives it: the composed character, with the key's own code
    const alt = { key: '≈', code: 'KeyX', windowsVirtualKeyCode: 88, modifiers: 1 }
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...alt, text: '≈', unmodifiedText: 'x' })
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...alt })
    await expect(box(page)).toHaveValue('≈')
    await page.keyboard.type('ab')
    await normal(page)
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...alt })
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...alt })
    // `≈` is nvim's `≈` here: a command it does not have, and the text stays
    await expect(box(page)).toHaveValue('≈ab')
  })

  test('copy and cut take a whole block, also what is scrolled away', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await start(page)
    const lines = Array.from({ length: 30 }, (_, i) => `${String(i).padStart(2, '0')} ${'x'.repeat(i % 3)}`.trimEnd())
    await write(page, lines.join('\n'))
    expect(await rows(page).count()).toBeLessThan(30)
    const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
    await page.keyboard.press('Control+v')
    await page.keyboard.type('Gl')
    const all = lines.join('\n')
    // a copy takes what the page has been told, so wait for that
    await expect.poll(() => caret(page)).toEqual([0, all.lastIndexOf('\n') + 3])
    await expect(mode(page)).toHaveText('V-Block')
    await page.keyboard.press('ControlOrMeta+c')
    await expect.poll(clipboard).toBe(lines.map(l => l.slice(0, 2)).join('\n'))
    await page.keyboard.press('Escape')
    await page.keyboard.type('gg0')
    await page.keyboard.press('Control+v')
    await page.keyboard.type('G$')
    await expect.poll(() => caret(page)).toEqual([0, all.length])
    await page.keyboard.press('ControlOrMeta+x')
    await expect.poll(clipboard).toBe(lines.join('\n'))
    await expect(box(page)).toHaveValue('\n'.repeat(29))
    await expect(mode(page)).toHaveText('Normal')
  })

  for (const [from, keys] of [['visual', 've'], ['operator-pending', 'd'], ['the command line', ':set']] as const) {
    test(`send from ${from} carries the whole prompt`, async ({ page }) => {
      await start(page)
      await write(page, 'send all of this')
      await page.keyboard.type(keys)
      await page.keyboard.press('ControlOrMeta+Enter')
      await expect.poll(() => c.plugin.calls.filter(x => x.op === 'submit').map(x => x.args.text)).toEqual(['send all of this'])
      await expect(box(page)).toHaveValue('')
      // and the next prompt can be written
      if (keys.startsWith(':')) await page.keyboard.press('Escape')
      await expect(mode(page)).toHaveText('Normal')
      await page.keyboard.type('inext')
      await expect(box(page)).toHaveValue('next')
    })
  }
})

test('the first i on the page draws the whole prompt', async ({ page }) => {
  await start(page)
  await enter(page)
  await page.keyboard.type('drawn')
  await expect(rows(page)).toHaveText(['drawn'])
})
