# Tasks

## 1. Risk checks and scaffolding

- [x] 1.1 Verify a herdr-app web pane loads an `http://127.0.0.1:<port>` page with SSE (a throwaway Node server plus `herdr-app do pane.split`), and record the result and any fallback chosen in design.md under Risks
- [x] 1.2 Verify `$.http.fetch` with `socketPath` reaches a Unix-socket server from the mod (a throwaway hook posting to a test socket), and record whether the `mdp push` fallback is needed
- [x] 1.3 Add `package.json` with Vite, `vite-plugin-solid`, `solid-js`, TypeScript, Vitest, Playwright, marked, DOMPurify, highlight.js and mermaid; verify `npm install` and `npm run build` (empty entries) succeed
- [x] 1.4 Lay out `src/daemon/`, `src/shared/` (model types, themes), `src/web/conversation/`, `src/web/document/`, `src/web/worker/`; build the daemon bundle to `dist/mdp.mjs` and the pages to `dist/web/`; mark `dist/` as `linguist-generated` in `.gitattributes`; verify `npm run build` emits both

## 2. Daemon core: lifecycle and access

- [x] 2.1 Implement the run directory, `daemon.json` (pid, port, version, token, mode 0600) and the single instance lock on `ingest.sock` with stale-socket takeover; verify with a Vitest test that starts two daemons concurrently and checks exactly one survives
- [x] 2.2 Implement `mdp daemon --ensure` (start detached if none answers, wait for ready, exit); verify that repeated calls leave one daemon process
- [x] 2.3 Implement the loopback TCP listener with port reuse, the token check (query on first load, then an HttpOnly SameSite=Strict cookie, stripped from the address) and the `Host` header check; verify with tests: no token → 401, wrong Host → 403, a token link still works after a restart
- [x] 2.4 Implement idle exit (no SSE clients and no pushes for 30 minutes, configurable for tests) and `POST /admin/exit` on the socket; verify with a test using a short idle period
- [x] 2.5 Implement upgrade replacement in `--ensure` (a newer version stops the older daemon, an older one never stops a newer one); verify with a test that runs two version-stamped builds

## 3. Daemon: ingest, model and storage

- [x] 3.1 Implement message → turn modeling (split on user messages with text, clean system-reminder and command markup, text and tool items, call label/status, failed flag) shared in `src/shared/model.ts`; verify with unit tests ported from today's `toMarkdown`/`clean`/`toolLabel` cases
- [x] 3.2 Implement `POST /ingest` (session, base seq, from index, messages, meta, options, version) with idempotent apply, `409 resync` on a seq mismatch, and per-message content-addressed tool I/O blobs; verify with tests for a repeated push, a gap and a resync, and a compaction (`from` going back)
- [x] 3.3 Implement sealing (a later turn starts, or `ended`) and the on-disk store (`index.json`, `t/<n>.json` written once, `blobs/<hash>`, `live.json`) with load on startup; verify with a test that writes, restarts and reads back, and checks sealed files' mtimes never change
- [x] 3.4 Compute per-turn code-block and diagram counts and per-kind plain text for search when sealing; verify with unit tests on a turn with code, Mermaid and tools
- [x] 3.5 Implement edited-file tracking (Edit/Write/MultiEdit/NotebookEdit paths and their turns) and serving Markdown file content; verify with a model unit test and an HTTP test

## 4. Daemon: HTTP API and SSE

- [x] 4.1 Implement the routes from design D5 with their cache headers (immutable sealed turns, blobs and assets; `no-store` live turn; ETag index) and gzip/brotli above 1 KB; verify with HTTP tests that check headers and that a sealed turn's bytes never change
- [x] 4.2 Implement the SSE stream per session (`index`, `turn`, `live` with the changed tail, `file`, `version`, `style`), a ring buffer and `since=` catch-up; verify with a test where a push reaches a subscriber within 100 ms and a reconnect with an old `since` gets only the missed events
- [x] 4.3 Implement `GET /api/s/<id>/search` across prompts, responses, tools (blobs), code and diagrams; verify with tests per filter and on a fixture of a 10 MB session
- [x] 4.4 Implement truncated serving of blobs above 1 MB with a full-content route; verify with a test

## 5. Mod rewrite

- [x] 5.1 Rewrite `hooks/register.tsx`: on `session.start`, run `--ensure` from the newest installed root (reuse `newestRoot`); on `tool.call`/`turn.complete`, diff messages against the last acknowledged state and push coalesced deltas (one in flight, latest wins), resyncing on 409; verify with the plugin loaded via `--plugin-dir`, so a session's turns appear through `GET /api/s/<id>/index`
- [x] 5.2 Keep the throttled meta lookups (title from the transcript, branch, PR) and send them only when they change; send theme options; verify the index's meta matches the session
- [x] 5.3 Make `/mdp` (and `--browser`) ensure the daemon and open `/s/<id>` through `mdp open`; verify in herdr-app and in a browser
- [x] 5.4 Remove the writing of `data.js`, `conversation.md`, per-session assets and `_assets`, and replace the old shared `_assets/app.js` once with a "This preview moved: run /mdp" page; verify that an old open page shows the notice
- [x] 5.5 Add the `mdp push` fallback over stdin only if 1.2 showed the socket fetch is refused; verify the mod uses it when the fetch fails (not needed per 1.2: the socket fetch works; a failed push logs to debug, re-runs `--ensure` once and retries on the next hook)

## 6. Page foundation

- [x] 6.1 Build the conversation shell: Solid app, header (title, workspace, branch link, PR, copyable id), theme and custom CSS loading, light/dark toggle and content width remembered; verify with a Playwright test against a fixture session
- [x] 6.2 Implement the data layer: index store, per-turn records (`unloaded | loading | data`), turn fetch by rev, the SSE client with backoff, `since` catch-up and reload on `version`; verify with Playwright: kill and restart the daemon, and the page catches up without a full reload
- [x] 6.3 Implement the Markdown worker (marked plus highlight.js, block keys from source hashes) and main-thread sanitize and insert per block; verify with unit tests on block keys and a Playwright check that no long task over 50 ms occurs while rendering a fixture turn with large code blocks
- [x] 6.4 Port alerts, heading demotion display, anchors, external link targets, code language badge and copy; verify against today's rendering on a fixture with each feature

## 7. Virtual conversation list

- [x] 7.1 Spike: on the 1.8 MB fixture, compare the custom section list (design D7) with `virtua` for jank, prepend jumps and follow behavior with sticky prompts; record the decision and the unmeasured-height estimate in design.md
- [x] 7.2 Implement sections for all turns with reserved heights, the mount/unmount observers with hysteresis, the height cache in `sessionStorage` and `content-visibility` inside mounted turns; verify with Playwright on a 500-turn fixture that mounted turns stay bounded while scrolling end to end
- [x] 7.3 Implement scroll anchoring with the ResizeObserver correction fallback; verify with a Playwright test where an older turn renders taller than its estimate and the visible content stays put (Chromium and WebKit)
- [x] 7.4 Implement the live tail diff by block key, keeping DOM, open tool calls and diagram state; verify with Playwright: a new message is appended while a diagram is zoomed, and the zoom and the SVG node are unchanged
- [x] 7.5 Implement opening at the end in follow mode, opening at `#turn-N`, follow off on scrolling away and back on at the end; verify each conversation-view follow scenario in Playwright
- [x] 7.6 Implement the "↓ N new" pill; verify with Playwright: scroll up, push two messages, the pill reads "↓ 2 new", and clicking it follows

## 8. Sticky prompts and the current turn

- [x] 8.1 Implement sticky prompts per section with stuck detection by sentinels and a two-line clamp while stuck; verify with Playwright that the next prompt pushes the stuck one off and an eight-line prompt shows two lines when stuck
- [x] 8.2 Implement clicking a stuck prompt (scroll to the turn start) and the in-flow "Read more" collapse after four lines, remembered while the page is open; verify both in Playwright
- [x] 8.3 Derive the current turn from the stuck prompt and drive the address, turn counter, turns list and files panel from it; verify with Playwright that scrolling into turn 12 updates all four

## 9. Tools, diagrams and code

- [x] 9.1 Implement tool-call groups (count, names, failures, running call), single calls opening to their input and output fetched from blobs, and expand/collapse all; verify with Playwright that no blob is requested until a call opens
- [x] 9.2 Implement the lazy Mermaid chunk with rendering on view and an SVG cache by theme and source; port pan/zoom, full screen with stepping, the title from the closest heading, the contrast fix and the error view with copy; verify with Playwright that mermaid isn't loaded when no diagram is near, and that a remounted diagram isn't re-rendered (spy on render calls)

## 10. Navigation and search

- [x] 10.1 Implement the keymap (design D10): `h`/`←`, `l`/`→` with go-to-turn-start-first, `j`/`k` smooth scrolling with rAF and held-key velocity, `d`/`u`, `Space`/`Shift+Space` accounting for the header and stuck prompt, `g`/`G`, and the toggles; verify every conversation-navigation scenario in Playwright
- [x] 10.2 Implement cross-turn `]`/`[` and `}`/`{` using the index counts; verify by stepping past a turn's last code block in Playwright
- [x] 10.3 Implement the search UI (scope, filters with Alt shortcuts, tips, count) on the daemon search API, marking hits in mounted turns and stepping into unmounted ones; verify with Playwright on a hit in an unmounted turn
- [x] 10.4 Ensure keys yield to text fields and modifiers, and that the full-screen diagram owns `←`/`→`/`Esc`; verify with Playwright

## 11. Edited files

- [x] 11.1 Implement the files panel (hover peek, pin with `F`, the current turn's files) and opening Markdown files live in the page with a return to the same scroll position; verify with Playwright: open a file, edit it on disk, the page updates within 1 s, and back restores the position

## 12. Document page and CLI

- [x] 12.1 Implement daemon file documents: the watch on the directory while subscribed, replacement-safe, a gone-file state, relative assets served only below the file's directory, and piped snapshots; verify with tests for replace-on-save, deletion and a `../` escape attempt
- [x] 12.2 Build `document.html` (shared worker, Mermaid chunk and styles, headings list, live updates keeping scroll); verify with Playwright against a watched fixture file
- [x] 12.3 Rewrite the `mdp` CLI (`mdp <file>`, `--browser`, `--down`, `url`, `open`, stdin) on top of `--ensure`, and remove the per-file watcher and `watch.pid`; verify each README example runs as written

## 13. Docs and integration

- [x] 13.1 Rewrite the README (install, use, keys table, how it works with the daemon, develop/build) and verify every command in it runs as written
- [x] 13.2 Add CI that runs Vitest and Playwright and checks that `dist/` matches a fresh build; verify it passes on a clean checkout
- [x] 13.3 End to end: run a real session with the plugin from `--plugin-dir`, open `/mdp` in herdr-app and in a browser, upgrade the plugin version mid-session, and verify that the page reloads into the new version and that a 1.8 MB session scrolls end to end without jank (a Performance trace with no long tasks over 50 ms while scrolling) (verified: the user checked the installed 1.0.0 in herdr-app and Chrome on a real session; the upgrade reload and the 1.97 MB scroll with no long tasks are covered by e2e/upgrade.spec.ts and e2e/list-perf.spec.ts)
- [x] 13.4 Bump the plugin to 1.0.0 in `.claude-plugin/plugin.json` and `marketplace.json`, and verify with `claude plugin validate .`

## Workflow follow-up

- Archive the change after review with `/opsx:archive`.
