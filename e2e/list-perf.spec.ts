import { test, expect } from './test'
import { Pusher } from './fixtures'
import { bigSession, bytes, pushAll } from './fixtures/big'
import { SESSION, setup, settle, teardown, type Ctx } from './list-helpers'

let c: Ctx
test.beforeEach(async () => { c = await setup() })
test.afterEach(async () => { await teardown(c) })
test.use({ viewport: { width: 1280, height: 800 } })

test('scripted scroll through a 2 MB session: no long task over 50 ms, no frame over 100 ms', { tag: '@perf' }, async ({ page }) => {
  test.setTimeout(90_000)
  const msgs = bigSession(60)
  const p = new Pusher(c.d, SESSION)
  await pushAll(p, msgs, 40)
  await page.goto(c.d.url(SESSION))
  await page.waitForFunction(() => !!(window as any).__list?.ctrl.started())
  await settle(page, 1500)

  const r = await page.evaluate(async () => {
    const tasks: number[] = []
    const po = new PerformanceObserver(l => { for (const e of l.getEntries()) tasks.push(e.duration) })
    po.observe({ type: 'longtask' })
    const el = document.scrollingElement!
    // the whole session, 500 px a frame (about 30000 px/s: well past what a reader does, so every mount lands under load)
    const frames: number[] = []
    let maxMounted = 0
    const ctrl = (window as any).__list.ctrl
    const run = (dir: 1 | -1) => new Promise<void>(resolve => {
      let last = performance.now()
      const step = () => {
        const now = performance.now()
        frames.push(now - last)
        last = now
        const before = el.scrollTop
        el.scrollTop = before + dir * 500
        maxMounted = Math.max(maxMounted, ctrl.mountedTurns().length)
        const max = el.scrollHeight - el.clientHeight
        if ((dir === -1 && el.scrollTop <= 0) || (dir === 1 && el.scrollTop >= max - 1) || el.scrollTop === before) resolve()
        else requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    const t0 = performance.now()
    el.scrollTop = 0
    await new Promise(r => setTimeout(r, 300))
    await run(1)
    const ms = performance.now() - t0
    await new Promise(r => setTimeout(r, 400))
    po.disconnect()
    frames.sort((a, b) => a - b)
    const atEnd = el.scrollHeight - el.clientHeight - el.scrollTop <= 2
    return { atEnd, tasks, ms, frames: frames.length, p50: frames[Math.floor(frames.length / 2)], p99: frames[Math.floor(frames.length * 0.99)], max: frames[frames.length - 1], maxMounted, height: el.scrollHeight }
  })
  console.log('big session', Math.round(bytes(msgs) / 1024), 'KB markdown;', JSON.stringify({ ...r, tasks: r.tasks.map(Math.round) }))
  expect(bytes(msgs)).toBeGreaterThan(1.8 * 1024 * 1024) // the size of the largest real session (13.3)
  expect(r.atEnd).toBe(true) // end to end
  expect(r.frames).toBeGreaterThan(300)
  expect(r.tasks.filter(d => d > 50)).toEqual([])
  expect(r.max).toBeLessThan(100)
})
