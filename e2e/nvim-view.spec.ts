// The drawing of vim mode (composer-nvim 6.2-6.4) on the harness page, fed with states from a real nvim.
import { test, expect, type Locator, type Page } from '@playwright/test'

const SHOTS = process.env.MDP_SHOTS
test.use({ viewport: { width: 1100, height: 720 } })

const open = async (page: Page, f: string, theme = 'dark') => {
  await page.goto(`/dev/nvim-harness.html?f=${f}&theme=${theme}`)
  await expect(page.locator('.nv-row').first()).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
}
const load = (page: Page, f: string) => page.evaluate(n => window.__nv.load(n), f)
const ALL = ['normal', 'insert', 'empty', 'replace', 'operator', 'visual', 'linewise', 'block', 'search', 'substitute', 'wrapped', 'wide', 'wide-cjk', 'wide-block',
  'scrolled', 'wildmenu', 'wildmenu-late', 'error', 'messages', 'long-output', 'pending', 'float-keys', 'float-cursor', 'float-notify', 'float-focus', 'float-nested']

test('screenshots', async ({ page }) => {
  test.skip(!SHOTS, 'only with MDP_SHOTS=<dir>')
  for (const theme of ['dark', 'light']) {
    await open(page, 'normal', theme)
    for (const f of ALL) {
      await load(page, f)
      await page.waitForTimeout(60)
      await page.screenshot({ path: `${SHOTS}/${theme}-${f}.png` })
    }
  }
})

test('the layer lies on the textarea, which grows with the rows and keeps the focus', async ({ page }) => {
  await open(page, 'normal')
  const input = page.getByTestId('composer-input')
  const view = page.getByTestId('nvim-view')
  const same = async () => {
    const [a, b] = [(await input.boundingBox())!, (await view.boundingBox())!]
    expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.width - b.width) + Math.abs(a.height - b.height)).toBeLessThan(1)
    return a.height
  }
  const five = await same()
  await load(page, 'scrolled')
  await expect.poll(async () => (await input.boundingBox())!.height).toBeGreaterThan(five + 100)
  const twelve = await same()
  // as the plain field's grow() does after a change: the height stays nvim's
  await input.evaluate(e => { e.style.height = ''; e.style.maxHeight = '10px' })
  expect((await input.boundingBox())!.height).toBe(twelve)
  // never more rows than the composer may have
  await page.evaluate(() => window.__nv.maxRows(3))
  await load(page, 'wrapped')
  await expect.poll(async () => (await input.boundingBox())!.height).toBeLessThan(five)
  await same()
  expect(await input.evaluate(e => getComputedStyle(e).color)).toBe('rgba(0, 0, 0, 0)')
  await expect(input).toBeFocused()
  await page.evaluate(() => window.__nv.set(null))
  await expect(view).toBeHidden()
  expect(await input.evaluate(e => [e.classList.contains('nv-input'), e.style.getPropertyValue('--nv-h')])).toEqual([false, ''])
})

test('metrics: cells of the mono font, again when the window narrows, and only when they change', async ({ page }) => {
  await open(page, 'normal')
  await expect.poll(() => page.evaluate(() => window.__nv.metrics.length)).toBeGreaterThan(0)
  const first = await page.evaluate(() => window.__nv.metrics.at(-1)!)
  expect(first.cell).toBeGreaterThan(6)
  expect(first.line).toBe(20)
  expect(first.cols).toBeGreaterThan(60)
  const n = await page.evaluate(() => window.__nv.metrics.length)
  for (const f of ['scrolled', 'insert', 'block']) await load(page, f)
  await page.waitForTimeout(100)
  expect(await page.evaluate(() => window.__nv.metrics.length)).toBe(n)
  await page.setViewportSize({ width: 700, height: 720 })
  await expect.poll(() => page.evaluate(() => window.__nv.metrics.at(-1)!.cols)).toBeLessThan(first.cols - 20)
  // another font, other cells
  await page.evaluate(() => document.documentElement.style.setProperty('--mono', '"Courier New", monospace'))
  await expect.poll(() => page.evaluate(() => window.__nv.metrics.at(-1)!.cell)).not.toBe(first.cell)
})

test('cursor shapes, a wide character, an empty line and no focus', async ({ page }) => {
  await open(page, 'normal')
  const cur = page.getByTestId('nvim-cursor')
  const cell = await page.evaluate(() => window.__nv.metrics.at(-1)!.cell)
  const width = async () => (await cur.boundingBox())!.width
  await expect(cur).toHaveAttribute('data-shape', 'block')
  expect(await width()).toBeCloseTo(cell, 0)
  for (const [f, shape] of [['insert', 'bar'], ['replace', 'under'], ['operator', 'under'], ['visual', 'block']] as const) {
    await load(page, f)
    await expect(cur).toHaveAttribute('data-shape', shape)
  }
  for (const f of ['wide', 'wide-cjk']) {
    await load(page, f)
    expect(await width()).toBeCloseTo(cell * 2, 0)
  }
  await load(page, 'empty')
  await expect(cur).toBeVisible()
  expect(await width()).toBeCloseTo(cell, 0)
  await load(page, 'substitute') // the cursor is in the command line
  await expect(cur).toBeHidden()
  await load(page, 'normal')
  await page.getByTestId('composer-input').evaluate(e => e.blur())
  expect(await cur.evaluate(e => getComputedStyle(e).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
})

test('a ragged block marks each line to its own end', async ({ page }) => {
  await open(page, 'block')
  const widths = await page.locator('.nv-row').evaluateAll(rows => rows.slice(2).map(r => {
    const marks = [...r.querySelectorAll('.nv-visual')]
    return { marked: marks.reduce((n, m) => n + m.textContent!.length, 0), text: r.textContent!.length }
  }))
  expect(widths.length).toBe(3)
  // nvim leaves the cursor's own cell out of the highlight
  for (const w of widths) expect(w.marked).toBeGreaterThanOrEqual(w.text - 1)
})

test('selection and search text reads at 4.5:1 in both themes', async ({ page }) => {
  for (const theme of ['dark', 'light']) {
    await open(page, 'normal', theme)
    const ratios = await page.evaluate(() => {
      const lum = (c: string) => {
        const [r, g, b] = c.match(/[\d.]+/g)!.slice(0, 3).map(v => +v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      }
      return ['nv-visual', 'nv-search', 'nv-current-search'].map(cls => {
        const e = document.createElement('span')
        e.className = cls
        document.body.append(e)
        const cs = getComputedStyle(e)
        const [a, b] = [lum(cs.color), lum(cs.backgroundColor)].sort((x, y) => y - x)
        e.remove()
        return (a! + 0.05) / (b! + 0.05)
      })
    })
    for (const r of ratios) expect(r, theme).toBeGreaterThanOrEqual(4.5)
  }
})

test.describe('under the block cursor', () => {
  test.use({ deviceScaleFactor: 3 })

  /** the contrast of the pixels painted in the cursor's box: its commonest colour against the one furthest from it */
  const painted = async (page: Page, cursor: Locator) => {
    const png = (await page.screenshot({ clip: (await cursor.boundingBox())! })).toString('base64')
    return page.evaluate(async data => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
      const cv = new OffscreenCanvas(img.width, img.height).getContext('2d')!
      cv.drawImage(img, 0, 0)
      const d = cv.getImageData(0, 0, img.width, img.height).data
      const lin = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
      const count = new Map<number, number>()
      for (let i = 0; i < d.length; i += 4) {
        const l = 0.2126 * lin(d[i]!) + 0.7152 * lin(d[i + 1]!) + 0.0722 * lin(d[i + 2]!)
        count.set(l, (count.get(l) ?? 0) + 1)
      }
      const bg = [...count].sort((a, b) => b[1] - a[1])[0]![0]
      return Math.max(...[...count.keys()].map(l => (Math.max(l, bg) + 0.05) / (Math.min(l, bg) + 0.05)))
    }, png)
  }

  test('the character reads at 4.5:1 on any colour, in both themes', async ({ page }) => {
    for (const theme of ['dark', 'light']) {
      await open(page, 'normal', theme)
      const prompt = page.getByTestId('nvim-cursor')
      /** the fixture with its cursor on a character of a row */
      const on = (f: string, row: number, from: number) => page.evaluate(([f, row, from]) => {
        const s = structuredClone(window.__nv.fixtures[f]!)
        s.at = { row, from, to: from + 1 }
        window.__nv.set(s)
      }, [f, row, from] as const)
      for (const [name, f, row, from] of [['plain', 'normal', 0, 0], ['visual', 'visual', 0, 23], ['search', 'search', 3, 17], ['current search', 'search', 0, 28]] as const) {
        await on(f, row, from)
        await expect(prompt).toHaveText(/\S/)
        expect(await painted(page, prompt), `${theme} ${name}`).toBeGreaterThanOrEqual(4.5)
      }
      await load(page, 'float-focus')
      const inFloat = page.getByTestId('nvim-float').locator('.nv-cursor')
      await expect(inFloat).toHaveText('a')
      expect(await painted(page, inFloat), `${theme} float`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

test('a right click opens the browser\'s menu on the textarea and moves nothing', async ({ page }) => {
  await open(page, 'normal')
  await page.evaluate(() => {
    const seen: string[] = []
    Object.assign(window, { seen })
    window.addEventListener('contextmenu', e => seen.push(`${(e.target as HTMLElement).dataset.testid} ${e.defaultPrevented}`))
  })
  const seen = () => page.evaluate(() => (window as unknown as { seen: string[] }).seen.splice(0))
  const mouse = () => page.evaluate(() => window.__nv.mouse.splice(0).map(m => `${m.button} ${m.action}`))
  const box = (await page.getByTestId('nvim-view').boundingBox())!
  const input = page.getByTestId('composer-input')
  const layer = page.getByTestId('nvim-view')
  const clicks = [() => page.mouse.click(box.x + 60, box.y + 20, { button: 'right' })]
  if (process.platform === 'darwin') {
    clicks.push(async () => {
      await page.keyboard.down('Control')
      await page.mouse.click(box.x + 60, box.y + 20)
      await page.keyboard.up('Control')
    })
  }
  for (const click of clicks) {
    await click()
    await expect.poll(seen).toEqual(['composer-input false'])
    expect(await mouse()).toEqual([])
    await expect(input).toBeFocused()
    await expect(layer).toHaveCSS('pointer-events', 'auto')
    await page.mouse.click(box.x + 60, box.y + 20)
    expect(await mouse()).toEqual(['left press', 'left release'])
  }
})

test('the mouse: cells from drawn places, repeated presses, a drag outside, the focus stays', async ({ page }) => {
  await open(page, 'wide')
  const cell = await page.evaluate(() => window.__nv.metrics.at(-1)!.cell)
  const rows = (await page.locator('.nv-text').first().boundingBox())!
  const at = (c: number, row: number) => [rows.x + cell * c + 2, rows.y + 20 * row + 10] as const
  const taken = () => page.evaluate(() => window.__nv.mouse.splice(0).map(m => `${m.button} ${m.action} ${m.row},${m.cell}${m.mods && ' ' + m.mods}`))

  await page.mouse.dblclick(...at(3, 0))
  expect(await taken()).toEqual(['left press 0,3', 'left release 0,3', 'left press 0,3', 'left release 0,3'])
  // the rocket has two cells, and what follows it is counted from nvim's cells
  await page.mouse.click(...at(7, 0))
  await page.mouse.click(...at(11, 0))
  expect(await taken()).toEqual(['left press 0,7', 'left release 0,7', 'left press 0,11', 'left release 0,11'])
  await page.mouse.click(...at(60, 1))
  expect((await taken())[0]).toBe('left press 1,60')

  await page.mouse.move(...at(2, 1))
  await page.mouse.down()
  await page.mouse.move(...at(5, 1))
  await page.mouse.move(rows.x - 40, rows.y - 100)
  await page.mouse.move(rows.x + 3000, rows.y + 500)
  await page.mouse.up()
  const drag = await taken()
  expect(drag.slice(0, 3)).toEqual(['left press 1,2', 'left drag 1,5', 'left drag -1,0'])
  expect(drag[3]).toMatch(/^left drag 4,\d+$/)
  expect(drag[4]).toMatch(/^left release 4,/)

  await page.keyboard.down('Shift')
  await page.mouse.click(...at(1, 2))
  await page.keyboard.up('Shift')
  expect((await taken())[0]).toBe('left press 2,1 S')
  await expect(page.getByTestId('composer-input')).toBeFocused()

  // Hebrew is drawn right to left: the letter seen leftmost in the word is its last one
  const he = await page.locator('.nv-row').nth(2).evaluate(row => {
    const node = row.firstChild as Text, i = node.data.indexOf('ם'), r = document.createRange()
    r.setStart(node, i)
    r.setEnd(node, i + 1)
    const b = r.getBoundingClientRect()
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, unit: i }
  })
  await page.mouse.click(he.x, he.y)
  expect((await taken())[0]).toBe(`left press 2,${he.unit}`)
})

test('the wheel is nvim\'s only when the prompt can scroll that way', async ({ page }) => {
  await open(page, 'scrolled')
  const box = (await page.getByTestId('nvim-view').boundingBox())!
  await page.mouse.move(box.x + 100, box.y + 30)
  const count = () => page.evaluate(() => window.__nv.mouse.splice(0).map(m => `${m.button} ${m.action}`))
  await page.mouse.wheel(0, 30)
  expect(await count()).toEqual([])
  await page.mouse.wheel(0, 40)
  await expect.poll(count).toEqual(['wheel down'])
  await page.mouse.wheel(0, -130)
  await expect.poll(count).toEqual(['wheel up', 'wheel up'])
  await expect(page.getByTestId('nvim-scroll')).toBeVisible()
  await load(page, 'normal')
  await page.mouse.wheel(0, 300)
  expect(await count()).toEqual([])
  await expect(page.getByTestId('nvim-scroll')).toBeHidden()
})

test('the mode row: names, pending, command line, wildmenu, messages, and nothing moves', async ({ page }) => {
  await open(page, 'normal')
  const row = page.getByTestId('nvim-moderow')
  const input = page.getByTestId('composer-input')
  const top = (await input.boundingBox())!.y
  const height = (await row.boundingBox())!.height
  const still = async () => {
    expect((await row.boundingBox())!.height).toBe(height)
    expect((await input.boundingBox())!.y).toBe(top)
  }
  await expect(page.getByTestId('nvim-mode')).toHaveText('Normal')
  await expect(page.getByTestId('nvim-hint')).toContainText('Esc leave')
  await load(page, 'pending')
  await expect(page.getByTestId('nvim-recording')).toHaveText('recording @a')
  await expect(page.getByTestId('nvim-pending')).toHaveText('2d')
  await still()
  await load(page, 'substitute')
  await expect(page.getByTestId('nvim-cmdline')).toHaveText(':%s/keep/drop ')
  await still()
  await load(page, 'wildmenu-late')
  const item = page.locator('.nv-menu-item.on')
  await expect(item).toBeVisible()
  const [m, i] = [(await page.getByTestId('nvim-wildmenu').boundingBox())!, (await item.boundingBox())!]
  expect(i.x).toBeGreaterThanOrEqual(m.x)
  expect(i.x + i.width).toBeLessThanOrEqual(m.x + m.width + 1)
  await still()
  await load(page, 'error')
  await expect(page.getByTestId('nvim-message')).toContainText('nosuchcommand')
  await expect(page.getByTestId('nvim-message')).toHaveClass(/nv-error/)
  await expect(page.getByTestId('nvim-live-error')).toContainText('nosuchcommand')
  await still()
  for (const f of ['messages', 'long-output']) {
    await load(page, f)
    const panel = page.getByTestId('nvim-panel')
    await expect(panel).toBeVisible()
    expect((await panel.boundingBox())!.y + (await panel.boundingBox())!.height).toBeLessThanOrEqual((await row.boundingBox())!.y)
    await still()
  }
  expect(await page.locator('.nv-panel-body').evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true)
  await page.getByTestId('nvim-panel-close').click()
  await expect(page.getByTestId('nvim-panel')).toBeHidden()
  await expect(input).toBeFocused()
})

test('floats stay in the page, keep the focus, and go when nvim closes them', async ({ page }) => {
  await open(page, 'normal')
  const float = page.getByTestId('nvim-float')
  const composer = page.getByTestId('composer')
  const inside = async () => {
    for (const b of await Promise.all((await float.all()).map(f => f.boundingBox()))) {
      expect(b!.x).toBeGreaterThanOrEqual(0)
      expect(b!.y).toBeGreaterThanOrEqual(0)
      expect(b!.x + b!.width).toBeLessThanOrEqual(1100)
      expect(b!.y + b!.height).toBeLessThanOrEqual(720)
    }
  }
  for (const f of ['float-keys', 'float-cursor', 'float-notify', 'float-focus', 'float-nested']) {
    await load(page, f)
    await expect(float.first()).toBeVisible()
    await inside()
  }
  await load(page, 'float-keys')
  await expect(float).toHaveCount(1)
  let b = (await float.boundingBox())!
  expect(b.y + b.height).toBeLessThanOrEqual((await composer.boundingBox())!.y)
  await float.click()
  await expect(page.getByTestId('composer-input')).toBeFocused()

  // under the cursor there is no room, so above the cursor's row
  await load(page, 'float-cursor')
  const cursor = (await page.getByTestId('nvim-cursor').boundingBox())!
  b = (await float.boundingBox())!
  expect(b.y + b.height).toBeLessThanOrEqual(cursor.y + 0.5)

  await load(page, 'float-notify')
  b = (await float.boundingBox())!
  expect(b.y).toBeLessThan(80)
  expect(b.x + b.width).toBeGreaterThan(1080)

  await load(page, 'float-focus')
  await expect(float.locator('.nv-cursor')).toBeVisible()
  await expect(page.getByTestId('composer').getByTestId('nvim-cursor')).toBeHidden()

  await load(page, 'float-nested')
  await expect(float).toHaveCount(2)
  await load(page, 'normal')
  await expect(float).toHaveCount(0)

  // a tall one in a low window is capped and scrolls
  await page.setViewportSize({ width: 1100, height: 260 })
  await page.evaluate(() => {
    const s = structuredClone(window.__nv.fixtures['float-keys']!)
    s.floats[0]!.rows = Array.from({ length: 30 }, (_, i) => ({ text: `row ${i}`, spans: [] }))
    window.__nv.set(s)
  })
  await expect(float).toBeVisible()
  expect(await float.evaluate(e => e.scrollHeight > e.clientHeight && e.getBoundingClientRect().top >= 0)).toBe(true)
})

test('a key costs under 1 ms of script on 15 rows @perf', async ({ page }) => {
  await open(page, 'normal')
  const ms = await page.evaluate(() => {
    const rows = Array.from({ length: 15 }, (_, i) => ({ text: `row ${i}: a line of a prompt with a fair number of characters in it`, spans: [{ from: 7, to: 12, role: 'search' as const }] }))
    const base = { ...window.__nv.fixtures.insert!, rows, scroll: { top: 0, total: 15 } }
    window.__nv.maxRows(15)
    const states = Array.from({ length: 200 }, (_, k) => {
      const next = rows.slice()
      const text = `typing ${'x'.repeat(k % 40)}`
      next[7] = { text, spans: [] }
      return { ...base, rev: k, rows: next, at: { row: 7, from: text.length, to: text.length } }
    })
    window.__nv.set(states[0]!)
    const took: number[] = []
    for (const s of states.slice(1)) {
      const t = performance.now()
      window.__nv.set(s)
      took.push(performance.now() - t)
    }
    took.sort((a, b) => a - b)
    return { p50: took[100]!, p95: took[189]!, mean: took.reduce((a, b) => a + b, 0) / took.length, drawn: document.querySelectorAll('.nv-row')[7]!.textContent }
  })
  console.log(`draw of one key: p50 ${ms.p50.toFixed(3)} ms, p95 ${ms.p95.toFixed(3)} ms, mean ${ms.mean.toFixed(3)} ms`)
  expect(ms.drawn).toBe(`typing ${'x'.repeat(199 % 40)}`)
  expect(ms.p95).toBeLessThan(1)
})
