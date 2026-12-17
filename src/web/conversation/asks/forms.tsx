// The ask forms (mobile-viewer D3): layout-agnostic, so the desktop overlay (AskLayer.tsx) and the phone sheet share them.
// A form knows its ask and calls `onSubmit(answer)`; sending, errors and closing belong to the shell. Keys work when focus is inside the form root.
import { For, Show, createSignal, onMount, type JSX } from 'solid-js'
import {
  DEFAULT_PERMISSION_CHOICES,
  type Ask, type AskChoice, type ElicitationAnswer, type ElicitationField, type PermissionAnswer, type PlanAnswer, type QuestionAnswer, type QuestionItem, type QuestionOption,
} from '../../../shared/ask-protocol'
import { Md } from '../Md'

export interface AskFormProps {
  ask: Ask
  /** a send is in flight: the controls are disabled */
  busy?: boolean
  onSubmit: (answer: unknown) => void
}

// ---- reading the mod's payload tolerantly
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})
const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const opt = (o: unknown): QuestionOption => (typeof o === 'string' ? { label: o } : { label: str(obj(o).label), description: str(obj(o).description) || undefined })
const parseQuestions = (payload: unknown): (Omit<QuestionItem, 'options'> & { options: QuestionOption[] })[] => {
  const qs = obj(payload).questions
  return (Array.isArray(qs) ? qs : []).map(q => ({ question: str(obj(q).question), header: str(obj(q).header) || undefined, multiSelect: !!obj(q).multiSelect, options: (Array.isArray(obj(q).options) ? (obj(q).options as unknown[]) : []).map(opt) }))
}
const parseChoices = (v: unknown, fallback: readonly AskChoice[]): AskChoice[] => {
  const a = Array.isArray(v) ? v.map(c => ({ id: str(obj(c).id) || str(obj(c).label), label: str(obj(c).label) || str(obj(c).id), description: str(obj(c).description) || undefined })).filter(c => c.id) : []
  return a.length ? a : [...fallback]
}
const parseFields = (payload: unknown): ElicitationField[] => {
  const fs = obj(payload).fields
  return (Array.isArray(fs) ? fs : []).map(f => {
    const o = obj(f)
    return { name: str(o.name), label: str(o.label) || undefined, description: str(o.description) || undefined, type: (['string', 'number', 'boolean', 'enum'].includes(str(o.type)) ? o.type : 'string') as ElicitationField['type'], required: !!o.required, options: Array.isArray(o.options) ? (o.options as ElicitationField['options']) : undefined, default: o.default }
  }).filter(f => f.name)
}

/** One line for the banner and the form's heading. */
export function askTitle(a: Ask): string {
  const p = obj(a.payload)
  if (a.kind === 'question') { const q = parseQuestions(a.payload)[0]; return q ? (q.question || q.header || 'A question') : 'A question' }
  if (a.kind === 'plan') return 'Plan approval'
  if (a.kind === 'permission') return [str(p.tool), str(p.summary) || str(p.input)].filter(Boolean).join(': ') || 'Permission'
  return str(p.message) || 'A form from an MCP server'
}
export const askKindLabel = (a: Ask): string => ({ question: 'Question', plan: 'Plan', permission: 'Permission', elicitation: 'Elicitation' })[a.kind]

// ---- keyboard helpers
const isField = (t: EventTarget | null): t is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =>
  t instanceof HTMLInputElement ? !/^(checkbox|radio|button|submit)$/.test(t.type) : t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement
/** ↑/↓ move focus through the form's `[data-nav]` elements. */
function arrows(e: KeyboardEvent, root: HTMLElement): boolean {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return false
  const t = e.target
  if (isField(t) && !(t instanceof HTMLInputElement && t.type === 'text')) return false // number inputs and selects use the arrows themselves
  const all = [...root.querySelectorAll<HTMLElement>('[data-nav]:not(:disabled)')]
  const i = all.indexOf(t as HTMLElement)
  if (i < 0 && all.length === 0) return false
  e.preventDefault()
  all[Math.max(0, Math.min(all.length - 1, i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus()
  return true
}
const digitOf = (e: KeyboardEvent): number => (!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1)

/** Focus the first choice when the form appears (the spec: "with its first choice focused"). */
function focusFirst(root: HTMLElement): void {
  queueMicrotask(() => root.querySelector<HTMLElement>('[data-nav]:not(:disabled)')?.focus())
}

// ---- the form
export function AskForm(p: AskFormProps): JSX.Element {
  return (
    <Show when={p.ask.answerable} fallback={<ReadOnly ask={p.ask} />}>
      {p.ask.kind === 'question' ? <QuestionForm {...p} /> : p.ask.kind === 'plan' ? <PlanForm {...p} /> : p.ask.kind === 'permission' ? <PermissionForm {...p} /> : <ElicitationForm {...p} />}
    </Show>
  )
}

/** answerable:false: what the terminal shows, with no controls. */
function ReadOnly(p: { ask: Ask }): JSX.Element {
  const pl = obj(p.ask.payload)
  return (
    <div class="ask-form ask-readonly" data-testid="ask-readonly">
      <Show when={p.ask.kind === 'question'}>
        <For each={parseQuestions(p.ask.payload)}>{q => (
          <div class="ask-q"><div class="ask-qtext">{q.question}</div><ul class="ask-opts-ro"><For each={q.options}>{o => <li>{o.label}<Show when={o.description}><span class="ask-desc"> {o.description}</span></Show></li>}</For></ul></div>
        )}</For>
      </Show>
      <Show when={p.ask.kind === 'plan'}><Md text={str(pl.plan)} class="ask-plan" /></Show>
      <Show when={p.ask.kind === 'permission'}><div class="ask-tool">{str(pl.tool)}</div><pre class="ask-input">{str(pl.summary) || str(pl.input)}</pre></Show>
      <Show when={p.ask.kind === 'elicitation'}><div class="ask-qtext">{str(pl.message)}</div><ul class="ask-opts-ro"><For each={parseFields(p.ask.payload)}>{f => <li>{f.label ?? f.name}{f.required ? ' *' : ''} <span class="ask-desc">{f.type}</span></li>}</For></ul></Show>
      <div class="ask-computer" data-testid="ask-computer">Answer on the computer</div>
    </div>
  )
}

function QuestionForm(p: AskFormProps): JSX.Element {
  let root!: HTMLDivElement
  const qs = parseQuestions(p.ask.payload)
  const [picked, setPicked] = createSignal<number[][]>(qs.map(() => []))
  const [other, setOther] = createSignal<string[]>(qs.map(() => ''))
  const [otherOn, setOtherOn] = createSignal<boolean[]>(qs.map(() => false))
  const [err, setErr] = createSignal('')
  onMount(() => focusFirst(root))
  const upd = <T,>(sig: () => T[], set: (v: T[]) => void, i: number, v: T) => { const a = [...sig()]; a[i] = v; set(a) }

  const choose = (qi: number, oi: number) => {
    setErr('')
    const cur = picked()[qi]!
    if (qs[qi]!.multiSelect) upd(picked, setPicked, qi, cur.includes(oi) ? cur.filter(x => x !== oi) : [...cur, oi])
    else { upd(picked, setPicked, qi, [oi]); upd(otherOn, setOtherOn, qi, false) }
  }
  const chooseOther = (qi: number) => {
    setErr('')
    if (qs[qi]!.multiSelect) upd(otherOn, setOtherOn, qi, !otherOn()[qi])
    else { upd(otherOn, setOtherOn, qi, true); upd(picked, setPicked, qi, []) }
  }
  const submit = () => {
    const answers: QuestionAnswer['answers'] = qs.map((q, i) => {
      const o = otherOn()[i] ? other()[i]!.trim() : ''
      return { question: q.question, labels: picked()[i]!.slice().sort((a, b) => a - b).map(k => q.options[k]!.label), ...(o ? { other: o } : {}) }
    })
    if (answers.some(a => !a.labels.length && !a.other)) return setErr('Answer every question first.')
    p.onSubmit({ answers } satisfies QuestionAnswer)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing) return
    if (arrows(e, root)) return
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey) { e.preventDefault(); return submit() }
    if (isField(e.target)) return
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-q]')
    const qi = el ? Number(el.dataset.q) : Math.max(0, picked().findIndex((a, i) => !a.length && !otherOn()[i]))
    if (e.key === ' ' && el) {
      e.preventDefault()
      if (el.dataset.o === 'other') { chooseOther(qi); root.querySelector<HTMLInputElement>(`[data-q="${qi}"] input[type=text]`)?.focus() } else choose(qi, Number(el.dataset.o))
      return
    }
    const d = digitOf(e)
    const q = qs[qi]
    if (d < 0 || !q) return
    if (d < q.options.length) {
      e.preventDefault()
      choose(qi, d)
      if (!q.multiSelect) { // a single-select pick moves on, and sends when it was the last question
        if (qi === qs.length - 1 && picked().every((a, i) => a.length || otherOn()[i])) submit()
        else root.querySelector<HTMLElement>(`[data-q="${qi + 1}"][data-nav]`)?.focus()
      }
    } else if (d === q.options.length) { e.preventDefault(); chooseOther(qi); root.querySelector<HTMLInputElement>(`[data-q="${qi}"] input[type=text]`)?.focus() }
  }
  return (
    <div ref={root} class="ask-form" data-testid="ask-form" data-kind="question" onKeyDown={onKey} onKeyUp={e => { if (e.key === ' ' && !isField(e.target)) e.preventDefault() }}>
      <For each={qs}>{(q, qi) => (
        <div class="ask-q" data-q={qi()} role={q.multiSelect ? 'group' : 'radiogroup'} aria-label={q.question}>
          <Show when={q.header}><div class="ask-qhead">{q.header}</div></Show>
          <div class="ask-qtext">{q.question}<Show when={q.multiSelect}><span class="ask-desc"> (pick any)</span></Show></div>
          <For each={q.options}>{(o, oi) => (
            <button type="button" class="ask-opt" data-nav data-q={qi()} data-o={oi()} data-testid="ask-option" role={q.multiSelect ? 'checkbox' : 'radio'} aria-checked={picked()[qi()]!.includes(oi())}
              classList={{ on: picked()[qi()]!.includes(oi()) }} disabled={p.busy} onClick={() => choose(qi(), oi())}>
              <span class="ask-key">{oi() + 1}</span><span class="ask-mark">{q.multiSelect ? '☐' : '○'}</span>
              <span class="ask-label">{o.label}<Show when={o.description}><span class="ask-desc"> {o.description}</span></Show></span>
            </button>
          )}</For>
          <div class="ask-opt ask-other" classList={{ on: otherOn()[qi()] }} data-q={qi()} data-o="other">
            <span class="ask-key">{q.options.length + 1}</span><span class="ask-mark">{q.multiSelect ? '☐' : '○'}</span>
            <input type="text" data-nav data-testid="ask-other" placeholder="Other…" aria-label={`Other answer for: ${q.question}`} disabled={p.busy} value={other()[qi()]}
              onInput={e => { upd(other, setOther, qi(), e.currentTarget.value); if (e.currentTarget.value && !otherOn()[qi()]) chooseOther(qi()) }} />
          </div>
        </div>
      )}</For>
      <Show when={err()}><div class="ask-err" role="alert">{err()}</div></Show>
      <div class="ask-actions"><button type="button" class="ask-btn primary" data-testid="ask-submit" disabled={p.busy} onClick={submit}>Submit</button><span class="ask-hint">↑↓ move · Space toggle · 1-9 pick · Enter submit · Esc close</span></div>
    </div>
  )
}

function PlanForm(p: AskFormProps): JSX.Element {
  let root!: HTMLDivElement
  const pl = obj(p.ask.payload)
  const choices = parseChoices(pl.choices, [{ id: 'approve', label: 'Approve' }])
  const [feedback, setFeedback] = createSignal('')
  onMount(() => focusFirst(root))
  const approve = (c: AskChoice) => p.onSubmit({ decision: 'approve', choice: c.id } satisfies PlanAnswer)
  const reject = () => p.onSubmit({ decision: 'reject', ...(feedback().trim() ? { feedback: feedback().trim() } : {}) } satisfies PlanAnswer)
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing || arrows(e, root) || isField(e.target)) return
    const d = digitOf(e)
    if (d >= 0 && d < choices.length) { e.preventDefault(); approve(choices[d]!) } else if (d === choices.length) { e.preventDefault(); reject() }
  }
  return (
    <div ref={root} class="ask-form" data-testid="ask-form" data-kind="plan" onKeyDown={onKey}>
      <div class="ask-plan-wrap"><Md text={str(pl.plan)} class="ask-plan" /></div>
      <div class="ask-choices">
        <For each={choices}>{(c, i) => <button type="button" class="ask-btn" classList={{ primary: i() === 0 }} data-nav data-testid="ask-choice" disabled={p.busy} onClick={() => approve(c)}><span class="ask-key">{i() + 1}</span>{c.label}</button>}</For>
        <button type="button" class="ask-btn danger" data-nav data-testid="ask-reject" disabled={p.busy} onClick={reject}><span class="ask-key">{choices.length + 1}</span>Reject</button>
      </div>
      <textarea class="ask-feedback" data-nav data-testid="ask-feedback" rows="2" placeholder="Feedback for Claude when rejecting (optional)" aria-label="Feedback when rejecting" disabled={p.busy} value={feedback()} onInput={e => setFeedback(e.currentTarget.value)} />
      <div class="ask-hint">↑↓ move · 1-{choices.length + 1} pick · Esc close</div>
    </div>
  )
}

function PermissionForm(p: AskFormProps): JSX.Element {
  let root!: HTMLDivElement
  const pl = obj(p.ask.payload)
  const choices = parseChoices(pl.choices, DEFAULT_PERMISSION_CHOICES)
  onMount(() => focusFirst(root))
  const pick = (c: AskChoice) => p.onSubmit({ choice: c.id } satisfies PermissionAnswer)
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing || arrows(e, root)) return
    const d = digitOf(e)
    if (d >= 0 && d < choices.length) { e.preventDefault(); pick(choices[d]!) }
  }
  return (
    <div ref={root} class="ask-form" data-testid="ask-form" data-kind="permission" onKeyDown={onKey}>
      <div class="ask-tool" data-testid="ask-tool">{str(pl.tool)}</div>
      <pre class="ask-input" data-testid="ask-input">{str(pl.summary) || str(pl.input)}</pre>
      <div class="ask-choices">
        <For each={choices}>{(c, i) => <button type="button" class="ask-btn" classList={{ primary: i() === 0, danger: c.id === 'deny' }} data-nav data-testid="ask-choice" disabled={p.busy} onClick={() => pick(c)}><span class="ask-key">{i() + 1}</span>{c.label}</button>}</For>
      </div>
      <div class="ask-hint">↑↓ move · 1-{choices.length} pick · Esc close</div>
    </div>
  )
}

function ElicitationForm(p: AskFormProps): JSX.Element {
  let root!: HTMLDivElement
  const fields = parseFields(p.ask.payload)
  const [vals, setVals] = createSignal<Record<string, string | boolean>>(Object.fromEntries(fields.map(f => [f.name, f.type === 'boolean' ? !!f.default : f.default == null ? '' : String(f.default)])))
  const [err, setErr] = createSignal('')
  onMount(() => focusFirst(root))
  const set = (n: string, v: string | boolean) => { setErr(''); setVals({ ...vals(), [n]: v }) }
  const accept = () => {
    const values: Record<string, string | number | boolean> = {}
    for (const f of fields) {
      const v = vals()[f.name]!
      if (f.type === 'boolean') { values[f.name] = v as boolean; continue }
      if (v === '') { if (f.required) return setErr(`${f.label ?? f.name} is required.`); continue }
      if (f.type === 'number') { const n = Number(v); if (!Number.isFinite(n)) return setErr(`${f.label ?? f.name} must be a number.`); values[f.name] = n } else values[f.name] = v as string
    }
    p.onSubmit({ action: 'accept', values } satisfies ElicitationAnswer)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.isComposing || arrows(e, root)) return
    if (e.key === 'Enter' && !e.shiftKey && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); accept() }
  }
  return (
    <div ref={root} class="ask-form" data-testid="ask-form" data-kind="elicitation" onKeyDown={onKey}>
      <div class="ask-qtext">{str(obj(p.ask.payload).message)}</div>
      <For each={fields}>{f => (
        <label class="ask-field">
          <span class="ask-flabel">{f.label ?? f.name}<Show when={f.required}><span class="ask-req" title="required"> *</span></Show><span class="ask-desc"> {f.description}</span></span>
          {f.type === 'boolean'
            ? <input type="checkbox" data-nav data-testid="ask-field" data-name={f.name} checked={vals()[f.name] as boolean} disabled={p.busy} onChange={e => set(f.name, e.currentTarget.checked)} />
            : f.type === 'enum'
              ? <select data-nav data-testid="ask-field" data-name={f.name} disabled={p.busy} value={String(vals()[f.name])} onChange={e => set(f.name, e.currentTarget.value)}>
                  <option value="">—</option><For each={(f.options ?? []).map(opt)}>{o => <option value={o.label}>{o.label}</option>}</For>
                </select>
              : <input type={f.type === 'number' ? 'number' : 'text'} data-nav data-testid="ask-field" data-name={f.name} disabled={p.busy} value={String(vals()[f.name])} onInput={e => set(f.name, e.currentTarget.value)} />}
        </label>
      )}</For>
      <Show when={err()}><div class="ask-err" role="alert">{err()}</div></Show>
      <div class="ask-actions">
        <button type="button" class="ask-btn primary" data-nav data-testid="ask-accept" disabled={p.busy} onClick={accept}>Accept</button>
        <button type="button" class="ask-btn" data-nav data-testid="ask-decline" disabled={p.busy} onClick={() => p.onSubmit({ action: 'decline' } satisfies ElicitationAnswer)}>Decline</button>
        <button type="button" class="ask-btn" data-nav data-testid="ask-cancel" disabled={p.busy} onClick={() => p.onSubmit({ action: 'cancel' } satisfies ElicitationAnswer)}>Cancel</button>
      </div>
    </div>
  )
}
