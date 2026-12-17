# Tasks

## 1. Prerequisites and spikes

- [x] 1.1 Archive the `prompt-bridge` change (`openspec archive prompt-bridge`), and verify that `openspec list --specs` lists `prompt-composer` and that `openspec validate mobile-viewer --strict` shows no "target spec does not exist" notice.
- [x] 1.2 Spike S1, in a throwaway mod in a test session (an isolated herdr-app, per the live-test rule): a `tool.call` hook on AskUserQuestion races `next(e)` against a timer and returns `{result}`. Record in design.md D5 whether the terminal's dialog closes and Claude receives the answer; do the same for ExitPlanMode with a result and with `{deny}`.
- [x] 1.3 Spike S2: press a permission choice's digit, then a two-question AskUserQuestion's key sequence (arrows, Space, Tab, Enter, "Other" text), into a live dialog through herdr-app send-keys. Record the key maps and their reliability over 20 runs in design.md D5.
- [x] 1.4 Spike S3: find out whether an MCP elicitation can be answered while its dialog shows (hook or keys). Record the result in design.md D4, and mark elicitation `answerable:false` there if neither way works.

## 2. Transport refactor (no behaviour change)

- [x] 2.1 Add `src/web/conversation/data/transport.ts` with the `Transport` interface and the `sameOrigin` implementation (`EventSource` events). Verify with unit tests for path building and event delivery.
- [x] 2.2 Move `session.ts`, `sse.ts`, `blobs.ts`, `draft.ts` and `FileView.tsx` onto the transport, taken from a context. Verify that `npm test` and `npm run e2e` pass unchanged.
- [x] 2.3 Add a fetch-stream `events` helper that parses SSE (`id`, `event`, `data`, multi-line data, reconnect with `since`). Verify with unit tests against recorded daemon streams, including a dropped connection.

## 3. Daemon: asks and proxy access

- [x] 3.1 Add the ask registry and socket routes (`POST /ask`, `POST /ask/<id>/done`, `GET /ask/<id>/wait`). Verify with route tests: publish, one wait answer, done, and asks dropped on restart.
- [x] 3.2 Add `POST /api/s/<id>/asks/<askId>/answer` with the 200, 409, 410 and 503 outcomes, `asks` on the index, and `ask` and `ask-done` in the session event ring. Verify with route tests, including two concurrent answers where exactly one is delivered, and `since` catch-up.
- [x] 3.3 Add the `GET /api/asks/events` all-sessions stream. Verify that a route test receives an ask from a session with no page open within 1 second.
- [x] 3.4 Accept `Authorization: Bearer` on `/api/*`, refusing it together with an `Origin` header and keeping the Host check. Add `protocol` to the index and `--ensure`, and add `GET /api/s/<id>/status`. Verify with http and route tests: header token ok, header with Origin refused, wrong Host refused, cross-site answer refused.
- [x] 3.5 Document the proxy access, the ask routes and `protocol` in README's "How it works". Verify that the documented `mdp daemon --ensure` output matches a real run.

## 4. Mod: publishing and delivering asks

- [x] 4.1 Add the ask client in `hooks/` (publish, wait stream with reconnect and republish, done), with injected dependencies like `bridge-client.ts`. Verify with unit tests: republish after the wait stream breaks, done after a terminal answer.
- [x] 4.2 Hook `tool.call` on AskUserQuestion and ExitPlanMode with the race from D4, delivering by return or by keys as the spikes decided. Verify with unit tests for both winners, and live in an isolated herdr-app: answering from a `curl` to the answer route closes the terminal dialog, and Claude receives the answer.
- [x] 4.3 Hook `tool.check` to publish permission asks when the verdict is `ask`, and close them from the `tool.call` wrapper. Verify live: a pending Bash permission appears in `/api/asks/events`, and an "allow once" answer runs the command without adding a rule.
- [x] 4.4 Add the key-map module (permission, question, plan) and the open-dialog check through `ui.render` recording the open `tool_use_id`. Verify with unit tests against the layouts recorded in 1.3, and that no keys are sent when the dialog has closed.
- [x] 4.5 Keep the Elicitation hook dormant and `answerable:false` (elicitation is out of scope after S3: mods can't hear it in 2.1.352). Verify that the hooks unit tests cover publish-without-blocking and close on `ElicitationResult`.

## 5. Desktop page: ask forms and composer buttons

- [x] 5.1 Add the ask forms (question, plan, permission; the elicitation form is kept for later) as shared components, and the "asking" banner with the `a` key, keyboard operation and the "answered elsewhere" close. Verify with e2e specs using a stand-in ask publisher: multi-select with Other, pick by digit, Esc leaves the ask open, and the form closes on an `ask-done` from another surface.
- [x] 5.2 Add the Send and Steer buttons to the composer. Verify with e2e: the button sends like Cmd+Enter, and Steer is hidden when steering isn't supported.
- [x] 5.3 Document the asking banner, the `a` key and the buttons in README (Use, Keys, composer section). Verify that the keys table matches `keys.ts`.

## 6. Phone layout and the embed build

- [x] 6.1 Add the `layout` context and the phone shell: compact header with host actions, turns drawer, files and search sheets, follow pill. Verify with e2e at a 390×844 viewport: no horizontal page scroll, and the drawer and sheets open and close.
- [x] 6.2 Add swipe navigation that ignores gestures starting in scrollable code, tables and diagrams, and the full-screen diagram view with pinch, pan and swipe. Verify with touch-emulated e2e: a swipe changes the turn, a swipe in an overflowing code block doesn't, and closing a diagram restores the scroll position.
- [x] 6.3 Add the full-screen composer sheet (writes the draft on `visibilitychange` hidden) and the ask sheet opened from the banner, stepping through several asks. Verify with e2e: backgrounding writes the draft, and two open asks step in order.
- [x] 6.4 Add `src/web/embed/index.tsx` (`mountConversation`, `unmount`, actions, `on` callbacks, protocol check) and `vite.embed.config.ts` emitting `dist/embed/`, with Solid bundled and CSS scoped. Verify with a harness page that mounts it with a fake transport, then unmounts with no listeners or workers left, and shows the "update" notice on a major mismatch.
- [x] 6.5 Add the embed build to `npm run build`, commit `dist/embed/`, add the `exports` entry `./embed` to `package.json`, and document consuming `dist/embed/` (the transport contract, the actions, the callbacks) in README. Verify that `npm run build` produces `dist/embed/` with the worker and Mermaid chunk.

## 7. Integration

- [x] 7.1 End-to-end in an isolated herdr-app with the companion herdr-mobile change on a dev host: open an agent from the phone (Chrome devtools mobile emulation), see live turns, send a prompt, answer a question and a permission ask from the phone while the terminal shows them, and confirm that the desktop page's form closes. Record the result in this change.

## Workflow follow-up

- Companion change in herdr-app: `openspec/changes/mobile-conversation` (design D8): the host `mdp/` module and `/api/mdp/:machine/*`, an asks follower feeding existing alerts, the conversation screen with the Terminal switch, and the package dependency.
- Companion change in agents-bridge: the `driver-keys` change: client op `agent.keys`, bridge protocol 1.1 (design D5).
- Follow-up change: elicitation asks, once Claude Code lets a mod hear them (S3 key map in design D4).
- Archive this change after review.
