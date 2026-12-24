// @vitest-environment jsdom
// The text model over the page's own DOM (D3): a turn rendered by the Markdown worker's code and inserted as the page does, the
// tool calls' markup, and diffs built by renderDiff.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { insertBlocks } from '../../render/md'
import { renderBlocks } from '../../worker/blocks'
import { renderDiff, type DiffMode } from '../review/DiffBody'
import { createBuffer, type Buffer, type TextView } from './buffer'
import { textOf } from './text'

const open: Buffer[] = []
afterEach(() => { for (const b of open.splice(0)) b.dispose(); document.body.replaceChildren() })

function page(html: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.appendChild(root)
  return root
}
const buffer = (root: Element, opts?: Parameters<typeof createBuffer>[1]) => { const b = createBuffer(root, opts); open.push(b); return b }
const texts = (v: TextView) => Array.from({ length: v.count }, (_, i) => v.text(i))

/** every character of a line maps to the DOM and back */
function roundTrip(v: TextView) {
  for (let line = 0; line < v.count; line++) {
    const t = v.text(line)
    for (let col = 0; col < t.length; col++) {
      if (t[col] === '\t') continue
      const p = v.at({ line, col })
      expect([line, col, v.posOf(p.node, p.offset)]).toEqual([line, col, { line, col }])
      const got = v.range({ line, col }, { line, col: col + 1 }).toString()
      if (t[col] !== ' ' && t[col] !== '\n') expect(got).toBe(t[col])
    }
  }
}

const MD = `# Title

Some *bold* prose
over two source lines.

- one
  - nested **deep**
- two

> [!NOTE]
> Careful.

| a | b |
|---|---|
| 1 |   |

\`\`\`ts
const x = 1

  return "y" // <tag>
\`\`\`

a<br>b`

function turn(md = MD): HTMLElement {
  const root = page(`<section class="turn" data-n="3">
    <div class="sticky-prompt"><span class="sp-n">3</span><span class="sp-text">do it</span></div>
    <div class="user-prompt"><div class="prompt-body"><div class="prompt-text">do   it
now</div></div><button class="prompt-more">Read more</button></div>
    <div class="turn-items"><div class="assistant-msg"><div class="md"></div></div></div>
  </section>`)
  insertBlocks(root.querySelector('.md')!, renderBlocks(md, { demote: true }))
  return root
}

describe('a rendered turn', () => {
  it('reads blocks, items, rows and source lines, and nothing else', () => {
    const root = turn()
    const v = buffer(root).view()
    expect(texts(v)).toEqual([
      'do   it\nnow', 'Title', 'Some bold prose over two source lines.', 'one', 'nested deep', 'two', 'Note', 'Careful.', 'a\tb', '1\t',
      'const x = 1', '', '  return "y" // <tag>', 'a\nb',
    ])
    expect(v.line(3).kind).toBe('li')
    expect(v.line(8).kind).toBe('row')
    expect(v.line(10).kind).toBe('code')
    expect(v.container(0)).toBe('t:3')
    // a change of block is a paragraph boundary; inside a list, a table or code it is not
    expect(Array.from({ length: v.count }, (_, i) => +v.blankBetween(i))).toEqual([1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1])
    expect(v.group(10)).toBe(v.group(12))
    roundTrip(v)
    // the highlighted line is many spans
    expect(root.querySelectorAll('pre code span').length).toBeGreaterThan(2)
    // an empty source line has a position
    const empty = v.at({ line: 11, col: 0 })
    expect(v.posOf(empty.node, empty.offset)).toEqual({ line: 11, col: 0 })
  })

  it('copies code by newlines, items by one newline and prose by a blank line (D6)', () => {
    const v = buffer(turn()).view()
    const all = (a: number, b: number) => textOf(v, { line: a, col: 0 }, { line: b, col: v.text(b).length })
    expect(all(2, 5)).toBe('Some bold prose over two source lines.\n\none\nnested deep\ntwo')
    expect(all(8, 9)).toBe('a\tb\n1\t')
    expect(all(10, 12)).toBe('const x = 1\n\n  return "y" // <tag>')
    expect(all(9, 10)).toBe('1\t\n\nconst x = 1')
    expect(textOf(v, { line: 2, col: 5 }, { line: 2, col: 9 })).toBe('bold')
  })

  it('takes whitespace and element boundaries to the nearest character', () => {
    const root = turn('alpha   beta\n\ngamma')
    const v = buffer(root).view()
    const ps = root.querySelectorAll('.md p')
    const t = ps[0]!.firstChild!
    expect(v.posOf(t, 7)).toEqual({ line: 1, col: 6 })
    expect(v.posOf(t, 7, 'end')).toEqual({ line: 1, col: 6 })
    expect(v.posOf(ps[1]!, 0)).toEqual({ line: 2, col: 0 })
    expect(v.posOf(ps[0]!, 1, 'end')).toEqual({ line: 1, col: 10 })
    // the sticky bar is skipped: a point in it is before the first line
    expect(v.posOf(root.querySelector('.sp-text')!.firstChild!, 2)).toEqual({ line: 0, col: 0 })
  })

  it('rebuilds only what changed, and hands back the same view otherwise', async () => {
    const root = turn('one')
    const other = turn('other')
    const holder = page('')
    holder.append(root.firstElementChild!, other.firstElementChild!)
    const b = buffer(holder)
    const v = b.view()
    expect(b.view()).toBe(v)
    const kept = v.line(v.count - 1)
    insertBlocks(holder.querySelector('.md')!, renderBlocks('one\n\ngrew', { demote: true }))
    // read at once, before the observer's callback
    expect(texts(b.view())).toContain('grew')
    expect(b.view().line(b.view().count - 1)).toBe(kept)
    holder.querySelector('.md p')!.firstChild!.textContent = 'uno'
    await Promise.resolve()
    expect(texts(b.view())).toContain('uno')
  })

  it('ignores cursor mode\'s own layer', () => {
    const root = turn('one')
    const b = buffer(root)
    const v = b.view()
    const box = document.createElement('div')
    box.className = 'cursor-layer'
    box.textContent = 'x'
    root.querySelector('.md')!.appendChild(box)
    expect(b.view()).toBe(v)
  })

  it('leaves out what is below a collapsed prompt\'s cut', () => {
    const root = turn('')
    root.querySelector('.prompt-text')!.textContent = 'shown and hidden'
    root.querySelector('.user-prompt')!.classList.add('collapsed')
    const hidden = vi.fn((n: Text, offset: number) => !!n.parentElement?.closest('.collapsed') && offset >= 6)
    expect(texts(buffer(root, { isHidden: hidden }).view())).toEqual(['shown '])
    // the default needs geometry: without it everything reads
    expect(texts(buffer(root).view())).toEqual(['shown and hidden'])
  })
})

const call = (open: boolean) => `<details class="tool-group"${open ? ' open' : ''}>
  <summary><span class="tg-count">1 tool call</span>: Bash<span class="call-counts"><span class="add">+1</span></span></summary>
  <div class="tool-calls"><details class="tool-call"${open ? ' open' : ''}>
    <summary><b>Bash</b> <span class="call-label"> ls -la</span> <span class="call-status">running</span></summary>
    <div class="call-body"><div class="call-part"><div class="call-part-title">Input</div><div class="md"><div class="md-block"><div class="code-wrap"><pre><code>{"command":"ls -la"}
</code></pre><span class="code-lang">json</span><button class="copy-btn">c</button></div></div></div></div></div>
  </details></div></details>`

describe('tool calls', () => {
  it('a closed group is its one line', () => {
    expect(texts(buffer(page(call(false))).view())).toEqual(['1 tool call: Bash'])
  })
  it('an open call adds its line and its input, without titles, badges or buttons; closing it drops them', async () => {
    const root = page(call(true))
    const b = buffer(root)
    const v = b.view()
    expect(texts(v)).toEqual(['1 tool call: Bash', 'Bash ls -la', '{"command":"ls -la"}'])
    expect(v.line(1).kind).toBe('call')
    roundTrip(v)
    root.querySelector<HTMLDetailsElement>('.tool-call')!.open = false
    await Promise.resolve()
    expect(texts(b.view())).toEqual(['1 tool call: Bash', 'Bash ls -la'])
  })
})

function diff(mode: DiffMode): HTMLElement {
  const root = page('<section class="rv-file" data-path="a.ts"><div class="rv-fhead"><span>a.ts</span></div><div class="diff-body"></div></section>')
  renderDiff(root.querySelector('.diff-body')!, {
    hunks: [{ oldStart: 1, oldLines: 4, newStart: 1, newLines: 4, lines: [' keep', '-old one', '-old two', '+new one', ' ', ' end'] }],
    located: true, path: 'a.zz', mode, expandable: false, rows: 100,
  })
  return root
}

describe('diffs', () => {
  it('a unified diff is its code cells: no numbers, signs, spoken words or headers', async () => {
    const root = diff('unified')
    await vi.waitFor(() => expect(root.querySelectorAll('.dt')).toHaveLength(6))
    const v = buffer(root).view()
    expect(texts(v)).toEqual(['keep', 'old one', 'old two', 'new one', '', 'end'])
    expect(v.container(0)).toBe('f:a.ts')
    expect(textOf(v, { line: 1, col: 0 }, { line: 3, col: 7 })).toBe('old one\nold two\nnew one')
    roundTrip(v)
  })
  it('each side of a split diff is its own sequence', async () => {
    const root = diff('split')
    await vi.waitFor(() => expect(root.querySelectorAll('.dt').length).toBeGreaterThan(6))
    const b = buffer(root)
    expect(texts(b.view('l'))).toEqual(['keep', 'old one', 'old two', '', 'end'])
    expect(texts(b.view('r'))).toEqual(['keep', 'new one', '', 'end'])
    expect(texts(b.view())).toEqual(texts(b.view('r')))
    const cell = root.querySelector('.dl-l .dt')!
    expect(b.sideOf(cell.firstChild!)).toBe('l')
    expect(b.sideOf(root)).toBeUndefined()
    expect(b.view('l').group(0)).toBe(b.view('l').group(1))
    expect(b.view('l').group(0)).not.toBe(b.view('r').group(0))
    expect(textOf(b.view('r'), { line: 0, col: 0 }, { line: 1, col: 7 })).toBe('keep\nnew one')
    roundTrip(b.view('l'))
    roundTrip(b.view('r'))
  })
})
