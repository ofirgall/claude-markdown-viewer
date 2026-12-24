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

// An agent's transcript ends with this user message when the agent was stopped (TaskStop, or its parent's turn aborted): the end of the run, not a prompt.
const INTERRUPT = /^\[Request interrupted by user[^\]]*\]$/
export const isInterruptMarker = (text: string) => INTERRUPT.test(text.trim())

// A teammate's task and every message it is woken with arrive wrapped: `<teammate-message teammate_id="team-lead" summary="…">…</teammate-message>`.
const TEAMMATE_MESSAGE = /<teammate-message\b([^>]*)>([\s\S]*?)<\/teammate-message>/g

/** A prompt made of teammate message wrappers, without them: each body, led by its sender (`teammate_id`) when the wrapper names one. Other prompts unchanged. */
export function unwrapTeammate(s: string): string {
  if (!s.includes('<teammate-message')) return s
  const parts: string[] = []
  const rest = s.replace(TEAMMATE_MESSAGE, (_all, attrs: string, body: string) => {
    const from = /\bteammate_id="([^"]*)"/.exec(attrs)?.[1]?.trim()
    const text = body.trim()
    if (text) parts.push(from ? `${from}: ${text}` : text)
    return ''
  }).trim()
  return rest ? [...parts, rest].join('\n\n') : parts.join('\n\n') || s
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
export function splitTurns(messages: readonly SessionMessage[], offset = 0, agentRun = false): MessageGroup[] {
  const groups: MessageGroup[] = []
  messages.forEach((m, i) => {
    // in an agent's transcript the interruption marker ends the run it interrupted
    if (agentRun && groups.length && m.role === 'user' && isInterruptMarker(clean(m.text))) { groups.at(-1)!.messages.push(m); return }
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
  /** the `Call.agent` of its calls, each once, in order (subagent-view D5) */
  agents: string[]
  /** ids of its Agent, Task, Workflow and SendMessage calls and of every call that carries an agent link: a summary whose `call` is not linked is matched against these */
  agentCalls: string[]
}

/** Tools whose call ids are kept in `agentCalls`: the ones that can start or resume an agent, or a workflow's agents. */
const AGENT_TOOLS = new Set(['Agent', 'Task', 'Workflow', 'SendMessage'])

/** What recognizing a task notification needs of the session's agents (subagent-view D12): none known means no turn is a notice turn. */
export type AgentLookup = (id: string) => { name?: string; description: string } | undefined

export interface Notice { agent: string; status: 'completed' | 'failed' | 'stopped'; text?: string }
const NOTICE_TEXT_MAX = 4000
const cut = (s: string, max: number) => (s.length > max ? s.slice(0, max) : s)

/**
 * The first user message of a turn read as a finished background agent's task notification (D12): the whole cleaned message is one
 * `<task-notification>` block whose `<task-id>` is an agent of the session, with a status of completed, killed or failed. Anything
 * else (a background command, an unknown id, a block with other text around it) is not a notice.
 */
export function parseNotice(cleaned: string, agents: AgentLookup | undefined): { notice: Notice; label: string } | undefined {
  if (!agents) return undefined
  const m = /^<task-notification>([\s\S]*)<\/task-notification>$/.exec(cleaned)
  if (!m || m[1]!.includes('<task-notification>')) return undefined
  const body = m[1]!
  const field = (tag: string) => new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(body)?.[1]
  const id = field('task-id')?.trim()
  const raw = field('status')?.trim()
  const status = raw === 'completed' ? 'completed' : raw === 'killed' ? 'stopped' : raw === 'failed' ? 'failed' : undefined
  const a = id ? agents(id) : undefined
  if (!id || !status || !a) return undefined
  let text: string | undefined
  if (status === 'completed') text = /<result>([\s\S]*)<\/result>/.exec(body)?.[1]?.trim()
  else if (status === 'failed') {
    const sum = field('summary') ?? ''
    const i = sum.indexOf('failed: ')
    text = (i >= 0 ? sum.slice(i + 'failed: '.length) : '').trim() || undefined
  }
  const who = a.name?.trim() || oneLine(a.description, 60)
  const label = `Background agent "${who}" ${status === 'completed' ? 'finished' : status === 'failed' ? 'failed' : 'was stopped'}`
  return { notice: { agent: id, status, ...(text ? { text: cut(text, NOTICE_TEXT_MAX) } : {}) }, label }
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
    ...(t.agentId ? { agent: t.agentId } : {}),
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
export function buildTurn(n: number, messages: readonly SessionMessage[], scope?: AttachmentScope, memo?: ExtractMemo, agents?: AgentLookup, agentRun = false): BuiltTurn {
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
  let notice: Notice | undefined
  const agentIds: string[] = []
  const agentCalls: string[] = []
  // clean() drops the wrapper's tags, so what a local command printed is told apart here (composer-sources D3)
  const localOutput = messages[0]?.role === 'user' && messages[0].text.trimStart().startsWith('<local-command-stdout>')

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
      if (i === 0) {
        const cleaned = clean(m.text)
        const n = parseNotice(cleaned, agents)
        if (n) { prompt = n.label; notice = n.notice } else ({ prompt, attachments } = splitPrompt(agentRun ? unwrapTeammate(cleaned) : cleaned, scope))
      }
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
      if (call.agent && !agentIds.includes(call.agent)) agentIds.push(call.agent)
      if (call.agent || AGENT_TOOLS.has(t.tool)) agentCalls.push(t.tool_use_id)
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
    turn: { n, rev: 0, sealed: false, prompt, ...(attachments ? { attachments } : {}), items, failed, ...(recorded ? { recorded: true as const } : {}), ...(notice ? { notice } : {}), ...(localOutput ? { localOutput: true as const } : {}) },
    blobs,
    editPaths,
    snaps,
    // unchanged for a prompt without attachments or a notice, so existing sessions keep their hashes
    hash: sha1(JSON.stringify(notice ? [prompt, items, attachments ?? null, notice] : attachments ? [prompt, items, attachments] : [prompt, items])),
    agents: agentIds,
    agentCalls,
  }
}
