import { describe, expect, it } from 'vitest'
import { chunkCodeHtml, blockKeys, demoteHeadings, hashSource, renderBlocks, LruCache } from './blocks'

const md = (parts: string[]) => parts.join('\n\n')

describe('block keys', () => {
  it('are stable across calls', () => {
    const src = md(['# T', 'para one', '```js\nlet a = 1\n```'])
    const a = renderBlocks(src, { demote: false }).map(b => b.key)
    const b = renderBlocks(src, { demote: false }).map(b => b.key)
    expect(a).toEqual(b)
    expect(a).toHaveLength(3)
  })

  it('change only for the changed block', () => {
    const a = renderBlocks(md(['one', 'two', 'three']), { demote: false })
    const b = renderBlocks(md(['one', 'two changed', 'three']), { demote: false })
    expect(b[0]!.key).toBe(a[0]!.key)
    expect(b[1]!.key).not.toBe(a[1]!.key)
    expect(b[2]!.key).toBe(a[2]!.key)
  })

  it('stay put when a block is appended (live tail)', () => {
    const a = renderBlocks('para\n\nlast line', { demote: false })
    const b = renderBlocks('para\n\nlast line grew\n\nnew block', { demote: false })
    expect(b[0]!.key).toBe(a[0]!.key)
  })

  it('disambiguate identical blocks by occurrence', () => {
    const keys = blockKeys(['x', 'y', 'x', 'x'])
    expect(new Set(keys).size).toBe(4)
    expect(keys[0]).toBe(hashSource('x'))
    const blocks = renderBlocks(md(['same', 'same']), { demote: false })
    expect(blocks[0]!.key).not.toBe(blocks[1]!.key)
    expect(blocks[0]!.html).toBe(blocks[1]!.html)
  })

  it('hash is a 53-bit-safe base36 string', () => {
    const h = hashSource('hello world')
    expect(h).toMatch(/^[0-9a-z]+$/)
    expect(parseInt(h, 36)).toBeLessThanOrEqual(Number.MAX_SAFE_INTEGER)
    expect(hashSource('a')).not.toBe(hashSource('b'))
  })
})

describe('rendering', () => {
  it('classifies kinds', () => {
    const kinds = renderBlocks(
      md(['# h', 'p', '```ts\nx\n```', '```mermaid\ngraph TD;A-->B\n```', '| a |\n|---|\n| 1 |', '- l', '> q', '---', '<div>x</div>']),
      { demote: false },
    ).map(b => b.kind)
    expect(kinds).toEqual(['heading', 'text', 'code', 'mermaid', 'table', 'list', 'quote', 'hr', 'html'])
  })

  it('highlights known languages, never mermaid, and escapes the mermaid source', () => {
    const [code, mer] = renderBlocks('```ts\nconst a = 1\n```\n\n```mermaid\nA["<b>"]-->B\n```', { demote: false })
    expect(code!.html).toContain('class="language-ts hljs"')
    expect(code!.html).toContain('hljs-keyword')
    expect(mer!.html).toBe('<div class="mermaid-block" data-source="A[&quot;&lt;b&gt;&quot;]--&gt;B"></div>\n')
  })

  it('auto-detects only with relevance > 5 and no language', () => {
    const [plain] = renderBlocks('```\njust some words here\n```', { demote: false })
    expect(plain!.html).toBe('<pre><code>just some words here\n</code></pre>\n')
    const [unknown] = renderBlocks('```nosuchlang\n<b>\n```', { demote: false })
    expect(unknown!.html).toContain('&lt;b&gt;')
    expect(unknown!.html).toContain('language-nosuchlang')
  })

  it('demotes headings below the turn level, skipping fences, with h-deep past h6', () => {
    expect(demoteHeadings('# a\n```\n# not\n```\n#### d\n## b')).toBe(
      '#### a\n```\n# not\n```\n###### <span class="h-deep"></span>d\n##### b',
    )
    const blocks = renderBlocks('# a\n\n#### d', { demote: true })
    expect(blocks[0]!.html).toMatch(/^<h4>a<\/h4>/)
    expect(blocks[1]!.html).toContain('<h6><span class="h-deep"></span>')
  })

  it('caches by content across requests', () => {
    const cache = new LruCache()
    const a = renderBlocks('hello\n\nworld', { demote: false }, cache)
    expect(cache.count).toBe(2)
    const b = renderBlocks('hello\n\nworld\n\nmore', { demote: false }, cache)
    expect(b.slice(0, 2)).toEqual(a)
    expect(cache.count).toBe(3)
  })

  it('LRU is bounded', () => {
    const cache = new LruCache(1e9, 3)
    for (let i = 0; i < 10; i++) renderBlocks(`block ${i}`, { demote: false }, cache)
    expect(cache.count).toBe(3)
  })
})

describe('long code blocks', () => {
  it('chunks into balanced fragments whose text equals the whole', () => {
    const code = Array.from({ length: 400 }, (_, i) => `const v${i} = "s" // c${i}`).join('\n')
    const [b] = renderBlocks('```js\n' + code + '\n```', { demote: false })
    expect(b!.more!.length).toBeGreaterThan(5)
    const parts = [b!.html.replace(/^<pre><code[^>]*>/, '').replace(/<\/code><\/pre>\n$/, ''), ...b!.more!]
    for (const p of parts) {
      expect((p.match(/<span/g) ?? []).length).toBe((p.match(/<\/span>/g) ?? []).length)
    }
    const text = parts.join('').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"')
    expect(text).toBe(code + '\n')
  })

  it('reopens spans that cross a chunk boundary', () => {
    const html = '<span class="c">a\nb\nc\nd</span>\ne'
    expect(chunkCodeHtml(html, 2)).toEqual(['<span class="c">a\nb\n</span>', '<span class="c">c\nd</span>\n', 'e\n'])
  })

  it('short blocks are not chunked', () => {
    expect(renderBlocks('```js\nlet a\n```', { demote: false })[0]!.more).toBeUndefined()
  })
})
