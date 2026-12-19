# Tasks

Group headings end with the part that applies them: `[backend]` (mod, daemon, shared, agents-bridge, herdr-app host), `[ui]` (`src/web`, CSS, embed, UI e2e) or `[integration]`. Every live step runs in isolated sessions only: a scratch `MDP_RUN_DIR` and `AGENTS_BRIDGE_DIR`, a scratch Claude session with the mod loaded by `--plugin-dir`, and for herdr a separate instance with its own `HERDR_APP_HOME` and `HC_SESSION`. Never the user's running daemon, bridge or herdr-app window.

## 1. Verification spikes in isolated sessions [backend]

- [x] 1.1 With a scratch probe mod in an isolated session, open a permission dialog (a Bash call in default mode) and call `$.turn.abort({turnId})` while it is open. Record in design.md (Risks, "Unverified") whether the dialog closes, whether the viewer's ask for it ends (`ask-done`), and what `session.info().state` reports after. If the ask stays open, add the mod's explicit ask close to task 3.3. Verify: the note is in design.md and the scratch session and daemon are torn down.
- [x] 1.2 In an isolated session with the editor in vim mode, put the prompt box in NORMAL mode and send `ESC [ Z` (Shift+Tab) to the terminal. Record whether `state.set` for `engine/mode` fires, and the same for INSERT mode and for an empty and a non-empty box. If NORMAL mode does not cycle, record the fallback chosen (refuse as `unsupported`, or press `i` first) in D4. Verify: the note is in design.md D4.
- [x] 1.3 In an isolated session with a scratch `CLAUDE_CONFIG_DIR`, call `$.config.set({key:'model', value:'sonnet'})`, end the session and start a new one. Record in D5 whether the new session starts on `sonnet` (the choice is saved as the default) and which settings file changed. If it is not saved, correct D5, the proposal's line and the UI's "saved as default" text (model only). Verify: the note is in design.md D5.
- [x] 1.4 Re-measure the Shift+Tab cycle order and the per-press `state.set` latency on the installed Claude Code version, with and without bypass allowed. Verify: D4's `CYCLE` and the 1.5 s timeout match what was seen, or are corrected.

## 2. Shared protocol and types [backend]

- [x] 2.1 Add `src/shared/controls-protocol.ts`: `Mode`, `CYCLE`, the looseness order, `ControlsState` (with `effort.pending?`), the request and result shapes, the error codes, `CommandEntry`, the `paths` item `{path, dir, edited?}`, and the pure `modePathAllowed(from, to, status, offered)`. Verify: `src/shared/controls-protocol.test.ts` covers every from/to pair of the cycle while busy, idle and waiting, and a cycle without bypass and auto.
- [x] 2.2 Add `SessionIndex.controls?`, `SseEvents.controls` in `src/shared/model.ts`, and bump `PROTOCOL.minor` in `src/shared/ask-protocol.ts` (take the next free number if another change has bumped it). Verify: `npm run typecheck` passes and `src/daemon/version.test.ts` is updated and passes.

## 3. Mod: control connection, Stop, state reports [backend]

- [x] 3.1 Add `hooks/control-client.ts`: the `GET /control/wait` stream on the ingest socket, results by `POST /control/<id>/result`, reconnect with backoff, re-bind on `session.load`, the 60 s backoff on 404 from an older daemon (D1, D11). Verify: `hooks/control-client.test.ts` covers a request and its result, reconnect after the daemon restarts, re-bind to a new session id, and the 404 backoff.
- [x] 3.2 Report the controls: build `ControlsState` from `state.get` mode, `config.list`, `session.model()`, `session.info()`, the last `turn.step` effort or the settings read, and `session.cwd()`; push `POST /controls` debounced to 100 ms on the hooks listed in D5; track `offered` from sightings (D4). Verify: unit tests with a fake `$` cover each hook causing one push, the debounce, effort from a turn and from settings, a locked and a missing thinking row.
- [x] 3.3 Stop: track the main loop's turn id from `turn.start`/`turn.complete` and answer `stop` with `$.turn.abort` or `idle` (D3), with the result of spike 1.1 applied. Verify: unit tests cover stopped, idle, a second Stop, and a background agent's turn not counting.
- [x] 3.4 Model, effort and thinking requests (D5): option and lock checks, `config.set`, `command.run` for effort with `queued` while busy, and `effort.pending` set and cleared. Verify: unit tests cover a bad value, a locked row, a `{deny}`, effort done when idle and queued when busy, and `pending` cleared when the level applies and on `session.load`.
- [x] 3.5 Wire the client in `hooks/register.tsx` and document the control channel in `README.md`'s mod section. Verify: `npm run typecheck:hooks` and `npm test -- hooks` pass.

## 4. Mod: permission mode by keys [backend]

- [x] 4.1 Add the mode-cycling keys next to `hooks/ask-keys.ts`: the bridge capability check (`backtab`, protocol minor 2), one press at a time, the wait for `state.set` with a 1.5 s timeout, the stop conditions (target reached, 6 presses, back at the start), and the results of spikes 1.2 and 1.4. Verify: unit tests with a fake bridge and fake state events cover reaching each target, `mode_unavailable` with the mode back at the start, a press that changes nothing, and no press at all when the bridge is at minor 1.
- [x] 4.2 Apply the rules before pressing: `waiting` refused, the busy path rule through `modePathAllowed`, `confirm_required` for bypass and auto, and the `/plan` fallback with `switchable` `'plan-only'` and `'no'` (D4). Verify: unit tests cover each refusal pressing no key, plan entered through `command.run` when keys are unsupported, and `queued` while busy.

## 5. Mod: slash commands and the command list [backend]

- [x] 5.1 In `hooks/bridge-client.ts`, route a submit or steer of `/name args` to `$.command.run`, with the unknown-command and "starts with / but is not a command" refusals, and report a busy run to the queue client (D6). Verify: `hooks/bridge-client.test.ts` covers a known command with and without arguments, a multi-line argument, an unknown name (not applied, draft kept), `/usr/bin/foo`, a steer treated as a submit, and the queued and entered reports.
- [x] 5.2 Send the command list (`POST /commands`) at session start and load, after each `command.run`, and on a `commands` control request (D8). Verify: unit tests cover each trigger and the mapping to `{name, description, source, plugin?}` in the engine's order.

## 6. Daemon: control relay and routes [backend]

- [x] 6.1 Add `src/daemon/controls.ts`: one wait stream per session (the newest replaces the older), the request relay with the 10 s timeout and dropped late answers, the controls and command caches, `available`, and the `controls` event through the session's hub ring. Verify: `src/daemon/controls.test.ts` covers relay and result, unavailable with no stream, timeout, a replaced stream, unavailable after the stream closes, and `since=` catch-up carrying the event.
- [x] 6.2 Register the routes in `src/daemon/routes.ts` with `guard()`: `GET controls`, `POST stop`, `POST controls`, `GET commands` (ETag, the 30 s refresh with a 1 s wait), and `controls` on `GET index`; the error mapping of D2; `confirm_required` checked before relaying; the absolute `cwd` never served. Verify: `src/daemon/routes-controls.test.ts` covers each route's success, each error code, a cross-site POST rejected with nothing relayed, the Bearer path, `304` for an unchanged catalogue, and no absolute path in any answer.
- [x] 6.3 Log each relayed request in `daemon.log` (op, key, mode and model values, the mode before and after, `from`, result, duration; never prompt text). Verify: `src/daemon/daemon-log.test.ts` covers a confirmed bypass line and that an effort or Stop line holds no prompt text.

## 7. Daemon: workspace path completion [backend]

- [x] 7.1 Add `src/daemon/paths.ts`: the `git ls-files` listing by `execFile` with its limits, the bounded walk fallback, derived directories, the 100,000 cap with `truncated`, and the per-root cache (stale-while-rebuilding, dropped on edited-file changes and after 10 minutes unused) (D9). Verify: `src/daemon/paths.test.ts` builds scratch git and non-git trees and covers ignored files left out, a new untracked file appearing, symlinks not followed, the cap, and a second query answered from the cache.
- [x] 7.2 The match and score, the empty-query order, the `edited` mark, and `GET paths` with `q` and `limit` bounds. Verify: tests cover base-name over directory matches, contiguous over scattered, shorter first, edited files first, `../../etc/passwd` returning only workspace paths, `limit` clamped to 100, an ended session answered as unavailable, and matching 100,000 synthetic paths in under 50 ms.

## 8. agents-bridge: the `backtab` key [backend]

- [x] 8.1 In `~/workspace/personal/agents-bridge`, add `backtab` (Shift+Tab, `ESC [ Z`) to the `agent.keys` vocabulary (`src/agent_ops.rs`, `src/drivers/mod.rs`), bump the protocol to 1.2, and update `SPEC.md` 9.6 and the version notes. Verify: `cargo test` passes with new cases for a sequence with `backtab`, and for a client at minor 1 still being served.
- [x] 8.2 Map `backtab` in the herdr-app driver (`src/drivers/herdr_app.rs`) for `terminal.send_key` and the `hc keys` fallback. Verify: `cargo test` covers the mapping, and in an isolated bridge with a scratch `AGENTS_BRIDGE_DIR` an `agent.keys` call with `backtab` changes the mode of a scratch Claude session.

## 9. herdr-app: key mapping and the host proxy [backend]

- [x] 9.1 In `~/workspace/personal/herdr-app`, make `terminal.send_key` accept the `backtab` name (as `shift-tab`); `hc keys` lives in herdr-core and takes `shift+tab`, which the bridge's hc fallback sends (`src/terminal.rs`, `src/commands.rs`, `src/SKILL.md`). Verify: the crate's tests cover the key, and `hc keys <t> shift+tab` plus `agent.keys backtab` in a separate herdr-app instance (`HERDR_APP_HOME` and `HC_SESSION` of its own) cycles a scratch session's mode.
- [x] 9.2 In `mobile-web/host/src/mdp/proxy.ts`, add to `allow()`: GET `controls`, `commands` and `paths` (query `q`, `limit` only), POST `stop` and `controls` with `X-Request-Id`. Verify: the host's proxy tests cover each route forwarded with the Bearer token and `x-mdp: 1`, an unknown query parameter dropped, a POST without `X-Request-Id` refused, and a retried Stop de-duplicated.

## 10. Page data and the composer's zones [ui]

- [x] 10.1 Add `controls` to `SSE_NAMES` (`data/transport.ts`) and `state.controls` to `data/session.ts`, from the index and from `controls` events, keeping the newer `rev`. Verify: `data/transport.test.ts` and a new session-store test cover the event, an older `rev` ignored, and an index without `controls`.
- [x] 10.2 Give `Composer.tsx` the shared zones of design.md "The composer's layout": `.composer-field` with `.composer-lead` and `.composer-trail`, `.composer-row` with `.composer-tools` (create the ones `prompt-attachments` has not yet added; reuse them if it has). Verify: `e2e/composer.spec.ts` and `e2e/phone-compose.spec.ts` pass unchanged, with no visual change when the controls are unavailable.
- [x] 10.3 Add `controls/state.ts` (`canControl`, per-key pending, `controlError`, `openControl`, the request helpers, `resetControls`) and `controls/labels.ts`. Verify: `controls/state.test.ts` covers one request per key at a time, an answer's `state` applied over a late event, each error code's text, and the error clearing on the next success.
- [x] 10.4 Add `e2e/control-stub.ts`: a fake mod that holds `/control/wait` on the scratch daemon's ingest socket, pushes `ControlsState` and a command list, and answers requests as a test scripts them (delays, errors, step-by-step mode events). Verify: a smoke test in `e2e/controls.spec.ts` sees the index's `controls.available` flip when the stub connects and disconnects.

## 11. Stop [ui]

- [x] 11.1 `controls/StopButton.tsx` in the desktop row and its states (shown while working, "Stopping…", gone when idle, enabled again with a note on failure), and the bar without a field when the agent is unreachable (U1, U2, U14). Verify: `e2e/controls.spec.ts` covers Stop appearing with the "Working…" indicator, one request sent on a double click, the button gone when the stub ends the turn, a queued line staying, a 504 showing the note, no Stop without controls, and Stop shown with no text field when the bridge stub is down.
- [x] 11.2 The Cmd/Ctrl+`.` key in `keys.ts` and in the composer's `onKey` (U3), and the key in `README.md`'s key list. Verify: e2e covers the key from the page and from the composer (text and focus kept), nothing sent when idle, and Esc in the composer still writing the draft and leaving with the turn running.

## 12. Mode chip, picker and confirmation [ui]

- [x] 12.1 `controls/ControlChips.tsx` (mode chip) and `controls/Surface.tsx` (the desktop popover), with the mode names, icons and colour tokens for both themes in `controls.css`. Verify: e2e covers the chip's text for each mode, the chip following a stub event without a reload, and no chips when the controls are unavailable; a contrast check of each `--mode-*` token on `--panel` in both themes is at least 4.5.
- [x] 12.2 `controls/ModePicker.tsx`: the list, the "Not seen in this session" group, the disabled states and reasons of U6 through `modePathAllowed`, and the pending display of U5. Verify: e2e covers picking Plan with two stepped events (the chip never reads "Accept edits", then reads "Plan"), `mode_unavailable` showing the reported mode and the note, "Default" disabled with its reason while busy in plan, every mode disabled while waiting, plan-only, and a second pick refused while one is pending.
- [x] 12.3 The confirmation for bypass and auto (U7). Verify: e2e covers no request on Cancel, Esc and a backdrop click, one request with `confirm: true` on confirm, focus on Cancel at opening and back on the chip after.
- [x] 12.4 Page keys `m` and `M`, the pickers' keyboard operation and roles, `controlsOpen` standing the keymap down (U16), and the keys in `README.md`. Verify: `e2e/keys.spec.ts` gains cases for `m` → ArrowDown → Enter requesting the next mode, `j` not scrolling while a picker is open, `m` typed in the composer going into the text, and Esc returning focus to the chip.

## 13. Model settings [ui]

- [x] 13.1 The model chip and `controls/ModelPicker.tsx`: models, effort, thinking, the "saved as default" line, locked and missing settings, per-row pending (U8). Verify: e2e covers the chip reading "opus · high", picking `sonnet` mid-turn, a `400 bad_value` note, thinking locked and thinking missing, the default line present, and two changes in one opening.
- [x] 13.2 The queued effort display from `effort.pending`. Verify: e2e covers the chip reading "high → low" with the waiting mark after a `queued` answer, the same on a second page of the session, and "low" after the stub applies it.

## 14. Slash-command autocomplete [ui]

- [x] 14.1 `complete/trigger.ts`, `complete/insert.ts` and `complete/commands.ts` (catalogue fetch with ETag, the tiered match). Verify: unit tests cover the trigger at every caret position of `/comp arg`, `see src/web`, the tiers (`prop` → `opsx:propose` after names that start with it), the terminal's order kept inside a tier, and the insertion with the caret after the space.
- [x] 14.2 `complete/CompleteList.tsx` as the listbox above the field, the combobox ARIA, the keys of U12, and the live region. Verify: `e2e/complete.spec.ts` covers the list opening on `/`, name, description and source in a row, ↑/↓ and wrap, Enter and Tab choosing without sending, Esc closing the list only and a second Esc leaving the composer, the list staying closed for that word, Cmd+Enter sending as typed, `aria-activedescendant` following the highlight, and the bar's height (`--composer-h`) unchanged while the list is open.
- [x] 14.3 The command hint, the "Run" label and the unknown-command note (U10). Verify: e2e covers `/compact keep the plan` showing the description and "Run", `/nosuch thing` showing the note and still sending, and a refused send keeping the text with the reason.

## 15. File mention autocomplete [ui]

- [x] 15.1 `complete/paths.ts` (debounce, abort, stale answers dropped, unavailable back-off) and `complete/marks.ts`. Verify: unit tests cover an older answer not replacing a newer one, the abort of a request in flight, the marks for `comp` in `src/web/conversation/Composer.tsx`, and the `@` trigger (`@` at the start, after a space, `me@example` not a trigger, an open `@"`).
- [x] 15.2 File rows in `CompleteList.tsx`: marked name, directory, the "edited" tag, directories that keep the list open, the mention form with quoting, "No files match", the truncated footer. Verify: `e2e/complete.spec.ts` (against the real daemon and a scratch git workspace) covers `look at @comp` listing the file, choosing it, `docs/My Notes.md` inserted quoted, walking into a directory with two Enters, an empty `@` listing the edited file first, and no list for an ended session.

## 16. Phone layout [ui]

- [x] 16.1 `phone.css` and `Composer.tsx`: Stop and the mode badge in `.composer-trail`, the chips in the expanded row with short names, 44 px targets (U2, U13). Verify: `e2e/phone-controls.spec.ts` at 375×812 covers the collapsed bar staying one row of the same height with Stop and the badge, Stop keeping focus and text when tapped with the field focused, no horizontal overflow with bypass, `sonnet[1m]`, `xhigh` and Steer shown, and every new control's box at least 44×44.
- [x] 16.2 Pickers and the confirmation as bottom sheets, with the draft written at opening and focus returned to the field at closing. Verify: e2e covers the mode sheet from the collapsed bar without focusing the field, the model sheet from the expanded bar and focus back in the field with its text, the disabled reason visible as text, and the bypass confirmation sheet sending nothing before confirm.
- [x] 16.3 The list on the phone: above the field, as wide as the bar, at most 4.5 rows of 44 px, never under the header, its own scrolling (`phone/swipe.ts` stands down). Verify: e2e at 375×812 with an emulated keyboard (`visualViewport` height 430) covers the list's box between the header and the field, the bar's height and the page's scroll position unchanged while it is open, a tap choosing with the field still focused, and a drag in the list not changing the turn.

## 17. Embed, themes and motion [ui]

- [x] 17.1 Mount every surface in `appRoot()`, run `controls.css` through `scope-css`, and call `resetControls()` on unmount (U15). Verify: `e2e/embed.spec.ts` gains cases for a picker and a list rendering inside the mount element, no style leaking to the host page, a second mount starting with no open surface or pending request, and a transport that answers 404 for `commands` and `paths` giving a working composer without lists.
- [x] 17.2 Light and dark themes and reduced motion for chips, pickers, sheets and lists. Verify: e2e with `colorScheme: 'light'` and `'dark'` checks the chip and bypass row colours resolve from the tokens, and with `reducedMotion: 'reduce'` no animation or transition runs on a picker, a sheet, the list or the pending mark.

## 18. Integration [integration]

- [x] 18.1 Run `npm test`, `npm run typecheck`, `npm run build` and `npm run e2e` in this repo (the known flake `upgrade.spec.ts` is allowed one retry), `cargo test` in agents-bridge, and the tests and typecheck of `herdr-app/mobile-web/host` and `app`. Verify: all exit 0.
- [x] 18.2 Isolated live check on the desktop page: scratch `MDP_RUN_DIR` and `AGENTS_BRIDGE_DIR` with the new bridge, a scratch Claude session in a scratch git workspace. Stop a long turn; switch default → plan → accept edits; try leaving plan while Claude works (refused); confirm into bypass in a session started with it allowed, and see it unavailable in one started without; change the model mid-turn and the effort while busy (queued, then applied); toggle thinking; run `/compact` and a plugin command from the composer; mention a file with `@` and see Claude read it. Verify: recorded observations in the change's review notes, the bypass line in the scratch `daemon.log`, and the scratch daemon, bridge and session torn down.
- [x] 18.3 Isolated live check on the phone: a separate herdr-app instance (`HERDR_APP_HOME` and `HC_SESSION` of its own, never the user's window) with the rebuilt embed and the new proxy routes, on an iPhone 13 mini or its 375×812 simulator. Check Stop from the collapsed bar, the mode sheet and the bypass confirmation, the model sheet returning to the keyboard, `/` and `@` lists above the keyboard with the bar unchanged, and tap targets. Verify: screenshots or recorded observations in the review notes, and the scratch instance torn down.
- [x] 18.4 Run `openspec validate composer-controls --strict`. Verify: it exits 0.

## Workflow follow-up

- Release agents-bridge first (protocol 1.2 with `backtab`), then herdr-app's driver key mapping.
- Bump this plugin's version to 1.4.0 (`package.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`), rebuild `dist/` (web, daemon, embed), update `README.md`'s changelog line, and commit as `1.4.0: stop, session controls and autocomplete in the composer`.
- In herdr-app: commit the proxy allow-list, bump the bundled viewer embed pin in `mobile-web/app/package.json` to the new commit, rebuild and release.
- Update the installed plugin after merging, as in the previous changes.
- If `prompt-attachments` or `session-status` is applied after this change, it follows design.md "The composer's layout" (zones, ownership, `openControl`); if one landed first, groups 10.2 and 13 rebase onto it. Settle the `PROTOCOL` minor number at merge time.
- Sync the specs and archive the change after review (`/opsx:archive`).
