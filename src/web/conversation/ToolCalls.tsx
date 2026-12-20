import { For, Match, Show, Switch, createMemo, createResource, createSignal } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { Attachment, Call } from '../../shared/model'
import { fetchBlob, type BlobText } from './data/blobs'
import { useTransport } from './data/transport'
import { Md } from './Md'
import { EDIT_TOOLS } from './files'
import { isToolOpen, setToolOpen } from './ui'
import { InlineDiff, type InlineCtx } from './review/InlineDiff'
import type { Session } from './data/session'
import { agentCall } from './agents/slot'

const kb = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`)

/** A fenced block that cannot be closed early by the text inside it. */
export function fence(text: string, lang: string): string {
  const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map(r => r.length))
  const f = '`'.repeat(longest + 1)
  return `${f}${lang}\n${text.replace(/\n$/, '')}\n${f}`
}

const full = (c: Call) => (c.label.startsWith(c.name) ? c.label : `${c.name} ${c.label}`)

/** One side of a call (its input or its output), fetched when this is mounted (that is, when the call is open). */
export function BlobPart(p: { session: string; title: string; hash: string; lang: string }) {
  const transport = useTransport()
  const [full, setFull] = createSignal(false)
  const [blob] = createResource(
    () => ({ h: p.hash, f: full() }),
    k => fetchBlob(transport, p.session, k.h, k.f).catch((): BlobText => ({ text: 'Could not load this.', truncated: null })),
  )
  return (
    <div class="call-part" data-testid={`call-${p.title.toLowerCase()}`}>
      <div class="call-part-title">{p.title}</div>
      <Show when={blob.latest} fallback={<div class="call-loading">Loading…</div>}>
        {b => (
          <>
            <Show when={b().text} fallback={<div class="call-loading">(empty)</div>}>
              <Md text={fence(b().text, p.lang)} />
            </Show>
            <Show when={b().truncated !== null}>
              <div class="call-truncated" data-testid="call-truncated">
                Showing the first {kb(new Blob([b().text]).size)} of {kb(b().truncated!)}.
                {' '}<button type="button" class="call-full" data-testid="call-full" disabled={blob.loading} onClick={() => setFull(true)}>{blob.loading ? 'Loading…' : 'Load full'}</button>
              </div>
            </Show>
          </>
        )}
      </Show>
    </div>
  )
}

/** The attachment a call reads (U13): the daemon marks a Read of one of its turn's attachments. */
const readOf = (c: Call, atts: Attachment[] | undefined) => (c.attachment ? atts?.find(a => a.id === c.attachment) : undefined)

/** `+12 −3` (a call's or a group's edit counts) */
function Counts(p: { add: number; del: number; testid: string }) {
  return (
    <span class="call-counts" data-testid={p.testid} aria-label={`${p.add} added, ${p.del} removed`}>
      <span class="add">+{p.add.toLocaleString('en-US')}</span> <span class="del">−{p.del.toLocaleString('en-US')}</span>
    </span>
  )
}

/** An edit call that changed a file opens to its diff (change-review U4): done, an edit tool, and the daemon serves changes. */
const opensToDiff = (c: Call, review: InlineCtx | undefined) => !!review && c.status === 'done' && EDIT_TOOLS.has(c.name)

function CallRow(p: { session: string; call: Call; attachments?: Attachment[]; review?: InlineCtx }) {
  const key = () => `c:${p.call.id}`
  const open = () => isToolOpen(key())
  const [raw, setRaw] = createSignal(false)
  let el!: HTMLDetailsElement
  let rawEl!: HTMLDetailsElement
  const io = () => (
    <>
      <BlobPart session={p.session} title="Input" hash={p.call.inRef} lang="json" />
      <Switch>
        <Match when={p.call.outRef}>{ref => <BlobPart session={p.session} title="Output" hash={ref()} lang="text" />}</Match>
        <Match when={p.call.status === 'running'}><div class="call-loading" data-testid="call-running">Running…</div></Match>
      </Switch>
    </>
  )
  return (
    <details
      ref={el}
      class={`tool-call call-${p.call.status}`}
      data-testid="tool-call"
      data-call={p.call.id}
      open={open()}
      onToggle={() => setToolOpen(key(), el.open)}
    >
      <summary>
        <b>{p.call.name}</b>{' '}
        {/* the counts come before the label, which an ellipsis may cut */}
        <Show when={p.review && p.call.status === 'done' && p.call.change}>{ch => <><Counts add={ch().add} del={ch().del} testid="call-counts" />{' '}</>}</Show>
        <Show when={readOf(p.call, p.attachments)} fallback={<span class="call-label">{p.call.label.startsWith(p.call.name) ? p.call.label.slice(p.call.name.length) : p.call.label}</span>}>
          {a => <><span class="call-label" data-testid="call-att-name">{a().name}</span><span class="call-att" data-testid="call-att">attachment</span></>}
        </Show>
        <Show when={p.call.status !== 'done'}><span class="call-status">{p.call.status}</span></Show>
      </summary>
      <Show when={open()}>
        <Show when={opensToDiff(p.call, p.review)} fallback={<div class="call-body">{io()}</div>}>
          <div class="call-body">
            <InlineDiff session={p.session} call={p.call} ctx={p.review!} />
            {/* the raw input and output stay one step further inside (conversation-view "Tool calls") */}
            <details ref={rawEl} class="call-raw" data-testid="call-raw" onToggle={() => setRaw(rawEl.open)}>
              <summary>Raw input and output</summary>
              <Show when={raw()}>{io()}</Show>
            </details>
          </div>
        </Show>
      </Show>
    </details>
  )
}

interface Segment { key: string; agent: boolean; calls: Call[] }
/** A tools item's calls in order: runs of plain calls, and each call with an agent on its own (U1). Keys: `g:<first call id>`, `a:<call id>`. */
export function segments(calls: readonly Call[], agents: boolean): Segment[] {
  if (!agents || !calls.some(c => c.agent)) return [{ key: `g:${calls[0]?.id ?? ''}`, agent: false, calls: calls as Call[] }]
  const out: Segment[] = []
  for (const c of calls) {
    if (c.agent) { out.push({ key: `a:${c.id}`, agent: true, calls: [c] }); continue }
    const last = out.at(-1)
    if (last && !last.agent) last.calls.push(c)
    else out.push({ key: `g:${c.id}`, agent: false, calls: [c] })
  }
  return out
}

/**
 * A tools item: consecutive plain calls fold into groups, and a call that started or resumed an agent stands between them as a row of
 * its own (U1), when the daemon serves agents and the agents UI is loaded. Otherwise one group, as before.
 */
export function ToolGroup(p: { session: string; sess?: Session; depth?: number; calls: Call[]; attachments?: Attachment[]; review?: InlineCtx }) {
  const on = () => !!p.sess?.agents.on() && !!agentCall()
  const segs = createMemo(() => segments(p.calls, on()))
  const keys = createMemo(() => segs().map(s => s.key), undefined, { equals: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]) })
  return (
    <For each={keys()}>{k => {
      const seg = () => segs().find(s => s.key === k) ?? { key: k, agent: false, calls: [] }
      return (
        <Show when={seg().agent} fallback={<Group session={p.session} calls={seg().calls} attachments={p.attachments} review={p.review} />}>
          <Dynamic component={agentCall()} session={p.sess!} call={seg().calls[0]!} depth={p.depth ?? 0} attachments={p.attachments} review={p.review} />
        </Show>
      )
    }}</For>
  )
}

/** Consecutive tool calls folded into one group: count, tool names, failures and the running call in the summary. */
function Group(p: { session: string; calls: Call[]; attachments?: Attachment[]; review?: InlineCtx }) {
  const key = () => `g:${p.calls[0]?.id ?? ''}`
  const open = () => isToolOpen(key())
  const names = () => {
    const n = new Map<string, number>()
    for (const c of p.calls) n.set(c.name, (n.get(c.name) ?? 0) + 1)
    return [...n].map(([k, v]) => (v > 1 ? `${k} ×${v}` : k)).join(', ')
  }
  const failed = () => p.calls.filter(c => c.status === 'failed').length
  const running = () => p.calls.findLast(c => c.status === 'running')
  /** the group's edit counts (the sum of its calls'), when any call carries one */
  const counts = () => {
    if (!p.review) return null
    let add = 0, del = 0, any = false
    for (const c of p.calls) if (c.change && c.status === 'done') { add += c.change.add; del += c.change.del; any = true }
    return any ? { add, del } : null
  }
  let el!: HTMLDetailsElement
  return (
    <details ref={el} class="tool-group" classList={{ 'has-failed': failed() > 0, 'has-running': !!running() }} data-testid="tool-group" open={open()} onToggle={() => setToolOpen(key(), el.open)}>
      <summary>
        <span class="tg-count">{p.calls.length} tool call{p.calls.length === 1 ? '' : 's'}</span>: {names()}
        <Show when={failed() > 0}><span class="tg-failed" data-testid="tg-failed"> · {failed()} failed</span></Show>
        <Show when={running()}>{c => <span class="tg-running" data-testid="tg-running"> · running: {full(c())}</span>}</Show>
        <Show when={counts()}>{n => <Counts add={n().add} del={n().del} testid="tg-counts" />}</Show>
      </summary>
      <Show when={open()}>
        <div class="tool-calls">
          <For each={p.calls}>{c => <CallRow session={p.session} call={c} attachments={p.attachments} review={p.review} />}</For>
        </div>
      </Show>
    </details>
  )
}
