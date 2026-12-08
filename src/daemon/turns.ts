import { createHash } from 'node:crypto'
import type { Call, Item, Turn } from '../shared/model.ts'
import type { SessionMessage, ToolResultSummary, ToolUseSummary } from '../shared/messages.ts'
import { editPath } from './files.ts'

export const sha1 = (s: string) => createHash('sha1').update(s).digest('hex')

/** Strip system reminders and command wrapper tags from a prompt. */
export const clean = (s: string) =>
  s
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<\/?(command-name|command-message|command-args|local-command-stdout)>/g, '')
    .trim()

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

/** Model one turn (rev 0, unsealed: the caller stamps those) from its messages. */
export function buildTurn(n: number, messages: readonly SessionMessage[]): BuiltTurn {
  const results = new Map<string, ToolResultSummary>()
  for (const m of messages) for (const r of m.toolResults ?? []) results.set(r.tool_use_id, r)

  let prompt = ''
  const items: Item[] = []
  const blobs = new Map<string, string>()
  const editPaths: string[] = []
  let failed = false

  messages.forEach((m, i) => {
    if (m.role === 'user') {
      if (i === 0) prompt = clean(m.text)
      return
    }
    const text = m.text.trim()
    if (text) items.push({ kind: 'text', md: text })
    for (const t of m.toolUses ?? []) {
      const call = buildCall(t, results.get(t.tool_use_id), blobs)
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
    turn: { n, rev: 0, sealed: false, prompt, items, failed },
    blobs,
    editPaths,
    hash: sha1(JSON.stringify([prompt, items])),
  }
}
