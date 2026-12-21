# Proposal

## Why

The conversation page shows what Claude said and which files it touched, but not what it changed. To review Claude's work today a person leaves the page for a terminal or an editor, and on the phone there is no way at all. Top-tier coding agents show a code-review view of the agent's changes next to the conversation; the viewer has the data for it (every edit call's input and Claude Code's recorded patch) and drops it.

## What Changes

- **Review view on the conversation page** (desktop `mdp` page and the phone embed in herdr-mobile): a code-review style view of the changes, reachable from the conversation, the edited-files panel and each edit call. It shows, per file, a unified diff with added/removed lines, line numbers and counts, and lets the reader move between files and hunks. (Specified in `specs/change-review/spec.md` and design.md "UI".)
- **Three scopes of "changes"**:
  - **Per turn**: what Claude's edit calls changed in one turn, per file, as the net change of the turn and as the individual edits in order.
  - **Per file across the session**: every turn's change to one file, in order, plus the file's net change over the session when it can be known.
  - **Working tree / branch** (from git): everything that differs in the session's workspace from `HEAD` (uncommitted), or from the branch's base (the whole branch's work, commits included). This also covers changes Claude made with Bash, subagents, formatters or the person.
- **Daemon**: records each successful edit call's change (from Claude Code's recorded patch, or reconstructed from the call's input when no patch was recorded), keeps the file's before/after content when Claude Code supplied it, and serves change resources on demand: lazily, content-addressed, immutable for sealed turns, with size caps and truncation.
- **Daemon**: runs read-only `git diff` in the session's workspace on request, with timeouts, output caps and no arbitrary paths, and hints pages when the workspace may have changed.
- **Turn model**: each successful edit call carries a reference to its change and its added/removed line counts, so the conversation can show `+12 −3` without fetching anything.
- **Data protocol** minor version bump so a host (herdr-mobile) can tell whether the daemon serves the change routes.
- Not in scope: commenting on lines, accepting/reverting hunks, staging or committing, diffs against an arbitrary commit, a "since the session started" git base (see design open questions).

## Capabilities

### New Capabilities
- `change-review`: reviewing the changes made in a session: the per-call, per-turn, per-file and working-tree/branch diff data the daemon serves, and the review view on the desktop page and the phone that shows it.

### Modified Capabilities
- `preview-daemon`: "Structured turn model": a successful edit call also carries a reference to its change and its added/removed line counts.
- `conversation-view`: "Tool calls": an edit call that changed a file opens to its diff, with its raw input and output one step further.
- `conversation-navigation`: "Toggles": `c` opens the review of changes.
- (`mobile-conversation-view` is not modified: the phone's review is specified in `change-review`.)

## Impact

- **Daemon** (`src/daemon/`): `turns.ts` (extract each edit call's change at build time), new change and git modules, `routes.ts` (new read-only routes and an SSE hint event), `store.ts` (new blobs: change records, file snapshots, cached diffs). New dependency: a line-diff library (e.g. `diff`/jsdiff) bundled into `dist/mdp.mjs`.
- **Shared model** (`src/shared/model.ts`): `Call.change`, diff/hunk types, change-resource types, new SSE event; `PROTOCOL.minor` bump.
- **Mod** (`hooks/push.ts`): no change required; it already forwards the tool result Claude Code records (with `structuredPatch` and `originalFile`).
- **Page and embed** (`src/web/conversation/`): new review view; data layer fetches and the transport's SSE event list.
- **herdr-app (cross-repo)**: `mobile-web/host/src/mdp/proxy.ts` `allow()` must pass the new GET routes and their query parameters; herdr-mobile ships a viewer build containing the review view. Hosts on an older viewer keep working (routes absent → 404; feature hidden by protocol minor).
- **Disk**: per-session store grows by change records and, for files under 1 MB, before/after snapshots (content-addressed, so unchanged content is stored once).
