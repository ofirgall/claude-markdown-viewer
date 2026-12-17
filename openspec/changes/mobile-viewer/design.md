# Design

## Context

See proposal.md for the motivation and specs/ for the behaviour. The design rests on what exists today.

**Viewer:**
- The page is a Solid app (`src/web/conversation/`). Its data layer calls the daemon same-origin with fixed paths:
  - `data/session.ts`, `data/sse.ts` (an `EventSource` on `/api/s/<id>/events?since=`), `data/blobs.ts`;
  - `draft.ts`, `FileView.tsx`.
- The daemon serves the pages and `/api/*` on `127.0.0.1`. Every request has its Host and token checked, through `?k=` or the cookie; writes also need a custom header and a matching Origin (`http.ts`, `routes.ts`).
- `mdp daemon --ensure` already returns `{port, token, version, started}` (`lifecycle.ts` `EnsureResult`).
- The mod (`hooks/register.tsx`) already wraps every `tool.call` in order to push after it. It talks to the daemon over `ingest.sock` with `$.http.fetch` and `$.http.stream`, and to agents-bridge as a `plugin` client (`hooks/bridge-client.ts`).

**herdr-mobile** (`~/workspace/personal/herdr-app/mobile-web`):
- The app is Preact with signals, a PWA served by the host service over the tailnet.
- The host answers `/api/*` to a paired device with a Bearer token, and streams SSE over `fetch`, not `EventSource`.
- It already reaches other machines over ssh for web panes (`web/bridge.ts` `routeCommand`).
- It already maps an agent to its transcript through the `claude.transcript` label (`data/peek.ts`).
- It raises alerts as pushes and Inbox rows, through `push/` and the data hub.

**Claude Code's mod API**, from `.claude-plugin/types/claude-code/index.d.ts`:
- `tool.call` can return its own `result` or `deny` in place of the tool's.
- `tool.check` settles a call's verdict before any dialog opens, and the engine alone draws the permission dialog.
- The classic `Elicitation` hook can answer instead of the dialog.
- Whether a `tool.call` hook can answer *while* the AskUserQuestion or ExitPlanMode dialog is open, and whether that closes the dialog, is unknown. That is spike S1.

## Goals / Non-Goals

**Goals:**
- One rendering implementation for both surfaces. The phone runs the viewer's own code, so desktop and phone stay at parity by construction.
- The phone moves only JSON over the network: the code ships in herdr-mobile's build and is cached by its service worker.
- Asks never get worse in the terminal: no added delay, no hidden dialog.

**Non-Goals:**
- Choosing the layout from the window size on the desktop page. The desktop page stays desktop. The phone layout is chosen by the host application.
- Answering asks of sessions on a machine whose daemon the phone can't reach.
- Changing how herdr-mobile pairs, relays or authenticates.
- Offline reading of conversations. The service worker caches code, not data.

## Decisions

### D1. A library build of a mount entry, bundling Solid
`src/web/embed/index.tsx` exports `mountConversation(el, {session, transport, layout, actions, on})` and returns an `unmount()`.

A third Vite build (`vite.embed.config.ts`) emits `dist/embed/`: ESM, one CSS file, the Markdown worker, and the Mermaid chunk. Solid is bundled inside it.

`dist/embed/` is committed, like the rest of `dist/`, and `package.json` gains an `exports` entry `./embed`. herdr-mobile depends on this repo as a pinned git dependency and imports `claude-markdown-viewer/embed` (see herdr-app's `mobile-conversation` D6). Its Vite build copies the worker and chunks, and its service worker precaches them.

- The host app never imports Solid.
- The CSS is scoped under the mount element's class, so it can't leak into herdr-mobile's styles.

*Alternative:* serve the embed bundle from the daemon at runtime, so each machine runs its matching version. Rejected:
- it is not the build-time dependency asked for;
- it gives no offline start;
- it means scripts from several origins.

Version skew is handled by D9 instead.

*Alternative:* a headless core with a Preact UI in herdr-mobile. Rejected in exploration: two UIs drift apart.

### D2. A transport interface under the data layer
`src/web/conversation/data/transport.ts`:

```ts
interface Transport {
  fetch(path: string, init?: RequestInit): Promise<Response>   // path relative to the session API, e.g. "t/3.2"
  events(path: string, on: (type: string, data: string, id?: string) => void, onState: (s) => void): () => void
}
```

`session.ts`, `sse.ts`, `blobs.ts`, `draft.ts` and `FileView.tsx` take the transport from a context instead of building `/api/s/<id>/…` URLs.

- **Desktop:** `sameOrigin(id)` keeps today's behaviour, `EventSource` included.
- **Phone:** herdr-mobile passes `hostTransport(machine, id)`:
  - requests go to `/api/mdp/<machine>/s/<id>/<path>` with the device's Bearer token;
  - `events` parses SSE from a streaming `fetch`, with the same `since=` catch-up.

`sse.ts` keeps its backoff and `since` logic and calls `transport.events` underneath.

### D3. One component tree, with layout as a signal
`layout: 'desktop' | 'phone'` is a context value. The shared parts stay shared:
- the turn list, rendering, diagrams cache, search state, composer logic and ask forms.

The phone swaps only the shell parts:
- `Header` becomes a compact header with host actions;
- `TurnsPanel` becomes a drawer;
- `FilesPanel` and the search bar become sheets;
- a swipe handler (horizontal intent, ignoring gestures that start inside scrollable code, tables or diagrams);
- the full-screen composer sheet.

The keymap is not installed in the phone layout.

### D4. The ask pipeline
```
 Claude ── tool.call / tool.check / Elicitation ──► mod
   mod ── POST /ask {session,id,kind,payload,answerable} ──► daemon (ingest.sock)
   mod ── stream GET /ask/<id>/wait ◄── first remote answer
 daemon ── SSE ask / ask-done ──► pages (desktop, embed) ;  /api/asks/events ──► herdr-mobile host
 page/phone ── POST /api/s/<id>/asks/<askId>/answer ──► daemon ──► the mod's wait stream
   mod ── delivers (D5) ──► Claude ;  mod ── POST /ask/<id>/done {by} ──► daemon
```

The ask id is the `tool_use_id`, or the elicitation id. The mod publishes before calling `next(e)`, so the ask appears as the dialog opens.

- **AskUserQuestion and ExitPlanMode.** A `tool.call` hook with a matcher on the tool:
  - It races `next(e)`, the terminal's dialog, against the wait stream.
  - The terminal wins: the mod posts `done {by:"terminal"}` and returns its result.
  - The remote side wins: the mod delivers the answer by D5's chosen path, then posts `done {by:"desktop"|"phone"}`.
- **Permission.** Remote choices are "Allow once" (digit 1, always the first row) and "Deny and interrupt" (Escape). The person chose Escape, which interrupts the turn, because the mod can't tell which row is "No" (3 or 4 rows, varying per call). A `tool.check` hook:
  - It calls `next(e)`. If the verdict is `ask`, it publishes an ask of kind permission, then returns the verdict unchanged, so the engine's dialog opens.
  - The existing `tool.call` wrapper sees the call finish, whether it ran or was denied, and posts `done`.
  - A remote answer is always delivered by keys (D5).
- **Elicitation: out of scope (decided after S3).** A mod can't hear it in 2.1.352, so the specs drop it. The mod keeps a dormant hook that publishes `answerable:false` if a later build lets mods hear it. Enabling it is a follow-up change.
  - *Spike S3 (Claude Code 2.1.352, a stdio MCP server calling `elicitation/create`):*
    - The `Elicitation` hook runs *before* the dialog. While a command hook runs, the terminal shows only "running Elicitation hook" and no dialog. When the hook returns `{hookSpecificOutput:{hookEventName:"Elicitation", action:"accept", content}}`, the server gets that answer and the dialog never opens.
    - So a hook can answer remotely only by hiding the terminal's dialog while it waits. That breaks "the terminal keeps its dialog", so it is not used.
    - A mod's `classic.Elicitation` hook was skipped in the test ("cc-plugin-sec-default ran first"), and `ClassicResult` has no elicitation action field. It can observe at best.
    - The mod has no signal that the dialog is open or closed: `ui.render` has no component for it.
    - Keys work: with the dialog open, type the text into the focused field, Enter (moves to Accept), Enter (accepts); for decline, Enter, Right, Enter. 6 of 6 runs delivered the expected `{action, content}` to the server (4 accept, 2 decline). Esc cancels.
    - **Consequence:** elicitation is `answerable:false` until the keys path exists and the dialog's presence can be detected. The key map above is the starting point for a later change. Only `form` mode was tried, not `url`.
- **`answerable`** is set by the mod for each ask, from its kind and from what delivery path is available. A missing driver or a failed spike gives `false`.

### D5. Delivering a remote answer: return first, keys as fallback
1. **Return.** Only where S1 shows that a `tool.call` hook's returned `result` closes the open dialog:
   - questions return `{questions, answers}` in the tool's output schema;
   - a plan returns approval as the tool's result, or rejection as `{deny: feedback}`.
2. **Keys.** In every other case:
   - The mod turns the answer into the dialog's key sequence:
     - permission: the choice's digit;
     - question: arrow, Space and Enter per question, Tab between questions, typed "Other" text;
     - plan: the choice's digit, plus the feedback text.
   - It asks agents-bridge to press them with a new client op, `agent.keys {agent, keys}`, which the bridge routes to the agent's driver as `driver.keys`. It exists from bridge protocol 1.1, and the mod checks the version at `hello`. This is a companion change in agents-bridge (`driver-keys`); its herdr-app driver already presses keys.
   - Before pressing, the mod checks that the dialog for this `tool_use_id` is still the one showing, through `ui.render` on `AskUserQuestion`/`Ask` recording the open id.

*Why the mod and not the herdr-mobile host presses keys:* the desktop page needs the same path without a phone, and only the mod knows the dialog's shape and whether it is still open.

*Alternative:* the herdr-mobile host writes bytes to the terminal, as quick replies do. Rejected: it gives the desktop no parity and doesn't know whether the dialog is still open.

#### Spike results (S1, S2)
Run on Claude Code 2.1.352, in `tmux -L spike` with a scratch mod, default permission mode, `--model haiku` for the loops. Evidence is in the spike scratch folder, not the repo.

**S1: returning a result while `next(e)` is pending.**
- AskUserQuestion: the hook started `next(e)`, and after 3 s returned `{result:{questions, answers}}`.
  - (a) The terminal's dialog closed at once.
  - (b) Claude received the hook's answers: the transcript shows "Answered Claude's questions: Pick a color? → Red …" and the model repeated them.
  - (c) Nothing broke. A key typed after the close landed in the prompt box. The pending `next(e)` then resolved on its own with "The user doesn't want to proceed… rejected" (`isError`), which the hook discards.
  - The result needs the tool's own shape: `{questions, answers: {<question text>: <label>}}`, where a multi-select value is the labels comma-joined. A normal answer also carries `annotations:{}`. 3 runs.
- ExitPlanMode: the same race.
  - A returned `{result:{plan, isAgent:false, filePath}}` closed the dialog, and Claude was told the plan was approved (1 run).
  - **The permission mode did not change.** The status line stayed "plan mode on" while Claude believed plan mode was off. The approval choices (digits 1 and 2) do change it. So approval can't use the return path.
  - A returned `{deny:"split step 3"}` closed the dialog. Claude got `Error: split step 3` and stayed in plan mode (1 run).
- There is no way to cancel the pending `next(e)`. `next.signal` exists but was not aborted at the time of the return. Returning is the cancel: the dialog closes, and `next(e)` resolves as rejected.

**S2: the keys.**
- *Permission* (Bash). Digits select at once, with no Enter.
  - The choices vary by call: 1 Yes, 2 "Yes, and don't ask again for …" (when offered), then "switch to auto mode", then No last. A variable-expansion command showed only Yes, "switch to auto mode", No.
  - Read the digit of "No" and of "Yes" from the screen. Do not hard-code 3 or 4.
  - 20 of 20 runs right after 3 trial runs (10 Yes via `1`, 10 No via the screen's No digit; the file was created or not, accordingly).
- *AskUserQuestion*. Digits do NOT select: they are typed into the prompt box ("Send or clear your message to answer"). Use the arrows.
  - Tabs: Ask, one per question, then Submit.
  - Single-select: Down to the option, Enter selects it and moves to the next tab.
  - Multi-select: Down moves, Space toggles; the last row "Type something else" takes typed text directly (it ticks itself). Down to "Next", Enter moves on.
  - Single-select "Other": Down to the last row, type the text, Enter.
  - Submit tab: the focus starts on "Submit answers" (the other is Cancel), so Enter submits. Esc cancels the whole dialog.
  - Sequences used: `Enter Space Down Down Space Down Down Enter Enter` (Red; Apple and Plum) and `Down Down <text> Enter Down Space Down Down <text> Down Enter Enter` (Other "foo"; Pear and Other "kiwi"). 20 of 20 runs (24 with trial runs), checked against the answers Claude received. Keys went 0.25 s apart.
  - The dialog must be open before the first key: a key sent early goes to the prompt box. Detect it by the screen, not by the user's own text.
- *Plan approval* (ExitPlanMode): "1. Yes, and use auto mode", "2. Yes, manually approve edits", "3. Tell Claude what to change".
  - Digits 1 and 2 select at once. Digit 2 ended plan mode, and the status line changed to "manual mode".
  - Digit 3 only moves the focus. Type the feedback, then Enter. Claude receives the text and stays in plan mode (5 of 5 runs).
  - The choices shown change with the state (this build had no "clear context" row), so read the labels from the screen. Digit 2 was tried once, digit 1 not at all.
- *Not measured*: `tool_use_id` matching through `ui.render`, a real agents-bridge `agent.keys` (tmux stood in), other terminal sizes, and other Claude Code versions.

**Consequences for D5:**
- Questions: use the **return path**. It closes the dialog, needs no key driver, and the answers are exact. Keys remain the fallback and have a measured map.
- Plan approval: **keys only** (digits 1 and 2, read from the screen), because a returned result leaves the mode in plan. Rejection with feedback can use `{deny: feedback}` (stays in plan mode, as wanted) or digit 3 plus text.
- Permission: **keys only**, by the digit read from the screen. `tool.check` can't answer the dialog.
- Elicitation: see D4.

### D6. The daemon's ask registry
It is in memory, per session, and holds `Ask {id, kind, payload, answerable, openedAt, state: open|delivering|closed, by?, outcome?}`.

- **Socket routes, for the mod:** `POST /ask`, `POST /ask/<id>/done`, and `GET /ask/<id>/wait`, which streams one line and then ends.
- **TCP routes:**
  - `POST /api/s/<id>/asks/<askId>/answer {answer, from}`:
    - 200 when it is handed to the mod's waiter;
    - 409 `already_answered` once delivering or closed;
    - 410 `closed` when unknown;
    - 503 `no_waiter` when the mod isn't listening; the ask stays open.
  - `GET /api/asks/events`, all sessions.
- The index carries `asks`. The events `ask` and `ask-done {id, by, outcome}` take part in the session's `seq` ring, so `since` catch-up includes them.
- On a daemon restart the registry is empty. The mod's wait stream breaks, and it republishes its open asks on reconnect.

The first `answer` moves the ask to `delivering` atomically in the single-threaded daemon, so a second answer gets 409.

### D7. Proxy access
`/api/*` also accepts `Authorization: Bearer <token>` in place of the cookie or `?k=`.

- The Host check stays.
- A write with the Bearer token needs no custom header and no Origin check, because browsers can't attach it cross-site without a CORS preflight that the daemon refuses. Instead, a request that carries both an `Origin` header and the Bearer token is refused, so a page that somehow has the token can't use this path.
- `mdp daemon --ensure` adds `protocol` to its JSON.
- `GET /api/s/<id>/status` returns `{known, live, title}`.

### D8. herdr-mobile side (companion change in herdr-app)
**Host:**
- `mdp/` module, for each machine:
  - It runs `mdp daemon --ensure`: locally with `spawn`, remotely over the same ssh route web panes use. `mdp` must be on that machine's `PATH`; when it is missing, `tools` reports it with an install hint.
  - It caches `{port, token, protocol}`, and ensures again on a refused connection or a 401.
- `/api/mdp/:machine/*` forwards to the daemon with the Bearer token, streaming SSE through. Locally it dials `127.0.0.1:port`; remotely it uses the ssh tunnel (`web/upstream.ts` `childDuplex`).
- The agent's session id is the base name of its `claude.transcript` label.
- One `/api/asks/events` follower per machine, active while the host runs, turns asks into the existing alert kinds: a push plus an Inbox "Needs you" row that opens the conversation with the ask sheet.

**App:**
- Tapping an agent row opens the conversation screen (`#/chat/<machine>/<address>`), which mounts the embed with the phone layout.
- A header action, Terminal, swaps to the existing xterm view, and a Conversation action swaps back.
- Agents with no transcript, or with no reachable daemon, open the terminal as today.

### D9. Version compatibility
- The index and `--ensure` carry `protocol {major, minor}`. The daemon adds fields only within a major version.
- The embed supports a single major. On a mismatch it renders the "update" notice.
- The desktop page is unaffected, since the daemon always serves its own matching page.

## Risks / Trade-offs

- [S1 fails: a returned result doesn't close the open dialog] → Every remote answer goes through keys (D5.2). The race and the specs stay as they are.
- [S2: key sequences are brittle across Claude Code releases] → The mod drives only a dialog whose `tool_use_id` matches. Key maps live in one module with tests against recorded dialog layouts. A failed delivery reopens the ask with the reason, and the terminal still works.
- [S3: a mod can't hear elicitation] → Dropped from this change's specs, with the dormant hook kept for later.
- [Remote deny interrupts the whole turn] → Labelled "Deny and interrupt" on every surface, so nobody expects the terminal's "No".
- [The person types in the terminal while a remote answer is being keyed in] → The `delivering` state is short. The mod checks the dialog is still open between keys, and stops if it isn't.
- [Bundle size on the phone] → Mermaid and highlight.js stay lazy chunks, and the service worker caches them after the first load.
- [Different daemon versions across machines] → D9's protocol check is per mounted session, so one old machine doesn't block the others.
- [The token passes through the herdr-mobile host] → It is the same user on the same machine, and the host already holds stronger credentials. The token never reaches the phone.

## Migration Plan

1. Archive `prompt-bridge`, so `prompt-composer` exists as a main spec.
2. Ship the viewer: the transport refactor (no behaviour change), the ask registry, the mod hooks, desktop ask forms and composer buttons, proxy access, and the embed build. The desktop page works on its own.
3. Ship agents-bridge's `agent.keys` (its `driver-keys` change). Until then, asks that need keys are `answerable:false`.
4. Ship herdr-mobile's companion change: the host `mdp/` module, the conversation screen and ask alerts.
5. Rollback: herdr-mobile without the module opens terminals as today. The daemon's new routes are additive.

## Open Questions

- The order of plan-approval choices (auto-accept edits / manual approve / keep planning) as Claude Code shows them at implementation time. This only affects D5's key map and the form's labels, both taken from the dialog then.
