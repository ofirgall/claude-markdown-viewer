// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createBuffer } from './buffer'
import { writeClipboard } from './clipboard'
import { rangeText } from './text'

afterEach(() => { document.body.replaceChildren(); vi.unstubAllGlobals() })

describe('rangeText', () => {
  it('reads a DOM range as y does', () => {
    document.body.innerHTML = '<div id="r"><p>one <b>two</b></p>\n<ul>\n<li>three <button>x</button></li>\n<li>four</li>\n</ul>\n<pre><code>five\nsix\n</code></pre></div>'
    const root = document.getElementById('r')!
    const b = createBuffer(root)
    const r = document.createRange()
    r.selectNodeContents(root)
    expect(rangeText(b.view(), r)).toBe('one two\n\nthree\nfour\n\nfive\nsix')
    r.setStart(root.querySelector('b')!.firstChild!, 0)
    r.setEnd(root.querySelector('li')!.firstChild!, 2)
    expect(rangeText(b.view(), r)).toBe('two\n\nth')
    r.selectNodeContents(root.querySelector('button')!)
    expect(rangeText(b.view(), r)).toBe('')
    b.dispose()
  })
})

describe('writeClipboard', () => {
  const refuse = () => vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } })
  /** execCommand('copy') that fires the event, as a browser does */
  const command = (got: string[]) => (document.execCommand = vi.fn(() => {
    const e = new Event('copy', { bubbles: true, cancelable: true })
    Object.defineProperty(e, 'clipboardData', { value: { setData: (_: string, t: string) => got.push(t) } })
    document.body.dispatchEvent(e)
    return true
  }))

  it('uses the async clipboard', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    expect(await writeClipboard('a')).toBe(true)
    expect(writeText).toHaveBeenCalledWith('a')
  })
  it('falls back to execCommand when refused, past the page\'s own copy handlers', async () => {
    refuse()
    const got: string[] = []
    command(got)
    const page = vi.fn()
    document.addEventListener('copy', page)
    expect(await writeClipboard('b')).toBe(true)
    expect(got).toEqual(['b'])
    expect(page).not.toHaveBeenCalled()
    document.removeEventListener('copy', page)
  })
  it('says so when both fail, leaving the selection and no field behind', async () => {
    refuse()
    document.body.innerHTML = '<p>keep me</p>'
    const t = document.querySelector('p')!.firstChild!
    getSelection()!.setBaseAndExtent(t, 0, t, 4)
    document.execCommand = vi.fn(() => false)
    expect(await writeClipboard('c')).toBe(false)
    expect(getSelection()!.toString()).toBe('keep')
    expect(document.querySelector('textarea')).toBeNull()
  })
})
