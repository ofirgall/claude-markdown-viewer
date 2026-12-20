# Tasks

Group tags route the apply phase: `[backend]` = daemon, mod, shared model, herdr-app host; `[ui]` = `src/web`, CSS, the embed, UI e2e; `[integration]` = checks across both. Backend groups come first; every group lands its own tests. Decision numbers (D*, U*) refer to design.md.

## 1. Shared model, protocol and dependency [backend]

- [x] 1.1 Add `diff` (jsdiff) to `package.json` and confirm it is bundled by the daemon build: `npm run build:daemon` succeeds and `dist/mdp.mjs` runs `applyPatch` in a smoke vitest (D11).
- [x] 1.2 Add to `src/shared/model.ts`: `Call.change`, `Hunk`, `FileDiff` (with `truncated`, `expandable`), `EditChange` (`v: 1`), `TurnChanges`, `FileChanges`, `WorktreeSummary`, the `unavailable` result, and `worktree` in `SseEvents` (D2, D5, D6, D12). Verify with `npm run typecheck`.
- [x] 1.3 Bump `PROTOCOL.minor` in `src/shared/ask-protocol.ts` and export `CHANGES_MINOR` next to it (take the next free number if `live-turn` or another change bumped it first, D10). Verify that the existing version test is updated and passes, and that the index route's `protocol` carries the new minor in `routes.test.ts`.

## 2. Daemon: record each edit call's change [backend]

- [x] 2.1 New module `src/daemon/changes.ts`: build an `EditChange` from a call's input and result record: recorded `structuredPatch` (Edit, Write, MultiEdit), created files, `userModified`, `replaceAll`, staged and failed calls (none), a Write that changed nothing (none), shape validation with fallback (D2). Verify with unit tests on fixtures for each case in spec "Each edit call's change is recorded".
- [x] 2.2 Reconstruction from input when no patch was recorded: Edit, legacy MultiEdit (one unlocated hunk per entry), Write (`previous-unknown` unless created), and NotebookEdit cell diffs with `cell` (D2.2, D2.3). Verify with unit tests for the scenarios of spec "Changes are reconstructed when no patch was recorded".
- [x] 2.3 Call it from `buildTurn` in `turns.ts`: write the record through `writes.blobs`, set `Call.change = { ref, add, del }`. Verify in `turns.test.ts` and `ingest.test.ts` that an Edit call's turn resource holds counts and a ref and no hunk, that a failed call has none, and that re-pushing the same messages yields the same turn hash.
- [x] 2.4 Snapshots (D4): `snap/<sha1>.gz` in `store.ts` (written if absent, 1 MB limit, never served), `before`/`after` on the change via `applyPatch`. Verify in `store.test.ts` and `changes` tests: consecutive edits share one snapshot file, a failed `applyPatch` leaves no `after`, a file over the limit gets no snapshot.

## 3. Daemon: turn and file change routes [backend]

- [x] 3.1 `changes/t/<n>` (D6): files in first-edit order, edits in call order, net diff from first `before` to last `after`, `outside` flag, `net: null` with `netWhy`, empty list for a turn with no edits, reconstruction for calls without `change` (D3). Verify in a new `routes-changes.test.ts` with the scenarios of specs "A turn's changes" and "Turn stored before the feature".
- [x] 3.2 Cache headers and revisions: immutable for a sealed turn with `rev`, `no-cache` + ETag without, `no-store` for the live turn; the live turn's answer follows a new push. Verify in `routes-changes.test.ts` (spec "A sealed turn's changes never change").
- [x] 3.3 `changes/file?path=` (D6): per-turn changes in turn order, session net diff, 404 for a path outside `index.files` without touching the disk. Verify with the scenarios of spec "A file's changes across the session".
- [x] 3.4 Size limits (D8): the per-file line limit with `truncated.lines`, `full=1` up to the hard cap, the per-answer limit with `omitted` edits and `&path=`, the `(before, after)` LRU, `too-different` on a jsdiff timeout. Verify with tests for spec "Diff size limits" and a test that a second identical request does not recompute.
- [x] 3.5 Full context (D12): `ctx=all` on `changes/t/<n>?path=` and `changes/file`, `expandable` on every `FileDiff`, only the literal `all` accepted. Verify with tests for spec "Full context on request" (content known, content not known, hard cap).

## 4. Daemon: git diff [backend]

- [x] 4.1 New module `src/daemon/git.ts`: the runner (D7): `execFile`, the fixed environment and `-c` options, timeouts with SIGKILL, output caps, one process per session and four overall with a queue. Verify with unit tests against temporary repositories: a repository configured with an external diff and a textconv runs neither, no `index.lock` is taken while another process holds the index, a slow command (stubbed binary) is killed and reported as `timeout` without delaying another session's request.
- [x] 4.2 Bases and the summary: `head` and `branch` resolution with `base.label`, the empty tree for a repository without commits, `git diff --raw --numstat -z -M`, untracked files (cap, symlinks, binary sniff, 1 MB read limit), the file limit with `total`. Verify with tests for the scenarios of spec "Working tree and branch diff" (uncommitted, branch with commits, on the default branch, a file changed by a shell command, rename, delete, binary, untracked).
- [x] 4.3 The parser from `git diff -U3` output to `FileDiff` (`\ No newline` lines, renames with and without content changes, binary, mode-only changes). Verify with unit tests on captured outputs.
- [x] 4.4 Routes `git?base=` and `git/file?base=&path=[&full=1][&ctx=all]`: only the two base names, the path must be in a summary at most 2 s old (else recompute; not listed → 404 with no git process), `unavailable` results as 200, ETags. Verify in `routes-git.test.ts` with specs "Workspace diff summary first, file hunks on demand", "Workspace diff is unavailable when there is no repository" and "Git runs read-only and confined" (a request with `path=../x`, an option-like path and an unknown base are refused).

## 5. Daemon: workspace change hint [backend]

- [x] 5.1 `ChangeSummary.touched` from `applyIngest` (an edit or Bash call became done or failed) and the `worktree` SSE event, throttled to one per second per session, leading and trailing (D9). Verify in `ingest.test.ts` and an SSE test: one completed edit gives a hint within 2 s, ten Bash completions within a second give at most two.
- [x] 5.2 Document the change routes, the event, the limits and the protocol minor in README (the data API section). Verify that every route in the README answers as written against a test daemon.

## 6. herdr-app host: forward the change routes [backend]

- [x] 6.1 In `~/workspace/personal/herdr-app/mobile-web/host/src/mdp/proxy.ts` `allow()`, add GET `changes/t/<n>` (and `changes/t/<n>.<r>`) with `rev`, `path`, `full`, `ctx`; `changes/file` with `path`, `ctx`; `git` with `base`; `git/file` with `base`, `path`, `full`, `ctx` (D10). Verify with host unit tests: each route and each query key passes, an unknown key is dropped, `git/anything-else` and POST to these paths are refused.
- [x] 6.2 Pass the `worktree` event through the host's event relay and add it to any event-name list the host or herdr-mobile's transport keeps. Verify with the host's SSE test that a `worktree` event from a stub daemon reaches the client.
- [x] 6.3 Confirm the index (with its `protocol` field) passes through the proxy unchanged, so the embedded viewer itself reads the minor version. Verify with a host test that the proxied index of a stub daemon carries `protocol.minor` as sent.

## 7. Page data layer and diff engine [ui]

- [x] 7.1 `src/web/conversation/data/changes.ts`: `turnChanges`, `fileChanges`, `gitSummary`, `gitFile` on the `Transport`, the LRU for sealed answers, in-flight dedupe, one queue of 4 with cancellation of requests that have not started (U5). Verify with vitest (a fake transport): a sealed answer is fetched once, a cancelled request never reaches the transport, a 404 maps to "unavailable".
- [x] 7.2 `SSE_NAMES` gains `worktree`, `Session.onWorktree`, and `canReview()` from the index's protocol minor (U5). Verify in `transport.test.ts` and a session test: the event reaches a subscriber; `canReview()` is false for minor 0.
- [x] 7.3 Pure diff helpers in `src/web/conversation/review/model.ts`: file signature, pairing for the split view, gap sizes between hunks, revealing context from a full-context answer, "copy new lines" and "copy as patch" text, start-collapsed rules, extension → language (U6, U7, U9, U10, U12). Verify with unit tests, including a `\ No newline` line and a not-located hunk.
- [x] 7.4 Worker request `kind: 'diff'`: two-sided syntax highlighting split into per-line fragments, word pairs with `diffWordsWithSpace`, the 40% rule, the 500-character and 2,000-row limits, and `worker/ranges.ts` merging word ranges into highlighted HTML (U8). Verify with unit tests in `src/web/worker`: one changed identifier is marked on both lines, a rewritten line has no marks, a multi-line comment is coloured on every line, every fragment is balanced HTML.

## 8. Diff components [ui]

- [x] 8.1 `review/DiffBody.tsx` (unified): rows built in slices with yields, line numbers, signs from CSS, hunk headers, the missing-newline note, plain text first and highlighted HTML swapped in, the 1,500-row step (U6, U8). Add `review.css` and the `--diff-*` tokens for both themes (U13). Verify with a Playwright component page in `e2e/review-diff.spec.ts`: a selection copies code only, highlighting arriving moves no row (row tops equal before and after), a 3,000-line diff causes no task over 50 ms while scrolling.
- [x] 8.2 Split mode: paired rows, one-side selection, offered from a 900 px column, the `cp-diff-view` preference (U7). Verify in `review-diff.spec.ts`: switching keeps the top row, a narrow column shows unified and keeps the preference, a drag on the right selects only new lines.
- [x] 8.3 `review/FileDiff.tsx`: the sticky header (collapse, status, path, counts, copy path, viewed, net/edits switch), markers (not located, outside change, previous unknown, modified by the person, replace all, notebook cell), binary, renamed, deleted, untracked and too-large states, truncated footer with "show full", omitted edit with "load" (specs "Markers for uncertain and unusual changes", "Files without a text diff", "Truncated and large diffs", "Net change and individual edits"). Verify with e2e cases, one per state, on fixtures served by a test daemon.
- [x] 8.4 Context gaps: the gap row, "↑ 20 / ↓ 20 / All" from one `ctx=all` fetch, plain separator when not expandable (U10). Verify in e2e: expanding keeps the pressed row in place, a second press makes no request, a not-located edit shows no control.
- [x] 8.5 Hunk copy menu and copy path with in-place confirmation (U12). Verify in e2e by reading the clipboard for both hunk formats and the relative path.

## 9. Review view on the desktop page [ui]

- [x] 9.1 `review/state.ts` and `review/ReviewView.tsx`: `openReview`/`closeReview` with the history entry on the page and none in the embed, the `review-open` class, focus in and back, the bar with the scope control and turn stepping, the composer left visible (U1, U2). Mount it in `App.tsx`; `resetUi()` clears it. Verify in `e2e/review.spec.ts`: open from a turn in mid-conversation and return by button, `Esc` and browser Back to the same scroll position and follow state; new output arriving underneath does not move the review.
- [x] 9.2 `review/FileList.tsx` and the stacked file sections: list rows with status and counts, current-file tracking by sentinel, jump to a file, sections mounting within one screen and unmounting beyond three with kept heights, per-file fetch for the session and git scopes, totals and the truncated-list note (U2, U3, U6). Verify in e2e with a 300-file git fixture: the list shows 300 rows, fewer than 15 `git/file` requests were made after opening, and choosing the 200th file shows its diff at the top.
- [x] 9.3 The four scopes end to end, the base label, the subagent note, the unavailable states with retry, "By turn" in the session scope, "Show in conversation" (U2, U4). Verify in e2e with the scenarios of spec "Review scopes" (including a workspace that is not a repository) and "Back to the call".
- [x] 9.4 `review/live.ts` and reconciliation: fetch triggers per scope, signature compare, anchor-preserving apply, kept collapsed/expanded/full/rows-shown state, viewed marks dropped on change, the polite "updated" region, refresh on visibility and reconnect (U9). Verify in e2e with the scenarios of specs "Live updates keep the reader's place" and "Refreshing the working tree": the anchored row's top is equal within 1 px before and after an edit above it.
- [x] 9.5 Viewed marks with the "N of M viewed" count, kept for the page session (spec "Marking files viewed"). Verify in e2e: mark two files, close and reopen the review, then change one of them by a push.
- [x] 9.6 `review/keys.ts` and `c` in `keys.ts`; the conversation keymap yields while the review is open (U11). Verify in `e2e/review-keys.spec.ts` with the scenarios of specs "Review keyboard navigation" and "Review keyboard toggles", and that `l` in the review does not change `data-current-turn`.

## 10. Entry points in the conversation [ui]

- [x] 10.1 `review/TurnChanges.tsx` at the end of `TurnView`: files from the index, counts from the calls, path buttons, no summary without edits, no counts for old turns (U4). Verify in `e2e/review-entry.spec.ts`: "3 files changed +42 −7" with no `changes/` or `blob/` request made, the live turn's summary updating in place with the scroll anchor kept (`list-anchor` helper), and both ways of opening the review.
- [x] 10.2 `ToolCalls.tsx`: counts on the call row and the group, `review/InlineDiff.tsx` from the change blob with the fallbacks, the 120-line limit with "Open in review", "Raw input and output" inside (U4; conversation-view "Tool calls"). Update `e2e/tools.spec.ts` for edit calls. Verify the scenarios of spec "Edit calls show their diff", including a failed edit call and a call from a turn stored before the feature.
- [x] 10.3 `FilesPanel.tsx` and `FileView.tsx`: the `Diff` button per row, non-Markdown rows opening their diff, "Review changes" in the panel head, `Rendered | Diff` in the file view's bar, the "not Markdown" tag removed; the header's `±` button (U3, U4). Update `e2e/files.spec.ts` and `e2e/header.spec.ts`. Verify the scenarios of spec "Edited files open their diff".
- [x] 10.4 The protocol gate on every entry point and the "not available through this app version" state (spec "Review needs a daemon that serves changes"). Verify in e2e with an index stubbed to minor 0 (no summary, counts, button or key) and with change routes stubbed to 404.

## 11. Review on the phone [ui]

- [x] 11.1 `review/phone/ReviewPhone.tsx`: the list screen and the one-file screen with the pager bar, unified only, wrapping on by default with the switch, the `⋯` menus, the composer hidden and the ask banner kept, entry from the turn summary, the open edit call, the files sheet (`Diff` per row, "Review changes") and the header's `⋯` menu (U3). Verify in `e2e/phone-review.spec.ts` at 375×812 with `?layout=phone`: `scrollWidth` of the page equals its `clientWidth` on both screens, every button is at least 40 px high, list → file → back restores the list's scroll, back again restores the conversation's.
- [x] 11.2 `review/phone/swipe.ts`: swipe between files, no file change from a swipe inside sideways-scrolled code, no turn change from a swipe in the review, disabled ends (U11). Verify in `phone-review.spec.ts` with the scenarios of spec "Phone gestures in the review" (touch events as in `phone-gestures.spec.ts`).
- [x] 11.3 Live updates and an ask arriving on the phone's file screen. Verify in `phone-review.spec.ts`: a push that changes the open file keeps the top row in place; an ask shows its banner over the review and opens its sheet.

## 12. Embed, appearance and accessibility [ui]

- [x] 12.1 Import `review.css` in `embed/index.tsx`, add `review-open` to the classes removed on unmount, clear the review store on unmount, and check the scoped CSS has no selector outside `.mdp-embed` (extend `scope-css.test.ts`). Rebuild `dist/embed`. Verify in `e2e/embed.spec.ts`: the review opens in the embed through a host transport, host tables and buttons outside the mount keep their computed styles, `history.length` does not change, unmounting while reviewing leaves the mount element clean.
- [x] 12.2 Light and dark tokens, the custom stylesheet override, reduced motion (U13). Verify in e2e: computed contrast of added, removed and word-marked text against their backgrounds is at least 4.5:1 in both themes (a helper computing it from computed styles), toggling the theme keeps the top row, and with `reducedMotion: 'reduce'` no transition or animation runs on the phone's file change.
- [x] 12.3 Names, roles and focus (U14). Verify in `e2e/review-a11y.spec.ts`: the accessibility snapshot holds the navigation, a region per file named with path, status and counts, and "removed" on a removed row; a keyboard-only run opens the review, collapses a file, copies a path and returns with focus on the opener.
- [x] 12.4 Document the review in README (entry points, scopes, keys, the phone flow, limits). Verify that every key listed works as written in the page.

## 13. Integration [integration]

- [x] 13.1 Run `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e` (the whole suite, the desktop and the 375×812 phone cases included) and the herdr-app host's tests; all pass, with the output recorded in this change.
- [x] 13.2 Isolated live check, never the user's running daemon or herdr-app: a scratch `MDP_RUN_DIR` and `AGENTS_BRIDGE_DIR`, a scratch git repository as the workspace, a real Claude Code session with the mod that edits two files, runs a formatter through Bash and commits once. Check on the desktop page: turn summary, inline diff, the four scopes, the "changed outside Claude's edits" marker, live update while the turn runs, context expansion. Record what was seen in this change.
- [x] 13.3 Isolated phone check: a separate herdr-app instance (own `HERDR_APP_HOME`, own `HC_SESSION`, scratch XDG paths; confirm `hc ls` differs from the user's) with the host change of group 6 and this build of the embed, opened in Chrome's device emulation at 375×812: the review through the proxy, swipes, a live update, and an older daemon (minor 0) showing no review controls. Tear the instance down and record the result.
- [x] 13.4 Run `openspec validate change-review --strict`; it passes.

## Workflow follow-up

- Confirm with the user before release: the key `c` for the review, and the context-expansion addition to the daemon (design D12), which the backend plan had first left out.
- Bump the version (minor: 1.4.0, or the next free one if another in-flight change releases first), run `npm run build`, commit the rebuilt `dist/` with the change, in the repository's release commit style.
- In herdr-app: release the host change of group 6 and update herdr-mobile's dependency to the viewer build that holds the review.
- Sync the spec deltas and archive this change after review (`openspec archive change-review`).
- Possible follow-ups, not part of this change: a "since the session started" git base (design, Open Questions); a host hook for Back closing the review and the file view; a review pane next to the conversation on wide screens; line comments that become a prompt.
