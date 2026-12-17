# Design

## Context

See proposal.md for the motivation and specs/ for the behaviour. The protocol, the drafts, the editor exchange and the drivers are defined in agents-bridge's `SPEC.md` (`~/workspace/personal/agents-bridge`) and are not repeated here. The design rests on what exists today.

**agents-bridge:**
- It listens on one loopback TCP port.
- Its discovery file is `bridge.json`, holding `{pid, port, token, version, protocol, editor}`, in a per-user state dir. `$AGENTS_BRIDGE_DIR` overrides the dir. The defaults are:
  - Linux: `$XDG_STATE_HOME/agents-bridge`;
  - macOS: `~/Library/Application Support/agents-bridge`;
  - Windows: `%LOCALAPPDATA%\agents-bridge`.
- Its transports:
  - JSON lines, where `hello` carries the token;
  - HTTP at `/v1/stream` and `/v1/rpc`, with `Authorization: Bearer`. Any request that carries an `Origin` header is refused.
- It has one built-in driver, for herdr-app (`app:` keys). Every other host needs a client driver.
- `$EDITOR` is the `editor` value in `bridge.json`: `<path> editor`.
- `agents-bridge serve --detach` is single-instance and returns once the server is up.

**Viewer worktree:** the first version of this change built an equivalent bridge inside the daemon, in `src/daemon/prompt/`. It also has:
- the composer (`src/web/conversation/Composer.tsx` and `draft.ts`);
- the page routes `GET`/`POST /api/s/<id>/draft` and `POST /api/s/<id>/submit`, the `draft` SSE event, and `prompt: {reachable, ops}` on the index;
- a mod adapter (`hooks/bridge-client.ts`) using the old stream transport on `ingest.sock`.

**The mod:**
- It can't open raw sockets. It has `$.http.fetch` and `$.http.stream`, and `$.process.run`.
- The spike found that a `void` stream loop started in `session.start` keeps running, and that `timeoutMs` can be at most 10 minutes.
- It already runs `node dist/mdp.mjs daemon --ensure` to find the viewer daemon.

**KoalaVim (`web-page-editor` env):**
- `bridge.lua` is a `vim.uv` pipe client for the old `prompt.sock`, and `bridge_editor.lua` drives the editor windows.
- The sidekick fork sets `$EDITOR` to `bin/sidekick-editor-proxy-gedit`. It execs `daemon.json`'s `editor` value when that is set.
- `host.lua` already presses keys in herdr panes (`herdr pane send-keys`) and in herdr-app terminals.

## Goals / Non-Goals

**Goals:**
- The viewer, the mod and KoalaVim are plain clients of agents-bridge. None of them holds drafts or runs the editor exchange.
- The viewer works exactly as before when agents-bridge is missing.
- The composer and its page-side API are unchanged, so its e2e specs keep passing with a stand-in bridge.

**Non-Goals:**
- Changing agents-bridge. Anything found missing there becomes a change in that repository.
- Pulling text typed in Claude's terminal into the composer. The draft and the prompt box stay separate, and the old `box.dirty` hint is dropped.
- Live co-editing, image drafts, transcript ingestion for other agents.
- Windows support in the viewer itself.

## Decisions

### D1. The bridge is an external program; this repo only holds clients
This reverses the first design, which put the bridge inside the daemon with a hard boundary. That boundary is now the process boundary.

`src/daemon/prompt/` and `mdp editor` are deleted, and with them `prompt.sock`, the `/prompt/*` routes and `prompt-drafts.json`. Nothing migrates: drafts held by the old in-daemon bridge are not carried over, because it was never released.

*Alternative:* keep the in-daemon bridge as a fallback when agents-bridge is missing. Rejected: two implementations of one protocol, and two places a draft can live.

### D2. `mdp bridge --ensure` owns discovery and start-up
A new CLI command does the following:
1. Resolve the state dir the same way agents-bridge does.
2. Read `bridge.json` and check it with a JSON-lines `hello` within 1 s.
3. If that fails, run `agents-bridge serve --detach`, found on `PATH`, and repeat the check.
4. Print `{"port":…,"token":…,"editor":…}`, or `{"missing":true}` when `agents-bridge` isn't on `PATH`, or `{"error":"…"}`.

The mod calls it with `$.process.run`, as it calls `daemon --ensure`. That keeps reading files and state dirs out of the mod.

The viewer daemon uses the same discovery code (`src/daemon/bridge-discovery.ts`), but **never starts the bridge**. Only an agent session (the mod) or KoalaVim starts it.

*Alternative:* the mod reads `bridge.json` itself with `cat`. Rejected, because it duplicates the state-dir rules in a second place.

### D3. The viewer daemon's `ui` client
`src/daemon/bridge-client.ts`:
- holds one JSON-lines TCP connection: `hello {role:"ui", name:"mdp-viewer", token}`, then `subscribe {}`;
- matches requests to replies by id, with a 10 s timeout;
- when the connection drops, re-reads `bridge.json`, with a backoff of 0.5, 1, 2, then 5 s;
- also watches `bridge.json` for changes, so a newly started bridge is found quickly;
- is told nothing by the bridge: the bridge never sends requests to `ui` clients.

`routes.ts` keeps its page routes and maps them onto the client:

| Page route | Bridge op |
|---|---|
| `GET /api/s/<id>/draft` | `draft.get {agent:"session:<id>"}` |
| `POST /api/s/<id>/draft` | `draft.put` |
| `POST /api/s/<id>/submit` | `agent.submit` or `agent.steer` |

- Bridge error codes map to HTTP statuses as today: `conflict` gives 409 with `{text, rev}`, `unavailable`, `expired` and `no_driver` give 503, and `unsupported` and `bad_request` give 400.
- While disconnected, the routes answer 503 `unavailable`, and the index's `prompt` is `{reachable:false}`.

### D4. Mapping sessions to agents
The bridge's events carry canonical keys (`app:T@…`), not session ids. Two sources fill the session-to-agent map:
1. **The mod's push** carries `agent` in its metadata, when the session runs in a pane.
2. **The result of `draft.get`** on `session:<id>`, which names the canonical agent, refreshed whenever a page opens.

Each `draft.changed` is fanned out to every session that maps to its agent, or to `session:<id>` itself. A `draft.changed` whose `ops` differ from the cached ops also updates the index's `prompt`.

### D5. The mod adapter moves to `/v1`
`hooks/bridge-client.ts` keeps its pure shape, with its dependencies injected:
- `connect()` runs `mdp bridge --ensure`. It then streams
  `GET http://127.0.0.1:<port>/v1/stream?client=<id>` with `Authorization: Bearer <token>` and `timeoutMs: 60000`, renewed in a loop.
- It posts `hello {role:"plugin"}` and `plugin.register {session, agent?, ops:[read,fill,submit,steer]}` to `/v1/rpc`.
- It answers the bridge's `read`, `fill`, `submit` and `steer` requests with `$.prompt` exactly as before: submit replies without awaiting the turn, and a fill refusal becomes `applied:false` with the reason.
- Fetches send no `Origin` header. Node's fetch doesn't add one, which the spike must confirm.
- On a 401 or a dropped connection it backs off (1, 2, then 5 s), runs `--ensure` again, re-hellos and re-registers.
- If `--ensure` reports `missing`, it logs once at debug level and stops for the session.
- The `prompt.change` hook and `box.dirty` are removed.
- The agent key the mod computes (`herdr:` or `app:`, with its scope) is added to the push metadata (D4).

### D6. Shared protocol types
`src/shared/prompt-protocol.ts` becomes a types-only mirror of agents-bridge's protocol 1.0 for the parts the viewer and the mod use:
- messages, `hello`, error codes, `DraftState`, `OpsInfo`, `HistoryEntry`;
- agent-key helpers;
- the op names (`plugin.register`, `driver.press` with keys `editor` and `enter`).

The agents-bridge `SPEC.md` is the source of truth; this file cites its section numbers.

### D7. KoalaVim's port
In `~/.local/share/kvim-envs/web-page-editor/lazy/KoalaVim` (branch `web-page-editor`):
- **`bridge.lua`:**
  - reads `bridge.json` from the agents-bridge state dir, with `$AGENTS_BRIDGE_DIR` overriding it;
  - connects with `vim.uv.new_tcp()` to `127.0.0.1:<port>`;
  - says `hello` with the token and role `editor`;
  - uses the new op names;
  - if no live bridge is found, runs `agents-bridge serve --detach` once per Neovim session, when the binary is on `PATH`;
  - on reconnect, re-reads `bridge.json`.
- **Driver:** KoalaVim registers with `driver.register` as the driver for the agents it runs:
  - herdr panes, as `herdr:<pane>@<socket>`, pressed through `host.lua`'s herdr path, mapping `editor` to `ctrl+g`;
  - `:terminal` agents, as `nvim:<job>`, pressed with `chansend`.

  The set is updated as sidekick starts and stops agents. herdr-app terminals are left to the bridge's built-in driver.
- **`bridge_editor.lua`** is unchanged in behaviour: on `editor.open` it opens the existing windows, and on close it sends `agent.fill`.
- **The proxy** `bin/sidekick-editor-proxy-gedit` reads `bridge.json`'s `editor` value and execs it, with `AGENTS_BRIDGE_FALLBACK_EDITOR` set to itself plus `KOALA_EDITOR_NO_BRIDGE=1`. When no `bridge.json` exists it behaves as it always has. The sidekick fork stays untouched.
- The `dev/` stand-in daemon (`bridge-test-daemon.lua`) is replaced by running the real `agents-bridge serve` against a temporary `AGENTS_BRIDGE_DIR`.

### D8. Testing without the real bridge
The viewer's e2e and route tests use a small stand-in bridge, `e2e/bridge-stub.ts`. It implements just `hello`, `subscribe`, `draft.get`, `draft.put`, `agent.submit` and `agent.steer`, and emits `draft.changed`, on a random port, with a temporary `bridge.json`.

A separate opt-in integration test (`npm run test:bridge`) runs the real `agents-bridge` binary when it's on `PATH`, and is skipped otherwise.

## Risks / Trade-offs

- **The mod over loopback TCP:**
  - `$.http.fetch` and `$.http.stream` were only checked against a Unix `socketPath`.
  - Two things are unchecked: whether they reach `127.0.0.1:<port>` without a permission prompt, and whether they send no `Origin` header.

  → Resolved by the spike (task 1.1, Claude Code 2.1.347). `$.http.fetch` and `$.http.stream` reach `127.0.0.1:<port>` from `session.start`, with no permission prompt. The types doc says they reach "whatever the host reaches, unless the organization's web-fetch policy refuses it". The requests carry `Host: 127.0.0.1:<port>`, `Authorization` passes through, there is **no `Origin` header**, and the User-Agent is `Bun/1.5.0`. A `void` stream loop keeps receiving NDJSON after the hook returns. The real agents-bridge answered `hello` with 200, so D5 stands, and the `--proxy` fallback is not needed. Bridge events over `/v1/stream` were not yet observed live. That check is part of task 4.1's tests.
- **Agents in herdr panes need KoalaVim:** agents-bridge has no built-in herdr driver. A herdr-pane agent that KoalaVim did not start gets no editor path, so its composer shows only plugin ops. → Documented. herdr-app terminals and plugin agents are unaffected.
- **Composer flicker on bridge restarts:** the composer hides while the viewer is disconnected. → The backoff tops out at 5 s, and watching `bridge.json` finds a new bridge at once.
- **A version skew between clients and agents-bridge:** → Every client checks the protocol major at `hello`. On a mismatch it logs once and behaves as if the bridge were missing.
- **The token on the mod's stdout:** `mdp bridge --ensure` prints the token to the mod, a process of the same user, which could already read `bridge.json`. No new exposure.

## Migration Plan

1. Install agents-bridge (`make install` in its repo) and make sure it is on `PATH`.
2. Ship the viewer change: the in-daemon bridge is removed and the composer runs on agents-bridge. Without agents-bridge the viewer behaves as it did before this change.
3. KoalaVim's `web-page-editor` branch moves over in the same effort and is tested in that kvim env, then merged on KoalaVim's schedule.
4. Rollback: uninstall or stop agents-bridge. Every client falls back to its pre-bridge behaviour.

## Open Questions

- None.
