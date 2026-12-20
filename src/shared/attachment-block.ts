// The attachment block (prompt-attachments D1, D9): what the daemon appends to a prompt that carries attachments, and the
// parser that recognizes it in a recorded prompt. Pure and dependency-free: the daemon, the tests and the mod's helpers use it.
//
//   <typed text>
//
//   <mdp-attachments>
//   The user attached these files to this message. Read each one with the Read tool before answering.
//   - "wiring.jpg" (image/jpeg, 1234567 bytes): /Users/u/.claude/markdown-preview/sessions/<sid>/attachments/<32 hex>.jpg
//   </mdp-attachments>
//
// An attachment-only prompt is the block alone. The size is exact bytes (not "1.2 MB") so a recorded prompt gives back
// the same size the upload answered.
import type { Attachment } from './model.ts'

export const BLOCK_OPEN = '<mdp-attachments>'
export const BLOCK_CLOSE = '</mdp-attachments>'
export const BLOCK_INSTRUCTION = 'The user attached these files to this message. Read each one with the Read tool before answering.'
export const MAX_NAME = 120

/** An attachment with the absolute path of its stored file: what `compose` needs. */
export type ComposeItem = Attachment & { path: string }

/**
 * An original file name made safe to show and to quote in the block: no path segments, no control characters or line
 * breaks, no quotes or angle brackets (so it cannot close the quote, the block or a line), at most 120 characters,
 * never empty. Idempotent.
 */
export function sanitizeName(raw: string): string {
  let s = String(raw ?? '')
  s = s.split(/[\\/]/).pop() ?? ''
  s = s
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, ' ')
    .replace(/"/g, "'")
    .replace(/</g, '‹')
    .replace(/>/g, '›')
    .replace(/\s+/g, ' ')
    .trim()
  s = [...s].slice(0, MAX_NAME).join('').trim()
  if (!s || /^\.+$/.test(s)) return 'file'
  return s
}

/** `a.jpg`, `a.jpg + 2 more`: the label of a prompt that has attachments and no text. */
export function attachmentLabel(atts: readonly { name: string }[]): string {
  if (!atts.length) return ''
  return atts.length === 1 ? atts[0]!.name : `${atts[0]!.name} + ${atts.length - 1} more`
}

/** The prompt text followed by the block. With no attachments the text is returned as it is. */
export function compose(text: string, attachments: readonly ComposeItem[]): string {
  if (!attachments.length) return text
  const lines = attachments.map(a => `- "${sanitizeName(a.name)}" (${a.mediaType}, ${a.size} bytes): ${a.path}`)
  const block = [BLOCK_OPEN, BLOCK_INSTRUCTION, ...lines, BLOCK_CLOSE].join('\n')
  const typed = text.trimEnd()
  return typed.trim() ? `${typed}\n\n${block}` : block
}

const KIND_OF_EXT: Record<string, Attachment['kind']> = { png: 'image', jpg: 'image', gif: 'image', webp: 'image', pdf: 'pdf', txt: 'text' }
const ITEM = /^- "([^"\n]*)" \(([a-z]+\/[a-z0-9.+-]+), (\d{1,12}) bytes\): (\/\S.*)$/
const FILE = /^([0-9a-f]{32})\.([a-z]+)$/

export interface ParsedBlock {
  /** the text before the block, without the blank line that separates it */
  text: string
  attachments: Attachment[]
}

/**
 * Recognize a trailing attachment block in a (cleaned) prompt. It is accepted only when the block is at the very end,
 * has the fixed instruction line and at least one item, and every path is exactly
 * `<sessionsRoot>/<sid>/attachments/<32 hex>.<ext>`; anything else (a look-alike, a block mid-text, a path outside the
 * session's directory) returns undefined and the prompt stays as written.
 */
export function parse(text: string, sessionsRoot: string, sid: string): ParsedBlock | undefined {
  const end = text.trimEnd()
  if (!end.endsWith(BLOCK_CLOSE)) return undefined
  const at = end.lastIndexOf(BLOCK_OPEN)
  if (at < 0 || (at > 0 && !end.slice(0, at).endsWith('\n\n'))) return undefined
  const lines = end.slice(at + BLOCK_OPEN.length, end.length - BLOCK_CLOSE.length).split('\n')
  // "<open>\n<instruction>\n<item>...\n<close>" splits into ['', instruction, item..., '']
  if (lines.length < 4 || lines[0] !== '' || lines[1] !== BLOCK_INSTRUCTION || lines.at(-1) !== '') return undefined
  const dir = `${sessionsRoot.replace(/\/+$/, '')}/${sid}/attachments/`
  const attachments: Attachment[] = []
  for (const line of lines.slice(2, -1)) {
    const m = ITEM.exec(line)
    if (!m || !m[4]!.startsWith(dir)) return undefined
    const f = FILE.exec(m[4]!.slice(dir.length))
    const kind = f && KIND_OF_EXT[f[2]!]
    if (!f || !kind) return undefined
    attachments.push({ id: f[1]!, name: m[1]!, kind, mediaType: m[2]!, size: Number(m[3]) })
  }
  return { text: end.slice(0, at).trimEnd(), attachments }
}
