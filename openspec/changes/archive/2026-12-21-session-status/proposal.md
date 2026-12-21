# Proposal

## Why

The conversation page (desktop `mdp` and the phone embed in herdr-mobile) shows what Claude said but not the state of the session: which model and effort it runs at, how close the context is to auto-compact, how much of the 5-hour and weekly limits is used and how much of that this session took, and which account it runs on. In the terminal, the user's status line (`~/.claude/statusline-command.sh`) shows all of this. On the phone the page is the only view of the session, so these figures are missing exactly where they matter: deciding whether to send another long prompt, `/compact`, or wait for a limit to reset.

## What Changes

- **The mod reports the session's status to the daemon** as structured values read from the engine, not as the status line's ANSI text:
  - model id and display name, thinking, fast mode, effort level;
  - context tokens used, the model's window, the auto-compact window, the threshold at which Claude Code compacts, and whether auto-compact is on;
  - the 5-hour and weekly rate-limit readings with their reset times, and the session's estimated cost;
  - the signed-in account's email;
  - the git worktree, when it differs from where the session started, and its branch.
  It reports at the session's start and resume, after each main-thread model request and turn, when a rate-limit window moves, and after compaction. Reports are coalesced and sent only when something changed.
- **The daemon derives the shown figures in one place**:
  - the context fill as a percentage of the auto-compact threshold, or of the model window when auto-compact is off;
  - this session's share of the 5-hour and weekly limits. It is estimated with the same usage ledger as the status line script (`statusline-usage.json` in the Claude config directory, same format and lock), so the terminal and the page agree and either one can keep the ledger current;
  - the account-wide rate-limit readings: the freshest reading of any session of the same account. An idle session doesn't show stale limits.
- **The daemon serves the status**. It is in the session index and in a new `status` event on the session's event stream. The last status is kept on disk, so an ended session's page shows its last figures, with their time. The herdr-mobile proxy already forwards both routes, so no host change is needed.
- **The conversation page shows a status line.** It has the same information as the terminal status line in a nicer form: a model label (name, Thinking, Fast, effort, auto-compact window), a context bar toward the compact point colored by level, `AC off` when auto-compact is off, 5-hour and weekly percentages with this session's share, the cost when the account has no subscription limits, the account email, and the worktree. It appears on the desktop page and on the phone (through the embed). The UI planner specifies its layout and behavior.

Nothing **BREAKING**: the push protocol keeps its shape; the status adds a field and an event, which is a data protocol minor version bump.

## Capabilities

### New Capabilities
- `session-status`: what a session's status consists of, where each figure comes from, and how the derived figures are computed: the context fill toward the auto-compact threshold, the session's share of the rate limits through the shared usage ledger, and the account-wide limits.

### Modified Capabilities
- `preview-daemon`: the daemon accepts status reports from the mod, keeps the latest per session across restarts, and serves it in the session index and as a `status` event.
- `conversation-view`: the desktop page shows the status line (UI requirements by the UI planner).
- `mobile-conversation-view`: the phone layout shows the status line (UI requirements by the UI planner).

## Impact

- **Mod** (`hooks/register.tsx`, new `hooks/status.ts`): reads `$.session.usage()` (with the `summary` breakdown for the compact threshold), `turn.step`'s `model` and `effort`, the `session.measure` event, `$.config.list()` / `$.settings.read()` for thinking and fast mode, `$.fs` for the account email, and git for the worktree. Posts `POST /status` on the daemon's ingest socket.
- **Daemon** (`src/daemon/routes.ts`, new `src/daemon/status.ts`, `src/daemon/store.ts`, `src/daemon/sse.ts`): the status route, the usage ledger writer, the account-wide merge, `status.json` per session, the `status` event (sticky, like `queue`), and `status` in `GET index` and its ETag.
- **Shared model** (`src/shared/model.ts`, new `src/shared/status-protocol.ts`): the `SessionStatus` type, `SessionIndex.status`, `SseEvents.status`, and `PROTOCOL` 1.0 → 1.1.
- **Page** (`src/web/conversation/`): a status line component on the desktop header and in the phone layout.
- **herdr-mobile** (`~/workspace/personal/herdr-app/mobile-web`): no proxy change, because `index` and `events` are already allowed. It needs a dependency bump to get the embed's status line.
- **User files**: the daemon writes `<config dir>/statusline-usage.json` (and its `.lock` directory), the same file the status line script writes.
