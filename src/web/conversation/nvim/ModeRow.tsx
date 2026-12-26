// The row under the prompt in vim mode, where the composer's hint is (composer-nvim 6.3): the mode, what is pending, the
// command line with its completion, and nvim's messages. Its height never changes; longer output opens above it.
import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount, type JSX } from 'solid-js'
import type { NvimCmdline, NvimMode, NvimState } from '../../../shared/nvim-protocol'
import './nvim.css'

const NAMES: Record<NvimMode, string> = {
  normal: 'Normal', insert: 'Insert', replace: 'Replace', visual: 'Visual', 'visual-line': 'V-Line', 'visual-block': 'V-Block',
  select: 'Select', operator: 'Pending', cmdline: 'Command', prompt: 'Prompt',
}
export const modeName = (m: NvimMode): string => NAMES[m]

/** The `:`, `/` or `?` line with its cursor. Of an unfinished block only the line being typed. */
function Line(p: { line: NvimCmdline }) {
  let cur!: HTMLSpanElement
  const parts = createMemo(() => {
    const { text, cursor, first, prompt } = p.line
    const start = text.lastIndexOf('\n', cursor - 1) + 1
    const at = String.fromCodePoint(text.codePointAt(cursor) ?? 32)
    return { head: prompt || first, before: text.slice(start, cursor), at, after: text.slice(cursor + at.length) }
  })
  createEffect(() => { parts(); queueMicrotask(() => cur.scrollIntoView({ block: 'nearest', inline: 'nearest' })) })
  return (
    <span class="nv-cmd" data-testid="nvim-cmdline">
      <span class="nv-cmd-first">{parts().head}</span>{parts().before}<span ref={cur} class="nv-cmd-cursor" data-testid="nvim-cmd-cursor">{parts().at}</span>{parts().after}
    </span>
  )
}

function Menu(p: { menu: NonNullable<NvimCmdline['menu']> }) {
  let el!: HTMLSpanElement
  createEffect(() => {
    const i = p.menu.selected
    queueMicrotask(() => {
      const item = el?.children[Math.max(0, i)] as HTMLElement | undefined
      if (!item) return
      // only this strip scrolls; the ends keep a neighbour in sight
      const a = item.offsetLeft, b = a + item.offsetWidth
      if (a - 24 < el.scrollLeft) el.scrollLeft = a - 24
      else if (b + 24 > el.scrollLeft + el.clientWidth) {
        // on to the next whole item, so none is cut at the start
        const from = b + 24 - el.clientWidth
        el.scrollLeft = ([...el.children] as HTMLElement[]).find(c => c.offsetLeft >= from)?.offsetLeft ?? from
      }
    })
  })
  return (
    <span ref={el} class="nv-menu" data-testid="nvim-wildmenu">
      <For each={p.menu.items}>{(t, i) => <span class="nv-menu-item" classList={{ on: i() === p.menu.selected }}>{t}</span>}</For>
    </span>
  )
}

export function ModeRow(p: {
  state: () => NvimState | null
  /** the page's keys, shown where there is room */
  hint?: JSX.Element
}) {
  const s = () => p.state()
  const last = () => s()?.messages.at(-1)
  const cmd = () => s()?.cmdline
  let one!: HTMLSpanElement
  const [cut, setCut] = createSignal(false)
  const [width, setWidth] = createSignal(0)
  const [closed, setClosed] = createSignal('')

  const key = createMemo(() => (s()?.messages ?? []).map(m => `${m.id}:${m.text.length}`).join())
  // a panel over the prompt goes once the person writes on
  let shownKey = '', shownText: string | undefined
  createEffect(() => {
    const k = key(), text = s()?.text
    if (k !== shownKey) { shownKey = k; shownText = text; return }
    if (k && text !== shownText) setClosed(k)
  })
  createEffect(() => {
    last(); width(); cmd()
    queueMicrotask(() => setCut(!!one && one.scrollWidth > one.clientWidth))
  })
  const block = () => {
    const c = cmd()
    const end = c ? c.text.lastIndexOf('\n') : -1
    return end < 0 ? '' : c!.text.slice(0, end)
  }
  const long = () => {
    const list = s()?.messages ?? []
    return list.length > 1 || !!list[0]?.text.includes('\n') || (!cmd() && cut())
  }
  const panel = () => (long() && closed() !== key()) || !!block()

  let root!: HTMLDivElement
  onMount(() => {
    const ro = new ResizeObserver(() => setWidth(root.clientWidth))
    ro.observe(root)
    onCleanup(() => ro.disconnect())
  })
  let box: HTMLDivElement | undefined
  // of several messages the newest matters; one long one is read from its top
  createEffect(() => { key(); if (panel()) queueMicrotask(() => { if (box) box.scrollTop = (s()?.messages.length ?? 0) > 1 ? box.scrollHeight : 0 }) })

  return (
    <div ref={root} class="nv-modes" data-testid="nvim-moderow">
      <Show when={s()}>
        {st => (
          <>
            <span class="nv-mode" data-mode={st().mode} data-testid="nvim-mode">{modeName(st().mode)}</span>
            <Show when={st().recording}><span class="nv-rec" data-testid="nvim-recording">recording @{st().recording}</span></Show>
            <Show when={cmd()} fallback={
              <Show when={last()} fallback={<span class="nv-hint" data-testid="nvim-hint">{p.hint}</span>}>
                {m => <span ref={one} class={`nv-msg nv-${m().kind}`} data-testid="nvim-message" title={m().text}>{m().text.split('\n').findLast(l => l.trim())}</span>}
              </Show>
            }>
              {c => (
                <>
                  <Line line={c()} />
                  <Show when={c().menu}>{menu => <Menu menu={menu()} />}</Show>
                </>
              )}
            </Show>
            <Show when={!cmd() && st().pending}><span class="nv-pending" data-testid="nvim-pending">{st().pending}</span></Show>
          </>
        )}
      </Show>
      <Show when={panel()}>
        <div class="nv-panel" data-testid="nvim-panel" onMouseDown={e => e.preventDefault()}>
          <div ref={box} class="nv-panel-body" tabindex="-1">
            <For each={long() && closed() !== key() ? s()!.messages : []}>{m => <div class={`nv-line nv-${m.kind}`}>{m.text}</div>}</For>
            <Show when={block()}><div class="nv-line">{block()}</div></Show>
          </div>
          <button type="button" class="queue-x" aria-label="Close" title="Close" data-testid="nvim-panel-close" onClick={() => setClosed(key())}>×</button>
        </div>
      </Show>
    </div>
  )
}
