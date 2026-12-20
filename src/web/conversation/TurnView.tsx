import { Index, Match, Show, Switch, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import type { IndexTurn, Item, Turn } from '../../shared/model'
import type { Session } from './data/session'
import { Md } from './Md'
import { ToolGroup } from './ToolCalls'
import { PromptAttachments } from './attachments/PromptAttachments'
import { PaperclipGlyph } from './attachments/glyphs'
import { TurnChanges } from './review/TurnChanges'
import { canReview } from './review/state'

/** Prompts the reader opened ("Show less" closes them again): kept while the page is open, keyed by turn number. */
const openPrompts = new Set<number>()

/** The distance from the top of `box` to the bottom of its fourth rendered line of text, or null when it has four lines or fewer. */
export function fourthLineBottom(box: HTMLElement): number | null {
  const top = box.getBoundingClientRect().top
  const lines: { top: number; bottom: number }[] = []
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!(n as Text).data.trim()) continue
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) {
      if (r.height && !lines.some(l => Math.abs(l.top - r.top) < r.height / 2)) lines.push({ top: r.top, bottom: r.bottom })
    }
  }
  if (lines.length <= 4) return null
  lines.sort((a, b) => a.top - b.top)
  return Math.ceil(lines[3]!.bottom - top)
}

function UserPrompt(p: { n: number; entry: IndexTurn; turn: Turn | undefined; onSettled: () => void }) {
  const [cut, setCut] = createSignal<number | null>(null)
  const [open, setOpen] = createSignal(openPrompts.has(p.n))
  let box!: HTMLDivElement
  let raf = 0
  let measured = false
  const measure = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => { measured = true; setCut(fourthLineBottom(box)) })
  }
  const settled = () => { measure(); p.onSettled() }
  onMount(() => {
    let w = 0
    const ro = new ResizeObserver(es => {
      const nw = es[es.length - 1]!.contentRect.width
      if (measured && Math.abs(nw - w) > 1) measure()
      w = nw
    })
    ro.observe(box)
    onCleanup(() => { ro.disconnect(); cancelAnimationFrame(raf) })
  })
  const toggle = () => {
    const next = !open()
    if (next) openPrompts.add(p.n); else openPrompts.delete(p.n)
    setOpen(next)
  }
  return (
    <div class="user-prompt" classList={{ collapsed: cut() !== null && !open(), expandable: cut() !== null, 'no-text': !!p.turn?.attachments && !p.turn.prompt }} data-testid="user-prompt">
      <div ref={box} class="prompt-body" style={{ '--prompt-cut': cut() === null ? undefined : `${cut()}px` }}>
        <Show when={p.turn} fallback={<div class="prompt-text">{p.entry.prompt}</div>}>
          {t => <Md class="prompt-text" text={t().prompt} onSettled={settled} />}
        </Show>
      </div>
      <Show when={cut() !== null}>
        <button type="button" class="prompt-more" data-testid="prompt-more" aria-expanded={open()} onClick={toggle}>{open() ? 'Show less' : 'Read more'}</button>
      </Show>
      <Show when={p.turn?.attachments}>{a => <PromptAttachments attachments={a()} />}</Show>
    </div>
  )
}

/** A paperclip and the number of a prompt's attachments (turns list, sticky bar; prompt-attachments U12). */
export function AttCount(p: { n: number | undefined }) {
  return (
    <Show when={p.n}>
      {n => <span class="att-count" data-testid="att-count" role="img" aria-label={`${n()} attachment${n() === 1 ? '' : 's'}`} title={`${n()} attachment${n() === 1 ? '' : 's'}`}><PaperclipGlyph />{n() > 1 ? n() : ''}</span>}
    </Show>
  )
}

/** The body of one turn: sticky prompt bar, prompt and items. `entry` is the index row (always there); the turn's
 * data loads on demand. The list mounts and unmounts this inside the section; `onReady` fires once the content
 * has rendered, which is when the section stops holding its stand-in height. */
export function TurnView(p: { session: Session; entry: IndexTurn; onReady: () => void; onBar: () => void }) {
  const rec = p.session.useTurn(() => p.entry.n)
  const turn = () => { const r = rec(); return r.state === 'data' ? r.turn : undefined }
  let settledCount = 0
  let expected = Infinity
  let fired = false
  const fire = () => { if (!fired) { fired = true; p.onReady() } }
  const check = () => { if (settledCount >= expected) fire() }
  const once = () => { let d = false; return () => { if (!d) { d = true; settledCount++; check() } } }
  const timer = setTimeout(fire, 4000)
  onCleanup(() => clearTimeout(timer))
  createEffect(() => {
    const t = turn()
    if (t && expected === Infinity) {
      expected = 1 + t.items.filter(i => i.kind === 'text').length
      check()
    }
  })
  // the review's entry points in this turn's calls (change-review U4): only when the daemon serves changes
  const review = () => (canReview(p.session.state) ? { n: p.entry.n, rev: p.entry.sealed ? p.entry.rev : undefined, workspace: p.session.state.index?.meta?.workspace } : undefined)
  return (
    <>
      <div class="sticky-prompt" data-testid="sticky-prompt" title="Back to the start of this turn" onClick={p.onBar}>
        <span class="sp-n">{p.entry.n}</span>
        <span class="sp-text" data-testid="sticky-text">{p.entry.prompt}</span>
        <AttCount n={p.entry.attachments} />
      </div>
      <UserPrompt n={p.entry.n} entry={p.entry} turn={turn()} onSettled={once()} />
      <div class="turn-items">
        <Show when={!turn()}><div class="turn-skeleton" aria-hidden="true"><i /><i /><i style={{ width: '60%' }} /></div></Show>
        <Index each={turn()?.items ?? []}>{(item: () => Item) => (
          <Switch>
            <Match when={item().kind === 'text'}>
              <div class="assistant-msg"><Md text={(item() as Extract<Item, { kind: 'text' }>).md} onSettled={once()} /></div>
            </Match>
            <Match when={item().kind === 'tools'}>
              <ToolGroup session={p.session.id} calls={(item() as Extract<Item, { kind: 'tools' }>).calls} attachments={turn()?.attachments} review={review()} />
            </Match>
          </Switch>
        )}</Index>
      </div>
      <Show when={turn()}>{t => <TurnChanges session={p.session} n={p.entry.n} turn={t()} />}</Show>
    </>
  )
}
