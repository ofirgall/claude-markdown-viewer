import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { COPY_MAX, deriveFiles, readEditedMarkdown } from './files'
import { buildTurn, splitTurns } from './turns'
import { asst, tool, user } from './test-fixtures'

test('edited files: Edit/Write/MultiEdit/NotebookEdit, non-error, turns and counts', () => {
  const msgs = [
    user('one'),
    asst('', tool('1', 'Edit', { file_path: '/a/README.md' }, 'ok'), tool('2', 'Edit', { file_path: '/a/README.md' }, 'ok'),
      tool('3', 'Write', { file_path: '/a/x.ts' }, 'bad', true), tool('4', 'Read', { file_path: '/a/r.ts' }, 'r')),
    user('two'),
    asst('', tool('5', 'MultiEdit', { file_path: '/a/README.md' }, 'ok'), tool('6', 'NotebookEdit', { notebook_path: '/a/n.ipynb' }, 'ok'),
      tool('7', 'Write', { file_path: '/a/doc.MDX' })),
  ]
  const turns = splitTurns(msgs).map((g, i) => ({ n: i + 1, editPaths: buildTurn(i + 1, g.messages).editPaths }))
  expect(deriveFiles(turns)).toEqual([
    { path: '/a/README.md', turns: [1, 2], edits: 3, isMarkdown: true },
    { path: '/a/n.ipynb', turns: [2], edits: 1, isMarkdown: false },
    { path: '/a/doc.MDX', turns: [2], edits: 1, isMarkdown: true },
  ])
})

test('readEditedMarkdown serves only edited, Markdown, small files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'mdp-files-'))
  const md = join(dir, 'a.md'), txt = join(dir, 'a.txt'), big = join(dir, 'big.md'), other = join(dir, 'other.md')
  await writeFile(md, '# hi')
  await writeFile(txt, 'x')
  await writeFile(other, 'secret')
  await writeFile(big, 'x'.repeat(COPY_MAX + 1))
  const files = [md, txt, big, join(dir, 'gone.md')].map(path => ({ path, turns: [1], edits: 1, isMarkdown: /\.md$/.test(path) }))
  expect(await readEditedMarkdown(files, md)).toBe('# hi')
  expect(await readEditedMarkdown(files, txt)).toBeUndefined()
  expect(await readEditedMarkdown(files, big)).toBeUndefined()
  expect(await readEditedMarkdown(files, join(dir, 'gone.md'))).toBeUndefined()
  expect(await readEditedMarkdown(files, other)).toBeUndefined() // not in the edited set
  expect(await readEditedMarkdown(files, join(dir, '..', 'x.md'))).toBeUndefined()
})
