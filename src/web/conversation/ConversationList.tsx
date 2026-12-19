import { For, Show, createEffect, createSignal, on, onCleanup, onMount } from 'solid-js'
import type { IndexTurn } from '../../shared/model'
import type { Session } from './data/session'
import { TurnView } from './TurnView'
import { createListController, type ListController, type SectionHandle } from './list/controller'
import { useLayout } from './layout'
import { scrollToEnd, scrollToTurn } from './nav'
import { currentTurn, follow, newCount, setNewCount, turnCount } from './ui'

/** One turn's slot in the column. Always present; its body is mounted only near the viewport (list/controller.ts). */
function Section(p: { entry: IndexTurn; ctrl: ListController; session: Session }) {
  const [mounted, setMounted] = createSignal(false)
  const [ready, setReady] = createSignal(false)
  const [h, setH] = createSignal(p.ctrl.heights.get(p.entry))
  let el!: HTMLElement
  let sentinel!: HTMLDivElement
  const n = p.entry.n

  onMount(() => {
    const handle: SectionHandle = {
      n,
      el,
      sentinel,
      entry: () => p.entry,
      mounted,
      mount: () => setMounted(true),
      unmount(height) {
        setH(height)
        setReady(false)
        setMounted(false)
      },
      height: h,
    }
    onCleanup(p.ctrl.register(handle))
  })

  const perItem = () => p.ctrl.heights.perItem(p.entry)
  return (
    <section
      ref={el}
      class="turn"
      // no id: a `#turn-N` address would make the browser re-scroll to the element whenever content above it changes
      data-n={n}
      data-mounted={mounted()}
      data-state={mounted() ? 'mounted' : 'standin'}
      data-ready={mounted() && ready()}
      data-testid="turn"
      classList={{ failed: p.entry.failed }}
      style={{
        height: mounted() ? undefined : `${h()}px`,
        'min-height': mounted() && !ready() ? `${h()}px` : undefined,
        '--ih': perItem() ? `${perItem()}px` : undefined,
      }}
    >
      <div ref={sentinel} class="turn-sentinel" aria-hidden="true" />
      <Show when={mounted()}>
        <TurnView session={p.session} entry={p.entry} onReady={() => setReady(true)} onBar={() => scrollToTurn(n, { align: 'start' })} />
      </Show>
    </section>
  )
}

/** "↓ N new" when output arrived while follow was off. On the phone it also shows without news, as the way back to following. */
function NewPill() {
  const layout = useLayout()
  const shown = () => !follow() && (newCount() > 0 || layout() === 'phone')
  return (
    <button type="button" class="new-pill" classList={{ shown: shown() }} data-testid="new-pill" tabindex={shown() ? 0 : -1} onClick={() => scrollToEnd()}>
      <Show when={newCount() > 0} fallback="↓ Follow">↓ {newCount()} new</Show>
    </button>
  )
}

function TurnCounter() {
  return (
    <div class="turn-counter" classList={{ shown: turnCount() > 0 }} data-testid="turn-counter" aria-live="off">
      Turn {currentTurn()} / {turnCount()}
    </div>
  )
}

/** "Working…" at the end of the list while the index says Claude is in a turn (live-turn D6). In normal flow, so following keeps it in view. */
function WorkingIndicator(p: { session: Session }) {
  return (
    <Show when={p.session.state.index?.working}>
      <div class="working" role="status" aria-live="polite" data-testid="working">
        <span class="working-spin" aria-hidden="true" />
        <span>Working…</span>
      </div>
    </Show>
  )
}

function List(p: { session: Session; turns: IndexTurn[] }) {
  const ctrl = createListController(p.session)
  onCleanup(() => ctrl.dispose())
  onMount(() => queueMicrotask(() => ctrl.start())) // after every section registered
  p.session.onActivity(e => { if (!follow() && e.added > 0) setNewCount(c => c + e.added) })
  createEffect(on(follow, () => ctrl.scheduleHash(), { defer: true }))
  createEffect(() => { document.documentElement.dataset.currentTurn = String(currentTurn()) }) // a hook for the files panel and tests
  ;(window as any).__list = { ctrl }
  return (
    <>
      <For each={p.turns}>{t => <Section entry={t} ctrl={ctrl} session={p.session} />}</For>
      <WorkingIndicator session={p.session} />
      <Show when={p.turns.length === 0}><div class="status-msg">No messages yet.</div></Show>
    </>
  )
}

export function ConversationList(p: { session: Session }) {
  return (
    <>
      <main id="content" data-testid="conversation">
        <Show when={p.session.state.index} fallback={<div class="status-msg">{p.session.state.status === 'missing' ? 'No such conversation yet. Waiting for it…' : 'Loading…'}</div>}>
          {idx => <ListGate session={p.session} count={() => idx().turns.length} turns={() => idx().turns} />}
        </Show>
      </main>
      <NewPill />
      <TurnCounter />
    </>
  )
}

/** Creates the list once the index has turns (an empty session shows its message, then the list when the first turn arrives). */
function ListGate(p: { session: Session; count: () => number; turns: () => IndexTurn[] }) {
  return (
    <Show when={p.count() > 0} fallback={<div class="status-msg">No messages yet.</div>}>
      <List session={p.session} turns={p.turns()} />
    </Show>
  )
}
