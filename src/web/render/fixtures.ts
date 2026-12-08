// Fixture Markdown for tests and the dev harness.
export const FEATURES_MD = `# Title

## Section

Some text with an [external](https://example.com/x) link and a [local](#top) one.

> [!NOTE]
> A note alert.

> [!WARNING]
> Careful.

> Just a quote.

## Section

\`\`\`ts
const a: number = 1
\`\`\`

\`\`\`
plain fence without language
\`\`\`

\`\`\`mermaid
graph TD; A-->B
\`\`\`

| a | b |
|---|---|
| 1 | 2 |

#### Deep
`

export function bigFixture(codeBlocks = 5, lines = 2000): string {
  const parts: string[] = ['# Large turn', '']
  for (let b = 0; b < codeBlocks; b++) {
    parts.push(`Paragraph before block ${b}, with **bold** and \`inline\`.`, '', '```ts')
    for (let i = 0; i < lines; i++) {
      parts.push(`export function fn${b}_${i}(x: number, y: string): Promise<Record<string, number>> { return Promise.resolve({ [y]: x * ${i} + ${b} }) } // line ${i}`)
    }
    parts.push('```', '')
  }
  return parts.join('\n')
}
