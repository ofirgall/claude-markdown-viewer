// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { renderBlocks } from '../worker/blocks'
import { insertBlocks, insertBlocksAsync } from './md'
import { FEATURES_MD } from './fixtures'

const render = (md: string, demote = false) => renderBlocks(md, { demote })
const keysOf = (c: Element) => Array.from(c.children).map(e => e.getAttribute('data-key'))

describe('insertBlocks keyed diff', () => {
  it('keeps nodes for unchanged keys, inserts new ones, removes gone ones', () => {
    const c = document.createElement('div')
    const a = insertBlocks(c, render('one\n\ntwo\n\nthree'))
    expect(c.children).toHaveLength(3)
    const b = insertBlocks(c, render('one\n\ntwo\n\nthree grew\n\nfour'))
    expect(b[0]).toBe(a[0])
    expect(b[1]).toBe(a[1])
    expect(b[2]).not.toBe(a[2])
    expect(c.contains(a[2]!)).toBe(false)
    expect(c.children).toHaveLength(4)
    expect(c.textContent).toContain('three grew')
    expect(keysOf(c)).toEqual(render('one\n\ntwo\n\nthree grew\n\nfour').map(x => x.key))
  })

  it('handles a block inserted in the middle and a reorder without recreating nodes', () => {
    const c = document.createElement('div')
    const a = insertBlocks(c, render('a\n\nb\n\nc'))
    const b = insertBlocks(c, render('a\n\nnew\n\nb\n\nc'))
    expect(b[0]).toBe(a[0])
    expect(b[2]).toBe(a[1])
    expect(b[3]).toBe(a[2])
    const blocks = render('c\n\na\n\nb')
    const r = insertBlocks(c, blocks)
    expect(r[0]).toBe(a[2])
    expect(r[1]).toBe(a[0])
    expect(keysOf(c)).toEqual(blocks.map(x => x.key))
  })

  it('identical repeated blocks stay distinct nodes', () => {
    const c = document.createElement('div')
    const a = insertBlocks(c, render('same\n\nsame'))
    expect(a[0]).not.toBe(a[1])
    const b = insertBlocks(c, render('same\n\nsame\n\nsame'))
    expect(b[0]).toBe(a[0])
    expect(b[1]).toBe(a[1])
  })

  it('preserves state inside unchanged blocks (the diff never touches their insides)', () => {
    const c = document.createElement('div')
    const [first] = insertBlocks(c, render('```ts\nlet a\n```\n\nx'))
    const marker = document.createElement('i')
    first!.appendChild(marker)
    insertBlocks(c, render('```ts\nlet a\n```\n\nx\n\ny'))
    expect(c.contains(marker)).toBe(true)
  })

  it('sanitizes block html', () => {
    const c = document.createElement('div')
    insertBlocks(c, [{ key: 'k', kind: 'html', html: '<p onclick="x()">hi</p><script>alert(1)</script><img src=x onerror=y>' }])
    expect(c.innerHTML).not.toMatch(/script|onclick|onerror/)
    expect(c.textContent).toBe('hi')
  })

  it('async variant keeps identity too and yields between blocks when over budget', async () => {
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => setTimeout(cb, 0))
    const c = document.createElement('div')
    const a = await insertBlocksAsync(c, render('a\n\nb'))
    const b = await insertBlocksAsync(c, render('a\n\nb\n\nc'), -1)
    expect(b[0]).toBe(a[0])
    expect(c.children).toHaveLength(3)
    vi.unstubAllGlobals()
  })
})

describe('long code blocks', () => {
  const code = Array.from({ length: 500 }, (_, i) => `let v${i} = ${i}`).join('\n')
  const md = '```js\n' + code + '\n```'
  it('sync insert appends every fragment; text is complete', () => {
    const c = document.createElement('div')
    insertBlocks(c, render(md))
    expect(c.querySelector('code')!.textContent).toBe(code + '\n')
  })
  it('async insert gives the same DOM, in several frames', async () => {
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => setTimeout(cb, 0))
    const c = document.createElement('div')
    await insertBlocksAsync(c, render(md), -1)
    const d = document.createElement('div')
    insertBlocks(d, render(md))
    expect(c.innerHTML).toBe(d.innerHTML)
    vi.unstubAllGlobals()
  })
})

describe('post-processing structure (as the old page produced)', () => {
  const c = document.createElement('div')
  c.className = 'md'
  insertBlocks(c, render(FEATURES_MD, true))

  it('alerts become .markdown-alert with a title; plain quotes stay blockquotes', () => {
    const notes = c.querySelectorAll('.markdown-alert.markdown-alert-note')
    expect(notes).toHaveLength(1)
    expect(notes[0]!.firstElementChild!.className).toBe('markdown-alert-title')
    expect(notes[0]!.firstElementChild!.textContent).toBe('Note')
    expect(notes[0]!.querySelector('p:not(.markdown-alert-title)')!.textContent).toBe('A note alert.')
    expect(c.querySelector('.markdown-alert-warning .markdown-alert-title')!.textContent).toBe('Warning')
    expect(c.querySelectorAll('blockquote')).toHaveLength(1)
  })

  it('demotes headings: h1 -> h4, h2 -> h5, #### -> h6.h-deep', () => {
    expect(c.querySelector('h4')!.textContent).toContain('Title')
    expect(c.querySelectorAll('h5')).toHaveLength(2)
    expect(c.querySelector('h6 .h-deep')).not.toBeNull()
  })

  it('anchors: slug ids, # link, deduped; h5/h6 get none', () => {
    const h4 = c.querySelector('h4')!
    expect(h4.id).toBe('title')
    const a = h4.querySelector('a.anchor-link')!
    expect(a.getAttribute('href')).toBe('#title')
    expect(a.textContent).toBe('#')
    expect(c.querySelector('h5')!.id).toBe('')
  })

  it('external links open in a new tab, local ones do not', () => {
    const ext = c.querySelector<HTMLAnchorElement>('a[href^="http"]')!
    expect(ext.target).toBe('_blank')
    expect(ext.rel).toBe('noopener noreferrer')
    expect(c.querySelector<HTMLAnchorElement>('a[href="#top"]')!.target).toBe('')
  })

  it('code: .code-wrap > pre + .code-lang + .copy-btn, no badge without a language', () => {
    const wraps = c.querySelectorAll('.code-wrap')
    expect(wraps).toHaveLength(2)
    const ts = wraps[0]!
    expect(Array.from(ts.children).map(e => e.tagName + '.' + e.className)).toEqual([
      'PRE.',
      'SPAN.code-lang',
      'BUTTON.copy-btn',
    ])
    expect(ts.querySelector('.code-lang')!.textContent).toBe('ts')
    expect(ts.querySelector('code')!.className).toBe('language-ts hljs')
    expect(wraps[1]!.querySelector('.code-lang')).toBeNull()
  })

  it('copy button copies the code and shows a check icon, then reverts', async () => {
    vi.useFakeTimers()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const btn = c.querySelector<HTMLButtonElement>('.code-wrap .copy-btn')!
    const before = btn.innerHTML
    btn.click()
    await vi.advanceTimersByTimeAsync(0)
    expect(writeText).toHaveBeenCalledWith('const a: number = 1\n')
    expect(btn.classList.contains('copied')).toBe(true)
    expect(btn.innerHTML).toContain('M20 6 9 17l-5-5')
    await vi.advanceTimersByTimeAsync(1600)
    expect(btn.classList.contains('copied')).toBe(false)
    expect(btn.innerHTML).toBe(before)
    vi.useRealTimers()
  })

  it('mermaid is a placeholder with the source, titled by the closest heading, not highlighted', () => {
    const m = c.querySelector<HTMLElement>('.mermaid-block')!
    expect(m.dataset.source).toBe('graph TD; A-->B\n'.trimEnd())
    expect(m.dataset.title).toBe('Section')
    expect(m.closest('.code-wrap')).toBeNull()
  })

  it('tables render', () => {
    expect(c.querySelector('table th')!.textContent).toBe('a')
  })

  it('duplicate heading text gets deduped ids, kept after a re-diff', () => {
    const d = document.createElement('div')
    const md = '#### Same\n\n#### Same\n\n#### Same'
    insertBlocks(d, render(md))
    expect(Array.from(d.querySelectorAll('h4')).map(h => h.id)).toEqual(['same', 'same-1', 'same-2'])
    insertBlocks(d, render(md + '\n\nmore'))
    expect(Array.from(d.querySelectorAll('h4')).map(h => h.id)).toEqual(['same', 'same-1', 'same-2'])
    expect(d.querySelectorAll('.anchor-link')).toHaveLength(3)
  })
})
