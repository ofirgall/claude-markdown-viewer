# Proposal

## Why

From the conversation page, desktop `mdp` or the phone embed in herdr-mobile, a person can write and send prompts and answer asks. They can't steer the session itself:

- **Stopping Claude** means opening the terminal and pressing Esc. On the phone, that's the Terminal view and a soft Esc key.
- **Mode, model and effort** can't be seen or changed: permission mode, model, effort level, thinking.
- **Slash commands** (`/compact`, a skill, a plugin command) don't run. Claude Code refuses a plugin's prompt that starts with `/`, so today the send fails.
- **No completion.** There is none for commands, or for `@file` mentions of the workspace's files. Typing paths on a phone is the worst case.

The live-turn change (1.3.0) added the `working` flag, so the page now knows when a Stop makes sense.

## What Changes

- **Stop.** A live session's page can stop Claude's running turn. The mod ends it with Claude Code's own `$.turn.abort`, without pressing keys. A Stop when no turn runs does nothing and succeeds.
- **The session's controls are visible.** The mod reports to the daemon:
  - the permission mode;
  - the model, and the models it offers;
  - the effort level;
  - thinking on or off;
  - whether Claude is busy.

  The page gets them on the index and as a live `controls` event, and they stay current when the person changes them in the terminal.
- **The controls can be changed from the page.**
  - **Model:** through the `/config` Model row (`$.config.set`). It applies from the next model request, even mid-turn.
  - **Effort:** through `/effort <level>` (`$.command.run`). It applies when Claude is next idle.
  - **Thinking:** through the `/config` Thinking row.
  - **Permission mode:** by pressing Shift+Tab in the agent's terminal through agents-bridge, until Claude Code reports the target mode. A mod has no API to set the mode.
  - **Limits on the mode.**
    - The page can only reach modes the session's own Shift+Tab cycle offers.
    - `bypassPermissions` and `auto` need an explicit confirmation in the request.
    - While Claude works, a switch that would pass through a looser mode is refused.

  As in the terminal, Claude Code saves a model or effort choice as the default for new sessions.
- **Slash commands from the composer.** A sent text of the form `/name args`, where `name` is one of the session's commands, runs as that command (`$.command.run`), queued until Claude is idle. An unknown `/name` is refused, and the text stays in the composer. This works for any agents-bridge client, KoalaVim included.
- **Completion sources for the composer.**
  - **Commands:** the daemon serves the session's slash commands (built-in, skills, plugin, user and MCP), with their descriptions, from the mod's `$.command.list()`.
  - **Files:** the daemon serves fuzzy completion over the session's workspace files. These are git-tracked plus untracked-not-ignored files under the session's working directory; outside git, a bounded walk is used.
    - Results are capped.
    - Only relative paths are returned, never contents.
    - The query can't escape the workspace.
  - **Mentions** are inserted as `@path`, or `@"path"` when quoting is needed, as Claude Code writes them.
- **UI** (requirements by the UI planner):
  - a Stop button while Claude works;
  - mode, model, effort and thinking controls showing the current values;
  - `/` and `@` autocomplete in the composer, on the desktop page and in the phone layout.
- **Data protocol 1.1.** New routes and the `controls` event; nothing is removed. An embed that talks to an older daemon hides the controls.

## Capabilities

### New Capabilities
- `session-controls`: what a live session's page can see and change about the running session, and the rules each change follows:
  - Stop;
  - permission mode, with its confirmation and busy rules;
  - model, effort and thinking.
- `prompt-completion`: the completion sources behind the composer, and the form of a file mention in prompt text:
  - the session's slash-command catalogue;
  - fuzzy workspace file completion, with its confinement and limits.

### Modified Capabilities
- `claude-prompt-adapter`: the mod runs a sent `/name args` as a slash command instead of submitting it as a prompt. It serves the daemon's control requests and reports the session's controls and commands.
- `preview-daemon`: the daemon relays control requests from pages to the session's mod and back, with protection, timeouts and a protocol bump. It keeps each session's controls and command list for pages.
- `prompt-composer`, `mobile-conversation-view`: Stop, the controls and autocomplete. The UI planner writes these requirements.

## Impact

- **Mod (`hooks/`):**
  - `register.tsx` gets a control-channel client in a new `hooks/control-client.ts`, using the `ask-client.ts` wait-stream pattern. It tracks the main turn id for `$.turn.abort` and reports state from these hooks:
    - `state.set` for the engine's `mode`;
    - `turn.start`, `turn.step` and `turn.complete`;
    - `config.set` and `command.run`;
    - `classic.PostModelSwitch`;
    - `session.start` and `session.load`.
  - `bridge-client.ts` routes `/name args` submits to `$.command.run`.
  - `ask-keys.ts` (or a sibling) gets the mode-cycling keys.
- **Daemon (`src/daemon/`):**
  - new `controls.ts`: the control relay, controls state and command cache;
  - new `paths.ts`: the file index and fuzzy match;
  - `routes.ts` registers them;
  - `ask-protocol.ts` `PROTOCOL` goes to minor 1.
- **Shared (`src/shared/`):** a new `controls-protocol.ts` for the state, request and command shapes, and `model.ts` `SessionIndex.controls`.
- **Page (`src/web/conversation/`):** `data/transport.ts` `SSE_NAMES` gains `controls`. The UI is the UI planner's.
- **agents-bridge (cross-repo):** `agent.keys` gains a `backtab` (Shift+Tab) key, at protocol minor 2. The herdr-app driver maps it for `send_key` and the `hc keys` fallback. Without it, mode switching is limited to entering plan mode with `/plan`.
- **herdr-app `mobile-web` (cross-repo):**
  - `host/src/mdp/proxy.ts` `allow()` gains GET `controls`, GET `commands`, GET `paths` (query `q`, `limit`), POST `stop` and POST `controls`. Writes keep `X-Request-Id`.
  - The embed dependency is bumped.

  The herdr-app tasks are listed separately.
- **Tests:**
  - unit tests for the control relay, the mode path rule, the slash-command routing, and the path index and fuzzy scoring;
  - a live check of `$.turn.abort` and Shift+Tab cycling against Claude Code 2.1.352 or later.
