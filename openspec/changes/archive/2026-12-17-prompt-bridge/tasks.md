# Tasks

Superseded by agents-bridge, kept for the record with no checkboxes. The first version of this change built the bridge inside the daemon: the drafts, agents, exchange, drivers, bridge core, `prompt.sock`, the `/prompt/*` stream transport, the idle-exit counting, `mdp editor`, the mod's `box.dirty` hook, and KoalaVim's `prompt.sock` client. That code is now removed (group 2). The composer and the mod's prompt-API mapping carry over and stay ticked.

## 1. Spike

- [x] 1.0 Earlier spike, still valid: a `void` `$.http.stream` loop started in `session.start` keeps receiving, `$.clock` callbacks can call `$`, a stream's `timeoutMs` is at most 10 minutes, `$.prompt.fill` gives `isFilled:false` with a refusal, and `$.prompt.submit` resolves only after its turn.
- [x] 1.1 In a scratch mod, check that `$.http.fetch` and `$.http.stream` reach `http://127.0.0.1:<port>` of a running `agents-bridge serve` with `Authorization: Bearer`, send no `Origin` header, and trigger no permission prompt. Record the result in design.md's risk entry. If they don't, switch D5 to the `mdp bridge --proxy` fallback before going on.

## 2. Remove the in-daemon bridge

- [x] 2.1 Delete `src/daemon/prompt/` with its tests, `src/daemon/editor.ts` with `editor.test.ts`, `bin/mdp-editor-gedit`, `cli.ts`'s `editor` command, `startPrompt` in `main.ts`, the `editor` field in `daemon.json` (`lifecycle.ts`, `run.ts`) and the protocol-connection counting in the idle exit. Verify that `npm run typecheck` passes and that `grep -r "prompt.sock\|mdp-editor\|startPrompt" src bin hooks` finds nothing.
- [x] 2.2 Shrink `src/shared/prompt-protocol.ts` to the agents-bridge 1.0 types the viewer and the mod use (D6), with the `SPEC.md` section references. Verify that the typecheck, including hooks, passes.

## 3. Viewer daemon as a `ui` client

- [x] 3.1 Add `src/daemon/bridge-discovery.ts`: resolve the state dir (with `AGENTS_BRIDGE_DIR`), read `bridge.json`, and check it with a JSON-lines `hello` within 1 s. Verify unit tests cover the per-OS dir rules, a missing file, a stale file whose port refuses, and a wrong token.
- [x] 3.2 Add `mdp bridge --ensure` to `cli.ts`, which starts `agents-bridge serve --detach` from `PATH` when needed and prints `{port, token, editor}`, `{missing:true}` or `{error}` (D2). Verify tests with a fake `agents-bridge` on `PATH` and an empty `PATH` cover each output.
- [x] 3.3 Add `src/daemon/bridge-client.ts`: the `ui` session, request ids with a 10 s timeout, `subscribe {}`, reconnect with a 0.5/1/2/5 s backoff, and watching `bridge.json` (D3). Verify tests against `e2e/bridge-stub.ts` cover connecting, a bridge restart with a new port and token, and a version mismatch treated as missing.
- [x] 3.4 Rewire `routes.ts`: the draft and submit routes go to the client with the D3 error-to-status table, the index's `prompt` comes from the cached ops, and the `draft` SSE event is fanned out through the session-to-agent map (D4, including the mod's `agent` push field). Verify `routes-prompt.test.ts`, updated to use the stub, covers forwarding, 409 with the bridge's text and revision, 503 while disconnected, and an event for a pane key reaching the session's page.
- [x] 3.5 Add `e2e/bridge-stub.ts` and point the e2e setup at it with a temporary `AGENTS_BRIDGE_DIR`. Verify `e2e/composer.spec.ts` passes unchanged, plus a new spec in which the composer appears without a reload once the stub registers ops for the session.

## 4. Claude mod adapter

- [x] 4.2 Map `read`, `fill`, `submit` and `steer` to the `$.prompt` API, turning `isFilled: false` into `applied: false` with the reason, and replying to submit without awaiting the turn. Carries over unchanged.
- [x] 4.1 Move `hooks/bridge-client.ts` and `register.tsx` to agents-bridge (D5): run `mdp bridge --ensure`, open the `/v1/stream` loop with the bearer token, post `hello` and `plugin.register {session, agent?, ops}` to `/v1/rpc`, re-ensure and re-register on a 401 or a dropped connection, and stop quietly when the result is `missing`. Remove the `prompt.change` hook and `box.dirty`. Verify the hooks unit tests cover registering, registering again after a simulated bridge restart with a new token, and the `missing` path making no requests.
- [x] 4.3 Add the session's agent key to the mod's push metadata, and record it in the daemon's session state. Verify a test in which a push carrying `agent: "app:T"` makes `draft.changed` for `app:T` reach that session's page.
- [x] 4.4 Manual check in a live Claude Code session in herdr-app with agents-bridge installed: fill and submit from the page, steer during a turn, then restart the bridge and check that the composer recovers. Note the results in this file.
  - Result (2026-12-15, isolated herdr-app): fill and submit from the page reached Claude; steer was accepted during a turn (weak test: the turn was a background sleep); after `agents-bridge stop` + `serve --detach` the plugin re-registered and the page submitted again without reload.

## 5. Composer (page)

- [x] 5.1 `Composer.tsx` and its CSS: collapsed to one line, growing up to a third of the window, hidden for ended sessions or when no agent can be reached, and growing the list's bottom inset.
- [x] 5.2 Sync at focus boundaries, never per keystroke.
- [x] 5.3 Conflict UI with "keep mine" and "take theirs", plus the "changed elsewhere" marker.
- [x] 5.4 Sending with Cmd/Ctrl+Enter, steering with Alt+Enter where it is supported, and failures that keep the text with the reason.
- [x] 5.5 The `i` key focuses the composer, and page keys yield while it has focus.
- [x] 5.6 Hide the composer while the viewer is disconnected from agents-bridge, and when agents-bridge is missing. Verify e2e specs: with no `bridge.json` there is no composer, and stopping the stub hides it and starting it again shows it.
- [x] 5.7 README: replace the `mdp editor` and protocol sections with installing agents-bridge, `EDITOR="$(agents-bridge editor value from bridge.json)"`, which is `<path> editor`, and what works without it. Verify that the documented `EDITOR` line works in a plain terminal with a Claude session.

## 6. KoalaVim on agents-bridge (`~/.local/share/kvim-envs/web-page-editor/lazy/KoalaVim`, branch `web-page-editor`)

- [x] 6.1 Port `bridge.lua` to agents-bridge (D7): `bridge.json` from the state dir, a `vim.uv` TCP connection, `hello` with the token as `editor`, the new op names, starting `agents-bridge serve --detach` once if needed, and re-reading `bridge.json` on reconnect. Verify `dev/test-bridge.lua`, run against a real `agents-bridge serve` with a temporary `AGENTS_BRIDGE_DIR`, connects, gets `draft.changed`, and recovers after the bridge restarts.
- [x] 6.2 Register KoalaVim as the client driver for the agents it runs, in herdr panes (`herdr:<pane>@<socket>`, through `host.lua`) and in `:terminal` (`nvim:<job>`, through `chansend`), keeping the set current as sidekick starts and stops agents. Verify a headless test sees `driver.press {key:"editor"}` turn into the right `herdr` command and `chansend`.
- [x] 6.3 Keep `bridge_editor.lua`'s behaviour on agents-bridge: `editor.open` opens the existing windows, closing sends `agent.fill`, claims are made and released, and the focus-boundary sync works with conflicts shown in a diff. Verify `dev/test-bridge-editor.lua`, `dev/test-app-editor.py` and `dev/test-mux-editor.py` pass against the real bridge.
- [x] 6.4 `bin/sidekick-editor-proxy-gedit`: exec `bridge.json`'s `editor` value with `AGENTS_BRIDGE_FALLBACK_EDITOR` set to the proxy itself plus `KOALA_EDITOR_NO_BRIDGE=1`, and keep the old behaviour when there is no `bridge.json`. Verify `dev/test-editor-proxy.py` covers both, and that an agent started from sidekick sends its Ctrl-G through the bridge.
- [x] 6.5 Remove `open_editor_file`'s Claude two-phase code (`pending_return`, `write_editor_return`, the FIFO path) when the bridge is active, and keep it for the fallback. Verify Ctrl-G works for Claude and Codex agents in herdr-app with the bridge running and with it stopped.
- [x] 6.6 KoalaVim docs (`docs/plugins/ai.md`): agents-bridge, its install, the env setting, the client driver and the fallback. Verify the documented steps reproduce the behaviour in the kvim env.

## 7. Integration

- [x] 7.1 herdr-app end to end with agents-bridge: type in KoalaVim's prompt, switch to the web pane, and see the text in the composer. Edit it there, switch back, and see it in KoalaVim. Send from the page, and check the prompt reaches Claude and the draft clears everywhere.
- [x] 7.2 A Codex agent without a plugin, at the bridge level: `draft.put` then `agent.submit` go through the editor path with agents-bridge's herdr-app driver, and Codex receives the prompt. Checked 2026-12-15 in an isolated herdr-app. A web composer for agents without a viewer session (no transcript, so no page) is a future feature, out of scope for this change.
- [x] 7.3 Run the full suite (`npm test`, `npm run e2e`, `npm run typecheck`, `npm run build`) in the worktree, plus `npm run test:bridge` with agents-bridge on `PATH`. All of it must pass.

## 8. Logs for debugging the bridge path

- [x] 8.1 agents-bridge writes `bridge.log` in its state dir (SPEC 4.2 already lists it as optional): start and stop with the process that launched `serve --detach` (parent pid and command), every `hello` (role, name), registrations, each request with op, duration and error code, daemon-to-client requests (sent, answered, timed out), and the editor exchange steps (editor.call, open, release, deliver press start and return, round-trip timer start and expiry, delivered, expired). Size-capped, level from an env var. Verify by reading the log after a stop/restart and one Ctrl-G round trip.
- [x] 8.2 Clients name themselves in `hello` so the bridge log tells them apart (`mdp-viewer`, `claude-mod <session>`, `koalavim`, with pid), and each one logs its own bridge steps: connect, drop, backoff, re-ensure, and starting `serve --detach`. Viewer daemon and `mdp bridge --ensure`: a size-capped `<run dir>/daemon.log`. Mod: the existing debug log. KoalaVim: a log file under Neovim's log dir. Verify that a bridge stop and restart can be traced across all of them by timestamp.

- [x] 8.3 A page edit survives a person's Ctrl-G when KoalaVim edits prompts in a pane of its own (`ai.mux.editor = pane-down`): agents-bridge opens the editor with the draft, not the agent's older box text, when the draft changed after the box was last synced by a client other than the agent (SPEC 10.3, change in the agents-bridge repo). Verify live in a separate herdr-app: edit on the page, blur, press Ctrl-G in the agent, and the pane shows the page text.

## Workflow follow-up

- Bump the plugin version and update the installed plugin after merging, as in the previous change.
- Sync the specs and archive the change once review is done.
