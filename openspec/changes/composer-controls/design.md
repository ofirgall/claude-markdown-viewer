# Design

## Context

See proposal.md for the motivation. The current shape:

- **Mod to daemon.** The mod (`hooks/register.tsx`) talks to the daemon only over the ingest Unix socket:
  - `POST /ingest` for transcripts;
  - `/ask` plus a per-ask wait stream (`hooks/ask-client.ts`);
  - `POST /queue`.

  The daemon never calls the mod. The asks' wait stream is the one daemon-to-mod path, and it is the pattern reused here.
- **Prompts go through agents-bridge.** The bridge relays plugin ops `read`, `fill`, `submit` and `steer` only (SPEC 8.5: "unknown ops are dropped"). New plugin ops would need a bridge protocol change. `agent.keys` (SPEC 9.6, minor 1) presses keys in the agent's terminal. Its key set has no Shift+Tab, and no modifier chords.
- **The mod submits** with `$.prompt.submit({text})`, framed as a plugin message.
- **Page writes are guarded** by `routes.ts` `guard(ctx, true)`: cookie + `X-MDP` + Origin, or the Bearer token without an Origin. herdr-mobile reaches the daemon only through `proxy.ts` `allow()`. Writes there carry `X-Request-Id` for retry de-duplication.
- **`working`** (live-turn, 1.3.0) is on the index: the newest turn is unsealed.

### Engine facts (Claude Code 2.1.352/353)

Read from the plugin-authoring types and checked live in a throwaway session (scratchpad probe mod, 2026-12-19):

| Need | Mechanism | Measured |
|---|---|---|
| Stop the turn | `$.turn.abort({turnId})`, with `turnId` from the main loop's `turn.start` (`e.agentId === undefined`) | Aborted mid-stream. `turn.complete` fired with `reason: "aborted"`, then `session.info().state` went `idle`. No interruption marker. `classic.Interrupt` did not fire. |
| Busy / idle | `$.session.info().state` → `{status: busy\|waiting\|idle, waitingFor?}` | `busy` mid-turn, `idle` after |
| Read the mode | `$.state.get({plugin:'engine', key:'mode'})`, plus an `on('state.set', {plugin:'engine', key:'mode'})` hook for changes | Every change seen, with `previous` |
| Set the mode | **No API.** `PermissionUpdate setMode` only rides a PermissionRequest answer. The `/config` `permissionMode` row is the saved *default*, not the session's mode, and it lacks bypass. `/plan` (`$.command.run({command:'plan'})`) enters plan mode only. | Shift+Tab cycles `default → acceptEdits → plan → bypassPermissions → auto → default`. bypass is present because this session allows it, and auto because it is available. Each press is a `state.set`. |
| Model | `$.config.list()` row `model` (choice: `default, sonnet, opus, haiku, fable, best, sonnet[1m], opus[1m], fable[1m], opusplan`), with `$.config.set({key:'model', value})`. The resolved id is `$.session.model()`. Changes made elsewhere are heard on `classic.PostModelSwitch` and `config.set`. | `config.set` resolved in 4 ms **while busy** |
| Effort | No `/config` row. `$.command.run({command:'effort', args:'<level>'})`. Levels are `ModelEffort` = `low, medium, high, xhigh, max`. The level in force is `turn.step`'s `e.effort`. Before any turn, it is `$.settings.read` `modelSettings[<model>].effortLevel ?? effortLevel`. | While busy, `command.run` resolved only when the turn ended (queued to idle). It printed "Set effort level to medium (**saved as your default for new sessions**)". |
| Thinking | `/config` row `thinking` (boolean), which may be `isLocked` | Locked in a `-p` run, unlocked interactive |
| Fast mode | Only the `/fast` command. Its state is not readable (no row, no engine state, no setting). | — |
| Commands | `$.command.list()` → `{name, description, source: builtin\|plugin\|user\|mcp, plugin?}`, in typeahead order. Run with `$.command.run({command, args})`, which is queued to idle and rejects an unknown name. | 175 interactive (119 built-in) and 108 headless |
| `/x` via submit | `$.prompt.submit({text:'/effort medium'})` **throws**: "a text beginning with / would run a command as the user; run one with $.command.run" | — |
| `@file` via submit | Not expanded for a plugin's prompt (types: "`@file` mentions … are not expanded for a plugin's prompt, `asUser` or not"). The calling plugin's own `prompt.submit` hook is skipped, so it can't add `context` either. | The model answered NOT-ATTACHED |

## Goals / Non-Goals

**Goals:**
- Use the engine API wherever one exists: abort, the config rows and `command.run`. Use keys only for the permission mode, which has no API.
- Use one control channel between the daemon and the mod, independent of agents-bridge. Stop, model, effort and thinking then work even when the bridge is down.
- Keep everything additive: data protocol 1.1, and agents-bridge minor 2 for one new key.

**Non-Goals:**
- A fast-mode control. Its state is unreadable, so it stays reachable as the `/fast` slash command.
- Setting the *default* permission mode (the `/config` `permissionMode` row).
- Pulling queued prompts back into the draft on Stop, as the terminal's Esc does. See Risks.
- Expanding `@file` mentions into attachments. See D7.
- Mentions outside the working directory: `@~/x`, `@../x`, or `/add-dir` directories.
- Running commands that open terminal panels (such as `/config` and `/resume`) as remote panels. They open in the terminal.

## Decisions

### D1. A daemon–mod control channel, not new bridge ops
The mod holds `GET /control/wait?session=<id>` on the ingest socket. It is an NDJSON stream of requests `{id, op, args}`, one at a time per session. The mod answers each with `POST /control/<id>/result {session, ok, result | error}`. State goes the other way, as pushes:
- `POST /controls {session, state}` on every change;
- `POST /commands {session, commands}`.

The daemon keeps one wait stream per session, and the newest replaces an older one. While a stream is open, the controls are `available`. When it closes, they become unavailable, and a `controls` event says so.

- **Why not agents-bridge plugin ops?** The bridge drops unknown ops (SPEC 8.5). New ops would mean a bridge protocol change for every control, and the controls would die whenever the bridge is down. The asks already proved the wait-stream pattern: reconnect with `BACKOFF_MS`, re-ensure the daemon, and survive daemon restarts.
- **Why not a daemon-side Esc** through `agent.keys`, which the daemon could send as a `ui` client? What Esc does depends on the screen: it dismisses a dialog, denies a permission, and pulls queued prompts back. `$.turn.abort` means exactly "end this turn".
- **Binding.** On `session.load` (`/clear`, `/resume`, `/branch`), the mod closes the old stream and opens one for the new id, as the push path already re-binds.

### D2. Daemon routes (data protocol 1.1)
TCP routes. All use `guard()`: reads with `write=false`, writes with `write=true`.

| Route | Body / query | Answer |
|---|---|---|
| `GET /api/s/<id>/controls` | — | `{available, state?: ControlsState}` |
| `POST /api/s/<id>/stop` | `{from?: 'desktop'\|'phone'}` | `200 {result: 'stopped'\|'idle'}` |
| `POST /api/s/<id>/controls` | `{key: 'mode'\|'model'\|'effort'\|'thinking', value, confirm?: true, from?}` | `200 {result: 'done'\|'queued', state}` |
| `GET /api/s/<id>/commands` | ETag / `If-None-Match` | `{rev, commands: CommandEntry[]}` |
| `GET /api/s/<id>/paths` | `q` (≤256 chars), `limit` (1–100, default 50) | `{root, items: [{path, dir}], truncated}` |

- **Errors** (JSON `{error, message}`):
  - `503 unavailable`: no control stream.
  - `504 timeout`: 10 s with no mod answer.
  - `400 bad_value`: not an option or level.
  - `409`, carrying the current `state`, for `busy` (D4 rule), `confirm_required`, `mode_unavailable`, `locked` and `unsupported`.
- **`ControlsState`** (in `src/shared/controls-protocol.ts`):
  - `rev`;
  - `status: busy|waiting|idle`;
  - `turn: boolean`, a main turn is running;
  - `mode: {value, offered: Mode[], switchable: 'keys'|'plan-only'|'no'}`;
  - `model: {value, id, options, locked}`;
  - `effort: {value|null, levels, source: 'turn'|'settings'}`;
  - `thinking: {value, locked} | null`;
  - `cwd`, absolute, used only by the daemon and never sent to pages; pages get the `~` form.
- **The index** carries `controls?: {available, state?}`. The `controls` SSE event carries the same, through the session's hub ring, so `since=` catch-up includes it.
- **Logging.** `daemon.log` gets one line per relayed request: op, key, the value for mode and model, `from`, result and duration. It never logs prompt text.

### D3. Stop
The mod remembers the main loop's `turnId` from `turn.start` (`e.agentId === undefined`) and clears it on `turn.complete`. On `stop`:
- with a turn id, `await $.turn.abort({turnId})` → `stopped`;
- without one → `idle`.

It is idempotent, so the host's `X-Request-Id` retry and a double tap are both harmless. The live-turn seal and the `working` flip come from the existing `turn.complete` push, which carries `reason: "aborted"`. A UI may use that reason to label the turn "Stopped".

### D4. Permission mode by Shift+Tab, checked against engine state
- **agents-bridge change (cross-repo).** `agent.keys` gains the named key `backtab` (Shift+Tab, `ESC [ Z`) at protocol minor 2. The herdr-app built-in driver maps it for `terminal.send_key` and the `hc keys` fallback. The mod checks for it as it checks `agent.keys` for asks (`AGENT_KEYS_MINOR`).
- **The cycle model.** `CYCLE = [default, acceptEdits, plan, bypassPermissions, auto]`, measured on 2.1.353. `bypassPermissions` and `auto` may be missing from a session's cycle.
  - `offered` is `default`, `acceptEdits` and `plan`, plus any mode this session has been seen in. Sightings come from `state.get` at start and from `state.set` hooks.
  - For a session that started in bypass, `bypassPermissions` is therefore offered. An unseen `auto` or `bypassPermissions` is tried only when idle (below).
- **Pressing.**
  1. The mod presses one `backtab` at a time.
  2. It awaits the `state.set` for the mode, with a 1.5 s timeout per press.
  3. It stops at the target. It also stops after 6 presses, or when the mode is back where it started: the target is not in the cycle, so the result is `mode_unavailable`, and the mode has come back to the start.
- **Busy rule.** The loosenness order is `plan(0) < default(1) < acceptEdits(2) < auto(3) < bypassPermissions(4)`.
  - While `status !== 'idle'`, the mod computes the path through `CYCLE`. Every intermediate mode must be ≤ max(from, to). Otherwise the answer is `busy`, and nothing is pressed.
  - Idle means no tool can run, so any path is allowed.
  - `waiting` (a dialog is open) is refused outright: the keys would land on the dialog.
- **Confirmation.** `bypassPermissions` and `auto` need `confirm: true`, or the answer is `confirm_required`. The daemon checks this before relaying, so no key is ever pressed without it. The confirm dialog itself is the UI's.
- **The bypass decision.** The page can never reach a mode that the person's own Shift+Tab can't reach in that session. Claude Code decides whether bypass is in the cycle, from the launch flags and settings. The page adds the confirmation and an audit line in `daemon.log`.
- **Fallback.** With the bridge at minor < 2, or no driver, `switchable` is `'plan-only'` when the session is not in plan mode, and `'no'` when it is. `plan` is then entered with `$.command.run({command:'plan'})`, which waits for idle and answers `queued` while busy. Every other target is `unsupported`.
- **Alternatives rejected.**
  - The `/config` `permissionMode` row: it is the saved default, not the live mode, and it would rewrite the user's settings.
  - `setMode` in PermissionRequest answers: only possible while a permission ask is open.
  - Cycling blind, without state confirmation: keys may land on a dialog or a pane.

### D5. Model, effort, thinking
- **Model:**
  1. The mod checks `value ∈ row.options` and `!row.isLocked`.
  2. It calls `$.config.set({key:'model', value})`. A `{deny}` becomes `409 locked`, with the reason.
  3. It replies `done`, with the state re-read: `config.list` for the row, and `session.model()` for the id.
- **Effort:**
  - The value must be in `ModelEffort`.
  - The mod calls `$.command.run({command:'effort', args: value})`. It does not await it while busy: it replies `queued` at once, and the eventual `controls` push carries the new level. When idle, it awaits and replies `done`.
  - The current level is the last main `turn.step` `e.effort`. A numeric effort is shown as a number. Without a turn, it is the settings read.
- **Thinking:** `$.config.set({key:'thinking', value: boolean})`, with the same lock and deny handling. The state is `null` when the row is missing.
- **State pushes.** They are debounced to 100 ms and sent after:
  - `state.set` mode;
  - main `turn.start` and `turn.complete`;
  - the first main `turn.step` of a turn, for effort;
  - any `config.set` hook (the person's `/config`);
  - `classic.PostModelSwitch`;
  - `command.run`, for `model`, `effort`, `fast`, `plan` or `config` (`/model`, `/effort` typed in the terminal);
  - `session.start` and `session.load`.
- **Saved as default.** Claude Code saves `/effort`, and presumably the `/config` Model row, as the user's default (measured for effort). This matches the terminal, and is called out in the proposal for the UI to say.

### D6. Slash commands through the existing submit path
`hooks/bridge-client.ts` `perform('submit' | 'steer')`:
1. If the text matches `^/([^\s/]+)(?:\s+([\s\S]*))?$`, run `$.command.run({command: name, args: rest ?? ''})`. A steer is treated as a submit.
2. A rejection that names an unknown command becomes `applied: false, reason: 'unknown command /name'`, and the draft stays.
3. Any other leading-`/` text, for example `/usr/bin/foo …`, is refused with `reason: 'starts with / but is not a command'`. `$.prompt.submit` would throw on it anyway.
4. While busy, the run is reported to the queue client like a detached submit (`preview: '/name args'`). It is `entered` when `command.run` resolves.

The page needs no change for this. Running through the bridge path means KoalaVim and every other bridge client gets it too.

### D7. `@file` mentions are text the model follows
The page inserts `@path` (spec: Mention form). The mod submits it as today. Claude Code does not attach a plugin prompt's mentions, so the model sees `@src/foo.ts` in the text and reads the file with its Read tool.

The alternative, attaching through the prompt box, was rejected for now: `$.prompt.fill(text)` followed by an `enter` through `agent.keys`, so the engine treats the prompt as typed. It would:
- reverse the prompt-bridge decision ("no key presses for submit");
- fail under any dialog;
- depend on the bridge's driver and on vim-mode state.

**Needs the user's confirmation.** If true attachment matters, this is the switch to make, and it would be a separate change.

### D8. Command catalogue
- **Sending.** The mod sends `$.command.list()` mapped to `{name, description, source, plugin?}`:
  - on `session.start` and `session.load`;
  - after each `command.run` resolves;
  - on a `commands` control request.
- **Freshness.** The daemon sends that request when a page's GET finds the cache older than 30 s. It waits at most 1 s, then serves what it has.
- **Rev.** `rev` is a hash of the list, which makes the ETag.
- **Size.** About 175 entries, around 20 KB, so it is sent whole. Filtering is client-side; the UI owns the match.
- **Arguments.** `CommandInfo` has no argument hint, and none is promised.

### D9. Workspace path index (`src/daemon/paths.ts`)
- **Root.** The `cwd` from the session's controls state, which the mod reads with `$.session.cwd()`. The query never chooses it.
- **Listing:**
  - inside a git work tree: `git -C <cwd> ls-files -z --cached --others --exclude-standard`, run with `execFile` (no shell), a 5 s timeout and a 64 MB `maxBuffer`. Paths are already relative to `cwd`. Directories are derived from file paths.
  - otherwise, or when git fails: a breadth-first `readdir` walk. It doesn't follow symlinks, skips `.git` and `node_modules`, and stops at depth 12.
  - Both stop at 100,000 entries and set `truncated`.
- **Cache.** Per root: built once, shared by concurrent requests, and stale after 10 s. A stale index is served while a rebuild runs in the background, so typing never waits on `git`. The cache is also dropped when the session's edited files change, and after 10 minutes unused.
- **Match.** A case-insensitive subsequence over the relative path. The score combines:
  - a base-name bonus;
  - a bonus for a match that starts a segment or crosses a camelCase boundary;
  - a contiguity bonus;
  - a length penalty;
  - a boost for the session's edited files (`files` in the index, made relative).

  The top `limit` are kept with a bounded heap. Matching 100k paths takes about 10 ms.
- **Confinement.**
  - Results come only from the index, so the query is never resolved as a path.
  - Walk entries are checked with `path.relative(root, p)`, and anything that starts with `..` or is absolute is dropped.
  - No file is opened.
  - `root` is returned in the `~` form, as `meta.workspace` is.

### D10. herdr-mobile proxy (cross-repo impact)
`proxy.ts` `allow()` adds:
- GET `controls`, `commands` and `paths` (query `q`, `limit`);
- POST `stop` and `controls`.

The host forwards these with its Bearer token and `x-mdp: 1`. Writes keep the `X-Request-Id` de-duplication. The event stream needs no host change beyond piping, but the embed's `SSE_NAMES` adds `controls`. These are herdr-app tasks.

### D11. Compatibility
- `PROTOCOL` → `{major: 1, minor: 1}`. An embed shows controls only when `protocol.minor ≥ 1` and the index has `controls.available`.
- A 1.3.x mod against a new daemon has no control stream, so the controls are unavailable. A new mod against an old daemon gets 404s on `/control/wait`; it logs this once and backs off at 60 s.

### Wire details (apply)

Append-only; chosen where D1/D2 left a detail open.

- **Daemon side (group 6, `src/daemon/controls.ts`).**
  - `GET /control/wait?session=<id>` answers `200 application/x-ndjson` and sends one `ControlRelay` line per request (`op` is `stop|mode|model|effort|thinking|commands`; `args` is `{value, confirm?, from?}` for a key, `{from?}` for stop, `{}` for commands). No heartbeat lines: the mod treats a closed connection as the end. A newer stream for the session ends the older one; requests already sent stay pending and may be answered on either connection.
  - `POST /control/<id>/result {session, ok, result|error, state?}` answers `200 {ok:true, accepted:boolean}`. `accepted:false` means late, unknown or another session's id (dropped, not an error). A body without `session`/`ok`, or `ok:false` with an unknown `error.code`, is `400`. A `state` in a result is applied like a `POST /controls` one. The `commands` op is answered with `result:'listed'`.
  - `POST /controls {session, state}` answers `200 {ok:true, changed}`; `changed:false` is a state whose `rev` is not newer. The first state after a stream (re)opens is taken whatever its `rev`, because a restarted mod counts from 1. A state pushed before any stream is kept and becomes visible when the stream opens.
  - `POST /commands {session, commands}` answers `200 {ok:true, rev}`; entries without a `name` or with an unknown `source` are dropped; `rev` is the first 12 hex digits of the SHA-1 of the list.
  - `available` is "the session's control stream is open". `{available:true}` has no `state` until the mod's first push. When the stream closes, the state, the commands, the pending requests (answered `503 unavailable`) and the path root are dropped.
  - The `controls` event is sticky in the hub ring (it rides the session's current seq, like `ask` and `queue`), and an unchanged view is not announced twice. The index and its `index` event and fresh replay carry `controls` (`{available:false}` when there is no stream), and the index ETag changes with the controls `rev`.
  - Requests are not serialized by the daemon: each relayed line carries its own id and the mod answers by id.
- **Page side.** `POST stop` accepts an empty body. `X-Request-Id` de-duplicates `stop` and `controls` writes for 60 s (the same id answers what the first did; a `503`/`504` is not replayed). Bad bodies are `400 bad_value` (bad JSON is `400 bad_request`). `unavailable` is checked before `confirm_required`. `GET commands` with no stream is `503 unavailable`, as is an empty catalogue after the 1 s wait.

- **Mod side (groups 3-5, `hooks/`).**
  - Requests: the mod answers every relay line in its own task, so Stop, model, effort, thinking and `commands` never wait behind a mode press sequence. Mode requests wait for each other (one press sequence at a time). Lines that are not a request (no `id`, or an `op` outside the six) are ignored.
  - The stream ending is not an error: after one that lived at least 1 s it is opened again at once; after a shorter one, after the 1 s/2 s/5 s backoff (with `mdp daemon --ensure` first when the daemon was unreachable). A 404 is retried once after 1 s (the daemon may not know the session yet), then every 60 s, logged once.
  - The mod pushes `POST /controls` and `POST /commands` when it opens the stream (and again at the first line received), so the first state after a (re)open arrives whatever its `rev` (a restarted mod counts from 1). Pushes are skipped when the state is unchanged apart from `rev`, except right after a (re)connect; a push the daemon refused is sent again with the next poke.
  - A busy mode switch whose path crosses a mode not yet seen in the session (`auto` before it was seen) is judged on the seen modes only (D4); if a press lands in a looser mode than allowed, the mod keeps pressing to the target at once, and the mode is then known.
  - An unknown slash name is checked against `$.command.list()` names (an alias that list lacks is refused).
  - `$.session.model()` ids and the `modelSettings[<model>]` entry for effort are looked up by the `/config` value first, then the resolved id.

## Risks / Trade-offs

- **Stop leaves queued prompts queued.** Terminal Esc pulls queued prompts back into the box. `$.turn.abort` doesn't, so the next queued send starts at once. → The queued sends stay visible in the composer ("Queued — Claude is busy"), so the person sees what will run next. A later change can add "cancel queued send" if the engine gains a way.
- **Shift+Tab lands on the wrong screen.** A dialog opens between the state check and the press. → The mode is pressed only when `status` is not `waiting`; each press is confirmed by `state.set`; and the mod stops at the first press that changes nothing within 1.5 s (`unavailable`, with the current mode reported).
- **Cycle order changes in a future Claude Code.** → The path rule uses the *observed* mode after each press. It never assumes the next one, and it stops after 6 presses or a full cycle. A spike re-measures the order on each Claude Code bump, as the ask key layouts are re-measured.
- **The model or effort choice persists as the user's default.** This is Claude Code's own behaviour. → The UI says so, which is the UI planner's part.
- **The busy rule is conservative.** Leaving plan mode while Claude works is refused. → The person can Stop first, or wait. Safety beats convenience for a remote surface.
- **`git ls-files` on huge repos.** → The 5 s timeout, the 100k cap, background refresh and stale-while-rebuilding.
- **File names are exposed to the phone.** → Only to the same owner, through herdr-mobile's authenticated proxy, and only for live sessions. No contents are served.

### Spike results (group 1)

Measured 2026-12-19 on Claude Code 2.1.353, in a throwaway tmux session (own tmux server, scratch `MDP_RUN_DIR` and `AGENTS_BRIDGE_DIR`, probe mod `--plugin-dir`, `--setting-sources project`, project `editorMode: vim`). The viewer mod itself was not loaded, so the ask close is read from `hooks/ask-hooks.ts`, not seen live.

- **1.1 `$.turn.abort` on an open permission dialog: the design holds, no mod-side ask close is needed.**
  - A `Bash` call in default mode opened the dialog (`tool.check` → `ask`, then `ui.render Ask`). `session.info().state` was `{status:'waiting', waitingFor:'permission prompt'}`.
  - `$.turn.abort({turnId})` closed the dialog at once. The terminal showed "Interrupted · What should Claude do instead?", and the command did not run.
  - The held `tool.call` wrapper was not cut: `next.signal` aborted and `next(e)` then **resolved** with the refusal ("The user doesn't want to proceed with this tool use…"), 1 ms later. So `ask-hooks.finished(e)` runs and closes the ask the normal way.
  - `turn.complete` fired 11 ms later with `reason: "aborted"`, so `turnEnded` also closes every ask of the session. `session.info().state` was `idle` by the next read (3 s later).
  - `classic.Interrupt` did **not** fire (it is Esc's hook). Nothing depends on it for Stop.
  - Correction to the engine-facts row "No interruption marker": that held for a stop mid-stream. With a dialog open, the terminal shows an interruption line.
  - Not seen live: the viewer's `ask-done` over the wire. Task 3.3 may still call `turnEnded`-style closing from its own `turn.complete` handling as a belt-and-braces measure, at no cost.
- **1.2 Shift+Tab (`ESC [ Z`) in a vim-mode prompt: it cycles in every state, so no `unsupported` or `i` fallback is needed.** Each press fired `state.set` for `engine/mode`:
  - INSERT, empty box;
  - INSERT, non-empty box (`hello`);
  - NORMAL (after Esc), non-empty box;
  - NORMAL, empty box.

  The box text and the vim mode are unchanged by the press.
- **1.3 `/config` Model row (`$.config.set({key:'model', value:'sonnet'})`): it is saved as the default. D5 and the proposal hold, with no correction.**
  - `config.set` resolved `{value:'sonnet'}` in 10 ms. `$.session.model()` changed from `claude-opus-5-5` to `claude-sonnet-5-5` at once, and the `model` row read `sonnet`.
  - The file changed was the **user** `settings.json` (`CLAUDE_CONFIG_DIR/settings.json`, here a symlink into dotfiles): `"model": "opus"` → `"model": "sonnet"`, a one-line diff. This happened even though the session ran with `--setting-sources project`.
  - A new session reading it was not started: that needs the user settings source, which also runs the user's herdr hooks, so it was left out to keep the probe isolated. The key written is the one the user's sessions read for their default.
  - A probe that writes the model must restore the user's settings, since the write goes there.
- **1.4 Shift+Tab cycle, re-measured: D4's `CYCLE` holds, and 1.5 s is ample.** Seven presses per run, 2 s apart:
  - Default, bypass not allowed: `default → acceptEdits → plan → auto → default → acceptEdits → plan → auto`. `bypassPermissions` is absent. `auto` is present.
  - Default, started with `--allow-dangerously-skip-permissions`: `default → acceptEdits → plan → bypassPermissions → auto → default → acceptEdits → plan`.
  - Started in `bypassPermissions`: `bypassPermissions → auto → default → acceptEdits → plan → bypassPermissions → auto → default`.
  - Press to `state.set` took 9–45 ms (the press stamp includes about 20 ms of shell start-up). The slowest was 45 ms. A 1.5 s timeout has a wide margin.
- **Design contradictions: none.** The only correction is the engine-facts "no interruption marker" wording above.

## Migration Plan

- **Release order:**
  1. agents-bridge with `backtab` (minor 2) and the herdr-app driver mapping.
  2. This viewer release (1.4.0): mod, daemon and embed together, as one plugin.
  3. herdr-app proxy allow-list and the embed pin bump.
- **Each part degrades on its own.** Without the bridge update, mode is plan-only. Without the herdr-app update, the phone gets 404s and shows no controls.
- **Rollback.** Install the previous plugin version. The old daemon has no new routes, and the old mod opens no control stream. Nothing is persisted, so there is nothing to migrate.

## Open Questions

- Whether `xhigh` and `max` should be offered for models that silently downgrade them. Engine behaviour decides the applied level, and `controls` shows what `turn.step` reports, so this can be tuned later.

## Decisions confirmed with the user (2026-12-19)

The user accepted the recommended option on every open decision:
- **@file mentions (D7):** the page inserts `@path` as text, and Claude reads the file. No submit through the terminal's prompt box with key presses.
- **Model and effort defaults:** a change made from the page also becomes the user's default for new sessions, as in the terminal. The picker says so.
- **Stop:** it doesn't pull queued sends back. The next queued send starts once the turn ends, and the queue rows stay visible.
- **Leaving plan mode:** refused while Claude works, because the cycle passes a looser mode. The chip says why.
- **Stop shortcut:** Cmd+. / Ctrl+. No herdr-app binding uses it (checked).
- **A bar without a field (U14):** kept, so Stop stays available when the bridge is down. It is ADDED next to the existing "no composer when unreachable" requirement.
- **The UI planner's backend additions:** `effort.pending`, the `{path, dir, edited?}` path items and the shared `modePathAllowed()` are accepted.
- **Effort levels:** the picker offers whatever `effort.levels` holds, `xhigh` and `max` included when the engine lists them.
- **"Stopped" label on a turn:** not in this change. Left for a follow-up.
- **Protocol:** each of the four in-flight changes claims minor 1. Whichever lands later takes the next minor at implementation, and the UI gates on `index.controls?.available`, not the number.

## UI

Covers the page and the embed (`src/web/`), and what the UI needs from the backend. Decisions are numbered U1…; each names the alternatives it was chosen over. The requirements are in `specs/prompt-composer` and `specs/mobile-conversation-view`.

### What the UI needs from the backend (beyond D1–D11)

Both are additive, and both have a requirement in this change's deltas.

- `ControlsState.effort.pending?: level`: set by the mod while a queued `/effort` waits, cleared when it applies (`session-controls`: "A queued effort change is reported"). Without it, only the page that asked would know a change is waiting.
- `paths` items as `{path, dir: boolean, edited?: true}` (`prompt-completion`: "Results say what they are"). The daemon already knows the edited files for its ranking boost.
- The gate is the data, not the version number: the page shows controls when `index.controls?.available` is true. `session-status`, `change-review` and `prompt-attachments` each also plan a `PROTOCOL` minor bump from 0, so the number this change gets is decided at merge time, and nothing in the UI depends on it.
- The shared pure function `modePathAllowed(from, to, status, offered)` in `src/shared/controls-protocol.ts` (D4's busy rule). The mod enforces it, and the page uses the same function to disable options with a reason (U6).

### Component structure (`src/web/conversation/`)

```
controls/
  state.ts        controls from the session store; one pending request per key; errors; openControl('mode'|'model'); stop()
  labels.ts       mode names, short names, icons, colours, descriptions; error and disabled-reason texts
  StopButton.tsx  the button in both layouts (U2)
  ControlChips.tsx   the mode chip and the model chip (and the phone's mode badge)
  ModePicker.tsx  the mode list (menu on the desktop, sheet on the phone) and ConfirmMode (U7)
  ModelPicker.tsx models, effort, thinking, the "saved as default" line (U8)
  Surface.tsx     one primitive: a popover anchored to a chip on the desktop, a bottom sheet on the phone; focus, Esc, outside click
complete/
  trigger.ts      pure: (text, caret) → { kind: 'command' | 'file', query, from, to } | null (U10, U11)
  commands.ts     the catalogue (ETag, refetch rules) and the client-side match and rank
  paths.ts        the debounced, abortable `paths` query; drops stale answers
  insert.ts       pure: the mention form and the text replacement
  marks.ts        pure: which characters of a path the query matched (for the highlight)
  CompleteList.tsx   the listbox above the field
controls.css      imported by the page's entry and by the embed; phone rules in phone.css under body.layout-phone
```

Changes to existing files:
- `data/transport.ts`: `SSE_NAMES` gains `controls`.
- `data/session.ts`: `state.controls` from the index and from `controls` events.
- `Composer.tsx`: the zones below, Stop, the chips, the list, the keys (U3, U12), the bar without a field (U14).
- `draft.ts`: `setText` with a caret position after an insertion; nothing else.
- `keys.ts`: `m`, `M`, Cmd/Ctrl+`.`; stand down while a picker is open (through a `controlsOpen` signal next to `formOpen`).
- `phone/swipe.ts`: a swipe that starts in the list or a sheet is theirs.
- `icons.tsx`: stop, the five mode icons, chevron, clock, check.
- `embed/mdp-embed.d.ts`: no new option.

### State flow

```
mod ──POST /controls──▶ daemon ──index.controls + `controls` event──▶ data/session.ts state.controls ──▶ controls/state.ts ──▶ chips, pickers, Stop
page ──POST stop | controls {key,value,confirm?,from}──▶ daemon ──control stream──▶ mod ──▶ 200 {result, state} | 4xx/5xx {error, state?}
```

- **One truth.** What a chip shows is always `state.controls.state`, as the daemon last sent it. A `200` or `409` answer carries `state`; it is applied if its `rev` is newer than the event's, so the chip is right even when the event arrives late.
- **Pending is local, per key.** `controls/state.ts` holds `pending: { mode?: target, model?: value, effort?: value, thinking?: value, stop?: true }`. A key with a pending request takes no second one. It is cleared by the answer, never by an event (U5). The one pending thing that outlives its request is the queued effort, which comes from the state (`effort.pending`), so every page shows it.
- **Stop** shows when `controls.available && (state.turn || index.working)`. `index.working` covers the moment before the first `controls` event of a turn.
- **Errors** go to one `controlError` signal: `{key, text}`, shown as a `.composer-note.err` with `role="alert"` and a dismiss `×`. It clears at the next successful change of any key, or after 8 s (the same rule as `prompt-attachments` U6).
- **Commands.** `complete/commands.ts` fetches `commands` when the first `/` is typed in a mounted conversation, and again with `If-None-Match` when the list opens more than 30 s after the last fetch. It filters in memory.
- **Paths.** `complete/paths.ts` sends `paths?q=…&limit=50` 80 ms after the last keystroke and aborts the request in flight. Each request has a sequence number, and an older answer is dropped.

### The composer's layout (shared with the other in-flight changes)

`prompt-attachments` fixed the zones first (its design, "The composer's layout"). This change keeps them and adds one, `.composer-trail`:

```
.composer
  notes            conflict · changed elsewhere · error · control error           (control error is new)
  queue notes      queued / not sent lines
  .composer-tray   attachment chips                                               (prompt-attachments)
  .composer-field  [.composer-lead] textarea [.composer-trail]                    (lists anchor to this row's top edge)
  .composer-row    [.composer-tools] hint ………………… [Stop] [Steer] [Send]
```

| Zone | Desktop | Phone, collapsed | Phone, expanded |
|---|---|---|---|
| `.composer-lead` | empty | attach button (prompt-attachments) | attach button |
| `.composer-trail` | empty | mode badge, then Stop while working | Stop while working |
| `.composer-tools` | attach · mode chip · model chip | (row hidden) | mode chip · model chip |
| right of `.composer-row` | Stop while working · Steer · Send | (row hidden) | Steer · Send |

**The desktop bar**, idle and working:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ Write the next prompt (i)                                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│ 📎  [⏸ Plan ▾]  [opus · high ▾]   ⌘+Enter send · Esc leave          [ Send ] │
└──────────────────────────────────────────────────────────────────────────────┘
│ 📎  [▶▶ Accept edits ▾] [opus · high→low ◷ ▾]        [■ Stop ⌘.] [Steer] [Queue] │
```

- Chips are 26 px tall, `.78rem`, radius 999 px, `var(--panel)` with a 1 px stroke in the mode's colour (mode chip) or `var(--stroke)` (model chip). The hint keeps `flex: 1` and is the first thing to shrink and ellipsize.
- Stop is a text button with a filled square icon, neutral (`var(--fg)` stroke). Red is kept for bypass and for errors.

**The phone bar** (375 px wide; inner width 356 px):

```
collapsed, idle        [📎] ( Write the next prompt            ) [⏸]
collapsed, working     [📎] ( Write the next prompt        ) [⏸] [■]
expanded               [📎] ( fix the flaky test in…           ) [■]      ← Stop only while working
                       [⏸ Plan] [opus · high]            [Steer] [ Send ]
```

- Mode badge: a 28 px round icon in the mode's colour inside a 44 px target. It shows for every mode, default included (muted), so the mode can be read and changed without opening the keyboard. It hides while the bar is expanded, where the chip with its name takes over.
- Stop: a 36 px round button with the square icon inside a 44 px target, the mirror of the attach button, so the collapsed bar is still one row of today's height. Collapsed and working, the field is 356 − 44 − 44 − 44 − 3 × 6 = 206 px wide.
- Expanded row: Send and Steer are 72 px each with 8 px gaps, which leaves 196 px for the chips. Chips use the short mode names ("Default", "Edits", "Plan", "Bypass", "Auto"), are `flex: 0 1 auto; min-width: 44px` and ellipsize. Buttons never shrink.
- The row with Send shows when the field is focused, or the composer holds attachments (prompt-attachments' rule, unchanged).

**Who owns what**, so the other changes can plan around it:

- **`session-status`** owns the read-only facts: the resolved model name, thinking and fast marks, effort as the last request ran it, context, limits, account. **This change** owns the settings and the acts: mode, model setting, effort, thinking, Stop. The chip shows the setting (`opus`), and the status line shows the fact (`Opus 5.5`).
- The status line is **not** a composer zone. It lives in the header area (desktop header, the phone's `.ph-meta` row), or as its own strip; that is `session-status`'s choice. It must not add rows to `.composer`, whose phone height budget is already spent (U13).
- **The link.** `controls/state.ts` exports `canControl()` and `openControl('model' | 'mode')`. When `canControl()` is true, the status line's model label is a button that calls `openControl('model')`; otherwise it is plain text. Whichever of the two changes lands second wires this one line. If `session-status` ever renders its strip touching the composer, it leaves the model and effort out there while `canControl()` is true, so the same words are never stacked.
- **`change-review`** adds nothing to the composer. Its entry points belong to the header and the files panel.
- **live-turn's "Working…"** stays where it is, in the list after the last turn. Stop is not repeated there: the indicator scrolls with the conversation, and Stop must be reachable when the reader has scrolled up.
- **The asking banner** keeps sitting on top of the bar. While a list is open, `.composer` gets `.pop-open`, which raises it above the banner and the follow pill (`z-index: 21`), so the list is never cut by them.

### Look

- **Modes** (`labels.ts`). The colours are new tokens in `conversation.css`, with a light and a dark value each, checked for 4.5:1 on `var(--panel)`:

  | Mode | Name (short) | Icon | Token | Description in the picker |
  |---|---|---|---|---|
  | `plan` | Plan | ⏸ pause | `--mode-plan` (teal) | Claude explores and proposes; it changes nothing. |
  | `default` | Default | shield | `--fg-muted` | Claude asks before edits and commands. |
  | `acceptEdits` | Accept edits (Edits) | ▶▶ | `--mode-edits` (violet) | File edits go through without asking. |
  | `auto` | Auto | ▶▶ in a circle | `--mode-auto` (amber) | Claude decides what is safe to run without asking. |
  | `bypassPermissions` | Bypass permissions (Bypass) | ⚠ triangle | `--err-fg` | Claude runs every tool without asking. |

  These follow Claude Code's own footer: the pause and double-arrow glyphs and the red for bypass.
- **Pickers.** Desktop: a popover that opens upward from its chip, 280 px (mode) or 320 px (model) wide, `var(--panel)`, 1 px `var(--stroke)`, radius 10 px, the app's existing shadow. Rows are 32 px with the description as a muted second line. Phone: a sheet from the bottom, like the files sheet (radius 14 px on top, backdrop, `max-height: 70dvh`, safe-area padding), with 48 px rows.
- **Lists.** Desktop: 32 px rows, at most 8 showing, as wide as the field up to 640 px. A command row is `/name`, then the description (muted, ellipsized), then the source as a small tag on the right (none for built-in). A file row is the base name with the matched characters in `var(--accent)` and bold, then the directory (muted, ellipsized at its start so the nearest folders stay), then an "edited" tag. Phone: 44 px rows, 4.5 showing.
- **Motion.** Popovers and lists fade in over 90 ms, and sheets slide over 160 ms. Under `prefers-reduced-motion` both appear at once, and the pending spinner is a still ring.

### Decisions

**U1. Stop joins Send; it does not replace it.** While Claude works, sending is still meaningful (it queues, or steers), so the reader needs both. Alternatives: Send turns into Stop when the field is empty, as ChatGPT and Claude.ai do (the same spot would then mean "stop" or "queue" depending on one character of text, and a slip stops a long turn); Stop only in the "Working…" row (out of sight when scrolled up).

**U2. Stop's place.** Desktop: in `.composer-row`, left of Steer and Send, with its key in the label. Phone: in `.composer-trail`, at the right end of the field's row, in the collapsed and the expanded bar. The phone's Send row is hidden while collapsed, and Stop must not need the keyboard. After a press it reads "Stopping…" (phone: the icon dims and gets `aria-busy`) until `working` is false or the request fails. A `200 idle` just removes it. Alternative: a third button in the phone's Send row (does not fit 375 px next to Steer and two chips, and is absent while collapsed).

**U3. The Stop key is Cmd+. / Ctrl+. ; Esc stays what it is.** Esc already has three jobs on this page: it leaves the composer and writes the draft, closes search, and closes overlays. People press it repeatedly to back out of things. Making it also stop Claude, even as a double press, would end turns by accident. Cmd+. is the Mac's "cancel" key and is free in `keys.ts`; it is handled before the keymap's "ignore chords" line and in the composer's `onKey`, with `preventDefault`. Alternatives: Esc twice on the page (accidents, above); Ctrl+C (it is copy on Linux and Windows); a bare `s` on the page (one stray letter stops a turn). **Open for the user**: a different chord, if herdr's desktop shell already uses Cmd+. .

**U4. Two chips, not four.** The mode has its own chip, because it is the safety-relevant one and is switched most. Model, effort and thinking share one chip (`opus · high`, with a small mark when thinking is on) and one picker with three parts. Alternatives: a chip per setting (four chips do not fit the phone's row, and crowd the desktop hint); a single "settings" gear (hides the mode, which should always be readable); cycling the mode by tapping the chip, as Shift+Tab does (each step is a real key press in the terminal, and the cycle passes bypass; a picker sends one request for the mode the reader means).

**U5. A mode switch is shown as pending, never optimistically.** The mod presses Shift+Tab up to several times, 1.5 s each at worst, and each press emits a `controls` event with an in-between mode. While the request is in flight, the chip shows `Default → Plan` with a spinner and `aria-busy`, built from the mode at the time of the pick and the target. It ignores events for display, and it takes the answer's `state` when the request ends (success or error). Other pages of the same session have no pending mark and simply follow the events. Alternatives: optimistic (the chip would say "Bypass" or "Plan" while the session is in neither, which is the one thing a permission indicator must not do); following each event (the chip flashes "Accept edits" on the way to "Plan" and reads as a mistake).

**U6. Disabled options, with the reason in the row.** The picker computes each option's state from `controls.state` with the shared `modePathAllowed` function and `switchable`. The server stays the authority: a `409` still surfaces as a note (and the picker's next opening reflects the new state).

| State | Options | Text under the name |
|---|---|---|
| `status: waiting` | all modes off | Claude is waiting for your answer. Answer it first. |
| busy, the path passes a looser mode | that mode off | Not while Claude works. Stop first, or wait. |
| `switchable: 'plan-only'` | all but Plan off | This agent's terminal can't be sent the keys. |
| `switchable: 'no'` | chip is a label, no picker | (title) The mode can't be changed from here. |
| a switch is pending | all off | Switching… |
| `model.locked`, `thinking.locked` | that part off | Locked by settings. |
| `thinking: null` | the switch is left out | |

Modes outside `mode.offered` are listed under "Not seen in this session", enabled only while idle (D4 tries them only then), with "This session may not allow it." Alternative: hide them (a session started with bypass allowed, but not yet cycled to it, could then never reach it from the page).

**U7. Confirmation for bypass and auto.** Desktop: a small modal `role="alertdialog"` in `appRoot()`, focus on Cancel, Esc and a backdrop click cancel, focus returns to the chip. Phone: a bottom sheet with two full-width 48 px buttons, Cancel first. Title: "Switch to bypass permissions?". Body: the session's title, and "Claude will run every tool (commands, edits, network) without asking, until you switch back." The confirm button is in the error colour for bypass, and plain for auto ("Claude will decide by itself which actions are safe to run without asking."). Only the confirm action sends `confirm: true`. Alternatives: a hold-to-confirm button (unfamiliar, and bad for assistive technology); `window.confirm` (cannot be styled or scoped in the embed, and blocks the event stream's handlers).

**U8. The model picker.** Three groups in one scrolling surface: Model (radio rows from `model.options`, the row label as the option names it, with the resolved id muted under the current one), Effort (radio rows from `effort.levels`; a numeric effort from the engine shows as its number with no row selected), Thinking (a switch). The footer line: "Model and effort are saved as your default for new sessions, as in the terminal." A pick leaves the surface open with that row pending, so two settings can be changed in one visit. A queued effort shows as `high → low` with a clock and "applies when Claude is idle", on the chip and in the group. Fast mode has no control (its state can't be read); `/fast` is in the command list. Alternative: a native `<select>` on the phone (cannot show the descriptions, the pending state or the default note).

**U9. One list component for both completions.** `CompleteList.tsx` is positioned absolutely inside `.composer`, its bottom edge at the top of `.composer-field`, so it opens upward over the tray, the notes and the bottom of the conversation. It never changes `--composer-h`: an in-flow list would move the conversation's padding and trigger follow-mode scrolling on every keystroke. Its height is `min(rows, visual viewport height − bar height − header height − 8px)`. Alternatives: an in-flow block in the bar (scroll jumps, above); a full-screen sheet on the phone (hides the conversation and the text being typed, and the brief rules it out); anchoring to the caret (a textarea has no caret rectangle without a mirror element, and on a phone the list is as wide as the bar anyway).

**U10. The `/` trigger and the command match.** The list is open when the text starts with `/` and the caret is inside the first word (`^/[^\s]*$` up to the caret). This is the only place where D6 runs a command. Ranking is in tiers, with the catalogue's (the terminal's) order inside a tier: the name starts with the query; a part after `:` or `-` starts with it (`prop` finds `opsx:propose`); the name contains it; the description contains it. At most 50 rows render. Choosing inserts `/name ` (with the space). `CommandInfo` has no argument hint (D8), so the hint after the space is the command's description, in `.composer-hint` on the desktop and as a one-line note above the field on the phone; Send reads "Run". A leading-`/` text that names no command gets the note "`/nosuch` is not a command of this session"; sending is still allowed, since the mod is the authority and the catalogue may be up to 30 s old. Alternative: block the send (a just-installed command would be unusable until the cache turns over).

**U11. The `@` trigger and the file rows.** The list is open when the caret is in a word that starts with `@` at the start of the text or after whitespace (so `me@example` is not a mention), or inside an open `@"…`. The query is what follows the `@`. An empty query lists the edited files, then top-level entries (the daemon's order). The rows keep the daemon's order; the page only marks the matched characters (`marks.ts`: base name first, then the full path, the same preference as the daemon's score). Choosing a file replaces the word with the mention form and a space. Choosing a directory inserts `@dir/` and re-queries with `dir/`, so a tree can be walked by repeated Enter or taps. A `truncated` answer adds the footer "Not every file is indexed in this workspace". `503` or `404` closes the list for that mounted conversation and tries again on the next `@` after 30 s. "Recent files first" is the daemon's edited-files boost plus the "edited" tag; the page keeps no history of its own. Alternative: client-side fuzzy over a downloaded file list (100,000 paths on a phone).

**U12. Keys in the field while a list is open.** ↑/↓ move (wrapping), Enter and Tab choose, Esc closes the list only (`stopPropagation`, no blur, no draft write) and keeps it closed for that word, and Cmd/Ctrl+Enter sends as typed. PageUp, PageDown, Home and End are left to the text. With no list open, nothing changes: Tab moves focus, Enter is a newline, Esc leaves. Shift+Tab is never taken, although it is the terminal's mode key: in a browser it is how a keyboard user leaves the field backwards. The mode has `m` on the page and the chip in the tab order instead. ARIA: the textarea is `role="combobox"` with `aria-expanded`, `aria-controls`, `aria-autocomplete="list"` and `aria-activedescendant`; the list is `role="listbox"` with `role="option"` rows; a visually hidden `aria-live="polite"` region says "12 commands" or "No files match". The first row is highlighted when the list opens.

**U13. Phone sizing (iPhone 13 mini, 375×812).** With the keyboard open, the visual viewport is about 430 px. The expanded bar is about 94 px (field 36, row 44, padding 14) and the phone header about 70 px. The list gets `min(4.5 × 44 = 198, 430 − 94 − 70 − 8 = 258)` = 198 px, which leaves about 60 px of conversation showing. With an attachment tray (+64 px), the list covers the tray and still gets 194 px. Pickers are sheets, not popovers: the model picker has up to 17 rows, and a popover of that size above an open keyboard has 4 of them in view. Opening a sheet blurs the field (the draft is written, as any blur does) and the keyboard closes; closing the sheet calls `focus()` on the field inside the tap's handler when the field had focus before, which is the one way iOS reopens the keyboard. Taps on chips, Stop and list rows use `pointerdown → preventDefault`, as the existing buttons do, so they never blur the field by themselves. Alternative: pickers as in-bar lists that keep the keyboard (too short for the model picker; and two kinds of surface for one control).

**U14. A bar without a field.** D1's goal is that Stop and the settings work when agents-bridge is down. `Composer.tsx` therefore renders the bar when `reachable() || canControl()`. Without `reachable()` it renders only `.composer-row` (chips, and Stop while working), and on the phone the mode badge and Stop on one row. The existing requirement "no composer when the agent is unreachable" still holds for the field, Send and Steer. Alternative: Stop inside the "Working…" row for that case (a second Stop to build and test, and no place for the mode).

**U15. Embed.** Nothing new in `MountOptions`. Pickers, sheets, the confirmation, the list and the live region mount inside `appRoot()`; `controls.css` goes through `scope-css` with the rest; every rule for the phone hangs on `body.layout-phone` (scoped to the mount element in the embed). `unmount` closes any open surface and aborts the `paths` request (`resetControls()`, called next to `resetDraft()`). A host transport that answers `404` for `controls`, `commands` or `paths` gets the conversation without that part (the index's `controls` is absent or unavailable, so nothing shows).

**U16. Page keys.** `m` opens the mode picker and `M` the model picker (both free in `keys.ts`), only when `canControl()`, and never from a text field. An open picker sets `controlsOpen`, and `installKeys` returns early on it, as it does for `formOpen`. Inside a picker: ↑/↓, Home/End, Enter/Space, Esc; the desktop popover is `role="menu"` with `menuitemradio` rows, and the thinking switch is `role="switch"`. No key is added for effort or thinking alone.

### UI risks

- [The chip shows a stale mode after a failed switch] → it always renders the daemon's last `state`; the pending text is an overlay that the answer removes (U5).
- [A `controls` event is lost on a broken stream] → the stream's `since=` catch-up carries it (D2), and every answer carries `state`.
- [Cmd+. is taken by a host shell] → one constant in `keys.ts`; the user decides (U3).
- [The list covers the last lines of the conversation on a small phone] → it is short (4.5 rows), closes on Esc, a tap outside or a choice, and leaves the bar's height alone (U9).
- [`session-status` lands with the model shown next to the composer] → the ownership rule and `canControl()` above; the second change to land adapts.
- [`prompt-attachments` is not merged when this change is applied] → the zones are created here if they are missing (tasks 10.2); its tray and attach button slot in later without moving anything.
