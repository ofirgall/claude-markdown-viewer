import { For, Match, Show, Switch, createResource, createSignal } from 'solid-js'
import type { Attachment, Call } from '../../shared/model'
import { fetchBlob, type BlobText } from './data/blobs'
import { useTransport } from './data/transport'
import { Md } from './Md'
import { isToolOpen, setToolOpen } from './ui'

const kb = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`)

/** A fenced block that cannot be closed early by the text inside it. */
export function fence(text: string, lang: string): string {
  const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map(r => r.length))
  const f = '`'.repeat(longest + 1)
  return `${f}${lang}\n${text.replace(/\n$/, '')}\n${f}`
}

const full = (c: Call) => (c.label.startsWith(c.name) ? c.label : `${c.name} ${c.label}`)

/** One side of a call (its input or its output), fetched when this is mounted (that is, when the call is open). */
function BlobPart(p: { session: string; title: string; hash: string; lang: string }) {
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

function CallRow(p: { session: string; call: Call; attachments?: Attachment[] }) {
  const key = () => `c:${p.call.id}`
  const open = () => isToolOpen(key())
  let el!: HTMLDetailsElement
  return (
    <details
      ref={el}
      class={`tool-call call-${p.call.status}`}
      data-testid="tool-call"
      open={open()}
      onToggle={() => setToolOpen(key(), el.open)}
    >
      <summary>
        <b>{p.call.name}</b>{' '}
        <Show when={readOf(p.call, p.attachments)} fallback={<span class="call-label">{p.call.label.startsWith(p.call.name) ? p.call.label.slice(p.call.name.length) : p.call.label}</span>}>
          {a => <><span class="call-label" data-testid="call-att-name">{a().name}</span><span class="call-att" data-testid="call-att">attachment</span></>}
        </Show>
        <Show when={p.call.status !== 'done'}><span class="call-status">{p.call.status}</span></Show>
      </summary>
      <Show when={open()}>
        <div class="call-body">
          <BlobPart session={p.session} title="Input" hash={p.call.inRef} lang="json" />
          <Switch>
            <Match when={p.call.outRef}>{ref => <BlobPart session={p.session} title="Output" hash={ref()} lang="text" />}</Match>
            <Match when={p.call.status === 'running'}><div class="call-loading" data-testid="call-running">Running…</div></Match>
          </Switch>
        </div>
      </Show>
    </details>
  )
}

/** Consecutive tool calls folded into one group: count, tool names, failures and the running call in the summary. */
export function ToolGroup(p: { session: string; calls: Call[]; attachments?: Attachment[] }) {
  const key = () => `g:${p.calls[0]?.id ?? ''}`
  const open = () => isToolOpen(key())
  const names = () => {
    const n = new Map<string, number>()
    for (const c of p.calls) n.set(c.name, (n.get(c.name) ?? 0) + 1)
    return [...n].map(([k, v]) => (v > 1 ? `${k} ×${v}` : k)).join(', ')
  }
  const failed = () => p.calls.filter(c => c.status === 'failed').length
  const running = () => p.calls.findLast(c => c.status === 'running')
  let el!: HTMLDetailsElement
  return (
    <details ref={el} class="tool-group" classList={{ 'has-failed': failed() > 0, 'has-running': !!running() }} data-testid="tool-group" open={open()} onToggle={() => setToolOpen(key(), el.open)}>
      <summary>
        <span class="tg-count">{p.calls.length} tool call{p.calls.length === 1 ? '' : 's'}</span>: {names()}
        <Show when={failed() > 0}><span class="tg-failed" data-testid="tg-failed"> · {failed()} failed</span></Show>
        <Show when={running()}>{c => <span class="tg-running" data-testid="tg-running"> · running: {full(c())}</span>}</Show>
      </summary>
      <Show when={open()}>
        <div class="tool-calls">
          <For each={p.calls}>{c => <CallRow session={p.session} call={c} attachments={p.attachments} />}</For>
        </div>
      </Show>
    </details>
  )
}
