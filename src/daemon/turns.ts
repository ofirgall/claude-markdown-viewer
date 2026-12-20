import { createHash } from 'node:crypto'
import type { Attachment, Call, Item, Turn } from '../shared/model.ts'
import { parse as parseBlock } from '../shared/attachment-block.ts'
import type { SessionMessage, ToolResultSummary, ToolUseSummary } from '../shared/messages.ts'
import { EDIT_TOOLS, editPath } from './files.ts'
import { extractChange, type Extracted } from './changes.ts'

export const sha1 = (s: string) => createHash('sha1').update(s).digest('hex')

// Claude Code records a prompt a plugin submitted (the page's and the phone's sends) inside a framing:
// "The <plugin> plugin sent a message:\n<text>\n\nThis is how Claude Code surfaces a prompt a plugin submits …".
const PLUGIN_FRAME = /^The [\w.@/-]+ plugin sent a message:[ \t]*\n?([\s\S]*?)\s*This is how Claude Code surfaces a prompt a plugin submits[\s\S]*$/

/** The text a plugin submitted, without Claude Code's framing; other prompts unchanged. */
export const unframe = (s: string) => {
  const m = PLUGIN_FRAME.exec(s)
  return m ? m[1]! : s
}

/** Strip system reminders, command wrapper tags and the plugin-prompt framing from a prompt. */
export const clean = (s: string) =>
  unframe(
    s
      .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
      .replace(/<\/?(command-name|command-message|command-args|local-command-stdout)>/g, '')
      .trim(),
  ).trim()

export const oneLine = (s: string, max = 70) => {
  const line = s.replace(/\s+/g, ' ').trim()
  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}

export const toolLabel = (tool: string, input: Record<string, unknown>) => {
  const pick =
    input.command ?? input.file_path ?? input.pattern ?? input.url ?? input.query ??
    input.description ?? input.skill ?? input.prompt
  return typeof pick === 'string' ? `${tool} — ${oneLine(pick, 80)}` : tool
}

export const hashMessage = (m: SessionMessage) => sha1(JSON.stringify(m))

export interface MessageGroup {
  /** index of the group's first message in the whole list */
  start: number
  messages: SessionMessage[]
}

/**
 * Split messages into turns: a user message whose cleaned text is non-empty
 * starts one. Tool-result-only user messages never do. Messages before the first
 * prompt (a resumed or compacted session) form a first turn with an empty prompt.
 */
export function splitTurns(messages: readonly SessionMessage[], offset = 0): MessageGroup[] {
  const groups: MessageGroup[] = []
  messages.forEach((m, i) => {
    if ((m.role === 'user' && clean(m.text)) || groups.length === 0) groups.push({ start: offset + i, messages: [] })
    groups.at(-1)!.messages.push(m)
  })
  return groups
}

export interface BuiltTurn {
  turn: Turn
  /** content-addressed tool input/output text, by hash */
  blobs: Map<string, string>
  /** the file of each successful edit call, in order */
  editPaths: string[]
  /** snapshot texts (change-review D4) the turn's changes name, by hash */
  snaps: Map<string, string>
  /** hash of what the turn shows: changes when prompt, text or any call changes */
  hash: string
}

const stringify = (v: unknown) => (v === undefined ? undefined : JSON.stringify(v, null, 2))

function buildCall(t: ToolUseSummary, r: ToolResultSummary | undefined, blobs: Map<string, string>): Call {
  const isError = t.isError === true || r?.isError === true
  const text = t.text ?? r?.text
  const out = text ?? stringify(t.result ?? r?.result)
  const input = JSON.stringify(t.input, null, 2) ?? '{}'
  const inRef = sha1(input)
  blobs.set(inRef, input)
  const call: Call = {
    id: t.tool_use_id,
    name: t.tool,
    label: toolLabel(t.tool, t.input ?? {}),
    status: isError ? 'failed' : out === undefined ? 'running' : 'done',
    inRef,
    inBytes: Buffer.byteLength(input),
    outBytes: 0,
  }
  if (out !== undefined) {
    call.outRef = sha1(out)
    call.outBytes = Buffer.byteLength(out)
    blobs.set(call.outRef, out)
  }
  return call
}

/** Where a session's attachments live: what recognizing an attachment block in a prompt needs (prompt-attachments D9). */
export interface AttachmentScope { sessionsRoot: string; sid: string }

/** A prompt split into its typed text and the attachments of a trailing, valid attachment block. */
export function splitPrompt(cleaned: string, scope?: AttachmentScope): { prompt: string; attachments?: Attachment[] } {
  const b = scope && parseBlock(cleaned, scope.sessionsRoot, scope.sid)
  return b ? { prompt: b.text, attachments: b.attachments } : { prompt: cleaned }
}

/**
 * What extracting an edit call's change gave, per call, so a re-push of the live turn only processes new or changed calls.
 * `prev` is what the last build kept; `next` collects what this build used (so entries of calls that are gone drop out).
 */
export interface ExtractMemo {
  prev: ReadonlyMap<string, MemoEntry>
  next: Map<string, MemoEntry>
}
export interface MemoEntry { ex: Extracted | undefined; json?: string; ref?: string }

/** Model one turn (rev 0, unsealed: the caller stamps those) from its messages. */
export function buildTurn(n: number, messages: readonly SessionMessage[], scope?: AttachmentScope, memo?: ExtractMemo): BuiltTurn {
  const results = new Map<string, ToolResultSummary>()
  for (const m of messages) for (const r of m.toolResults ?? []) results.set(r.tool_use_id, r)

  let prompt = ''
  let attachments: Attachment[] | undefined
  const items: Item[] = []
  const blobs = new Map<string, string>()
  const editPaths: string[] = []
  const snaps = new Map<string, string>()
  let failed = false
  let recorded = false

  // a Read of one of this turn's attachments is named by the attachment, not its storage path (U13)
  const attachmentRead = (t: ToolUseSummary): Attachment | undefined => {
    const fp = t.input?.file_path
    if (!attachments || !scope || t.tool !== 'Read' || typeof fp !== 'string') return undefined
    const m = /^([0-9a-f]{32})\.[a-z]+$/.exec(fp.slice(fp.lastIndexOf('/') + 1))
    if (!m || fp !== `${scope.sessionsRoot}/${scope.sid}/attachments/${m[0]}`) return undefined
    return attachments.find(a => a.id === m[1])
  }

  messages.forEach((m, i) => {
    if (m.role === 'user') {
      if (i === 0) ({ prompt, attachments } = splitPrompt(clean(m.text), scope))
      return
    }
    const text = m.text.trim()
    if (text) items.push({ kind: 'text', md: text })
    for (const t of m.toolUses ?? []) {
      const call = buildCall(t, results.get(t.tool_use_id), blobs)
      const att = attachmentRead(t)
      if (EDIT_TOOLS.has(t.tool)) {
        recorded = true
        // a successful edit call's change is a blob; the call carries its ref and counts (change-review D2)
        const result = t.result ?? results.get(t.tool_use_id)?.result
        const key = call.status === 'done' ? `${t.tool_use_id}:${sha1(JSON.stringify([t.tool, t.input ?? {}, result ?? null]))}` : undefined
        let m = key !== undefined ? memo?.prev.get(key) : undefined
        if (key !== undefined && !m) {
          const ex = extractChange(t.tool, t.input ?? {}, result, t.tool_use_id)
          const json = ex && JSON.stringify(ex.change)
          m = { ex, ...(json !== undefined ? { json, ref: sha1(json) } : {}) }
        }
        if (key !== undefined && m) memo?.next.set(key, m)
        const ex = m?.ex
        if (ex && m?.json !== undefined && m.ref !== undefined) {
          const { json, ref } = m
          blobs.set(ref, json)
          for (const [h, text] of ex.snaps) snaps.set(h, text)
          call.change = { ref, add: ex.change.add, del: ex.change.del }
        }
      }
      if (att) { call.attachment = att.id; call.label = `${t.tool} — ${oneLine(att.name, 80)}` }
      const last = items.at(-1)
      if (last?.kind === 'tools') last.calls.push(call)
      else items.push({ kind: 'tools', calls: [call] })
      if (call.status === 'failed') failed = true
      else {
        const p = editPath(t.tool, t.input ?? {})
        if (p) editPaths.push(p)
      }
    }
  })

  return {
    turn: { n, rev: 0, sealed: false, prompt, ...(attachments ? { attachments } : {}), items, failed, ...(recorded ? { recorded: true as const } : {}) },
    blobs,
    editPaths,
    snaps,
    // unchanged for a prompt without attachments, so existing sessions keep their hashes
    hash: sha1(JSON.stringify(attachments ? [prompt, items, attachments] : [prompt, items])),
  }
}
