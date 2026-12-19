# Design

## Context

- **The push pipeline already supports a growing turn.** The mod (`hooks/push.ts`) diffs `$.session.messages()` against what the daemon acknowledged and posts the changed tail. The daemon (`src/daemon/ingest.ts`) rebuilds the last turn from its kept tail and emits a `live` event with `fromItem`. The page (`data/session.ts`) patches the live turn in place.
- **What's missing is when the mod pushes.** It pushes only on `session.start`, after each `tool.call` in a `finally`, on `/mdp`, and on `turn.complete`.
- **The model's response is not in `$.session.messages()` while it streams.** The engine exposes the stream through `turn.step`, a streaming event: its hook is an async generator that sees `text`, `thinking`, `tool`, `input` and `stop` chunks. `TurnStepInput.messageCount` says how many messages the request carries.
- **`turn.complete` fires for every way a turn ends**: answer, aborted, refusal and error. So an interrupt already seals the turn.
- **The daemon has no session-end signal.** `/status` treats a session as live if it has pushed since this daemon started (the `pushed` set in `routes.ts`).

## Goals / Non-Goals

**Goals:**
- Prompt, running tool calls and text appear within about a second of happening.
- A dependable "Claude is working" signal for the page, shared by desktop and phone.

**Non-Goals:**
- No change to the push protocol, the turn file format or the SSE event set.
- No streaming of thinking, and no streaming of a tool call's arguments as they are written.
- No per-tool status text in the indicator. The running call is already visible in the turn.
- No streaming for subagent loops (`agentId` set). Their tool calls already show through the parent's Agent call.

## Decisions

### D1. Push points

Each new push point is a `void pusher.request(depsOf($))`:
- after `next(e)` in `turn.start` (main loop only);
- before `next(e)` in the catch-all `tool.call` (the assistant message with the `tool_use` is already recorded, so the call shows as `running`), alongside the existing push in its `finally`;
- after each `turn.step` result, main loop only.

The pusher already coalesces: at most one push is in flight and the latest state wins. Extra requests cost one diff each. Pushing from `prompt.submit` was rejected: it fires before Claude accepts the prompt, and a queued prompt would show as a turn that hasn't started.

### D2. Draft message from `turn.step`

A `turn.step` hook (main loop only) forwards every chunk unchanged with `for await (const c of next(e)) { …; yield c }`. It keeps a module-level draft `{ turnId, block, text }` holding only the text block now streaming (see "Observed" below for why). While the draft is non-empty it requests a push at most every 400 ms, with a trailing push so the final text is not lost. When the stream returns, it clears the draft and requests one final push.

`depsOf($).messages()` appends the draft as `{ role: 'assistant', text, toolUses: [] }` unless the last recorded message already holds the same text. Because the draft is just the last message of the tail, the existing diff replaces it: the recorded message hashes differently, so `from` points at it and the daemon rebuilds the live turn's tail. Drafts never reach a sealed turn, because sealing happens only on `ended`, after `turn.complete`, when the draft is already cleared.

The hook only reads the chunks; it never rewrites them, so what Claude Code shows is unchanged. If the hook throws, the engine keeps the stream from beneath it, so a bug here cannot break a turn. The body is still wrapped in try/finally to clear the draft.

Alternatives considered:
- Poll `$.session.messages()` on a timer. Rejected: the streamed text is not in it.
- Send drafts on a separate daemon route. Rejected: it would need a protocol, storage and page change for the same visible result.

**Observed (task 1.1).** Claude Code 2.1.352, `claude -p --plugin-dir` loads the mod and its `turn.step`, `turn.start`, `turn.complete` and `tool.call` hooks fine. Logged on a no-tool 300-word reply and on a two-Bash turn (spike in the scratchpad `step-spike/`, logs `run-a.log`, `run-b1.log`, `step-spike.log`).
- `e.messageCount` is **not** comparable to `messages().length`: it counts the API request (system-injected context included), here a constant 19–20 more (step 0: 20 vs 1, then 24 vs 4, 28 vs 8). `baseCount: e.messageCount` would therefore always pass the guard and never drop a draft.
- The transcript grows **during** the stream, one assistant message per finished content block, written when the *next* block starts (or when the step ends): a thinking block lands as `{ role: 'assistant', text: '', toolUses: [] }` as soon as the text block begins; a text block before a `tool_use` is already in `messages()` by the time the `tool` chunk arrives, and before `tool.call` fires; the `tool_use` is its own message, present at `tool.call`. The **block currently streaming is never recorded**: in the no-tool reply `messages().length` stayed at 2 (user + empty thinking message) through all 150 chunks over 8 s, and the 2108-char text message appeared only after the stream returned (length 3).
- Step start: `messages().length` already includes the previous step's tool_result user message, so a step's base is read at `step.start`.

So `messages.length <= baseCount` is wrong in two ways: with `e.messageCount` it never drops, and with a length snapshot taken at step start it would drop the draft as soon as the empty thinking message (or an earlier text block) is recorded, which is before the text begins. The draft should be exactly the streaming block, keyed by block index, with no length guard:
- Draft is `{ block: c.index, text }` for the latest `text` chunk run. On a chunk of another block index (a `thinking`, `tool` or a text with a new `index`), the previous block is recorded, so reset the draft text to `''` (then start over with the new chunk if it is text). On stream end, clear.
- `withDraft` appends `{ role: 'assistant', text, toolUses: [] }` while the draft text is non-empty and the last message's text is not already equal to it (cheap guard against the window between a block's end and its recording). Drop the `baseCount` field.
- `mirror`/the turn builder must tolerate empty-text assistant messages (thinking blocks) and a text message followed by a separate assistant message holding the tool_use.

**Implemented rule and live check (task 4.3).** The draft resets on a text chunk of a new block index and on a `thinking` or `tool` chunk; `withDraft` has no length guard. The tool result is not yet in the transcript when the `tool.call` hook returns, so the hook also pushes at the start of every step after the first: the call turns done within a second of returning. Live, the prompt showed at turn start, a Bash `sleep` showed running for its whole run, and a 600-word reply grew every 400 ms. Claude Code itself sometimes delivers a response to every mod in one burst (observed under `claude -p`: thinking and 2000 characters of text in the same 30 ms after an 8 s hold); the page then shows the reply at once. That is upstream of the mod, which pushes within 20 ms of each chunk.

### D3. Throttle at 400 ms

Each push rebuilds the live turn in the daemon (`buildTurn` over the tail) and emits one SSE event. At 400 ms that is at most 2.5 pushes a second during text. This keeps a phone over the host proxy smooth and meets "updated at least every second". It is a constant in `register.tsx`.

### D4. Seal on session end

In `session.end`, and in `session.load` when the id changes, `await pusher.request(depsOf($), { ended: true })` runs before the bridge, ask and queue teardown. Today `session.load` switches ids without sealing the old conversation; this fixes that by pushing `ended` for the old id before `pusher.reset()`. Since `request` reads `session` lazily, the order is: push ended, then reset, then rebind.

### D5. `working` on the index

The daemon computes `working = !!last && !last.sealed && pushed.has(id)` in one helper, `withLive(idx)`, used wherever an index leaves the daemon:
- GET `/index`, whose ETag `extra` also carries `working`;
- the `index` SSE event in `onIngest`;
- the `fresh()` replay.

The first push after a daemon restart adds the session to `pushed`. If that push does not change the index signature, `onIngest` also emits an `index` event when `working` flipped. `working` lives only in served copies, never in the stored index, so the storage format is unchanged.

Alternative considered: have the page derive working from `sealed` plus `/status`. Rejected: that is a second request and a second source of truth, and the herdr host would need to proxy `/status` too.

### D6. The indicator

`ConversationList` renders `<WorkingIndicator>` after the `For` of sections, inside `#content`:
- `role="status"`, `aria-live="polite"`;
- a CSS spinner (a border arc with `animation: spin`); under `prefers-reduced-motion` it becomes a static dot;
- the label "Working…".

Because it lives in normal flow at the end of the list, follow mode keeps it in view with no list-controller change. Its fixed height is added to the end padding the controller already measures. On the phone the end of the conversation already clears the composer bar (`phone.css` bottom padding), so the indicator inherits that.

## Risks / Trade-offs

- **[Risk]** The engine records a response block by block while it streams, so the transcript and a draft could hold the same text. → Mitigation: the draft is only the block still streaming, and `withDraft` skips it when the last message already holds that text (D2, checked live in task 4.3).
- **[Risk]** A crash or `kill -9` mid-turn leaves the turn unsealed, and the spinner shows until the daemon restarts. → Accepted: no reliable signal exists. A restarted daemon reads it as not working (D5). No timeout, since a long Agent or Bash call can be silent for many minutes.
- **[Trade-off]** More pushes per turn mean more SSE events and live-turn rebuilds. → Coalescing and the 400 ms throttle bound it. Turn files are written only when a turn seals, not per push.
- **[Risk]** Older daemons or pages mixed with a newer mod. → The mod and daemon ship in one plugin version, and the page ignores an index without `working`, so it shows no spinner.

- **[Found in apply]** The indicator's extra height shifted timing enough to expose an existing follow race. A key or wheel within the last 800 ms counts as the reader's intent. If Follow was turned on inside that window, the page settling shorter (a clamp) read as the reader scrolling up and turned Follow straight back off. → `scrollToEnd` now clears that intent, and turning Follow off from the button or a key disarms the controller (`stopFollow`), so settling can't turn it back on.

## Migration Plan

Ship as 1.3.0:
1. bump the plugin, update it in all accounts, restart the daemon via the version check;
2. bump herdr-app's pin and redeploy.

Rolling back means reinstalling 1.2.2. Nothing is persisted in a new shape.
