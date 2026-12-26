// The embed build (mobile-viewer 6.4), mounted by a stand-in host page (src/web/dev/embed-harness.ts) with a fake transport.
import { test, expect, type Page } from './test'
import * as fx from '../src/daemon/attachment-fixtures'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

const host = (page: Page) => page.getByTestId('title').first()
async function open(page: Page, protocol?: { major: number; minor: number } | null) {
  const urls: string[] = []
  page.on('request', r => urls.push(r.url()))
  await page.goto('/dev/embed-harness.html')
  if (protocol !== undefined) await page.evaluate(p => { (window as any).__host.fake.protocol = p ?? undefined }, protocol)
  return urls
}
const H = (page: Page) => ({
  mount: (o: object = {}) => page.evaluate(o => (window as any).__host.mount(o).then(() => undefined), o),
  unmount: () => page.evaluate(() => (window as any).__host.unmount()),
  get: <T,>(fn: string) => page.evaluate(f => (window as any).__host[f](), fn) as Promise<T>,
  events: () => page.evaluate(() => (window as any).__host.events) as Promise<any[]>,
})

test('mounts a session through the host\'s transport: turns, Markdown, code and live updates, with no request to the host\'s own API', async ({ page }) => {
  const urls = await open(page)
  const h = H(page)
  await h.mount()
  await expect(host(page)).toHaveText('Embedded conversation')
  await expect(page.getByTestId('turn').first()).toBeAttached()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.locator('section.turn[data-mounted="true"] .assistant-msg .md').first()).toContainText('Paragraph 0 of turn')
  await expect(page.locator('.md .code-wrap').first()).toBeVisible() // a highlighted code block
  // every byte came through the transport
  const fetched = await page.evaluate(() => (window as any).__host.fake.fetched as string[])
  expect(fetched).toContain('index')
  expect(fetched.some(p => /^t\/\d+/.test(p))).toBe(true)
  expect(urls.filter(u => /\/api\/|\/s\/|\.sse|\/events/.test(u))).toEqual([])
  // a live update arrives on the event stream
  await page.evaluate(() => (window as any).__host.fake.emit('index', { ...(window as any).__host.fake.index(), title: 'Renamed live', protocol: undefined }, '11'))
  await expect(host(page)).toHaveText('Renamed live')
})

test('the host\'s header actions show and call back; the layout is the phone\'s unless the host says desktop', async ({ page }) => {
  await open(page)
  const h = H(page)
  await h.mount()
  await expect(page.getByTestId('action-terminal')).toHaveText('Terminal')
  await page.getByTestId('action-terminal').tap()
  await page.getByTestId('action-back').tap()
  expect(await page.evaluate(() => (window as any).__host.clicks)).toEqual(['terminal', 'back'])
  await expect(page.locator('.phone-header')).toBeVisible()
  await h.unmount()
  await h.mount({ layout: 'desktop' })
  await expect(page.locator('.phone-header')).toHaveCount(0)
  await expect(page.getByTestId('action-terminal')).toBeVisible()
})

test('the on callbacks report the current turn, a pending ask and the agent', async ({ page }) => {
  await open(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect.poll(async () => (await h.events()).filter(e => e.turn).at(-1)?.turn?.[1]).toBe(6)
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(2).tap()
  await expect.poll(async () => (await h.events()).filter(e => e.turn).at(-1)?.turn?.[0]).toBe(3)
  await expect.poll(async () => (await h.events()).find(e => e.agent)?.agent).toBe('reachable')
  await page.evaluate(() => (window as any).__host.fake.emit('ask', { id: 'q1', kind: 'question', payload: { questions: [{ question: 'Which one?', options: ['a', 'b'] }] }, answerable: true, openedAt: 1, state: 'open' }, '12'))
  await expect(page.getByTestId('ask-banner')).toContainText('Which one?')
  await expect.poll(async () => (await h.events()).filter(e => e.ask).at(-1)?.ask).toEqual([{ id: 'q1', kind: 'question', answerable: true, title: 'Which one?' }])
  await page.evaluate(() => (window as any).__host.fake.emit('ask-done', { id: 'q1', by: 'terminal' }, '13'))
  await expect.poll(async () => (await h.events()).filter(e => e.ask).at(-1)?.ask).toEqual([])
  await page.evaluate(() => (window as any).__host.fake.emit('prompt', { reachable: false, ops: { read: null, fill: null, submit: null, steer: null } }, '14'))
  await expect.poll(async () => (await h.events()).filter(e => e.agent).at(-1)?.agent).toBe('unavailable')
})

test('the Mermaid engine loads from the embed\'s own folder, and only when a diagram nears the screen', async ({ page }) => {
  const urls = await open(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.waitForTimeout(500)
  expect(urls.filter(u => /mermaid-engine/.test(u))).toEqual([])
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(3).tap()
  await expect(page.locator('section.turn[data-n="4"] .mermaid-block.mmd-pz')).toBeVisible({ timeout: 15000 })
  const eng = urls.filter(u => /mermaid-engine/.test(u))
  expect(eng.length).toBeGreaterThan(0)
  expect(eng.every(u => u.includes('/embed/assets/'))).toBe(true)
  // the Markdown worker is the embed's too
  expect(urls.some(u => /\/embed\/assets\/md\.worker-/.test(u))).toBe(true)
})

test('unmounting leaves no listener, observer, worker, interval, stream or element behind, and remounting works', async ({ page }) => {
  await open(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.locator('section.turn[data-mounted="true"] .assistant-msg .md').first()).toBeVisible()
  await page.getByTestId('composer-input').tap() // the composer's own listeners too
  await page.evaluate(() => (document.activeElement as HTMLElement).blur())
  expect((await h.get<{ made: number }>('workers')).made).toBeGreaterThan(0)
  expect(await page.evaluate(() => (window as any).__host.fake.openStreams())).toBe(1)
  await h.unmount()
  expect(await h.get<string[]>('leftover')).toEqual([])
  const w = await h.get<{ made: number; ended: number }>('workers')
  expect(w.ended).toBe(w.made)
  expect(await page.evaluate(() => (window as any).__host.fake.openStreams())).toBe(0)
  expect(await h.get<number>('intervals')).toBe(0)
  expect(await h.get<number>('observers')).toBe(0)
  const left = await page.evaluate(() => ({
    children: document.getElementById('host')!.childNodes.length,
    cls: document.getElementById('host')!.className,
    attrs: document.getElementById('host')!.getAttributeNames(),
    vars: ['--composer-h', '--ask-h', '--header-h', '--bar-top', '--kb'].filter(v => document.documentElement.style.getPropertyValue(v)),
    stray: document.querySelectorAll('#searchBar, .mmd-overlay, .sheet, section.turn').length,
    bodyCls: document.body.className,
    htmlCls: document.documentElement.className,
  }))
  expect(left).toEqual({ children: 0, cls: '', attrs: ['id'], vars: [], stray: 0, bodyCls: '', htmlCls: '' })
  // no further requests or events after unmount
  const fetched = await page.evaluate(() => (window as any).__host.fake.fetched.length)
  await page.evaluate(() => (window as any).__host.fake.emit('index', { ...(window as any).__host.fake.index() }, '99'))
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => (window as any).__host.fake.fetched.length)).toBe(fetched)
  // and it can be mounted again
  await h.mount()
  await expect(host(page)).toHaveText('Embedded conversation')
  await h.unmount()
  expect(await h.get<string[]>('leftover')).toEqual([])
})

test('the embed leaves the host\'s document title alone, and the host\'s scroll is restored after unmount', async ({ page }) => {
  await open(page)
  const h = H(page)
  await h.mount() // loads the embed's stylesheet and script, as a host has done before it mounts
  await h.unmount()
  await page.evaluate(() => { document.title = 'Host page'; document.body.insertAdjacentHTML('beforeend', '<div id="pad" style="height:3000px"></div>'); window.scrollTo(0, 120) })
  expect(await page.evaluate(() => window.scrollY)).toBe(120)
  await h.mount()
  await expect(host(page)).toHaveText('Embedded conversation')
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  expect(await page.title()).toBe('Host page')
  await page.evaluate(() => window.scrollTo(0, 900)) // the reader scrolls the conversation
  await h.unmount()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(120)
  expect(await page.title()).toBe('Host page')
})

test('a daemon of another protocol major shows the update notice, no turns, and tells the host', async ({ page }) => {
  await open(page, { major: 2, minor: 0 })
  const h = H(page)
  await h.mount()
  await expect(page.getByTestId('update-notice')).toBeVisible()
  await expect(page.getByTestId('update-notice')).toContainText('Update')
  await expect(page.getByTestId('turn')).toHaveCount(0)
  await expect(page.getByTestId('header')).toHaveCount(0)
  const fetched = await page.evaluate(() => (window as any).__host.fake.fetched as string[])
  expect(fetched.filter(p => /^t\//.test(p))).toEqual([])
  expect((await h.events()).find(e => e.update)?.update).toEqual({ daemon: { major: 2, minor: 0 }, supported: 1 })
  await expect.poll(() => page.evaluate(() => (window as any).__host.fake.openStreams())).toBe(0)
  await h.unmount()
})

test('a daemon of the same major but a newer minor renders normally', async ({ page }) => {
  await open(page, { major: 1, minor: 7 })
  await H(page).mount()
  await expect(host(page)).toHaveText('Embedded conversation')
  await expect(page.getByTestId('update-notice')).toHaveCount(0)
})

test('the embed\'s CSS stays inside the mount element: the host\'s own header and page keep their styles', async ({ page }) => {
  await open(page)
  const before = await page.evaluate(() => ({ hdr: getComputedStyle(document.getElementById('host-header')!).position, bg: getComputedStyle(document.body).backgroundColor, ff: getComputedStyle(document.body).fontFamily }))
  await H(page).mount()
  await expect(host(page)).toBeVisible()
  const after = await page.evaluate(() => ({ hdr: getComputedStyle(document.getElementById('host-header')!).position, bg: getComputedStyle(document.body).backgroundColor, ff: getComputedStyle(document.body).fontFamily, hbg: getComputedStyle(document.getElementById('host-header')!).backgroundColor }))
  expect(after.hdr).toBe(before.hdr)
  expect(after.bg).toBe(before.bg)
  expect(after.ff).toBe(before.ff)
  expect(after.hbg).toBe('rgb(1, 2, 3)')
  // while the embed's own header is styled by it
  expect(await page.locator('.mdp-embed header').evaluate(e => getComputedStyle(e).position)).toBe('sticky')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})

test('a second mount while one is active is refused', async ({ page }) => {
  await open(page)
  await H(page).mount()
  const err = await page.evaluate(() => (window as any).__host.mount().then(() => '', (e: Error) => e.message))
  expect(err).toContain('already mounted')
})

test('openAsk opens the form on a given open ask, and says false for one that is not open', async ({ page }) => {
  await open(page)
  const h = H(page)
  await h.mount()
  const ask = (id: string, q: string, seq: string) => page.evaluate(([id, q, seq]) => (window as any).__host.fake.emit('ask', { id, kind: 'question', payload: { questions: [{ question: q, options: ['a', 'b'] }] }, answerable: true, openedAt: 1, state: 'open' }, seq), [id, q, seq])
  await ask('q1', 'First one?', '12')
  await ask('q2', 'Second one?', '13')
  await expect(page.getByTestId('ask-count')).toHaveText('2 asks')
  expect(await page.evaluate(() => (window as any).__host.openAsk('nope'))).toBe(false)
  await expect(page.getByTestId('ask-overlay')).toHaveCount(0)
  expect(await page.evaluate(() => (window as any).__host.openAsk('q2'))).toBe(true)
  await expect(page.getByTestId('ask-overlay')).toContainText('Second one?')
  await expect(page.getByTestId('ask-pos')).toHaveText('2 of 2')
  expect(await page.evaluate(() => (window as any).__host.openAsk('q1'))).toBe(true)
  await expect(page.getByTestId('ask-overlay')).toContainText('First one?')
})

test('the embed never reads or writes the host\'s location.hash or history; on.turn still reports', async ({ page }) => {
  await open(page)
  await page.evaluate(() => { location.hash = '#/c/x/y'; (window as any).__hashes = [] })
  await page.waitForTimeout(100)
  await page.evaluate(() => addEventListener('hashchange', () => (window as any).__hashes.push(location.hash)))
  const len = await page.evaluate(() => history.length)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  for (const y of [300, 900, 1500, 2200, 3000, 0]) {
    await page.evaluate(y => window.scrollTo(0, y), y)
    await page.waitForTimeout(350) // longer than the desktop page's 200 ms address debounce
  }
  await page.getByTestId('turns-btn').tap()
  await page.getByTestId('turns-item').nth(3).tap()
  await expect.poll(async () => (await h.events()).filter(e => e.turn).at(-1)?.turn?.[0]).toBe(4)
  await page.waitForTimeout(400)
  expect(await page.evaluate(() => location.hash)).toBe('#/c/x/y')
  expect(await page.evaluate(() => (window as any).__hashes)).toEqual([])
  expect(await page.evaluate(() => history.length)).toBe(len)
})

test('tapping the header\'s host actions and buttons never moves the scroll', async ({ page }) => {
  await open(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const y = () => page.evaluate(() => Math.round(window.scrollY))
  await page.waitForTimeout(500) // the list opens following the end; a scroll up leaves that
  await page.evaluate(() => window.scrollTo(0, 600))
  await page.waitForTimeout(400)
  const y0 = await y()
  expect(y0).toBeGreaterThan(500)
  await expect(page.locator('.phone-header')).toBeInViewport() // the header sticks: a real tap needs no scrolling into view
  const near = async () => expect(Math.abs((await y()) - y0)).toBeLessThanOrEqual(4)
  await page.getByTestId('action-terminal').tap(); await page.waitForTimeout(400); await near()
  const box = (await page.getByTestId('action-terminal').boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(400); await near()
  await page.getByTestId('turns-btn').tap(); await page.waitForTimeout(300)
  await page.getByTestId('turns-btn').tap(); await page.waitForTimeout(400); await near()
  await page.getByTestId('search-btn').tap(); await page.waitForTimeout(300)
  await page.getByTestId('search-btn').tap(); await page.waitForTimeout(400); await near()
  await page.getByTestId('more-btn').tap(); await page.getByTestId('more-btn').tap(); await page.waitForTimeout(300); await near()
})

// ---- composer-controls 17.1: the controls and the autocomplete in the embed

const withControls = (page: Page, o: { noRoutes?: boolean } = {}) => page.evaluate(o => {
  const f = (window as any).__host.fake
  f.controls = { available: true, state: f.ctlState() }
  f.noRoutes = !!o.noRoutes
}, o)

test('a picker, the confirmation and the autocomplete list render inside the mount element', async ({ page }) => {
  await open(page)
  await withControls(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const inside = (testid: string) => page.evaluate(t => { const e = document.querySelector(`[data-testid="${t}"]`); return !!e && document.getElementById('host')!.contains(e) }, testid)
  await page.getByTestId('mode-badge').tap()
  await expect(page.getByTestId('mode-picker')).toBeVisible()
  expect(await inside('mode-picker')).toBe(true)
  expect(await page.getByTestId('mode-picker').evaluate(e => getComputedStyle(e).position)).toBe('fixed') // the sheet's own styles applied
  await page.evaluate(() => { const f = (window as any).__host.fake; f.controls = { available: true, state: f.ctlState({ rev: 2, mode: { value: 'default', offered: ['default', 'acceptEdits', 'plan', 'bypassPermissions'], switchable: 'keys' } }) }; f.emit('controls', f.controls, '11') })
  await page.getByTestId('mode-opt-bypassPermissions').tap()
  await expect(page.getByTestId('mode-confirm')).toBeVisible()
  expect(await inside('mode-confirm')).toBe(true)
  await page.getByTestId('mode-confirm-cancel').tap()
  await page.getByTestId('composer-input').tap()
  await page.keyboard.type('/')
  await expect(page.getByTestId('complete-list')).toBeVisible()
  expect(await inside('complete-list')).toBe(true)
  await expect(page.getByTestId('complete-row')).toHaveCount(3)
  await expect(page.getByTestId('complete-row').first()).toHaveCSS('min-height', '44px') // the phone's rows, from the scoped CSS
  await page.keyboard.press('Escape')
  await page.getByTestId('composer-input').fill('see @comp')
  await expect(page.getByTestId('complete-row').first()).toHaveAttribute('data-value', 'src/composer.tsx')
  expect(await inside('complete-list')).toBe(true)
  await h.unmount()
  expect(await h.get<string[]>('leftover')).toEqual([])
  expect(await h.get<number>('observers')).toBe(0)
})

test('the controls\' CSS does not leak to the host page', async ({ page }) => {
  await open(page)
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div id="outside"><button class="ctl-chip mode-chip">x</button><div class="cl-row">y</div><div class="sr-only">z</div><div class="ctl-pop">p</div></div>'))
  const read = () => page.evaluate(() => {
    const q = (s: string) => getComputedStyle(document.querySelector(`#outside ${s}`)!)
    return { chip: [q('.ctl-chip').borderRadius, q('.ctl-chip').height], row: q('.cl-row').minHeight, sr: q('.sr-only').position, pop: q('.ctl-pop').position }
  })
  const before = await read()
  await withControls(page)
  await H(page).mount()
  await expect(page.getByTestId('mode-badge')).toBeVisible()
  expect(await read()).toEqual(before)
  expect(before.sr).toBe('static')
})

test('a second mount starts with no open surface, list or pending request; unmount aborts the paths request', async ({ page }) => {
  await open(page)
  await withControls(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.evaluate(() => { (window as any).__host.fake.holdControls = true })
  await page.getByTestId('composer-input').tap()
  await page.getByTestId('model-chip').tap()
  await page.getByTestId('model-opt-sonnet').tap()
  await expect(page.getByTestId('model-chip')).toHaveAttribute('aria-busy', 'true') // a request is pending (held by the host)
  await expect(page.getByTestId('model-picker')).toBeVisible() // unmounted with the sheet open and the request pending
  await h.unmount()
  // second cycle: unmounted with a paths request in flight
  await page.evaluate(() => { const f = (window as any).__host.fake; f.holdControls = false; f.pathsDelay = 10_000 })
  await h.mount()
  await page.getByTestId('composer-input').tap()
  await page.keyboard.type('@comp')
  await expect.poll(() => page.evaluate(() => (window as any).__host.fake.pathReqs.filter((r: any) => !r.aborted()).length)).toBe(1)
  await h.unmount()
  expect(await page.evaluate(() => (window as any).__host.fake.pathReqs.every((r: any) => r.aborted()))).toBe(true)
  await page.evaluate(() => { (window as any).__host.fake.pathsDelay = 0 })
  await h.mount()
  await expect(page.getByTestId('mode-badge')).toBeVisible()
  await expect(page.getByTestId('mode-badge')).not.toHaveAttribute('aria-busy', 'true')
  await expect(page.getByTestId('model-picker')).toHaveCount(0)
  await expect(page.getByTestId('mode-picker')).toHaveCount(0)
  await expect(page.getByTestId('complete-list')).toHaveCount(0)
  // a pick works at once: nothing is left pending from the first mount
  await page.getByTestId('composer-input').tap()
  await expect(page.getByTestId('model-chip')).not.toHaveAttribute('aria-busy', 'true')
  await page.getByTestId('model-chip').tap()
  await page.getByTestId('model-opt-sonnet').tap()
  await expect.poll(() => page.evaluate(() => (window as any).__host.fake.posts.filter((p: any) => p.path === 'controls').length)).toBe(2)
})

// ---- composer-sources 5.4: word chips through the host's transport
for (const found of [true, false]) {
  test(found ? 'words through the host\'s transport show as chips, and a tap writes one' : 'a host that answers 404 for words shows no chips; `/` and `@` work', async ({ page }) => {
    const urls = await open(page)
    const h = H(page)
    await withControls(page)
    // the fake daemon answers 404 to what it does not know, as a host that does not forward the route
    if (found) await page.evaluate(() => {
      const t = (window as any).__host.transport
      const fetch = t.fetch
      t.fetch = async (path: string, init?: RequestInit) => path === 'words'
        ? ((window as any).__host.fake.fetched.push(path), new Response('{"rev":"w1","words":["queryIndex","queueDepth"]}', { headers: { 'content-type': 'application/json' } }))
        : fetch(path, init)
    })
    await h.mount()
    const box = page.getByTestId('composer-input')
    await box.tap()
    await page.keyboard.type('rename que')
    await expect.poll(() => page.evaluate(() => (window as any).__host.fake.fetched as string[])).toContain('words')
    if (found) {
      await expect(page.getByTestId('word-chip')).toHaveText(['queryIndex', 'queueDepth'])
      expect(await page.getByTestId('word-chips').evaluate(e => !!e.closest('.mdp-embed'))).toBe(true)
      expect((await page.getByTestId('word-chip').first().boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await page.getByTestId('word-chip').first().tap()
      await expect(box).toHaveValue('rename queryIndex')
      await expect(box).toBeFocused()
    } else {
      await page.waitForTimeout(300)
      await expect(page.getByTestId('word-chips')).toHaveCount(0)
      await expect(page.getByTestId('composer-error')).toHaveCount(0)
      await box.fill('')
      await page.keyboard.type('/comp')
      await expect(page.getByTestId('complete-row').first()).toHaveAttribute('data-value', 'compact')
      await box.fill('')
      await page.keyboard.type('@comp')
      await expect(page.getByTestId('complete-row').first()).toHaveAttribute('data-value', 'src/composer.tsx')
    }
    expect(urls.filter(u => u.includes('/api/'))).toEqual([])
  })
}

test('a host that answers 404 for commands and paths gets a working composer without lists', async ({ page }) => {
  await open(page)
  await withControls(page, { noRoutes: true })
  await H(page).mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.getByTestId('mode-badge')).toBeVisible()
  await page.getByTestId('composer-input').tap()
  await page.keyboard.type('/comp')
  await page.waitForTimeout(300)
  await expect(page.getByTestId('complete-list')).toHaveCount(0)
  await page.getByTestId('composer-input').fill('')
  await page.keyboard.type('look at @app')
  await page.waitForTimeout(400)
  await expect(page.getByTestId('complete-list')).toHaveCount(0)
  await page.getByTestId('composer-send').tap()
  await expect.poll(() => page.evaluate(() => (window as any).__host.fake.posts.filter((p: any) => p.path === 'submit').map((p: any) => JSON.parse(p.body).text))).toEqual(['look at @app'])
})

// ---- attachments through the host's transport (prompt-attachments 10.1)

const PNG = fx.png(120, 90)
const setFake = (page: Page, o: Record<string, unknown>) => page.evaluate(o => Object.assign((window as any).__host.fake, o), o)
const fakeOf = <T,>(page: Page, k: string) => page.evaluate(k => { const v = (window as any).__host.fake[k]; return JSON.parse(JSON.stringify(v instanceof Map ? [...v.keys()] : v)) }, k) as Promise<T>
const submits = (page: Page) => page.evaluate(() => (window as any).__host.fake.posts.filter((p: any) => p.path === 'submit').map((p: any) => JSON.parse(p.body)))
const atChip = (page: Page) => page.getByTestId('attach-chip')

test('a host transport with upload: attaching goes through it with the progress it reports, and the send carries the id; nothing goes to a daemon', async ({ page }) => {
  const urls = await open(page, { major: 1, minor: 2 })
  await setFake(page, { withUpload: true, holdUploads: true })
  await H(page).mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(page.getByTestId('attach-button')).toBeVisible()
  await page.getByTestId('attach-input').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG })
  await expect(atChip(page)).toHaveAttribute('data-state', 'uploading')
  await expect(page.getByTestId('attach-open')).toHaveAttribute('aria-label', /uploading 50 percent/)
  await page.evaluate(() => (window as any).__host.fake.releaseUploads())
  await expect(atChip(page)).toHaveAttribute('data-state', 'ready')
  const ups = await fakeOf<{ path: string; size: number; done: boolean }[]>(page, 'uploads')
  expect(ups).toHaveLength(1)
  expect(ups[0]!.path).toBe('attachments?name=photo.png')
  const [id] = await fakeOf<string[]>(page, 'stored')
  await page.getByTestId('composer-send').tap()
  await expect.poll(() => submits(page)).toEqual([{ text: '', mode: 'submit', attachments: [id] }])
  await expect(atChip(page)).toHaveCount(0)
  expect(urls.filter(u => /\/api\/|attachments/.test(u))).toEqual([])
})

test('a host transport without upload: no attach control, and text sends work', async ({ page }) => {
  await open(page, { major: 1, minor: 2 })
  await H(page).mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.getByTestId('composer-input').tap()
  await page.getByTestId('composer-input').fill('plain text')
  await expect(page.getByTestId('attach-button')).toHaveCount(0)
  await expect(page.getByTestId('attach-input')).toHaveCount(0)
  await page.getByTestId('composer-send').tap()
  await expect.poll(() => submits(page)).toEqual([{ text: 'plain text', mode: 'submit' }])
})

test('an upload the host answers 404 withdraws the attach control with the message; text sends still work', async ({ page }) => {
  await open(page, { major: 1, minor: 2 })
  await setFake(page, { withUpload: true, uploadStatus: 404 })
  await H(page).mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await page.getByTestId('attach-input').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG })
  await expect(atChip(page)).toHaveAttribute('data-state', 'failed')
  await expect(page.getByTestId('attach-error')).toContainText("attaching isn't available here")
  await expect(page.getByTestId('attach-button')).toHaveCount(0)
  await page.getByTestId('attach-remove').tap()
  await page.getByTestId('composer-input').tap()
  await page.getByTestId('composer-input').fill('text only')
  await page.getByTestId('composer-send').tap()
  await expect.poll(() => submits(page)).toEqual([{ text: 'text only', mode: 'submit' }])
})

test('a prompt\'s thumbnail and the viewer load through transport.fetch; unmounting with the viewer open and an upload running leaves nothing and aborts it', async ({ page }) => {
  const urls = await open(page, { major: 1, minor: 2 })
  await setFake(page, { withUpload: true, holdUploads: true, turnImage: true })
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const tile = page.locator('section.turn[data-n="6"]').getByTestId('att-tile')
  await tile.scrollIntoViewIfNeeded()
  await expect(tile.locator('img')).toHaveJSProperty('naturalWidth', 240)
  expect(await fakeOf<string[]>(page, 'fetched')).toContain(`attachments/${'a'.repeat(32)}`)
  expect(urls.filter(u => /attachments/.test(u) && !u.startsWith('blob:'))).toEqual([])
  // an upload running, then the viewer opened over it, inside the mount element
  await page.getByTestId('attach-input').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: PNG })
  await expect(atChip(page)).toHaveAttribute('data-state', 'uploading')
  await tile.tap()
  const viewer = page.getByTestId('att-viewer')
  await expect(viewer).toBeVisible()
  expect(await viewer.evaluate(e => !!e.closest('#host.mdp-embed'))).toBe(true)
  await expect(page.getByTestId('att-viewer-img')).toHaveJSProperty('naturalWidth', 240)
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=att-viewer]')!).position)).toBe('fixed') // the scoped CSS applies
  expect(await page.getByTestId('attach-live').evaluate(e => !!e.closest('#host'))).toBe(true)
  await h.unmount()
  const ups = await fakeOf<{ aborted: boolean; done: boolean }[]>(page, 'uploads')
  expect(ups.map(u => [u.aborted, u.done])).toEqual([[true, false]])
  expect(await page.evaluate(() => ({ host: document.getElementById('host')!.childNodes.length, viewer: document.querySelectorAll('.att-viewer, .drop-target, .composer-tray').length }))).toEqual({ host: 0, viewer: 0 })
  // (the Mermaid engine, loaded once turn 4's diagram neared the screen, keeps a module-level window `load` listener: the document's, not the mount's)
  expect((await h.get<string[]>('leftover')).filter(l => l !== 'window:load')).toEqual([])
  expect(await h.get<number>('objectUrls')).toBe(0)
})

test('image chips and their preview live inside the mount element, placed right in a transformed host; unmounting with one open leaves nothing', async ({ page }) => {
  const urls = await open(page, { major: 1, minor: 6 })
  await setFake(page, { turnImage: true, turnMark: true })
  // a host that moves its conversation with a transform: a fixed box inside it is positioned against it, not the window
  await page.evaluate(() => { document.getElementById('host')!.style.transform = 'translate(37px, 11px)' })
  await page.setViewportSize({ width: 1100, height: 800 })
  const h = H(page)
  await h.mount({ layout: 'desktop' })
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const last = page.locator('section.turn[data-n="6"]')
  const chip = last.getByTestId('img-chip')
  await chip.scrollIntoViewIfNeeded()
  await expect(last.getByTestId('att-tile').locator('img')).toHaveJSProperty('naturalWidth', 240)
  await page.waitForTimeout(500)
  // clear of the header and the stuck bar; the wheel first, so follow mode does not scroll back to the end
  await page.mouse.wheel(0, -50)
  await chip.evaluate(e => window.scrollBy(0, e.getBoundingClientRect().top - 300))
  await page.waitForTimeout(400)
  await chip.hover()
  const preview = page.getByTestId('img-preview')
  await expect(preview.locator('img')).toHaveJSProperty('naturalWidth', 240)
  expect(await preview.evaluate(e => !!e.closest('#host.mdp-embed'))).toBe(true)
  expect(await preview.evaluate(e => getComputedStyle(e).position)).toBe('fixed') // the scoped CSS applies
  expect(await chip.evaluate(e => !!e.closest('#host'))).toBe(true)
  const c = (await chip.boundingBox())!, p = (await preview.boundingBox())!
  // right under the chip, or right over it
  expect(Math.min(Math.abs(p.y - (c.y + c.height + 8)), Math.abs(p.y + p.height + 8 - c.y))).toBeLessThan(1.5)
  expect(Math.abs(p.x + p.width / 2 - (c.x + c.width / 2))).toBeLessThan(1.5)
  expect(await fakeOf<string[]>(page, 'fetched')).toContain(`attachments/${'a'.repeat(32)}`)
  expect(urls.filter(u => /attachments/.test(u) && !u.startsWith('blob:'))).toEqual([])
  await h.unmount()
  expect(await page.evaluate(() => ({ host: document.getElementById('host')!.childNodes.length, left: document.querySelectorAll('.img-preview, .img-chip').length }))).toEqual({ host: 0, left: 0 })
  expect((await h.get<string[]>('leftover')).filter(l => l !== 'window:load')).toEqual([])
  expect(await h.get<number>('observers')).toBe(0)
  expect(await h.get<number>('objectUrls')).toBe(0)

  // and with one still waiting to open: its timer goes too
  await h.mount({ layout: 'desktop' })
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(chip).toHaveCount(1)
  await chip.dispatchEvent('pointerover', { pointerType: 'mouse' })
  await expect(preview).toHaveCount(0)
  await h.unmount()
  await page.waitForTimeout(400)
  await expect(preview).toHaveCount(0)

  // the phone layout (the embed's default, its class on the mount element): the larger touch area, and never a preview
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await chip.scrollIntoViewIfNeeded()
  expect(await chip.evaluate(e => getComputedStyle(e).paddingTop)).toBe('4px')
  await chip.dispatchEvent('pointerover', { pointerType: 'mouse' })
  await page.waitForTimeout(400)
  await expect(preview).toHaveCount(0)
  await h.unmount()
})

// ---- the review in the embed (change-review 12.1)
test('the review opens in the embed through the host\'s transport, leaves the host\'s table and button styles and history alone, and unmounting while reviewing leaves the mount element clean', async ({ page }) => {
  const urls = await open(page)
  await page.evaluate(() => { (window as any).__host.fake.review = true })
  const styleOf = () => page.evaluate(() => {
    // every property but the custom ones (the embed sets its layout variables on the document element, and removes them on unmount)
    const pick = (el: Element) => { const cs = getComputedStyle(el); return [...cs].filter(k => !k.startsWith('--')).map(k => `${k}:${cs.getPropertyValue(k)}`).join(';') }
    return { table: pick(document.getElementById('host-table')!), td: pick(document.querySelector('#host-table td')!), mark: pick(document.querySelector('#host-table mark')!), button: pick(document.getElementById('host-button')!) }
  })
  const before = await styleOf()
  const len = await page.evaluate(() => history.length)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const sum = page.locator('section.turn[data-n="6"] [data-testid="turn-changes"]')
  await expect(sum.getByTestId('tc-summary')).toHaveText('1 file changed +2 −1')
  await sum.getByTestId('tc-path').tap()
  await expect(page.getByTestId('rvp-file-screen')).toBeVisible()
  await expect(page.locator('[data-testid="rvp-file"] tr.dl')).toHaveCount(6)
  await expect(page.locator('#host')).toHaveClass(/review-open/)
  const fetched = await page.evaluate(() => (window as any).__host.fake.fetched as string[])
  expect(fetched).toContain('changes/t/6?rev=1')
  expect(urls.filter(u => /\/api\/|\/changes\/|\/git/.test(u))).toEqual([])
  expect(await styleOf()).toEqual(before)
  expect(await page.evaluate(() => history.length)).toBe(len)
  // the review's styles apply inside the mount element
  expect(await page.locator('.mdp-embed .diff-table').first().evaluate(e => getComputedStyle(e).borderCollapse)).toBe('collapse')
  await h.unmount()
  const left = await page.evaluate(() => ({ children: document.getElementById('host')!.childNodes.length, cls: document.getElementById('host')!.className, attrs: document.getElementById('host')!.getAttributeNames(), bodyCls: document.body.className }))
  expect(left).toEqual({ children: 0, cls: '', attrs: ['id'], bodyCls: '' })
  expect(await h.get<string[]>('leftover')).toEqual([])
  expect(await h.get<number>('observers')).toBe(0)
  expect(await styleOf()).toEqual(before)
  expect(await page.evaluate(() => history.length)).toBe(len)
  // mounting again starts in the conversation
  await h.mount()
  await expect(host(page)).toHaveText('Embedded conversation')
  await expect(page.getByTestId('review-view')).toBeHidden()
  await expect(page.locator('#host')).not.toHaveClass(/review-open/)
  await h.unmount()
})

// ---- the session status (session-status 8.4)
const withStatus = (page: Page) => page.evaluate(() => { const f = (window as any).__host.fake; f.status = f.statusOf() })

test('the status strip shows inside the mount element, a host element named status-strip keeps its own style, a status event updates it, and unmount removes --status-h', async ({ page }) => {
  await open(page)
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div id="outside"><div class="status-strip"><span class="meter">m</span><span class="st-pct">p</span></div><div class="status-sheet">s</div></div>'))
  const read = () => page.evaluate(() => {
    const q = (s: string) => getComputedStyle(document.querySelector(`#outside ${s}`)!)
    return { pos: q('.status-strip').position, h: q('.status-strip').height, bg: q('.status-strip').backgroundColor, border: q('.status-strip').borderTopWidth, meter: [q('.meter').width, q('.meter').display], sheet: q('.status-sheet').position, pct: q('.st-pct').fontWeight }
  })
  const before = await read()
  await withStatus(page)
  const h = H(page)
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const strip = page.locator('#host [data-testid=status-strip]')
  await expect(strip).toBeVisible()
  expect(await strip.evaluate(e => getComputedStyle(e).position)).toBe('fixed') // the scoped CSS applies inside
  expect(await page.evaluate(() => document.querySelectorAll('[data-testid=status-strip]').length)).toBe(1)
  await expect(page.getByTestId('status-context-pct')).toHaveText('50%')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--status-h').trim())).toBe('32px')
  expect(await read()).toEqual(before)
  expect(before.pos).toBe('static')
  // a live status event, and the sheet inside the mount element
  await page.evaluate(() => { const f = (window as any).__host.fake; f.emit('status', f.statusOf({ context: { tokens: 125_500, window: 1_000_000, fill: 47 } }), '20') })
  await expect(page.getByTestId('status-context-pct')).toHaveText('47%')
  await page.getByTestId('status-open').tap()
  await expect(page.locator('#host [data-testid=status-details]')).toBeVisible()
  await expect(page.getByTestId('status-d-wt-path')).toHaveText('/w/repo/.claude/worktrees/fix-x')
  expect(await read()).toEqual(before)
  await h.unmount()
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--status-h'))).toBe('')
  expect(await page.evaluate(() => document.querySelectorAll('#host *, .st-backdrop, [data-testid=status-details]').length)).toBe(0)
  expect(await h.get<string[]>('leftover')).toEqual([])
  expect(await h.get<number>('intervals')).toBe(0) // the status clock's tick is gone with it
  expect(await h.get<number>('observers')).toBe(0)
})

test('the status meters (desktop layout): a 50% context bar, a 62% limit bar whose 4.2-point own segment is at least 2 px wide', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await open(page)
  await withStatus(page)
  await page.evaluate(() => { (window as any).__host.fake.noAgent = true }) // the row with its bars is the page's without a composer
  await H(page).mount({ layout: 'desktop' })
  await expect(page.getByTestId('status-strip')).toBeVisible()
  await page.waitForTimeout(400) // the bars' 300 ms ease
  const r = await page.evaluate(() => {
    const w = (s: string) => document.querySelector(`[data-testid=${s}]`)!.getBoundingClientRect().width
    return { track: w('status-context-meter'), fill: w('status-context-meter-fill'), lim: w('status-five_hour-meter'), limFill: w('status-five_hour-meter-fill'), own: w('status-five_hour-meter-own') }
  })
  expect(r.track).toBe(64)
  expect(r.fill).toBeCloseTo(32, 0)
  expect(r.limFill).toBeCloseTo(r.lim * 0.62, 0)
  expect(r.own).toBeGreaterThanOrEqual(2)
  // the context fill ends in the orange part of the one gradient laid across the track
  expect(await page.getByTestId('status-context-meter-fill').evaluate(e => getComputedStyle(e).backgroundSize)).toBe('200% 100%') // twice the fill: the whole track's width
  await expect(page.getByTestId('status-context-pct')).toHaveClass(/tone-hot/)
  await expect(page.getByTestId('status-five_hour-share')).toHaveText('· 4.2% here')
  await expect(page.locator('[data-testid=status-seven_day-meter-own]')).toHaveCount(0) // unknown share: no segment
})

// ---- agents in the embed (subagent-view 13.1)
const withAgents = (page: Page, o: { controls?: boolean; routes404?: boolean } = {}) => page.evaluate(o => {
  const f = (window as any).__host.fake
  f.agents = true
  f.agentRoutes404 = !!o.routes404
  if (o.controls) f.controls = { available: true, state: f.ctlState() }
}, o)
async function toAgentRow(page: Page) {
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  const r = page.locator('#host [data-agent-call="toolu_AG"] [data-testid=agent-row]')
  await expect(r).toBeAttached({ timeout: 8000 })
  await r.scrollIntoViewIfNeeded()
  return r
}

test('agents: the sheet, the list and the confirmation render inside the mount element; host elements keep their style; no history entry', async ({ page }) => {
  await open(page)
  const styleOf = () => page.evaluate(() => {
    const pick = (el: Element) => { const cs = getComputedStyle(el); return [...cs].filter(k => !k.startsWith('--')).map(k => `${k}:${cs.getPropertyValue(k)}`).join(';') }
    return { button: pick(document.getElementById('host-button')!), table: pick(document.getElementById('host-table')!) }
  })
  // host elements that share the agents' class names keep their own look
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div id="outside"><button class="ag-act ag-stop">x</button><div class="agent-view">v</div><div class="agents-chip">c</div></div>'))
  const outside = () => page.evaluate(() => [...document.querySelectorAll('#outside > *')].map(e => { const cs = getComputedStyle(e); return `${cs.position}|${cs.color}|${cs.borderTopWidth}|${cs.minHeight}` }))
  const before = await styleOf()
  const out0 = await outside()
  const len = await page.evaluate(() => history.length)
  await withAgents(page, { controls: true })
  const h = H(page)
  await h.mount()
  const r = await toAgentRow(page)
  await expect(r).toHaveAttribute('aria-label', 'Agent Explore, audit the routes, running')
  await r.tap()
  await page.locator('#host [data-agent-call="toolu_AG"] [data-testid=agent-open]').tap()
  const sheet = page.locator('#host [data-testid=agent-view]')
  await expect(sheet).toBeVisible()
  await expect(sheet.getByTestId('agent-run')).toContainText('Step one of audit the routes.')
  expect(await page.evaluate(() => !!document.querySelector('[data-testid=agent-view]')!.closest('#host'))).toBe(true)
  await expect(page.locator('#host')).toHaveClass(/agent-open/)
  // the stop confirmation
  await sheet.getByTestId('agent-view-bar').getByTestId('agent-stop').tap()
  await expect(page.locator('#host [role=alertdialog]')).toBeVisible()
  await page.locator('#host').getByTestId('agent-stop-cancel').tap()
  await page.getByTestId('agent-view-back').tap()
  await expect(sheet).toBeHidden()
  // the list sheet
  await page.getByTestId('more-btn').tap()
  await page.getByTestId('more-agents').tap()
  const panel = page.locator('#host [data-testid=agents-panel]')
  await expect(panel).toHaveClass(/open/)
  await expect(panel.getByTestId('agent-entry')).toHaveCount(2)
  await expect(page.locator('#host')).toHaveClass(/agents-open/)
  expect(await styleOf()).toEqual(before)
  expect(await outside()).toEqual(out0)
  expect(await page.evaluate(() => history.length)).toBe(len)
  const fetched = await page.evaluate(() => (window as any).__host.fake.fetched as string[])
  expect(fetched).toEqual(expect.arrayContaining(['a/ag1', 'a/ag1/r/1']))
  await h.unmount()
})

test('agents: unmounting with the sheet open and mounting another session shows no agents surface and an empty list', async ({ page }) => {
  await open(page)
  await withAgents(page)
  const h = H(page)
  await h.mount()
  const r = await toAgentRow(page)
  await r.tap()
  await page.locator('#host [data-agent-call="toolu_AG"] [data-testid=agent-open]').tap()
  await expect(page.locator('#host [data-testid=agent-view]')).toBeVisible()
  await h.unmount()
  const left = await page.evaluate(() => ({ children: document.getElementById('host')!.childNodes.length, cls: document.getElementById('host')!.className }))
  expect(left).toEqual({ children: 0, cls: '' })
  expect(await h.get<string[]>('leftover')).toEqual([])
  expect(await h.get<number>('observers')).toBe(0)
  expect(await h.get<number>('intervals')).toBe(0)
  // another session: one with no agents yet
  await page.evaluate(() => { (window as any).__host.fake.agentList = [] })
  await h.mount()
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await expect(host(page)).toHaveText('Embedded conversation')
  await expect(page.locator('#host [data-testid=agent-view]')).toBeHidden()
  await expect(page.locator('#host [data-testid=agents-panel]')).not.toHaveClass(/open/)
  await expect(page.locator('#host [role=alertdialog]')).toHaveCount(0)
  await expect(page.locator('#host [data-testid=agent-entry]')).toHaveCount(0)
  await expect(page.locator('#host')).not.toHaveClass(/agent-open|agents-open/)
  await expect(page.getByTestId('agents-chip')).toHaveCount(0)
  await h.unmount()
})

test('agents: a host answering 404 for a/<id> gives rows that say "not available" with their raw input and output working', async ({ page }) => {
  await open(page)
  await withAgents(page, { routes404: true })
  const h = H(page)
  await h.mount()
  const r = await toAgentRow(page)
  await r.tap()
  const callEl = page.locator('#host [data-agent-call="toolu_AG"]')
  await expect(callEl.getByTestId('agent-unavailable')).toHaveText('This agent\'s steps are not available through this app version.')
  await callEl.getByTestId('agent-raw').locator('summary').tap()
  await expect(callEl.getByTestId('call-input')).toContainText('Audit every route')
  await expect(callEl.getByTestId('call-output')).toContainText('The audit report: all routes checked.')
  // the rest of the conversation works
  await expect(page.locator('#host section.turn[data-n="6"] .assistant-msg').first()).toContainText('Paragraph 0 of turn 6')
  await h.unmount()
})
