# Proposal

## Why

The conversation viewer is read-only. To write the next prompt you go back to the agent's terminal or to KoalaVim's sidekick editor, and the two can't see each other's drafts.

This change first built a prompt bridge inside the viewer daemon. That bridge has since been rebuilt as **agents-bridge**, a standalone, cross-platform Rust program (`~/workspace/personal/agents-bridge`, protocol in its `SPEC.md`). It holds one draft per agent and reaches the agent through its plugin or through its `$EDITOR`.

The viewer, the Claude mod and KoalaVim become **clients** of agents-bridge. That way:
- the page can edit and send prompts;
- KoalaVim and the page share one draft;
- agents other than Claude Code can be supported;
- and none of it depends on the viewer running.

## What Changes

- **Remove the in-daemon bridge:**
  - `src/daemon/prompt/`, its tests, and the bridge parts of `src/shared/prompt-protocol.ts`;
  - `prompt.sock`, the `/prompt/stream` and `/prompt/rpc` routes, and `prompt-drafts.json`;
  - the `mdp editor` command and `bin/mdp-editor-gedit`.

  `$EDITOR` is now agents-bridge's own `agents-bridge editor`.
- **New `mdp bridge --ensure` command.** It finds a live agents-bridge through `bridge.json`, or starts `agents-bridge serve --detach` from `PATH`. It prints the port and token, or reports that agents-bridge is missing.
- **The viewer daemon becomes a `ui` client of agents-bridge:**
  - JSON lines over loopback TCP, using the token from `bridge.json`;
  - it subscribes to all agents and reconnects when the bridge restarts;
  - it maps sessions to agent keys.

  The page's existing draft and submit routes, the `draft` SSE event and `ops` on the index are kept. They are now served by forwarding to the bridge.
- **The composer on the conversation page is kept as built.** It edits the draft and syncs on blur and focus, sends with Cmd/Ctrl+Enter, steers with Alt+Enter, and shows conflicts. It is hidden whenever agents-bridge is not reachable.
- **The Claude Code adapter in the mod becomes a `plugin` client of agents-bridge:**
  - it runs `mdp bridge --ensure`, then uses the `/v1/stream` and `/v1/rpc` HTTP transport with the bearer token;
  - it sends `plugin.register {session, agent, ops}`;
  - it serves `read`, `fill`, `submit` and `steer` with the prompt API;
  - it reports the session's agent key with its transcript pushes.

  The `box.dirty` typing report is dropped, because agents-bridge has no such op.
- **KoalaVim, in the `web-page-editor` kvim env, is ported to agents-bridge:**
  - its client talks to the bridge over TCP plus the token, using the new op names;
  - it registers as the client driver for the herdr panes and `:terminal` agents it runs, because agents-bridge has only a built-in herdr-app driver;
  - the editor proxy execs the `editor` value from `bridge.json`.

## Capabilities

### New Capabilities
- `agents-bridge-client`: how the viewer daemon finds, connects to and follows agents-bridge, maps sessions to agents, forwards the page's operations, and shows or hides the composer.
- `prompt-composer`: writing, syncing and sending a prompt from the conversation page.
- `claude-prompt-adapter`: how the Claude Code mod registers with agents-bridge as a plugin, and serves its read, fill, submit and steer requests.

### Modified Capabilities
<!-- None. preview-daemon's idle exit is unchanged: nothing connects to the viewer daemon over the bridge protocol any more. -->

## Impact

- **Daemon:**
  - `src/daemon/prompt/` is deleted;
  - a new, small `ui` client lives in `src/daemon/bridge-client.ts`, working from `bridge.json` with reconnect;
  - `routes.ts` forwards the draft and submit calls to that client;
  - `main.ts` and `lifecycle.ts` lose the prompt socket and the `editor` field in `daemon.json`;
  - `cli.ts` loses `editor` and gains `bridge --ensure`.
- **Shared:** `src/shared/prompt-protocol.ts` shrinks to the agents-bridge message types the viewer and the mod use, at protocol 1.0.
- **Page:** the composer is unchanged. Only its visibility now depends on the bridge connection.
- **Mod:** `hooks/register.tsx` and `hooks/bridge-client.ts` move to the `/v1` HTTP transport over loopback TCP with the token. The agent key goes into the push metadata.
- **KoalaVim** (separate repository, branch `web-page-editor` at `~/.local/share/kvim-envs/web-page-editor/lazy/KoalaVim`):
  - `lua/KoalaVim/utils/ai/bridge.lua` and `bridge_editor.lua`;
  - `bin/sidekick-editor-proxy-gedit`;
  - the `dev/` bridge tests and their stand-in daemon;
  - `docs/plugins/ai.md`.
- **Dependencies:** agents-bridge is an external program that must be on `PATH`. Without it the viewer and KoalaVim work as before, with no composer and no shared draft. There are no new npm dependencies.
