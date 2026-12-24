// @vitest-environment jsdom
// A passage's place and finding it again (D8, D11), over the page's own markup.
import { afterEach, describe as group, expect, it } from 'vitest'
import { insertBlocks } from '../../render/md'
import { renderBlocks } from '../../worker/blocks'
import { renderDiff } from '../review/DiffBody'
import { describe, dropBuffers, bufferOf, findSpan, partShown } from './anchor'

afterEach(() => { dropBuffers(); document.body.replaceChildren() })

async function turn(md: string, n = 3): Promise<HTMLElement> {
  const root = document.createElement('main')
  root.innerHTML = `<section class="turn" data-n="${n}" data-ready="true"><div class="assistant-msg"><div class="md"></div></div></section>`
  insertBlocks(root.querySelector('.md')!, await renderBlocks(md, { demote: false }))
  document.body.appendChild(root)
  return root
}

/** the span of the `nth` occurrence of `text` within one line */
function span(root: Element, text: string, nth = 0) {
  const view = bufferOf(root).view()
  let k = nth
  for (let line = 0; line < view.count; line++) {
    for (let col = view.text(line).indexOf(text); col >= 0; col = view.text(line).indexOf(text, col + 1)) {
      if (!k--) return { view, from: { line, col }, to: { line, col: col + text.length } }
    }
  }
  throw new Error(`no ${text}`)
}

group('a passage', () => {
  it('has its turn and part, and is found again when blocks are replaced and added above', async () => {
    const root = await turn('First paragraph.\n\nSay it again. Say it again.')
    const made = describe(span(root, 'it again', 1), 'conversation', {})!
    expect(made.place).toEqual({ kind: 'conversation', turn: 3, part: 'reply' })
    expect(made.quote).toBe('it again')
    insertBlocks(root.querySelector('.md')!, await renderBlocks('New on top.\n\nFirst paragraph.\n\nSay it again. Say it again.', { demote: false }))
    const found = findSpan(bufferOf(root), made.anchor, made.quote)!
    // the second of the two, as before
    expect(found.from).toEqual({ line: 2, col: 'Say it again. Say '.length })
  })

  it('across two paragraphs is found by its text, and not once that text has changed', async () => {
    const root = await turn('one two\n\nthree four')
    const view = bufferOf(root).view()
    const made = describe({ view, from: { line: 0, col: 4 }, to: { line: 1, col: 5 } }, 'conversation', {})!
    expect(made.quote).toBe('two\n\nthree')
    expect(findSpan(bufferOf(root), { ...made.anchor, from: { ...made.anchor.from, line: 9, before: 'x', after: 'y' } }, made.quote)).not.toBeNull()
    insertBlocks(root.querySelector('.md')!, await renderBlocks('one two\n\nthirty four', { demote: false }))
    expect(findSpan(bufferOf(root), made.anchor, made.quote)).toBeNull()
    expect(partShown(root, made.anchor)).toBe(true)
    root.querySelector('section')!.setAttribute('data-ready', 'false')
    expect(partShown(root, made.anchor)).toBe(false)
  })

  it('in a closed tool call is not called changed', async () => {
    const root = await turn('x')
    root.querySelector('section')!.insertAdjacentHTML('beforeend', '<details class="tool-group" open><summary>1 tool call</summary><details class="tool-call" data-call="b1" open><summary><b>Bash</b> ls</summary><pre><code>out here</code></pre></details></details>')
    const made = describe(span(root, 'out here'), 'conversation', {})!
    expect(made.place).toEqual({ kind: 'conversation', turn: 3, part: 'tool', tool: 'Bash' })
    expect(made.anchor.opens).toEqual(['g:b1', 'c:b1'])
    expect(partShown(root, made.anchor)).toBe(true)
    root.querySelector<HTMLDetailsElement>('.tool-group')!.open = false
    expect(findSpan(bufferOf(root), made.anchor, made.quote)).toBeNull()
    expect(partShown(root, made.anchor)).toBe(false)
  })

  it('keeps the text it was shown as when the quote sent is another', async () => {
    const root = await turn('a short…')
    const made = describe(span(root, 'short…'), 'conversation', {})!
    expect(findSpan(bufferOf(root), { ...made.anchor, seen: made.quote }, 'the whole command')).not.toBeNull()
  })

  it('on a diff has the lines of the side it was read on', async () => {
    const { openReview } = await import('../review/state')
    openReview({ scope: 't:2' })
    const root = document.createElement('div')
    root.innerHTML = '<div class="rv-files"><section class="rv-file" data-path="/ws/src/a.ts"><div class="diff-body"></div></section></div>'
    document.body.appendChild(root)
    renderDiff(root.querySelector('.diff-body')!, { hunks: [{ oldStart: 4, oldLines: 3, newStart: 4, newLines: 3, lines: [' keep', '-gone one', '+new one', ' tail'] }], located: true, path: 'a.ts', mode: 'unified', expandable: false, rows: 100 })
    await new Promise(r => setTimeout(r, 100))
    const ctx = { workspace: '/ws' }
    expect(describe(span(root, 'gone one'), 'review', ctx)!.place).toEqual({ kind: 'diff', path: 'src/a.ts', scope: 'turn 2', side: 'old', lines: [5, 5] })
    const view = bufferOf(root).view()
    expect(describe({ view, from: { line: 0, col: 0 }, to: { line: 3, col: 4 } }, 'review', ctx)!.place).toMatchObject({ side: 'new', lines: [4, 6] })
  })
})
