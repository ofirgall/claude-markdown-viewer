import { test, expect } from './test'

test('rendering a turn with large code blocks causes no long task over 50 ms', { tag: '@perf' }, async ({ page }) => {
  await page.goto('/dev/render-harness.html')
  await page.waitForFunction(() => typeof (window as any).__render === 'function')
  const result = await page.evaluate(async () => {
    const tasks: number[] = []
    const po = new PerformanceObserver(list => {
      for (const e of list.getEntries()) tasks.push(e.duration)
    })
    po.observe({ type: 'longtask', buffered: false })
    const r = await (window as any).__render()
    // let the observer flush
    await new Promise(res => setTimeout(res, 300))
    po.disconnect()
    return { ...r, tasks, done: (window as any).__done }
  })
  console.log('render result', JSON.stringify(result))
  expect(result.done).toBe(true)
  expect(result.blocks).toBeGreaterThan(5)
  // the longtask entry type only reports tasks over 50 ms
  expect(result.tasks.filter((d: number) => d > 50)).toEqual([])
  expect(result.tasks).toEqual([])
  await expect(page.locator('#out .code-wrap')).toHaveCount(5)
})
