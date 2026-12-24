// Notes go out with a send (cursor-copy-annotate 5.5), against the real daemon with a stand-in agent. There is no UI to
// add notes yet, so they are seeded as the page keeps them: sessionStorage `mdp:notes:<session>` holds a JSON array of
// { id, place, quote, text, at }, `place` being data (notes/state.ts `Place`).
import { test, expect, type Page } from './test'
import { makeDirs, rmDirs, startDaemon, type DaemonHandle, type Dirs } from './daemon'
import { META, Pusher, asst, user } from './fixtures'
import { editorClient, stubPlugin, type EditorClient, type StubPlugin } from './plugin'
import { createBridgeStub, type BridgeStub } from './bridge-stub'
import * as fx from '../src/daemon/attachment-fixtures'

let dirs: Dirs
let d: DaemonHandle
let stub: BridgeStub
let plugin: StubPlugin
let editor: EditorClient
const SESSION = 'notes-1'
const KEY = `mdp:notes:${SESSION}`
test.use({ viewport: { width: 1280, height: 800 } })

test.beforeEach(async () => {
  dirs = makeDirs()
  stub = await createBridgeStub({ dir: dirs.bridgeDir })
  d = await startDaemon(dirs)
})
test.afterEach(async () => {
  await d.kill()
  await stub.dispose()
  rmDirs(dirs)
})

const NOTES = [
  { id: 'n1', at: 1, place: { kind: 'conversation', turn: 1, part: 'reply' }, quote: 'lorem ipsum\n\ndolor', text: 'Shorter, please.' },
  { id: 'n2', at: 2, place: { kind: 'diff', path: 'src/a.ts', lines: [40, 44], side: 'new', scope: 'working tree' }, quote: 'const x = 1', text: 'Name it.' },
]
const BLOCK = 'Notes:\n\n1. Turn 1, reply\n> lorem ipsum\n> \n> dolor\nShorter, please.\n\n2. src/a.ts, lines 40-44, new side (working tree)\n> const x = 1\nName it.'

async function start(page: Page, notes: object[] = NOTES) {
  await new Pusher(d, SESSION).push([user('Prompt 1'), asst('lorem ipsum dolor sit amet')], { meta: META })
  plugin = stubPlugin(stub, SESSION, ['read', 'fill', 'submit', 'steer'])
  editor = editorClient(stub, SESSION)
  // once per tab, before the page's scripts: a reload must find what the page itself left
  await page.addInitScript(([key, value]) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    sessionStorage.setItem(key!, value!)
  }, [KEY, JSON.stringify(notes)])
  await page.goto(d.url(SESSION))
  await expect(page.getByTestId('composer-input')).toBeVisible()
}
const box = (page: Page) => page.getByTestId('composer-input')
const send = (page: Page) => page.getByTestId('composer-send')
const kept = (page: Page) => page.evaluate(k => (JSON.parse(sessionStorage.getItem(k) ?? '[]') as { id: string }[]).map(n => n.id), KEY)

test('a send carries the text and then the notes, which are gone afterwards, also after a reload', async ({ page }) => {
  await start(page)
  await box(page).fill('Please fix these')
  await send(page).click()
  await expect.poll(() => plugin.calls.map(c => c.args.text)).toEqual([`Please fix these\n\n${BLOCK}`])
  await expect(box(page)).toHaveValue('')
  await expect.poll(() => kept(page)).toEqual([])
  await expect(send(page)).toBeDisabled()
  // leaving the composer writes nothing of the notes
  await box(page).focus()
  await box(page).blur()
  await page.reload()
  const read = page.waitForResponse(r => r.url().endsWith('/draft') && r.request().method() === 'GET')
  await box(page).focus() // the draft is read at focus
  await read
  await expect(box(page)).toHaveValue('')
  await expect(send(page)).toBeDisabled()
  expect(editor.get().text).toBe('')
})

test('a steer carries the notes too', async ({ page }) => {
  await start(page)
  await box(page).fill('now')
  await page.getByTestId('composer-steer').click()
  await expect.poll(() => plugin.calls).toEqual([{ op: 'steer', args: { text: `now\n\n${BLOCK}` } }])
  await expect.poll(() => kept(page)).toEqual([])
})

test('a refused send keeps the text and the notes, shows the reason, and the draft holds the text only', async ({ page }) => {
  await start(page)
  plugin.failNext('not_applied', 'a dialog is open')
  await box(page).fill('Please fix these')
  await box(page).press('Control+Enter')
  await expect(page.getByTestId('composer-error')).toContainText('dialog')
  await expect(box(page)).toHaveValue('Please fix these')
  expect(await kept(page)).toEqual(['n1', 'n2'])
  await box(page).blur()
  await expect.poll(() => editor.get().text).toBe('Please fix these')
  await page.reload()
  await box(page).focus() // the draft is read at focus
  await expect(box(page)).toHaveValue('Please fix these')
  expect(await kept(page)).toEqual(['n1', 'n2'])
})

test('notes and no text: Send is enabled and sends the notes alone', async ({ page }) => {
  await start(page)
  await expect(send(page)).toBeEnabled()
  await expect(page.getByTestId('notes-wait')).toHaveCount(0)
  await send(page).click()
  await expect.poll(() => plugin.calls.map(c => c.args.text)).toEqual([BLOCK])
  await expect.poll(() => kept(page)).toEqual([])
  await expect(box(page)).toHaveValue('')
  expect(editor.get().text).toBe('')
})

test('a command goes as typed, says the notes wait, and leaves them', async ({ page }) => {
  await start(page)
  await box(page).fill('/compact')
  await expect(page.getByTestId('notes-wait')).toHaveText('A command is sent without your 2 notes, which wait for the next prompt')
  await box(page).press('Control+Enter')
  await expect.poll(() => plugin.calls.map(c => c.args.text)).toEqual(['/compact'])
  await expect(box(page)).toHaveValue('')
  await expect(page.getByTestId('notes-wait')).toHaveCount(0)
  expect(await kept(page)).toEqual(['n1', 'n2'])
  await expect(send(page)).toBeEnabled()
})

test('with an attachment: the text, the notes, then the attachment block', async ({ page }) => {
  await start(page)
  await page.getByTestId('attach-input').setInputFiles([{ name: 'spec.pdf', mimeType: 'application/pdf', buffer: fx.pdf() }])
  await expect(page.getByTestId('attach-chip')).toHaveAttribute('data-state', 'ready')
  await box(page).fill('See the file')
  await send(page).click()
  await expect.poll(() => plugin.calls.length).toBe(1)
  const sent = plugin.calls[0]!.args.text
  expect(sent.startsWith(`See the file\n\n${BLOCK}\n`)).toBe(true)
  expect(sent.slice(BLOCK.length)).toContain('spec.pdf')
  await expect(page.getByTestId('attach-chip')).toHaveCount(0)
  await expect.poll(() => kept(page)).toEqual([])
  await expect(box(page)).toHaveValue('')
})
