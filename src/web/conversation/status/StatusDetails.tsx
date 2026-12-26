// The status details' content (session-status 7.3): every figure of the status in full, in sections. The shell around it is
// StatusPanel's (a popover on the desktop, a sheet on the phone). Figures update in place: it renders the shared view.
import { For, Index, Show, type Accessor } from 'solid-js'
import type { StatusView } from './view'
import { Meter } from './Meter'

function Row(p: { label: string; children: any; testid?: string; muted?: boolean }) {
  return <><dt>{p.label}</dt><dd data-testid={p.testid} classList={{ muted: !!p.muted }}>{p.children}</dd></>
}

export function StatusDetails(p: { view: Accessor<StatusView> }) {
  const v = p.view
  const tags = () => { const m = v().model; return [m.thinking && 'Thinking', m.fast && 'Fast', m.effort, m.window].filter(Boolean).join(' · ') }
  return (
    <div class="st-details" data-testid="status-details-body">
      <section class="st-sec" aria-label="Model">
        <h3>Model <span class="st-sub">last request</span></h3>
        <dl>
          <Row label="Model" testid="status-d-model">{v().model.name}<Show when={tags()}> <span class="st-quiet">· {tags()}</span></Show></Row>
          <Row label="Id"><code class="st-sel">{v().modelId}</code></Row>
        </dl>
      </section>
      <section class="st-sec" aria-label="Context">
        <h3>Context</h3>
        <Meter kind="context" wide value={v().context.value} label="Context" testid="status-d-context-meter"
          valueText={v().context.known ? `${v().context.text} of ${v().context.acOff ? 'the model window' : 'the auto-compact point'}` : 'not known yet'} />
        <dl>
          <Row label="Used" testid="status-d-context"><span class={`st-pct${v().context.known ? ` tone-${v().context.tone}` : ''}`}>{v().context.text}</span>{v().context.used ? ` · ${v().context.used}` : ' · no reading yet'}</Row>
          <Row label="Auto-compact" testid="status-d-compact">{v().context.acOff ? 'off' : v().context.compactsAt} · {v().context.window}</Row>
          <Row label="Model" testid="status-d-model-window">{v().context.modelWindow}</Row>
        </dl>
      </section>
      <Show when={v().limits.length || v().others.length}>
        <section class="st-sec" aria-label="Limits">
          <h3>Limits</h3>
          <Index each={v().limits}>{l => (
            <div class="st-limit" classList={{ muted: l().muted }} data-testid={`status-d-${l().kind}`}>
              <Meter kind={l().kind} wide value={l().value} own={l().own} muted={l().muted} label={l().long}
                valueText={l().reset ? 'reset' : `${l().text}${l().share ? `, this session ${l().share}` : ''}`} />
              <dl>
                <Row label={l().long}>{l().text}</Row>
                <Show when={!l().reset}><Row label="This session" testid={`status-d-${l().kind}-share`}>{l().share || 'not known yet'}</Row></Show>
                <Show when={l().left}><Row label="Resets">{l().resetsAt} (in {l().left})</Row></Show>
                <Row label="Read" muted={l().muted} testid={`status-d-${l().kind}-read`}>{l().read}</Row>
              </dl>
            </div>
          )}</Index>
          <Show when={v().others.length}>
            <dl>
              <For each={v().others}>{o => <Row label={o.kind} muted={o.muted}>{o.text} · read {o.read}</Row>}</For>
            </dl>
          </Show>
        </section>
      </Show>
      <Show when={v().cost}>
        <section class="st-sec" aria-label="Cost">
          <h3>Cost</h3>
          <dl>
            <Row label="Estimate" testid="status-d-cost">{v().cost!.text}</Row>
          </dl>
          <Show when={v().cost!.partly}><p class="st-note">Part of it was priced at another model's rates.</p></Show>
        </section>
      </Show>
      <Show when={v().email}>
        <section class="st-sec" aria-label="Account">
          <h3>Account</h3>
          <dl><Row label="Email" testid="status-d-email"><span class="st-sel">{v().email}</span></Row></dl>
        </section>
      </Show>
      <Show when={v().worktree}>
        <section class="st-sec" aria-label="Worktree">
          <h3>Worktree</h3>
          <dl>
            <Row label="Name" testid="status-d-wt-name">{v().worktree!.name}</Row>
            <Row label="Path" testid="status-d-wt-path"><span class="st-sel st-path">{v().worktree!.path}</span></Row>
            <Row label="Branch" testid="status-d-wt-branch">{v().worktree!.branch ?? 'detached'}</Row>
          </dl>
        </section>
      </Show>
      <p class="st-asof-line" data-testid="status-d-asof">Figures as of {v().asOf}</p>
    </div>
  )
}
