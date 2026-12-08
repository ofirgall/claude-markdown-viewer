import { describe, expect, test } from 'vitest'
import { analyzeTurn, plain, scanFences } from './text'
import { buildTurn } from './turns'
import { asst, tool, user } from './test-fixtures'

describe('scanFences', () => {
  test('backtick, tilde and longer fences; mermaid apart; inner shorter fence stays body', () => {
    const md = ['text', '```js', 'a', '```', '~~~mermaid', 'graph TD', '~~~', '````md', '```', 'inner', '```', '````', 'tail'].join('\n')
    const { fences, outside } = scanFences(md)
    expect(fences.map(f => [f.lang, f.mermaid])).toEqual([['js', false], ['mermaid', true], ['md', false]])
    expect(fences[2]!.body).toBe('```\ninner\n```')
    expect(outside).toBe('text\ntail')
  })
  test('closing needs same char, enough length and no info; unclosed runs to the end', () => {
    expect(scanFences('```\na\n~~~\nb\n``` x\nc').fences).toHaveLength(1)
    expect(scanFences('```\na\n~~~\nb\n``` x\nc').fences[0]!.body).toBe('a\n~~~\nb\n``` x\nc')
  })
  test('fences in lists and quotes; backtick info with backtick is not a fence', () => {
    expect(scanFences('- ```js\n  x\n  ```').fences).toHaveLength(1)
    expect(scanFences('> ```mermaid\n> a\n> ```').fences[0]!.mermaid).toBe(true)
    expect(scanFences('```a`b\nx').fences).toHaveLength(0)
  })
})

describe('plain', () => {
  test('drops markup', () => {
    expect(plain('## Head\n**bold** [link](http://x) `code`\n> quote')).toBe('Head\nbold link code\nquote')
  })
})

describe('analyzeTurn', () => {
  test('counts and text per kind for a turn with code, mermaid and tools', () => {
    const { turn } = buildTurn(1, [
      user('why?\n```sh\nls\n```'),
      asst('Here **it** is:\n```ts\nconst a = 1\n```\n```mermaid\ngraph TD\nA-->B\n```\nand\n```py\nx\n```', tool('t', 'Bash', { command: 'echo secret' }, 'secret out')),
      asst('last'),
    ])
    const { counts, text } = analyzeTurn(turn)
    expect(counts).toEqual({ code: 3, diagrams: 1 })
    expect(text.prompts).toBe('why?')
    expect(text.responses).toEqual([{ item: 0, text: 'Here it is:\nand' }, { item: 2, text: 'last' }])
    expect(text.code).toEqual([{ item: -1, text: 'ls' }, { item: 0, text: 'const a = 1' }, { item: 0, text: 'x' }])
    expect(text.diagrams).toEqual([{ item: 0, text: 'graph TD\nA-->B' }])
    expect(JSON.stringify(text)).not.toContain('secret')
  })
})
