# Design

## Context

- **The terminal status line** is `~/.claude/statusline-command.sh`. Claude Code pipes it a JSON payload: `model`, `context_window`, `rate_limits`, `cost`, `effort`, `thinking`, `fast_mode`, `workspace`, `worktree`. The script resolves the auto-compact threshold from the settings layers and env vars. It also keeps a usage ledger at `<config dir>/statusline-usage.json` under a `mkdir` lock, to estimate this session's share of the account-wide 5-hour and weekly limits.
- **The mod pushes the transcript and meta** over the daemon's Unix socket (`hooks/push.ts`, `POST /ingest`). A meta change bumps the session seq and re-sends the whole index as an `index` event. State that changes without a push (asks, queued sends) has its own socket route (`/queue`, `/asks/*`), an in-memory registry, and a sticky SSE event that rides the current seq (`src/daemon/sse.ts`). `GET /api/s/<id>/index` merges it in and adds it to the ETag.
- **The engine API (Claude Code 2.1.352) has most of the figures as values:**
  - `$.session.usage()` → `context.{tokens, window, percent}`, `rateLimits: {kind, percentUsed, resetsAt}[]`, `cost.{usd, hasUnknownPrice}`. The plain call is free.
  - The `session.measure` event pushes the same figures after each main-thread turn and when a rate-limit window moves a whole point. `changed` names the units that moved.
  - `turn.step`'s input carries the request's `model` id and `effort`.
  - `$.settings.read({ source })` reads each source (`user`, `project`, `local`, `flag`, `policy`), and `$.env.get(name)` reads the Claude process's env.
  - `$.session.usage({ breakdown: 'summary' })` also gives the engine's own `autoCompactThreshold`, `isAutoCompactEnabled`, `rawMaxTokens`, `autocompactSource` and `modelLabel`. This runs a local /context estimate.
- **Not available as values:** the account email (`$.session.identity()` answers `{ deny }` to a mod that managed settings don't enable, and `$.settings` never reads `~/.claude.json`; the spike confirmed both), and the worktree's original directory. Thinking and fast mode are `$.config.list()` rows (see "Spike results").
- **The herdr-mobile proxy** (`host/src/mdp/proxy.ts`) allows `index`, `events`, `t/*`, `blob/*`, `file`, `search`, `draft` and a few writes. The host's agent sheet (`host/src/data/agents.ts`) gets model and context from its own transcript reader, not from the daemon.

## Goals / Non-Goals

**Goals:**
- One source for every figure: the mod reads raw values, and the daemon derives fill and share. Desktop and phone render the same served object.
- Figures match the terminal status line under the user's configuration, including the ledger share.
- Status traffic doesn't re-send the session index.

**Non-Goals:**
- No change to the terminal status line or the user's script.
- No per-subagent status (subagents' requests, `agentId` set, are ignored).
- No history or charts of the figures; only the latest status.
- No change to the herdr-mobile host's agent sheet (see D8).

## Decisions

### D1. Data source: engine values read by the mod

The mod reads:

| Figure | Source |
|---|---|
| context tokens, model window | `$.session.usage().context.tokens / .window` |
| rate limits | `$.session.usage().rateLimits` (`five_hour`, `seven_day`; other kinds, such as a gateway's `spend_limit`, are passed through) |
| cost | `$.session.usage().cost` |
| model id | latest main-loop `turn.step` `e.model`; before the first step, `$.session.model()` |
| model name | derived from the id (`claude-opus-5-5` → `Opus 5.5`). `$.session.model()` gives the full id, not a display name; the engine's own label (`usage({ breakdown: 'summary' }).context.breakdown.modelLabel`, `Opus 5.5`) agreed with the derivation and is not called at runtime |
| effort | latest main-loop `turn.step` `e.effort` |
| thinking, fast mode | `$.config.list()` rows `thinking` and `fast` (boolean `value`); a missing row falls back to the merged `$.settings.read()` `alwaysThinkingEnabled` / `fastMode`, and with neither the figure is absent |
| auto-compact window, threshold, on/off | D2 |
| account email | `$.fs.read(<config>/.claude.json)` → `oauthAccount.emailAddress`, the file the script reads (`$CLAUDE_CONFIG_DIR/.claude.json` when that variable is set, else `$HOME/.claude.json`). `$.session.identity().email` is kept as a fallback only; it is denied to an ordinary mod |
| worktree | git `rev-parse --show-toplevel` of `$.session.cwd()` compared with the top level recorded at `session.start`, plus the branch already read by `readMeta` |

Alternatives rejected:
- **(b) `ui.render` on `StatusLine`.** `e.props.text` is the command's ANSI output. It exists only when a `statusLine` command is set, is raised on the terminal surface only, and would mean parsing a personal format.
- **(c) Build the statusLine payload and run the user's script.** It couples a public plugin to a personal script and spawns bash and jq per update. It also yields ANSI again.

Worktree rule: show the worktree when the git top level of the current directory differs from the git top level of the directory the session started in. The script compares the top level against the raw start directory. That shows a false "worktree" when Claude starts in a subdirectory of a repo, so this rule deliberately fixes that quirk.

### D2. Auto-compact threshold: the script's rules, ported to a pure function

The rules live in `src/shared/compact.ts`: `resolveCompact({ modelId, modelWindow, layers, env }) → { window, threshold | null, enabled }`. The mod runs it, because only the mod sees the session's env and project settings.

- **Layers:** `$.settings.read({ source })` for `user`, `project`, `local`, `flag`, `policy`, in rising precedence.
- **Per layer:** `modelSettings[<full id>].autoCompactWindow`, else `modelSettings[<id without its [..] suffix>]`, else the top-level `autoCompactWindow`. A later layer wins. `autoCompactEnabled` comes from the last layer that has it.
- **Env:** `CLAUDE_CODE_AUTO_COMPACT_WINDOW` overrides the layers.
- **Parsing:** as `parse_tokens` does. `auto`/`default`/`reset`/`unset` are ignored, `k`/`m` suffixes are read, a bare number ≤ 1000 means thousands, and the result is clamped to 100k–1M.
- **Window:** `min(model window, parsed)`. Effective = window − 20000. Threshold = effective − 13000, or `min(effective × CLAUDE_AUTOCOMPACT_PCT_OVERRIDE / 100, effective − 13000)` for an override in (0, 100].
- **Off:** when `autoCompactEnabled` is false or the threshold is ≤ 0, auto-compact is off. The threshold is then null and fill is against the model window.

Why not the merged `$.settings.read()`: a merge loses the per-file rule. With user `modelSettings[m] = 1M` and project top-level `400k`, the script gives 400k but a merged object would give 1M.

Why not the engine's breakdown (`autoCompactThreshold`): it is the engine's true value, server experiments included. But the goal is to agree with what the terminal shows, which is the script's value, and the breakdown runs a full local /context estimate. The spike (tasks) calls it once to compare. Disagreements go to the debug log.

Deviations from the script:
- The `flag` layer (`--settings`) counts. The script can't see it; Claude Code does.
- `policy` covers every managed tier, not only `/Library/Application Support/ClaudeCode/managed-settings.json`.

Inputs are cached. Layers and env are re-read at `session.start` and `session.load`, when the model id changes, and at most once a minute otherwise. Settings can change while a session runs.

### D3. The usage ledger: reimplemented in TypeScript, run by the daemon, same file and lock

`src/daemon/ledger.ts` has a pure `stepLedger(ledger, reading) → ledger` that mirrors the script's jq program:
- `step`: first reading, new window banking with `hist` capped at 30 / 8, ignoring an older window ±60 s, `last = max`.
- `hist_rate` (spend ≥ 5), `outside` (slack 1.5 + 25%), `rate` (spend ≥ 0.5).
- The cost delta (a lower cost restarts the session's count).
- Pruning of sessions unseen for 8 days.

A wrapper does the file I/O on `<configDir>/statusline-usage.json`:
- the `mkdir <ledger>.lock` lock, 10 tries 50 ms apart, stealing a lock older than 10 s;
- a write to `<ledger>.<pid>` then `rename`;
- keys it doesn't know are kept.

Share = `sessions[sid].cs × rate.s.r` (and `cw × rate.w.r`), or unknown when `rate[k]` is null. The ledger runs only for a report with both a `five_hour` and a `seven_day` reading, as the script does.

Why reimplement rather than read the script's file:
- The plugin is public. Reading a personal script's output would make the share vanish for anyone without that script.
- It would also vanish whenever no terminal status line runs (a headless session, or a session watched only from the phone).
- Both writers apply the same idempotent algorithm. The session's cost is cumulative and keyed by session id, so the second writer sees a zero delta. Neither counts twice.

Why the daemon and not the mod:
- The daemon has Node's fs, so `mkdir`, `rename` and `stat` for a stale lock are real operations.
- It is one process per machine, so its own writes are serialized in-process.
- It is the "one place" the share is derived in, and it can re-derive other sessions' shares when the rate moves (D5).
- The mod only sends `configDir` (resolved from `CLAUDE_CONFIG_DIR`, as `findTranscript` already does).

Parity: the jq program is vendored as a test fixture (`src/daemon/test-fixtures/statusline-ledger.jq`, with its source noted). A property test feeds both implementations the same random reading sequences and compares the resulting JSON. Window rolls, cost resets, several sessions and outside use are all covered. It is skipped when `jq` is absent.

### D4. Mod reporting: a separate channel, coalesced

`hooks/status.ts` is pure, like `push.ts`. `createStatusReporter(deps)` keeps one report in flight with the latest state winning. Reports are throttled to one a second, leading and trailing (`createThrottle`), and skipped when the report hashes the same as the last acknowledged one (`at` excluded). On a connection failure it runs `reensure` once. It posts `POST /status` on the ingest socket.

Triggers in `register.tsx`:
- `session.start` (after `ensureDaemon`) and `session.load` with a new id;
- `session.measure` (observe, then `next(e)`), whose event carries `context`, `rateLimits` and `cost`;
- main-loop `turn.step`: note `e.model` and `e.effort` before `next`, report after the stream's result;
- `session.compact` after `next`, and `turn.complete`.

Why not inside the ingest push (`IngestBody.meta`): a meta change bumps the seq, rewrites `state.json` and emits the full index (hundreds of turns) to every page. Status moves on every model request, so status keeps its own route and event, like `/queue`.

### D5. Daemon: route, store, account-wide merge, events

`src/daemon/status.ts` has `registerStatus(d, { hub, store, jsonBody, log })`:

- **Route:** `d.sock.post('/status')`, so it is on the socket only and refused on TCP. It validates shape and bounds: finite non-negative numbers; strings ≤ 200 chars, email ≤ 320; ≤ 8 limit windows; `configDir` an absolute path to an existing directory. A malformed report gets a 400 and leaves state unchanged.
- **Store:** the raw report is kept in memory and in `sessions/<id>/status.json`, written atomically through `SessionStore`. It loads lazily for an index request after a restart. Derived figures are never stored.
- **Account readings:** in memory, per `configDir`: `{ kind → { percentUsed, resetsAt, readAt } }`. A reading replaces the held one when its `resetsAt` is later (a newer window), or when it is the same window and read later. It is rebuilt from reports after a restart.
- **Ledger:** writes are serialized per `configDir` (D3).
- **Served `SessionStatus`:**
  - the raw figures;
  - the fill (`tokens × 100 / threshold`, or `/ window` when off, capped at 100; absent without tokens);
  - each window's account-freshest reading and its share (number, `null` = unknown);
  - `at`.
  `configDir` is never served.
- **Events:** a `status` event carries the whole `SessionStatus`. It rides the session's current seq and is sticky, like `queue` (add it to the sticky set in `sse.ts`). `fresh()` replays it for a reconnect past the ring. When the account readings or the ledger's rate change, the daemon re-derives the status of every other session of that `configDir` with clients, and emits to it if its status changed.
- **Index:** `GET index` adds `status`, and its ETag extra includes the status's hash.

### D6. Types and protocol version

`src/shared/status-protocol.ts` defines the report the mod sends:
- `session`, `configDir`, `at`;
- `model {id, name}`, `thinking?`, `fast?`, `effort?`;
- `context {tokens?, window}`, `compact {window, threshold | null, enabled}`;
- `rateLimits`, `cost?`, `email?`, `worktree? {name, path, branch}` (`path` is the worktree's top level, which the mod already resolves for D1; the UI's details show it).

It also defines the served `SessionStatus`:
- the same figures, minus `configDir`;
- `context.fill?`;
- `limits: {kind, percentUsed, resetsAt?, readAt, share?: number | null}[]`.

`SessionIndex.status?` and `SseEvents.status` are added, and `PROTOCOL` goes 1.3 → 1.4 (composer-controls, prompt-attachments and change-review landed first and took 1.1–1.3). Old pages and embeds ignore the field and the event: an `EventSource` without a listener drops it.

Staleness stays the page's job, because it has the clock. A window whose `resetsAt` has passed is shown as reset, and an old `at` is shown as old. The daemon serves values as read.

### D7. Privacy

- The account email goes to the desktop page and the phone. Both surfaces belong to the owner: the daemon is loopback with a token, and the phone reaches it only through the herdr-mobile host's authenticated proxy, which never forwards the token.
- The email is never logged by the mod or the daemon.
- It is stored in `status.json` under `~/.claude/markdown-preview/sessions/`, which already holds the full transcript, so this is no new class of exposure.
- `configDir` stays inside the daemon.

### D8. herdr-mobile

No proxy change: `index` and `events` are already allowed. The phone gets the status line through the embed after a dependency bump. The host's agent sheet keeps its own transcript-derived model and context. It could later read `status` from the daemon index, so both show the compact-relative fill, but that is out of scope.

Checked at integration (task 9.3, herdr-app 3afb8fa): `allow()` in `mobile-web/host/src/mdp/proxy.ts` still passes `index` and `events` (query `since`, streamed), and the app's `conversation-transport.ts` hands every SSE event's type to the embed through its generic `SseParser` callback, so `status` arrives with no herdr-app change.

## Risks / Trade-offs

- [The TS ledger drifts from the jq program, or the user edits the script's algorithm] → The vendored-jq parity test catches drift in this repo. A user edit to the script is outside our control, so the README notes that the page follows the plugin's copy of the algorithm.
- [Two writers on one ledger file] → Same lock protocol and atomic rename. If the daemon can't get the lock within ~0.5 s, it skips this update and serves the share from the last file it read. The next report catches up, because the cost delta is cumulative.
- [The daemon writes into the user's config directory] → Only the fixed file name and its lock directory, under a `configDir` the mod reported and the daemon checked. Writing it for plugin users who have no such script is a user decision, still pending (see the proposal's Impact).
- [The engine's real threshold differs from the script's (server experiments)] → By design the page follows the script and the terminal. The spike logs disagreements, and switching to the breakdown later is a one-function change.
- [`session.measure` may fire only at turn end] → `turn.step` also triggers a report, so the fill moves during long turns.
- [Thinking or fast mode can't be read live] → Left absent rather than guessed (spec). The settings value is used where the spike finds no live source.
- [Status reports add socket traffic] → At most one a second, only on change, and a few hundred bytes each.

## Migration Plan

Additive. A daemon upgrade restart (existing mechanism) brings the route. An older mod sends no status, and the page hides the status line when `status` is absent. An older page ignores the field and event. Rollback: revert. Stale `status.json` files are ignored, and the ledger file stays valid for the script.

## Spike results (task 1, Claude Code 2.1.353, `claude -p` in an isolated session, 2026-12-20)

Run with a scratch mod that logs engine values (no account email), a project `.claude/settings.json` (top-level `autoCompactWindow` 400000, `modelSettings[claude-opus-5-5].autoCompactWindow` 300000, `alwaysThinkingEnabled`) and a `--settings` flag file (`effortLevel: low`, then `fastMode: true`), on `claude-opus-5-5`. Two turns: one with 2 model requests, one with 4.

- **Thinking and fast mode.** `$.config.list()` has a boolean row `thinking` (`value: true`, `isLocked: true` with `alwaysThinkingEnabled` set in a settings file) and, only when `fastMode` was set, a boolean row `fast` (`value: true`). With no `fastMode` there was no `fast` row. So: thinking = `rows.thinking.value`, fast = `rows.fast?.value === true`, and the merged settings (`alwaysThinkingEnabled`, `fastMode`) are only the fallback for a missing row. composer-controls already reads the `thinking` row the same way.
- **`$.session.model()`** returns the full model id (`claude-opus-5-5`), never a display name. The display name is derived from the id. The engine's own `modelLabel` (`Opus 5.5`, from `usage({ breakdown: 'summary' })`, about 10 ms with no network) matched the derivation.
- **`session.measure`** fires per turn, not per request. A 4-request turn raised two events: one in the first request, when the rate-limit readings first appeared (`changed: context, rateLimits, cost`), and one about 10 ms after `turn.complete` (`changed: context, cost, promptCache`). Requests 2 and 3 raised none. `$.session.usage()` read right after a step's result already holds that request's `context.tokens`, `cost` and `rateLimits`, so the `turn.step` trigger reads `$.session.usage()` itself after each main-loop result; `session.measure` only covers the rate-limit moves and the turn end.
- **`turn.step`** carries `model` (the full id) and `effort` (`low`, from the flag file) on every request, subagents included (`agentId` set there).
- **`$.session.identity()`** answers `{ deny: "... answers only a mod that managed settings enable ..." }` for this mod: no `kind`, no email. The email comes from the config file: `$.fs.read(<CLAUDE_CONFIG_DIR>/.claude.json)` has `oauthAccount.emailAddress` (the logs hold `<email>` only).
- **`$.settings.read({ source })`** answered per source: `project` and `flag` held exactly the file's keys; `user`, `local` and `policy` were `{}` (user settings excluded with `--setting-sources project,local`); the merge took the top-level `autoCompactWindow` 400000 and showed the model's 300000 only inside `modelSettings`, which is D2's reason to resolve per layer.
- **The engine's `autoCompactThreshold`** (breakdown) was 267000 with `rawMaxTokens` 300000 and `autocompactSource: 'settings'`: the same as D2's result for these layers (per-model 300000 in the project file beats its own top-level 400000; 300000 − 20000 − 13000). No difference seen. Not compared under an env override or `autoCompactEnabled: false`.
- **Rate limits** came as `five_hour` and `seven_day` with `percentUsed` (whole numbers here) and `resetsAt` as an ISO string (`2026-12-20T10:50:00.000Z`); before the first response `rateLimits` was `[]` and `context` had only `window`. `cost` was `{ usd }`, no `hasUnknownPrice`.
- **`$.env.get` needs a string literal** name, so the mod reads `CLAUDE_CONFIG_DIR`, `CLAUDE_CODE_AUTO_COMPACT_WINDOW` and `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` with three separate calls.

No open question changes what groups 2–5 build.

## Decisions confirmed with the user (2026-12-19)

The user accepted the recommended option on every open decision:
- **Ledger:** the daemon always writes `<config dir>/statusline-usage.json`, as D3 designs it, so the share works without the status line script. `MDP_STATUS_LEDGER` overrides the path, for tests and live checks. Live checks never write the user's real ledger.
- **Email:** shown in the desktop strip, where it is the first part to drop, and only in the sheet on the phone. It is never logged.
- **Deliberate differences from the script:** the worktree segment compares git top levels, and the `--settings` flag layer counts toward the threshold.
- **Staleness:** a session idle more than 15 minutes is muted the same as an ended one. The index has no "ended" flag yet.
- **Protocol:** each of the four in-flight changes claimed minor 1. This one landed last and takes minor 4 (task 2.1).

## UI

Covers the page and the embed (`src/web/`). Decisions are numbered U1…; each names the alternatives it was chosen over. The requirements are in `specs/conversation-view` and `specs/mobile-conversation-view`.

### What the UI needs from the backend (beyond D1–D8)

- `worktree.path` on the report and the served status (added to D6 and to the `session-status` Worktree requirement). The details show the path; the strip shows the name.
- Nothing else. The page decides staleness from `at`, each limit's `readAt` and `resetsAt`, and `index.working` (D6). It detects the feature by `index.status` being present, never by the protocol minor, so it doesn't matter which in-flight change takes minor 1 (see "Coexistence").

### Where it lives

```
desktop                                           phone (375 px)
┌──────────────────────────────────────────┐      ┌─────────────────────────────┐
│ ▔▔ header (collapsed strip, unchanged)   │      │ ‹ ☰ Title        🔍 ▤3 ⋯   │  header: unchanged
│                                          │      │ ⑂ branch  #12               │
│   conversation                           │      │                             │
│                              Working…    │      │  conversation     Working…  │
│                                          │      │        [ 3 new ↓ ]          │  follow pill
│ ─ asking banner (when an ask is open) ── │      │ ─ asking banner ─────────── │
│ Opus 5.5 ·Thinking·Fast·High·300K        │      │ Opus 5.5 High ▓▓░ 42%       │
│   ▓▓▓▓░░░░ 42%   5h ▓▓░ 62% · 4.2% here  │      │   5h ▓░ 62%  wk ▓░ 41%   ›  │  status strip, 32 px
│   wk ▓░░ 41%     ⑂ fix-x    me@example…  │      │ ( Write the next prompt )   │  composer bar
│ ┌ composer ────────────────────────────┐ │      └─────────────────────────────┘
│ └──────────────────────────────── Send ┘ │
└──────────────────────────────────────────┘
```

The desktop strip is one row, 26 px; the drawing wraps it only to fit this file.

- **One arrangement for both layouts:** the strip is a fixed bar directly above the composer (`bottom: calc(var(--composer-h,0px) + var(--kb,0px))`), or at the page's bottom when the composer is absent. It has the composer's panel background and takes over its top border, so the two read as one surface. It publishes its height as `--status-h` (a `ResizeObserver`, the same way the composer publishes `--composer-h` and the asking banner `--ask-h`).
- **What moves up by `--status-h`:** `#content`'s bottom padding, `.ask-banner`'s `bottom`, `.new-pill`, `.turn-counter`, and their `body.layout-phone` twins. `body.turns-open .status-strip{left:280px}` on the desktop, like the composer. The composer itself doesn't move.
- **Inner width:** the strip's content is centred to the content column on the desktop (`max-width: calc(100vw * var(--w))`, as `.composer>*`), full width on the phone.
- **Hidden** when `status` is absent (no element, `--status-h` unset); on the phone also while `.composer.focused`, `body.file-open`, a full-screen diagram or the ask sheet is open (CSS on existing classes; `--status-h` goes to 0 with it, so the insets follow).

### Components (`src/web/conversation/status/`)

```
format.ts        pure: tokens (K/M), percent, share, money, countdown, age, clock time, model label parts, level of a fill
view.ts          pure: statusView(status, now, working) → the strip's parts, what is muted, the accessible summary, threshold crossings
clock.ts         one shared `now` signal: a 30 s tick, paused while the document is hidden, refreshed on visibilitychange
Meter.tsx        the bar: track, fill, optional inner "own" segment; aria-hidden in the strip, role="meter" in the details
StatusStrip.tsx  the row above the composer; mounted by App.tsx between ConversationList and Composer
StatusDetails.tsx  the details' content: sections Model, Context, Limits, Cost, Account, Worktree, "as of"
StatusPanel.tsx  the details' shell: a popover above the strip (desktop) or a bottom sheet with a backdrop (phone)
```

- CSS goes in `conversation.css` (a `/* status */` block) and `phone.css`, the project's two files, so `scope-css` scopes it for the embed with the rest. The colour tokens go in `styles/base.css` beside the theme's others.
- `ui.ts` gains `statusOpen` / `setStatusOpen` (reset by `resetUi`), and `keys.ts` gains `s` (free today) to toggle the details on the desktop. `Escape` closes the panel before it reaches the search's handler.
- `StatusStrip` is two buttons inside a `role="group"` named "Session status": the model label (see "Coexistence") and the rest of the row, which opens the details. In the strip the meters are `aria-hidden`; the second button's `aria-label` is the summary sentence from `view.ts` ("Context 42% of the auto-compact point. 5-hour limit 62%, this session 4.2%. Weekly limit 41%. Opens the status details."), with `aria-expanded` and `aria-controls`.
- A visually hidden `role="status"` `aria-live="polite"` element in the strip receives only threshold crossings (U9).

### Data on the page

- `src/shared/model.ts` gives `SessionIndex.status?` and `SseEvents.status` (D6). `data/transport.ts` adds `'status'` to `SSE_NAMES`; that list is what an `EventSource` transport subscribes to, so an older embed simply never hears the event. herdr-mobile's transport reads the stream with `fetch` and forwards every event name, so it needs nothing.
- `data/session.ts`: `SessionState.status: SessionStatus | null`. `applyIndex` takes `status` out of the index and stores it apart, as it does `queued` and `prompt`, because the `index` SSE event carries none and must not erase it. A new `status` handler does `setState('status', reconcile(e))`. Sticky replay on reconnect (D5) lands in the same handler, so there is no dedupe to do: the last one wins.
- `statusView` is a `createMemo` over `state.status`, `now()` and `state.index?.working`. Nothing in the list or the turns reads it, so a status event re-renders only the strip and an open panel.

### Formatting (`format.ts`)

| Value | Rule | Examples |
|---|---|---|
| tokens | under 1000 as is; under 10K one decimal; under 1M whole K; M with one decimal unless whole | `850`, `8.5K`, `112K`, `267K`, `1M`, `1.2M` |
| window tag | as the script: whole M when a multiple of 1M, else whole K | `300K`, `1M` |
| context fill | the served `fill`, floored, capped at 100; absent → `—` | `42%`, `—` |
| limit | `percentUsed` floored, as the script | `62%` |
| share | one decimal under 10, whole above; `null` → nothing in the strip, "not known yet" in the details | `4.2%`, `12%` |
| cost | two decimals with `≈`; `+` appended when `hasUnknownPrice` | `≈ $1.23`, `≈ $1.23+` |
| countdown | days and hours from 1 day; hours and minutes from 1 hour; minutes below; under a minute `<1m`; passed → `reset` | `3d 4h`, `2h 14m`, `14m`, `<1m` |
| reset time (details) | local: time today, weekday and time within 7 days, else date | `16:40`, `Tue 09:00` |
| age | `just now` under 1 min, then minutes, hours, `yesterday HH:MM`, date | `5m ago`, `2h ago`, `yesterday 14:32` |
| model label | name, then tags in the script's order: Thinking, Fast, effort capitalised, window | `Opus 5.5` `Thinking` `Fast` `High` `300K` |

Limits shown as meters are the kinds `five_hour` and `seven_day`. Any other kind the status carries (a gateway's `spend_limit`) appears only in the details, as a row with its kind and percentage.

### Look

- **Strip:** 26 px on the desktop, 32 px on the phone, `var(--panel)`, 1 px `var(--stroke)` top border, text `.72rem` in `var(--fg-muted)` with the values in `var(--fg)`, `font-variant-numeric: tabular-nums` so a changing digit doesn't shift its neighbours. Parts are separated by space, not by `|`.
- **Model label:** the name in `var(--fg)`; the tags as quiet inline text separated by a middle dot, not as boxed pills, so the row stays light.
- **Bars:** 6 px tall, fully rounded, on a track of `var(--badge-bg)` with a 1 px inset `var(--stroke)` outline, so an almost-empty or a yellow bar still has a visible shape in the light theme. Context: 64 px wide on the desktop, 44 px on the phone. Limits: 36 px and 24 px.
- **Context colour:** the fill is a window onto one gradient laid across the whole track, with the script's ten stops (`#2ecc71 #74c359 #baba40 #f1c40f #efa118 #ec7e22 #e9652c #e74c3c #d34232 #c0392b`), so a fuller bar reveals hotter colours, as the terminal's cells do. The percentage takes the tone of the cell reached (`ceil(pct / 10)`): cells 1–2 ok, 3–4 warn, 5–7 hot, 8–10 critical.
- **Tones as theme tokens** (text must pass AA on `--panel`, which the terminal's raw stops don't in the light theme):

  | token | dark | light |
  |---|---|---|
  | `--st-ok` | `#3fb950` | `#1a7f37` |
  | `--st-warn` | `#d29922` | `#9a6700` |
  | `--st-hot` | `#f0883e` | `#bc4c00` |
  | `--st-crit` | `#f85149` | `#d1242f` |
  | `--st-5h` / `--st-5h-own` | `#006e87` / `#00ebff` | `#9bd8e3` / `#0e7490` |
  | `--st-wk` / `--st-wk-own` | `#2346a0` / `#5faaff` | `#b3c8f2` / `#1d4ed8` |

- **Limit bars keep the script's hues** (5-hour cyan, weekly blue) and its idea of steps: the account's use is the quiet tone, and this session's share is the strong tone as the leading segment of the same fill. The share segment is at least 2 px wide when the share is above zero.
- **Muted** (old figures): values drop to `var(--fg-muted)` and the bars get `filter: saturate(.25)`. Opacity is not used, so contrast holds.
- **Details, desktop:** a 340 px popover anchored to the strip's left edge, opening upwards, `var(--panel)`, 1 px stroke, radius 10 px, the app's popover shadow. Sections in a two-column grid (label, value); the context and each limit get a full-width 8 px bar with the numbers under it. Email and worktree path are selectable text; the path wraps with `overflow-wrap:anywhere`.
- **Details, phone:** the files sheet's form (`border-radius:14px 14px 0 0`, `max-height:72vh`, safe-area padding, the shared `.sheet-backdrop`), a grab handle and a 44 px close button; rows at least 44 px.
- **Motion:** bar widths ease over 300 ms; the popover fades 120 ms and the sheet slides 200 ms. All three are `transition:none` under `prefers-reduced-motion: reduce`. Nothing loops.

### Decisions

**U1. A strip above the composer, not the header.** The desktop header is a 10 px strip until hovered, so a status in it would be hidden exactly when it is wanted at a glance; the phone header already wraps at 375 px with two rows and a "⋯" menu. The bottom is where the terminal has its status line, and where the next action (send, `/compact`, wait) is taken. Alternatives: *(a) in the header bar* — hidden by default on the desktop, no room on the phone; *(b) a row inside `.composer`* — the composer is absent for an ended or unreachable session, which is when "the last figures, with their time" matter, and it would tie this change to the composer's layout, which two other changes are editing; *(c) under the composer at the screen's edge, as in the terminal* — on the phone that is the home-indicator area and it would sit between the bar and the keyboard.

**U2. One strip component and one position rule for desktop and phone.** The phone differs only in what the row holds, its height, and the details' shell. Alternative: a phone-only chip in `.ph-meta` — it would compete with the branch and pull-request chips for 355 px and vanish when neither exists.

**U3. Bars, not rings.** A bar can show the session's share as a segment of the account's use, keeps the terminal's "fills toward the compact point" reading, and stays legible at 6 px tall. Alternative: rings — at 14–16 px a ring can't show a 4-point segment, and three rings in a row read as spinners next to the live turn's "Working…" spinner.

**U4. A continuous bar with the gradient revealed by the fill, not ten cells.** Same colour meaning as the terminal with finer resolution. Alternative: a single flat colour by level — loses the "how far up the scale" reading that the user's bar has.

**U5. The share is a segment in the strip and a number in the details.** The terminal's `62%(4.2)` needs to be learned; a stronger leading segment needs no legend, and the desktop adds "4.2% here" when there is room. Alternative: always print the parenthesis — cryptic, and 12 characters the phone doesn't have.

**U6. Countdowns in the strip only from 80%.** Below that the reset time is not a decision input, and two countdowns would double the limits' width. The details always show both the time left and the local reset time. On the phone, a limit at 80% or more shows its countdown in place of its 24 px bar, so the row keeps its width. Alternative: always show — fails the 375 px row.

**U7. Detail level by the strip's own width (container queries) on the desktop; fixed content on the phone.** `container-type:inline-size` on the strip, with steps that drop the email (< 900 px), the worktree (< 780), the share text (< 660), the window tag (< 560), Thinking and Fast (< 480). The phone's content is set by `body.layout-phone` rules alone, so it doesn't depend on container-query support (iOS 15 lacks it; there the desktop layout on a narrow window falls back to clipping the tail with `overflow:hidden`). This is not a layout choice by window width (mobile-viewer D3 stands): the same component only shows fewer parts. Alternative: measure and hide parts in JS — a resize loop for what CSS does.

**U8. Staleness is two rules on the page's clock.** (1) A limit whose `readAt` is over 15 min old is muted, with its age in the details; one whose `resetsAt` has passed reads `reset`. (2) When `working` is false and `at` is over 15 min old, the whole strip is muted and ends with "as of 14:32" (desktop; the sheet's footer on the phone). The context and model of an idle session are still exact, but the page cannot tell an idle session from an ended one (the index has no "ended"), so the honest label is the time. A status event or `working` turning true lifts it. Alternatives: *never mute* — an ended session's 62% would read as current; *the daemon marks staleness* — it has no clock the page shares (D6).

**U9. No live announcements, except crossing 90%.** The strip changes on every model request; announcing that would bury the conversation for a screen reader user. `view.ts` remembers per meter whether it was at or above 90 and emits one sentence on the way up ("Context at 91% of the auto-compact point", "5-hour limit at 90%, resets in 40 minutes"). The first status after load announces nothing.

**U10. Hover gives `title` tooltips, activation gives the panel.** Each part of the desktop strip has a `title` with its full sentence ("112K of 267K tokens; compacts at 267K"), which costs nothing. The panel is the complete, keyboard- and touch-reachable form. Alternative: a hover popover — it would fight the click popover and has no touch equivalent.

**U11. The email is in the desktop strip (last part, first to drop) and only in the sheet on the phone.** Parity with the terminal, where it tells accounts apart at a glance; D7 covers who can see it. Alternative: details only on both — loses the one-glance account check that motivated it in the script.

**U12. Nothing new in the embed's API.** No mount option turns the strip off and no `on.*` hook reports the status: the host's agent sheet keeps its own figures (D8). `on.status` already means the transport's state, so a later hook must take another name. `mdp-embed.d.ts` is unchanged.

### Coexistence with other in-flight changes

- **composer-controls** (model, effort, mode and thinking pickers and Stop in the composer; its UI is not planned yet). The split: the strip *shows* how the session runs, the composer's controls *change* it. To avoid two model labels a few pixels apart, the strip's model label is its own button with a small contract in `ui.ts`: `registerModelPicker(fn)`. When a picker is registered, activating the label calls it (and the label's accessible name becomes "Model: Opus 5.5, High. Change…"); with none registered it opens the status details. composer-controls can then keep its toolbar to mode and Stop and use the strip's label as its model/effort anchor, or keep its own picker and leave the hook unused; neither change needs the other. The two values can differ for a moment: the strip shows the model of the latest request, the controls show the setting for the next one. That is correct, and the details name the strip's as "last request".
- **prompt-attachments** fixes the composer's zones (`.composer-tray`, `.composer-field`, `.composer-row`, `.composer-tools`). The strip is outside `.composer`, so it touches none of them. On the phone the strip is hidden while the composer is focused, so that change's "the conversation keeps a third of the visible viewport with the keyboard open" budget (its U16) is unchanged. Its drop target and viewer mount in `appRoot()` above the strip's z-index (strip 14, like the composer).
- **change-review** adds a review view over the conversation. The strip stays visible in it on the desktop (it belongs to the session, not to the list) and follows `body.file-open`'s rule on the phone if the review view is full screen; whichever lands second adds its own class to the strip's phone hide list.
- **live-turn's "Working…" indicator** is the last element of the list and stays the only moving thing; the strip never animates on its own. The list's bottom inset includes `--status-h`, so the indicator sits above the strip.
- **Protocol minor.** This change, composer-controls, prompt-attachments and change-review each say "minor 0 → 1". The page keys the strip off `index.status`, so the number only needs to rise once per release; the second change to land takes the next minor.

### UI risks

- [`--status-h` adds a third bottom offset to five CSS rules] → one e2e asserts the newest line, the asking banner, the pill and the strip don't overlap, in both layouts.
- [32 px less conversation on the phone] → hidden with the keyboard, the file view and sheets; without the keyboard the screen has about 600 px for the conversation.
- [The 375 px row overflows with long values (`Sonnet 5.5`, `100%`, `AC off`, a countdown)] → the model name is the only shrinking part (`min-width:0`, ellipsis) and the effort tag drops first; an e2e runs the worst case (long name, AC off, both limits at 100% with countdowns) and asserts one row and no horizontal scroll.
- [Muting misleads for an idle, live session] → the label is a time ("as of 14:32"), not "ended", and the figures stay readable.
