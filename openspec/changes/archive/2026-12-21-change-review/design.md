# Design

## Context

See proposal.md for motivation; the requirements are in `specs/change-review/spec.md` and `specs/preview-daemon/spec.md`.

What exists today:

- **Ingest** (`src/daemon/ingest.ts`, `turns.ts`): each push rebuilds the changed turns from their raw messages (`buildTurn`). Only the live turn's raw messages are kept (`live.msgs.json`); older turns survive as sealed `t/<n>.<rev>.json` plus content-addressed `blobs/<sha1>`. So anything we want from a call's raw data must be extracted **at build time**: it is gone once the turn is sealed and a later turn starts.
- **What the mod sends**: `hooks/push.ts` `mirror()` forwards each tool use's `input` and Claude Code's stored `result` record. For `Edit` and `Write` that record (Claude Code types, `claude-code.d.ts`) is `{ filePath, structuredPatch: {oldStart, oldLines, newStart, newLines, lines[]}[], originalFile: string|null, userModified, replaceAll?, type?: 'create'|'update', content?, gitDiff?, staged? }`; for `NotebookEdit` it is `{ notebook_path, cell_id?, edit_mode, old_source?, new_source…, original_file, updated_file }`. `MultiEdit` is no longer in the types (older transcripts only). The result can be absent: headless sessions may store the record "less its bulk", and edits made by subagents never appear in the main transcript.
- **What the daemon keeps**: `buildCall` stores `outRef = text ?? stringify(result)`. Edit results always have `text`, so today the `structuredPatch` and `originalFile` reach the daemon on every push and are **dropped**. `editPath()` records the path of each successful edit call (`TurnRecord.editPaths` → `SessionIndex.files`).
- **Routes** (`routes.ts`): read routes `index`, `t/<n>?rev=`, `blob/<sha1>` (immutable, truncated at 1 MB with `x-mdp-truncated`), `file?path=` (edited Markdown only), `search`, `events`. herdr-mobile reaches them through `host/src/mdp/proxy.ts` `allow()`, a strict per-path allow-list.
- The session's workspace is `meta.workspace` (the mod's cwd), pushed over the token-protected socket; `meta.branch` is computed by the mod.

## Goals / Non-Goals

**Goals:**
- Exact, attributable per-edit and per-turn diffs from data Claude Code already records, with no change to the mod.
- A git-based working tree / branch view that catches what edit tools miss (Bash, subagents, the person).
- One diff shape for every source, so the page and the phone embed have one renderer.
- Nothing extra transferred for a conversation nobody reviews; sealed results cacheable forever.
- Safe git: read-only, confined, bounded in time and size.

**Non-Goals:**
- Line comments, accept/revert of hunks, staging, committing.
- Diffs against an arbitrary commit, or a "since the session started" git base (see Open Questions).
- Serving whole file snapshots to the page as files. (Context expansion is served as a full-context diff, D12.)
- Intra-line (word) diff on the server.
- Re-ingesting old sessions to recover patches that were dropped before this change.

## Decisions

### D1. Two diff sources, each for what it is good at

| | (a) Recorded edits (calls) | (b) git |
|---|---|---|
| Attributable to turn/call | yes | no |
| Files outside git / later overwritten | yes | no (only current state) |
| Bash / human edits | no | yes |
| Subagent edits | yes, per agent (`changes/a/<id>`, subagent-view D9) | yes |
| Commits included | n/a | yes (branch base) |
| Works for an ended session, workspace deleted | yes | no |

Both ship. Per-edit, per-turn and per-file-across-session views come from (a); the "Working tree" and "Branch" views come from (b). The page never mixes them in one diff.

*Alternative considered:* git only, attributing hunks to turns by recording `HEAD`/stash snapshots per turn. Rejected: needs writes to the repo (or a shadow index) per turn, misses files outside git, and is fragile with commits/rebases mid-session.

### D2. Extract each edit call's change at build time; store it as a blob

In `buildTurn`, for each **successful** edit call (status `done`, `result.staged !== true`), build an `EditChange` record and store it as a content-addressed blob; the `Call` gets a small summary:

```ts
// src/shared/model.ts
interface Call { /* existing */ change?: { ref: string; add: number; del: number } }

interface EditChange {
  v: 1
  call: string              // tool_use_id
  tool: 'Edit' | 'Write' | 'MultiEdit' | 'NotebookEdit'
  path: string
  status: 'added' | 'modified'
  hunks: Hunk[]
  add: number; del: number
  located: boolean          // false: reconstructed from input, line numbers unknown (oldStart/newStart = 0)
  before?: string; after?: string   // snapshot hashes (D4), when known
  replaceAll?: true; userModified?: true
  cell?: { id?: string; mode: 'replace' | 'insert' | 'delete' }  // NotebookEdit
  note?: 'previous-unknown'          // Write update whose old content was too large to diff
}
```

Sources, in order of preference:
1. `result.structuredPatch` (Edit, Write, MultiEdit when present): used as-is — it is already our hunk shape (D5) and reflects `userModified` and `replace_all` correctly. `Write` with `type: 'create'` (or `originalFile === null` and a non-empty patch from line 0) → `status: 'added'`.
2. `NotebookEdit`: line diff of `old_source` → input `new_source` (jsdiff), cell-relative line numbers, `cell` set. No notebook-level snapshot (the JSON is noise).
3. Fallback (no result record, empty patch with `originalFile: null` on an update, legacy MultiEdit input): reconstruct from input — Edit: `-old_string` / `+new_string` as one unlocated hunk; MultiEdit: one unlocated hunk per `edits[]` entry; Write: all lines `+`, `note: 'previous-unknown'` unless `type: 'create'`.

A Write whose patch is empty and `originalFile` is non-null changed nothing → no change. Failed calls never get one (spec: failed edit).

The call's `add`/`del` are counted from the hunks at build time so the conversation can show `+12 −3` from the turn resource alone (preview-daemon MODIFIED requirement). The blob is written through the existing `writes.blobs` path, so it is immutable and deduplicated like tool input/output.

*Why a blob and not inline in the turn:* the turn resource must stay small (spec: changes on demand); a Write of a 5,000-line file would otherwise ride on every `live` event.

*Turn hash:* `Call.change` is part of `items`, so the turn hash changes for edit turns. Existing sealed turns are not rebuilt (only a `from: 0` resync rebuilds them, and then they correctly get a new rev).

### D3. Old turns: reconstruct at request time from the input blob

Turns sealed before this change have edit calls without `change` and their result is gone. The change routes treat a done edit call without `change` as "fallback": read its input blob (`inRef`) and reconstruct as in D2.3. No migration, no rewrite of sealed files; the spec scenario "Turn stored before the feature" holds.

### D4. File snapshots for net diffs

Per-edit hunks alone can't give a turn's or session's **net** diff (hunk line numbers refer to the file state at that call). Claude Code gives us `originalFile` (the file before the call). At build time, for each change with a recorded patch and `originalFile` ≤ 1 MB:
- `before` = sha1(originalFile) (empty string for a created file),
- `after` = sha1(applyPatch(originalFile, structuredPatch)) — jsdiff `applyPatch`; if it fails, no `after`.

Snapshots go to a new store dir `snap/<sha1>.gz` (gzip, written if absent; never served directly). Content addressing makes call *i*'s `after` and call *i+1*'s `before` the same file when nothing else touched it, so the cost is ~one compressed copy per edit, not two.

Net diffs are then:
- **turn net** for a file = diff(first edit's `before`, last edit's `after`);
- **session net** for a file = diff(first `before` in the session, last `after` in the session);
- **outside change** flag when some edit's `before` ≠ the previous edit's `after` (Bash, formatter, the person) — the net diff includes it, the file is marked (spec scenario).

Any missing snapshot in the first/last position → no net diff, `net: null` with a reason (`'unknown' | 'too-large' | 'too-different'`), and the edits are shown in order instead.

*Alternatives:* (i) compose hunks without content — not generally possible once hunks overlap; (ii) read the file from disk at request time — wrong for any file changed since; (iii) keep raw messages of all turns — the store deliberately doesn't.

### D5. One diff shape, structured hunks (not unified text)

```ts
interface Hunk { oldStart: number; oldLines: number; newStart: number; newLines: number; lines: string[] } // ' ' | '-' | '+' | '\\' prefix
interface FileDiff {
  path: string; oldPath?: string
  status: 'added' | 'modified' | 'deleted' | 'renamed' | 'untracked'
  add: number; del: number
  binary?: true
  hunks: Hunk[]
  truncated?: { lines: number }   // total lines when hunks were cut (D8)
}
```

This is exactly Claude Code's `structuredPatch` element (and jsdiff's), so recorded patches need no conversion; git output is parsed into it on the server (one parser, tested once; the phone parses nothing). `\ No newline at end of file` stays as a `\`-prefixed line. Syntax highlighting and word-level diff are page concerns: the page computes intra-line diff only for visible paired `-`/`+` runs (cheap, keeps responses small).

### D6. Routes (all GET, read-only, session-scoped, under `/api/s/<id>/`)

| Path | Answer | Cache |
|---|---|---|
| `changes/t/<n>?rev=<r>[&path=<p>][&full=1]` | `TurnChanges`: `{ n, rev, files: [{ path, status, add, del, net: FileDiff \| null, netWhy?, outside?: true, edits: [{ call, tool, add, del, located, cell?, note?, hunks? , omitted?: true }] }] }` in first-edit order. With `path`, only that file, budget raised to the hard cap with `full=1`. | sealed + explicit rev: `IMMUTABLE`; sealed without rev: `no-cache` + ETag `"<rev>"`; live: `no-store` |
| `changes/file?path=<p>` | `FileChanges`: `{ path, turns: [{ n, rev, add, del, net \| null, edits }], session: FileDiff \| null, sessionWhy? }`. 404 unless `path` ∈ `index.files`. | `no-cache` + ETag over the touching turns' revs |
| `changes/a/<agent>[?rev=<r>][&path=<p>][&full=1][&ctx=all]` | `AgentChanges`: `{ id, rev, runs: [{ k, rev, files }] }`, `files` as in `TurnChanges`, per run that changed files (subagent-view D9). The line budget is shared by the runs. | agent sealed + `rev` equal to its own: `IMMUTABLE`; sealed without: `no-cache` + ETag; running: `no-store` |
| `git?base=head\|branch` | `WorktreeSummary`: `{ root, base: { kind, sha, label }, files: [{ path, oldPath?, status, add, del, binary? }], total, truncated? }` or `{ unavailable: 'no-workspace' \| 'not-a-repo' \| 'timeout' \| 'error', message }` (200) | `no-cache` + ETag of the output hash |
| `git/file?base=head\|branch&path=<p>[&full=1]` | `FileDiff` plus `base.sha`. 404 unless `path` is in the current summary for that base. | `no-cache` + ETag |

Per-edit diffs need no route of their own: the page takes them from the turn's `changes/t/<n>` answer (`edits[]`). The page compares `base.sha` of a `git/file` answer with its summary's and refetches the summary when they differ.

Net and session diffs are computed on request with jsdiff `structuredPatch(before, after, …, { context: 3, timeout })`; an in-memory LRU keyed by `(before, after)` holds results (they are pure functions of two hashes). A diff exceeding jsdiff's timeout/`maxEditLength` → `net: null, netWhy: 'too-different'`.

*Alternative:* precompute net diffs at seal time. Rejected: costs CPU on every session including the ones nobody reviews, and the live turn would need it on every push.

### D7. Git: read-only, confined, bounded

- **Where**: `root = git -C <meta.workspace> rev-parse --show-toplevel` (cached per session; recomputed on failure). No workspace in meta → `no-workspace`. The diff covers the whole repository, also when the cwd is a subdirectory (the summary names `root`).
- **Bases** (only these two names are accepted):
  - `head`: `HEAD`; a repo with no commit uses the empty tree.
  - `branch`: default ref = `refs/remotes/origin/HEAD` target, else the first existing of `origin/main`, `origin/master`, `main`, `master`. If the current branch is not the default: `git merge-base HEAD <default>`. On the default branch: `@{upstream}` if set (unpushed commits), else `HEAD`. The answer's `base.label` says which (e.g. `origin/main @ a1b2c3d`).
- **Commands**: `git diff --raw --numstat -z -M <base>` (summary; one process), `git ls-files --others --exclude-standard -z` (untracked; capped at 1,000), `git diff -U3 -M <base> -- <path> [<oldPath>]` (one file). Untracked files are read from disk (≤ 1 MB, binary if a NUL is in the first 8 KB, `lstat` — a symlink shows its target as one line, never followed; the resolved path must stay under `root`).
- **Safety**: `execFile` (no shell), env `GIT_OPTIONAL_LOCKS=0` (no index refresh writes), `GIT_TERMINAL_PROMPT=0`, `GIT_LITERAL_PATHSPECS=1`, `LC_ALL=C`; options `-c core.fsmonitor=false -c core.quotepath=off -c diff.external= -c color.ui=false` plus `--no-ext-diff --no-textconv --no-color`. Paths are passed after `--` and only when they come from the daemon's own summary. Timeout 5 s (summary) / 10 s (file), killed with SIGKILL; `maxBuffer` 16 MB summary / 8 MB file (overflow → truncated, not an error). At most one git process per session and four overall; extra requests wait in a queue (so a slow repo doesn't block other sessions' routes).
- **Path check for `git/file`**: the path must be in a summary for the same base computed ≤ 2 s ago, else the summary is recomputed first; a path not in it → 404 without running `git diff`.

### D8. Size limits

| Limit | Value | Effect |
|---|---|---|
| Lines per file diff (default) | 3,000 | hunks cut at a hunk boundary when possible; `truncated.lines` = total |
| Lines per file diff (`full=1`) | 50,000 | hard cap |
| Lines per `changes/t/<n>` answer | 20,000 | later edits/files get `omitted: true` (counts kept); fetch with `&path=` |
| Files in a git summary | 1,000 | `truncated: true`, `total` given |
| Snapshot size | 1 MB | no snapshot → no net diff (`too-large`), edits still shown |
| Untracked file read | 1 MB | above: listed with `add` unknown (`-1`) and no hunks |

Numbers live in one constants block in the daemon; the phone's bandwidth is what the defaults are tuned for.

### D9. Live updates

- Per-turn/per-file changes follow the existing events: a `live` event whose items carry a new `Call.change` tells the page the live turn's changes moved; a `turn` event tells it a sealed turn has a new rev. No new event needed.
- New SSE event `worktree: {}` (added to `SseEvents` and the page's `SSE_NAMES`): emitted after an ingest in which an `Edit`/`Write`/`MultiEdit`/`NotebookEdit`/`Bash` call became done or failed. `applyIngest` reports this as `ChangeSummary.touched = true` by comparing old and new live call statuses. Throttled per session to one per second (leading + trailing). The page refetches the git summary only if the git view is open. Edits outside the session are picked up on the next fetch (open/refresh); no filesystem polling of repositories.

*Alternative:* poll `git status` while a page streams. Rejected: cost scales with repo size and number of open pages, for a signal the push already gives.

### D10. Protocol and proxy

- `PROTOCOL.minor` 0 → 1 (`src/shared/ask-protocol.ts`); hosts and the embed hide the review when the daemon's minor is lower. (If `live-turn` also bumps the minor, take the next number at merge time.)
- **herdr-app (cross-repo)**: `mobile-web/host/src/mdp/proxy.ts` `allow()` must add:
  - `changes/t/<n>` (also `changes/t/<n>.<r>`) with query `rev`, `path`, `full`, `ctx`;
  - `changes/file` with query `path`, `ctx`;
  - `changes/a/<id>` with query `rev`, `path`, `full`, `ctx` (subagent-view D9; `<id>` as that change's agent id pattern);
  - `git` with query `base`; `git/file` with query `base`, `path`, `full`, `ctx`.
  All GET, not blobs (the proxy's immutable→must-revalidate rewrite is fine: the ETag is session-tagged). The host's event-stream relay passes `worktree` as-is; if herdr-mobile's transport keeps its own event-name list, add `worktree`. herdr-mobile must bundle a viewer build with the review view.

### D11. Dependency

`diff` (jsdiff) for `applyPatch`, `structuredPatch` with timeout, and `diffLines` (NotebookEdit cells). It is small, has no dependencies, and its patch format is the one Claude Code itself uses, which removes a conversion layer. Bundled into `dist/mdp.mjs` by the daemon Vite build; the page uses `diffWordsWithSpace` from it in the Markdown worker for word marks (U8).

### D12. Full context on request (added with the UI design)

The review expands unchanged lines around hunks (spec "Full context on request", "Expanding context"). The daemon already holds what is needed: snapshots for recorded edits (D4) and the repository for git. One optional query parameter, `ctx=all`, on the per-file requests:

- `changes/t/<n>?path=<p>&ctx=all` and `changes/file?path=<p>&ctx=all`: `net`/`session` and each edit that has `before` and `after` snapshots are computed with `structuredPatch(..., { context: Infinity })` (one hunk holding the whole file). An edit or net diff without snapshots is answered as usual with `expandable: false`.
- `git/file?base=&path=&ctx=all`: `git diff -U1000000 …` (untracked and deleted files are already whole).
- The answer's `FileDiff` gains `expandable?: boolean` on every request (true when `ctx=all` would give more), so the page shows expand controls only where they work. `ctx=all` implies the hard cap of D8 (50,000 lines); a cut answer carries `truncated` and the page stops offering expansion past it.
- Only the literal `all` is accepted. Results share the `(before, after)` LRU with a context flag in the key.

This replaces the earlier non-goal "serving whole file snapshots": the snapshot itself is still never served, only a diff with full context, through the same shape, caps and routes. *Alternatives:* a `lines?snap=<sha>&from=&to=` route: a second shape and a second cache for the page, and git files have no snapshot; `ctx=<n>` steps: see U10.

## Risks / Trade-offs

- [Subagent edits are not in the main transcript] → closed by subagent-view (D9): the mod attaches each subagent edit's result to its pushed transcript, so the same extraction gives the agent's edit calls their `Call.change`, and `changes/a/<id>` serves them per agent. The turn scope lists each agent's changes under that agent; `changes/t/<n>` itself stays Claude's own and immutable. The git view still catches whatever the edit tools miss.
- [Snapshot disk growth for big files edited many times] → 1 MB cap, gzip, content addressing; a later change can add store-wide pruning.
- [`originalFile` makes pushes of edit-heavy turns large (already true today)] → unchanged by this design; a later mod change could slim the mirror once snapshots no longer need it from every call.
- [Recorded patch drift: Claude Code changes the result shape] → the extractor validates shape and falls back to D2.3 reconstruction instead of failing ingest; covered by fixture tests.
- [Branch base guess is wrong (unusual default branch, no remote)] → the answer's `base.label` shows what was used; `head` is always available.
- [Git on a huge monorepo is slow] → per-session single-flight, global cap, timeouts with a clear `timeout` result, and the summary is only computed when a page asks.
- [Repository config could run programs (fsmonitor, external diff, textconv)] → disabled per invocation (D7); no hooks run for `diff`/`ls-files`.
- [Working tree diff includes the person's unrelated uncommitted work] → by definition of the view; the per-turn view is the Claude-only one.
- [Ingest cost (apply): on every live push the daemon re-extracted every edit call of the live turn (hashes + `applyPatch`), and live pushes come as often as every 400 ms] → extraction is memoized per call in the session's in-memory state (key: `tool_use_id` + a hash of the call's tool, input and result; never persisted; entries of calls that left the rebuilt region are dropped), so a re-push only extracts new or changed calls. Tested with a counter (`extractStats`): a second push of the live turn with one new call extracts one call and yields the same turn.
- [`git diff` rewrites the index even with `GIT_OPTIONAL_LOCKS=0` (seen with git 2.56)] → every git command of a request runs with `GIT_INDEX_FILE` set to a private temporary copy of the index (removed after), so nothing is written to the repository and no lock is taken in it. Tested: the real index is byte- and mtime-identical, and a held `index.lock` is left alone.

## Migration Plan

- Daemon-only upgrade through the existing upgrade restart; no store migration. Old sealed turns get reconstructed changes (D3); new turns get recorded ones.
- Rollback: an older daemon ignores `Call.change` (unknown field), and the `snap/` dir is inert.
- herdr-app: ship the `allow()` additions any time; until then the phone's review shows the "unavailable" state (routes 404). Old herdr hosts against a new daemon simply never call the routes.

## Open Questions

- Whether to add a third git base, "since the session started" (the `HEAD` the daemon first saw for the session, recorded at first push). It adds one field to the session state and one base name; it does not change the shapes above. Defaulting to `head`/`branch` until the user asks.

## Decisions confirmed with the user (2026-12-19)

The user accepted the recommended option on every open decision:
- **Git bases:** only `head` and `branch` are built. "Since the session started" stays deferred, as in Open Questions.
- **Subagent edits:** first decided to show only in the git views. Reversed by subagent-view (D9, decision 2 there): the turn scope lists each subagent's changes by agent, from `changes/a/<id>`.
- **Snapshots:** the compressed before/after copies (up to 1 MB each) are kept with no pruning in this change. Revisit if the data directory grows.
- **Context expansion:** D12 (`ctx=all`) is in scope, because the user asked for expandable context.
- **Key:** `c` opens the review.
- **Turn summary counts:** they are the sum of the turn's edits, not a net count.

## UI

Requirements: the UI requirements in `specs/change-review/spec.md` (from "Turn change summary" on), and the deltas in `specs/conversation-view/spec.md` (Tool calls) and `specs/conversation-navigation/spec.md` (Toggles: `c`). `mobile-conversation-view` is not modified: its sheets stay as they are and the phone's review is new behaviour, specified in `change-review`.

### What exists on the page

- `App.tsx` mounts `Header`/`PhoneHeader`, `TurnsPanel`, `SearchBar`, `FilesPanel`, `FileView`, `ConversationList`, `Composer`, `AskLayer`. State classes (`file-open`, `files-pinned`, `layout-phone`) sit on `appRoot()` (the body, or the embed's mount element).
- `FileView.tsx` is the model for an overlay: `position: fixed` under `--header-h`, its own scroller and keymap, the conversation left mounted underneath, a history entry on the desktop page (`files.ts` `showFile`/`closeFile`), none in the embed.
- `ToolCalls.tsx`: `CallRow` is a `<details>` whose body mounts (and fetches its blobs) only while open; open state lives in `ui.ts` `toolOpenOverride`, so it survives remounts and live updates.
- `list/controller.ts` virtualizes turns by section and corrects scroll on any height change it measures (ResizeObserver). Anything added inside a turn body (the summary, an inline diff) only has to change height in one step per update; it needs no change in the controller.
- Highlighting runs in the Markdown worker (`worker/blocks.ts`, highlight.js core with 19 languages), HTML is sanitized with DOMPurify on insertion (`render/md.ts`), and long code blocks arrive as balanced fragments so no insertion is a long task.
- `data/blobs.ts`: content-addressed fetches with an LRU, in-flight dedupe and 4 parallel requests. `data/session.ts` owns the event stream; `data/transport.ts` `SSE_NAMES` is the event list for EventSource-based transports.
- Phone: `phone.css` under `body.layout-phone` (rewritten under `.mdp-embed` by `embed/scope-css.ts`), `phone/swipe.ts` for turn swipes, the files panel as a bottom sheet, `FileView` full screen with the composer hidden.

### U1. One review view, as an overlay like the file view

`review/ReviewView.tsx`, mounted once in `App.tsx` next to `FileView`, `position: fixed` under the header with its own scroller (`.review-view`, z-index between the file view and the composer). The conversation stays mounted and untouched, so going back needs no restore logic, and follow mode keeps running underneath. State: `review/state.ts` holds `reviewOpen: null | { scope, path?, call? }`; `openReview(target)` / `closeReview()` mirror `showFile`/`closeFile` (push one history entry on the desktop page, replace it when the scope or file changes, nothing in the embed). Opening the review closes the file view and search; `appRoot()` gets `review-open`.

- Desktop: the composer stays visible under the review (reading a diff and then typing feedback is the main loop); the review's scroller pads its bottom by `--composer-h`.
- Phone: `review-open` hides the composer and the new-output pill, as `file-open` does, but **not** the ask banner (an ask must not be missed while reviewing; its sheet has a higher z-index).

*Alternatives:* (a) a route of its own (`/s/<id>/review`): loses the conversation's scroll and live state, and the embed has no router; (b) diffs inline in the conversation only: no place for the git scopes or for moving between files; (c) a side-by-side pane next to the conversation on wide screens: attractive, but the list measures the window (`contentWidth`, `window.scrollY`), so a second column means reworking virtualization. Left for a later change; U1 does not block it.

### U2. Scopes and where each gets its data

| Scope | Key | List from | Hunks from |
|---|---|---|---|
| Turn *n* | `t:<n>` | `changes/t/<n>[?rev=]` (one answer holds list and hunks) | same answer; `&path=` for an omitted edit, `&path=&full=1` for "show full" |
| Session | `s` | `index.files` (already on the page) | `changes/file?path=` per file, when the file nears the view |
| Working tree | `g:head` | `git?base=head` | `git/file?base=head&path=` per file, when it nears the view |
| Branch | `g:branch` | `git?base=branch` | `git/file?base=branch&path=` |

The scope control is a four-part segmented control in the review's bar (`Turn 12 ‹ ›`, `Session`, `Working tree`, `Branch`); the git parts show the base label (`origin/main @ a1b2c3d`) under the bar. The turn scope's `‹ ›` step through turns that changed files (the union of `index.files[].turns`). `c`, the header button and the phone menu open the last scope used on this page, first time `g:head`; a turn summary opens `t:<n>`; the files panel opens `t:<currentTurn>` or `s` with a path.

The session scope has no "all files" route on purpose: `index.files` is the list (path, edit count, turns), counts come with each file's answer. Its rows therefore show `3 edits · turns 2, 5, 9` until the file is fetched, then `+a −d`.

A file in the session scope shows the session net diff, and under it a "By turn" strip (`Turn 2 +4 −1`, `Turn 5 …`): choosing one switches the review to that turn with the file in view.

### U3. Layout

**Desktop** (`review/ReviewView.tsx`):
- Bar (sticky): `← Conversation`, scope control, totals (`12 files +340 −88`, `3 of 12 viewed`), unified/split switch (only when split is possible, U7), refresh and "fetched 12 s ago" for git scopes.
- Left: `review/FileList.tsx`, 280 px, a `<nav>` of buttons: status letter (`A M D R U`, with the word in its `title` and accessible name), workspace-relative path (directory dimmed, file name not truncated first: ellipsis in the middle), counts, viewed tick. Below 1000 px of review width, and when toggled with `t`, the list becomes a dropdown from a bar button.
- Right: the diff column, every file of the scope stacked as `review/FileDiff.tsx` sections with a sticky header (collapse, status, path, counts, markers, net/edits switch, copy path, viewed). The current file is the last one whose header is stuck (IntersectionObserver on a sentinel per section, the same trick as the list's stuck prompts; no scroll handler reads layout).
- Header space: **one** new header button on the desktop (`±`, title "Review changes (c)"), placed next to the files button and shown when the daemon serves changes; nothing is added to the phone header row. The other in-flight changes (`composer-controls`, `prompt-attachments`, `session-status`) work on the composer and on session state; none of their artifacts claims header space yet, so the one button is the whole footprint, and it can move into a header menu if `session-status` needs the room.

**Phone** (`review/phone/ReviewPhone.tsx`, chosen by `useLayout()`):
- Screen 1, the list: bar (`← Conversation`, scope control as a horizontally scrolling segmented control), totals, base label, then the file rows (48 px, path wrapped to two lines, status, counts, viewed tick).
- Screen 2, one file: bar (`← Files`, path, `⋯` menu: copy path, wrap on/off, net/edits, mark viewed), the diff, and a bottom pager bar (`‹ file`, `3 / 12`, `file ›`, `▲ ▼` hunk), padded by `env(safe-area-inset-bottom)`.
- Entry points: the turn summary, the open edit call's "Open in review", a `Diff` button on each row of the files sheet, a "Review changes" row at the top of the files sheet, and "Review changes" in the header's `⋯` menu (always there, also when Claude edited nothing with edit tools).

*Alternatives for the phone:* all files stacked in one scroll (as on the desktop): a 12-file review becomes a very long scroll with no sense of position, and a swipe has no meaning; the file list as a bottom sheet over the diff: one more layer over a screen that already has the header and the pager, and the list is the natural landing screen for "N files changed".

### U4. Entry points in the conversation

- **Turn summary** (`review/TurnChanges.tsx`, rendered by `TurnView` after the turn's items): from the turn resource and the index only. Files: `index.files.filter(f => f.turns.includes(n))`. Counts: the sum of `call.change.add/del` over the turn's calls. It is a sum of edits, not a net count (a line added and then removed counts twice); the review shows net counts per file once fetched. The summary's accessible text says "in N edits". No counts when no call carries `change` (turns sealed before the feature). Up to 6 paths as buttons, then "+N more". It is one block of fixed structure, so a live update changes its height at most by a wrapped line.
- **Inline diff** (`ToolCalls.tsx` `CallRow`): the row shows `+12 −3` from `call.change`; `ToolGroup`'s summary shows the group's total. An open edit call mounts `review/InlineDiff.tsx` instead of the Input/Output parts, with a "Raw input and output" `<details>` under it that mounts the existing `BlobPart`s when opened. Data: `fetchBlob(call.change.ref)`, parsed as `EditChange` (D2): content-addressed, immutable, already cached and already allowed by the herdr proxy, so the live turn needs no revision handling and a turn with 20 edit calls opened with "expand all" costs 20 small blob fetches through the existing queue. A blob cut by the 1 MB blob limit (`x-mdp-truncated`) or failing to parse falls back to "Open in review". A done edit call without `change` (old turns, D3) fetches `changes/t/<n>?rev=` and takes its entry from `edits[]`. The inline diff renders at most 120 lines, unified, no context expansion, then "N more lines · Open in review".
- **Files panel** (`FilesPanel.tsx`): each row gets a `Diff` button; choosing a non-Markdown row opens its diff (today it opens a view that can only say "not Markdown"); a Markdown row still opens rendered. `FileView`'s bar gets `Rendered | Diff` (Diff = `openReview` on the scope the file was opened from). The panel head gets "Review changes". The "not Markdown" tag goes away.
- **Back links**: an edit in the review has "Show in conversation": `closeReview()`, `scrollToTurn(n)`, `setToolOpen('g:…', true)` and `setToolOpen('c:<id>', true)`.

*Alternative for the inline diff's data:* always `changes/t/<n>`. Rejected for the common case: it transfers the whole turn's diffs to show one edit, and for the live turn it is `no-store`, so every open call would refetch it on every live update.

### U5. Data layer

`data/changes.ts`, on the `Transport`, shaped like `blobs.ts`:

- `turnChanges(n, rev?, { path?, full?, ctx? })`, `fileChanges(path, { ctx? })`, `gitSummary(base)`, `gitFile(base, path, { full?, ctx? })`. Types come from `src/shared/model.ts`.
- Sealed turn answers (`rev` given) are immutable: LRU of 30 answers, in-flight dedupe. Live turn, session-file and git answers are kept only as "the last answer" in the review store (so reopening paints at once) and are fetched again with `cache: 'no-cache'`; the daemon's ETag makes an unchanged answer a 304 in the browser's cache, and the page also compares a cheap signature (U9) so an identical answer touches no DOM.
- One queue with 4 parallel requests shared by all change fetches; requests for files that left the view before starting are dropped from the queue (fast scrolling through 300 files must not fetch 300 diffs).
- Errors: 404 on every scope's first request → "not available through this app version" (a host proxy that does not forward the routes); other failures → a retry row in place, the rest of the review unaffected.
- Gate: `review/state.ts` `canReview()` = `index.protocol.minor >= CHANGES_MINOR` (the constant lives next to `PROTOCOL`, so the number chosen at merge time (D10) is in one place). All entry points render under it.
- `SSE_NAMES` gains `worktree`; `Session` gains `onWorktree(fn)`.

### U6. Rendering a diff

`review/DiffBody.tsx` builds rows imperatively (like `insertBlocks`, not one Solid component per line): a `<table>` per hunk run with `<col>`s for old number, new number and code; the sign is a CSS `::before` from a `data-s` attribute and the number cells are `user-select: none`, so a selection copies only code. Each row carries a visually hidden word ("added", "removed") for screen readers. Fixed line height when lines do not wrap, so a file's height before mounting is `rows × line height` exactly (desktop) and an estimate on the phone (wrapping), corrected when measured.

Budget:
- A file section mounts its body when it comes within one screen of the view and unmounts beyond three screens, keeping its measured height (IntersectionObserver, as the turn list does).
- A mounted body renders at most 1,500 rows, in slices of 200 with a yield between slices (`yieldTask`), then a "Show 1,500 more lines" row. With the daemon's 3,000-line default (D8) that is at most two steps per file before "show full".
- Start collapsed: more than 400 changed lines, deleted files, and generated files by name (`package-lock.json`, `*.lock`, `*.min.*`, `*.map`, `dist/`, `*.snap`). The list is a constant in `review/collapse.ts`.

*Alternative:* row-level virtualization (a window of rows over a spacer). Rejected for now: wrapped lines on the phone have unknown heights, find-in-page and selection across rows break, and the section-level mounting plus the row cap bound the DOM at a few thousand rows. It can replace the cap inside `DiffBody` later without touching anything else.

### U7. Split view

`DiffBody` takes `mode: 'unified' | 'split'`. Split pairs each run of removed lines with the run of added lines that follows (row *i* left with row *i* right, the shorter side padded with empty cells). Offered when the diff column is at least 900 px wide (a ResizeObserver on the column, never the window: the embed and the width preference change it too); the preference is `cp-diff-view` in `prefs.ts`, and a narrow column renders unified without changing the preference. Selection is kept to one side by a class set on `mousedown` that makes the other side's cells `user-select: none`. Phone: always unified.

### U8. Syntax and word highlighting, in the worker

The worker protocol gains a second request kind, `{ kind: 'diff', lang, hunks }` → per-row HTML:

1. **Syntax**: for each hunk the worker highlights the old side (context + removed) and the new side (context + added) as two texts with highlight.js (so a multi-line comment or string is highlighted correctly across the hunk's lines) and splits each result into balanced per-line fragments with the splitter long code blocks already use. Language from the file name (`review/lang.ts`: extension → one of the registered languages; unknown → none).
2. **Words**: within a run of *k* removed and *k* added lines (or, for unequal runs, lines paired in order up to the shorter run), `diffWordsWithSpace` from the `diff` package (D11) on each pair. Marks are kept only when the pair shares at least 40% of its characters; otherwise both lines stay whole. The word ranges are merged into the highlighted HTML by wrapping text ranges in `<mark class="wd">` across token spans (`worker/ranges.ts`, unit tested).
3. Limits: lines over 500 characters get neither; a file over 2,000 rendered rows gets syntax only for the rows rendered; the request is per file and cancellable (a file that unmounts drops its answer).

Rows are inserted as escaped plain text first; when the worker answers, each row's code cell is replaced by sanitized HTML (DOMPurify, as `md.ts` does) in slices. Same font and line height, so nothing moves. Results are cached per file signature (U9).

*Alternatives:* word diff on the server: more bytes for every diff, rejected in D5; the CSS Custom Highlight API for word marks: no markup merging, but its support in the WebViews herdr-mobile targets is too recent to rely on; highlight per line: wrong colours inside multi-line constructs.

### U9. State across live updates

`review/state.ts` keeps a store per session, keyed by scope and file path, that outlives the view (closing and reopening restores it) and is cleared by `resetUi()`:

- per scope: scroll position, current file, file list open;
- per file: collapsed, net/edits, full loaded, rows shown (the 1,500 steps), viewed (with the signature it was marked at), context revealed per gap (U10);
- per file answer: a **signature** = status + counts + each hunk's header + a 32-bit hash of its lines.

On new data the review reconciles by path: a file whose signature is unchanged keeps its DOM; a changed file rebuilds its rows and keeps collapsed/net-edits/rows-shown, drops "viewed", and keeps revealed context for gaps whose bounding hunks are unchanged. Before applying, the review records an anchor (the first row at the top of the scroller: file, old/new line number, offset) and after applying sets `scrollTop` so that the same row, or failing that the same file header, is at the same offset: the technique the list controller uses, on the review's own scroller. A polite live region says "Updated: 2 files changed".

What triggers a fetch (`review/live.ts`):
- turn scope on the live turn: the set of `(call id, change.ref)` in the live turn's record changed (debounced 300 ms); on the turn sealing: one fetch with its `rev`, which is then immutable;
- session scope: the `index.files` entry of a mounted file changed, or the live turn's change set did;
- git scopes: a `worktree` event (D9), a reconnect (`status` back to `live`), the page becoming visible again, `r`/the refresh button. The summary is fetched; files whose list entry changed, and every mounted file (equal counts can hide a different diff), are fetched again. A `git/file` answer whose `base.sha` differs from the summary's triggers a summary fetch (D6).
- Nothing is fetched while the review is closed.

### U10. Context expansion

Between hunks, and above the first hunk when it does not start at line 1, a gap row shows "⋯ 120 unchanged lines". When the daemon can serve the file with full context (D12), its buttons are "↑ 20", "↓ 20" and "All", and a gap row also follows the last hunk, since the ordinary answer does not say how long the file is: "More lines below" with "↓ 20" and "All" (not when the last hunk's new side ends with `\ No newline at end of file`, which marks the file's end, and not for a deleted file). The first press fetches the full-context variant of that file once (`ctx=all`), keeps it next to the ordinary answer, and reveals lines from it locally; later presses in the same file cost nothing. That answer gives the file's length, so the row after the last hunk then says "⋯ 37 unchanged lines", and goes when nothing is left. A pressed row (or what replaced it) stays where it was on the screen. Revealed lines are highlighted with the new side's tokens. A not-located edit, an answer marked not expandable, or a full-context answer that hit the hard cap leaves the gap row as a plain separator.

*Alternative:* `ctx=<n>` steps that refetch the diff with more context each time: smaller first response, but every press is a round trip, hunks merge unpredictably under the reader, and per-gap control is lost.

### U11. Keys

`review/keys.ts` installs its own listener while the review is open, as `FileView` does; `keys.ts` returns early on `reviewOpen()` (keeping `w`), and gains `c` → `openReview(last)`. In the review: `Esc`; `l`/`→`, `h`/`←` next/previous file (the conversation's "bigger unit" keys); `]`/`[` next/previous hunk across files (the conversation's code-block stepping keys); `j k d u Space g G` scroll; `s` split; `x` collapse current; `e` collapse/expand all; `v` viewed; `t` file list; `b` working tree ↔ branch; `r` refresh (not reload). `c` was free in `keys.ts`; if `composer-controls` claims it first, the review takes `D`. Stepping to a hunk in an unmounted or collapsed file mounts/opens it first and waits for it (`waitFor`), like `stepBlock`.

Phone: `review/phone/swipe.ts` reuses `startsInScroller` and the thresholds of `phone/swipe.ts`; the conversation's swipe handler returns early on `reviewOpen()`. With wrapping on (default) a diff never scrolls sideways, so the whole file surface takes swipes.

### U12. Copy

File header: copy the workspace-relative path (`relPath`), absolute path in the `title`. Hunk header (`@@ -12,7 +12,9 @@`, or "position in file not known"): a small menu with "Copy new lines" and "Copy as patch" (built from the hunk on the page). Confirmation as the code blocks' copy button does. On the phone the same two actions and "Copy path" are rows in the file's `⋯` menu and in a per-hunk `⋯` button (40 px).

### U13. Styles, themes, the embed

- New file `conversation/review.css`, imported by `conversation/index.tsx` and `embed/index.tsx` (so `scope-css` scopes it under `.mdp-embed`); phone rules under `body.layout-phone` in the same file's last section, following `phone.css`. No rule on bare `table`, `button` or `mark`: every selector starts at a `.review-*`/`.diff-*` class.
- New tokens in `styles/base.css` for both themes: `--diff-add-bg`, `--diff-del-bg`, `--diff-add-word`, `--diff-del-word`, `--diff-add-fg`, `--diff-del-fg`, `--diff-gutter`. Syntax colours are the existing `hljs.css` ones; the add/remove backgrounds are low-alpha so those colours keep a 4.5:1 contrast (checked in the e2e for both themes). A custom stylesheet can override the tokens.
- `@media (prefers-reduced-motion: reduce)`: no slide between phone files, no sheet transition, no smooth scroll to a hunk (scrolls are `instant` already).
- Embed: `review-open` is added to the class list removed on unmount and `resetUi()` clears the review store; the review adds no history entry in the embed (the host owns it). No new mount option: the host needs no hook for the review to work. (A `on.review(open)` callback, so a host can map its own Back to closing the review, is a possible follow-up together with the same for the file view.)

### U14. Accessibility

`<nav aria-label="Changed files">`; each file a `<section aria-label="src/a.ts, modified, 12 added, 3 removed">`; the diff a real `<table>` with a visually hidden caption; markers are text with `title` and `aria-describedby`; status never by colour alone (letters, signs, words). Opening moves focus to the review's heading (`tabindex="-1"`), closing returns it to the opener; the dropdown file list and the phone menus trap focus while open and close on `Esc`. Buttons on the phone are at least 40 px. Tested with Playwright's accessibility snapshot for the names and with keyboard-only runs.

### UI risks

- [A sum of edit counts on the turn summary differs from the net counts in the review] → the summary is labelled as edits; the alternative (fetching net counts for every visible turn) breaks "changes on demand".
- [The inline diff reads `EditChange` blobs directly, so the blob's shape is a page contract] → it carries `v: 1`; an unknown version falls back to `changes/t/<n>`.
- [Highlighting two sides per hunk doubles worker time for context lines] → cached per file signature, cancellable, capped at 2,000 rows.
- [`diff` in the page bundle] → only `diffWordsWithSpace` is imported, in the worker chunk; the embed already ships the worker.
- [Session scope fetches one answer per file] → only for files near the view, 4 at a time; a session with 200 edited files costs what the reader scrolls through.
- [Full-context fetch of a large file on a phone] → bounded by the 1 MB snapshot limit and the hard line cap; fetched only on an explicit press.
