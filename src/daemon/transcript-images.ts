// The images of terminal prompts, read from the session's own Claude Code transcript (terminal-prompt-images D1-D4). No HTTP, no store.
// The format is not a documented API: any unexpected shape skips the row, and a file that cannot be read gives no rows.
import { createReadStream } from 'node:fs'
import { open, readdir, realpath, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, isAbsolute, join } from 'node:path'
import { clean, oneLine } from './turns.ts'

export const defaultProjectsDir = () => join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects')

/** Whether `file` may be read as the session's transcript (D2): absolute, named `<sid>.jsonl`, and really a regular file of that name. */
export async function isTranscript(file: string, sid: string): Promise<boolean> {
  const name = `${sid}.jsonl`
  if (!isAbsolute(file) || basename(file) !== name) return false
  try {
    const real = await realpath(file)
    return basename(real) === name && (await stat(real)).isFile()
  } catch { return false }
}

/** The session's transcript: the reported path while it passes the check, else `<projectsDir>/<any>/<sid>.jsonl`. No root: no search. */
export async function locateTranscript(sid: string, reported: string | undefined, projectsDir: string | undefined): Promise<string | undefined> {
  if (reported && await isTranscript(reported, sid)) return reported
  if (!projectsDir) return undefined
  for (const d of await readdir(projectsDir).catch(() => [] as string[])) {
    const file = join(projectsDir, d, `${sid}.jsonl`)
    if (await isTranscript(file, sid)) return file
  }
  return undefined
}

/** Where an image block's bytes are: the row's place in the file, not the bytes (a long session holds many). */
export interface ImageRef { at: number; len: number; block: number; /** the N of its `[Image #N]` */ mark?: number }

/** A main-conversation prompt row with its companions' images (D3). */
export interface PromptRow {
  /** as the turn's prompt: the row's text blocks joined, then cleaned */
  text: string
  /** the other join, when there are several text blocks: the engine does not say which separator `SessionMessage.text` uses */
  alt?: string
  images: ImageRef[]
  /** a row that is neither this prompt's companion nor metadata follows: no more images will come */
  settled: boolean
}

const USER = Buffer.from('"type":"user"')
const ASSISTANT = Buffer.from('"type":"assistant"')
const TOOL_RESULT = Buffer.from('"type":"tool_result"')
const MARKER = /\[Image #(\d+)\]/g

/** The complete lines of a file with their byte offsets; a last line with no newline is included (it may be half written). */
async function* lines(file: string): AsyncGenerator<{ at: number; line: Buffer }> {
  let parts: Buffer[] = []
  let at = 0
  for await (const chunk of createReadStream(file) as AsyncIterable<Buffer>) {
    let from = 0
    for (let nl = chunk.indexOf(10); nl >= 0; nl = chunk.indexOf(10, from)) {
      parts.push(chunk.subarray(from, nl))
      const line = parts.length === 1 ? parts[0]! : Buffer.concat(parts)
      yield { at, line }
      at += line.length + 1
      parts = []
      from = nl + 1
    }
    if (from < chunk.length) parts.push(chunk.subarray(from))
  }
  if (parts.length) yield { at, line: Buffer.concat(parts) }
}

const parse = (line: Buffer): any => { try { return JSON.parse(line.toString('utf8')) } catch { return undefined } }

interface Found { row: PromptRow; promptId: unknown }

/** The images of one row's content, numbered by its `imagePasteIds` when there is one per image (D3). */
function imagesOf(content: unknown[], ids: unknown, at: number, len: number): ImageRef[] {
  const blocks = content.flatMap((b: any, i) => (b?.type === 'image' && b.source?.type === 'base64' && typeof b.source.data === 'string' ? [i] : []))
  const numbered = Array.isArray(ids) && ids.length === blocks.length && ids.every(x => Number.isInteger(x))
  return blocks.map((block, i) => ({ at, len, block, ...(numbered ? { mark: (ids as number[])[i]! } : {}) }))
}

/** Without paste ids the distinct markers of the text number the images, only when there are as many of them; else no image gets a number. */
function number(row: PromptRow) {
  if (!row.images.length || row.images.every(i => i.mark !== undefined)) return
  const marks = [...new Set([...row.text.matchAll(MARKER)].map(m => Number(m[1])))]
  row.images = row.images.map(({ mark: _, ...i }, k) => (marks.length === row.images.length ? { ...i, mark: marks[k]! } : i))
}

/** Every main-conversation prompt of the transcript, in file order. `log` gets one line, without the path, when it cannot be read. */
export async function readPrompts(file: string, log: (line: string) => void = () => {}): Promise<PromptRow[]> {
  const found: Found[] = []
  let cur: Found | undefined // the last prompt while nothing has followed it
  const settle = () => { if (cur) cur.row.settled = true; cur = undefined }
  try {
    for await (const { at, line } of lines(file)) {
      if (!line.includes(USER)) {
        if (cur && line.includes(ASSISTANT)) { const r = parse(line); if (r?.type === 'assistant' && !r.isSidechain) settle() }
        continue
      }
      if (line.includes(TOOL_RESULT)) continue
      const r = parse(line)
      if (r?.type !== 'user' || r.isSidechain) continue
      const c = r.message?.content
      const blocks: any[] = Array.isArray(c) ? c : []
      if (r.isMeta) {
        // a slash command's images come in a companion row; a later meta row of the same prompt id (a tool's pages) is after a reply
        if (cur && r.promptId !== undefined && r.promptId === cur.promptId && !r.sourceToolUseID) cur.row.images.push(...imagesOf(blocks, r.imagePasteIds, at, line.length))
        continue
      }
      const texts: string[] = typeof c === 'string' ? [c] : blocks.flatMap(b => (b?.type === 'text' && typeof b.text === 'string' ? [b.text] : []))
      const text = clean(texts.join('\n'))
      settle()
      if (!text) continue
      const alt = texts.length > 1 ? clean(texts.join('')) : text
      cur = { row: { text, ...(alt !== text ? { alt } : {}), images: imagesOf(blocks, r.imagePasteIds, at, line.length), settled: false }, promptId: r.promptId }
      found.push(cur)
    }
  } catch (e) {
    log(`transcript read failed: ${(e as NodeJS.ErrnoException).code ?? 'error'}`)
    return []
  }
  for (const f of found) number(f.row)
  return found.map(f => f.row)
}

/** The bytes of a found image; undefined when the file no longer holds it there. */
export async function readImage(file: string, ref: ImageRef): Promise<Buffer | undefined> {
  const fh = await open(file, 'r').catch(() => undefined)
  if (!fh) return undefined
  try {
    const buf = Buffer.alloc(ref.len)
    const { bytesRead } = await fh.read(buf, 0, ref.len, ref.at)
    const data = bytesRead === ref.len ? parse(buf)?.message?.content?.[ref.block]?.source?.data : undefined
    return typeof data === 'string' ? Buffer.from(data, 'base64') : undefined
  } finally { await fh.close() }
}

/** The stored index line of a text: the cheap first filter of the match (D4). */
export const indexLine = (text: string) => oneLine(text, 400)

/**
 * Which row is which turn's (D4): equal cleaned text, paired from the end (compaction drops old turns, and a rewound attempt comes
 * before the one that replaced it). `turns` are in order and hold every turn of the texts in question. A text with fewer rows than
 * turns is left unpaired: the newest row is probably not written yet, and pairing from the end would give its turn an older image.
 */
export function matchRows(turns: readonly { n: number; prompt: string }[], rows: readonly PromptRow[]): Map<number, PromptRow> {
  const byText = new Map<string, number[]>()
  for (const t of turns) if (t.prompt) byText.set(t.prompt, [...(byText.get(t.prompt) ?? []), t.n])
  const out = new Map<number, PromptRow>()
  for (const [text, ns] of byText) {
    const same = rows.filter(r => r.text === text || r.alt === text)
    if (same.length < ns.length) continue
    ns.forEach((n, i) => out.set(n, same[same.length - ns.length + i]!))
  }
  return out
}
