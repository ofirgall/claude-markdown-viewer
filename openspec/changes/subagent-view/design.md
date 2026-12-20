# Design

## Context

See proposal.md for the motivation. The current state that shapes this design:

- **Mod** (`hooks/register.tsx`, `hooks/push.ts`). One coalescing pusher diffs `$.session.messages()` (main loop only) against what the daemon acknowledged and posts the changed tail to the daemon's socket (`POST /ingest`). `turn.start`, `turn.step` and `turn.complete` hooks skip events with `e.agentId` (`turn.step` returns `yield* next(e)` at once). The catch-all `tool.call` hook has no agent filter, so today a subagent's tool call triggers a *main* push, which is harmless but wasted. `mirror()` copies `tool_use_id`, `tool`, `input`, `result`, `text` and `isError` of each tool use, and drops everything else the engine gives.
- **Daemon** (`src/daemon/ingest.ts`, `turns.ts`, `store.ts`). `applyIngest` keeps one `SessionState` per session: hashes, turn records, the last turn's raw messages, and the live turn. `buildTurn` makes `Item`s and `Call`s with content-addressed blobs. Sealed turns are written once as `t/<n>.<rev>.json`. A push's `base` must equal the session `seq` or the push gets `409 resync`. The SSE hub (`sse.ts`) buffers 256 events per session, keyed by that seq.
- **Controls** (composer-controls, committed). The page reaches the mod through the control relay (`/control/wait` stream, `POST /control/<id>/result`). Stop is `$.turn.abort({turnId})` with the main loop's turn id. Writes de-duplicate on `X-Request-Id` for 60 s.
- **change-review (in flight)** extracts each edit call's change from the tool use's `result.structuredPatch` at `buildTurn` time. Its design and spec say subagent edits are invisible to per-turn changes (design Risks, Open questions; spec "Turn with subagent work").
- **Protocol.** composer-controls took 1.1 and prompt-attachments 1.2. session-status and change-review also plan bumps. Every in-flight change gates its UI on data, not on the number.

### Engine facts (Claude Code 2.1.353, probed)

Probed with a throwaway mod (`--plugin-dir`) under `claude -p` in a scratch git workspace. Each run had its own tmux server, scratch `MDP_RUN_DIR` and `AGENTS_BRIDGE_DIR`, `--setting-sources project` and `DISABLE_AUTOUPDATER=1`. The viewer mod was not loaded. Everything was torn down afterwards, and `~/.local/bin/claude` still points at `versions/2.1.353`. Logs: scratchpad `sa-spike/logs/probe-{observe,abort,taskstop,taskstop-bg,nest,team}.log`. The group 1 spikes (2026-12-20, same 2.1.353) used the same isolation: their own tmux server, scratch `MDP_RUN_DIR`, `MDP_SESSIONS_DIR`, `AGENTS_BRIDGE_DIR` and `MDP_STATUS_LEDGER`, `env -i` with an explicit environment, `DISABLE_AUTOUPDATER=1`, `--setting-sources project`, haiku subagents. Logs: scratchpad `sv-spike/logs/`.

| Question | Observed |
|---|---|
| Link from Agent call to agent | `agent.spawn` hook: input has `tool_use_id`, `description`, `subagentType`, `model` (alias), `background`, `fork`, `name`, `parentAgentId` (nested), and `resume.agentId` (SendMessage). `next(e)` resolves `{model: "claude-haiku-5-5", agentId}`. The main transcript's Agent tool use carries `agentId` within ~1 s of spawn and keeps it once answered. Twice it was briefly absent at the moment the call was being answered. **An Agent tool use inside an agent's own transcript never carried `agentId`** (nested probe). |
| Subagent transcript | `$.session.messages({agentId})` works while the agent runs and grows as it goes. It starts with the task as a user message **when the session persists its transcripts** (under `--no-session-persistence` the list started at the agent's first assistant message: the task was missing, spike 1.2), has the same `{role,text,toolUses,toolResults}` shape as main, and keeps working after the agent finished. A resumed agent's list continues: the earlier run, then a user message ("The coordinator sent a message…"), then the new steps. |
| Subagent tool results | In `messages({agentId})` the tool uses have `text` but **no `result`** (the types say a subagent's transcript stores none). The `tool.call` hook in the subagent's loop (`e.agentId` set) does get the full result: Edit's has `structuredPatch`, `originalFile`, `oldString`, `newString`. |
| Events | `turn.start`, `turn.step` (with `text`, `thinking` and `tool` chunks) and `turn.complete` (`reason`, `durationMs`, `answer`, `usage.model`) fire with `agentId` for each run. `tool.call` fires with `agentId`. `agent.report` fires with `status: completed \| stopped`. A resume fires `agent.spawn` with `resume` and the SendMessage call's `tool_use_id`, then a new `turn.start` under the same `agentId`. |
| `$.agent.list()` | Gives `id`, `type`, `status` (`running`, `waiting` while it waits on its own child, `idle`, `completed`, `killed`), `taskStatus`, `kind: local_agent`, `name`, `model` (resolved), `description`, `label`, `startTime`, `tokenCount`, `parentId`. **A finished foreground agent drops out of the list within ~1 s**, and a nested child at once. Final status and duration have to be captured at `turn.complete`. |
| Background agent | The Agent call answers at once (`isAsync`, `status`, `agentId`, `outputFile`). The agent runs on after the main turn completes. Its end starts a new main turn whose prompt is a `<task-notification><task-id>…` block. |
| `$.turn.abort` on a subagent turn | **Rejected**: `… is not the running turn (<main turn id>)`. It aborts the main loop's turn only. |
| `$.tool.call({tool: 'TaskStop', task_id: agentId})` | **Stops one agent**, foreground or background, within ~10 ms. Its running Bash gets exit 137. Its `turn.complete` has `reason: aborted`, `agent.report` says `stopped`, and the list says `killed`. For a foreground agent, the parent's Agent call errors with `[Request interrupted by user for tool use]`, and the main turn goes on: the model said the call was interrupted and asked what to do. For a background agent, a task notification with status `killed` follows. In `default` permission mode, with only Bash and Agent allowed, it ran **without any permission prompt**. The input is flat (`{tool, task_id}`). A nested `input` object is refused with a validation error. |
| `$.agent.limits()` | `{concurrent: 64, depth: 3, isBackgroundEnabled: true}` |
| Teammates (spike 1.1, interactive, `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, `teammateMode` `in-process` and `tmux`) | **Spawn.** A named `Agent` call starts a teammate (`agent.spawn` input: `isTeammate: true`, `subagentType: "teammate"`, `background: true`, `name`, `model` alias, no `fork`, no `workflow`). `next(e)` resolves `{model, agentId, teammateId}`. **In process**: `agentId` is `a<name>-<16 hex>` (`ahelper-f34100c7c0c16f30`) and `teammateId` is `<name>@session-<8 hex>`. **In a pane of its own** (`tmux_pane_id` is a real pane, not `in-process`): `agentId` equals `teammateId`, the address `pane@session-d1740b94` (an `@` in the id). The Agent call's record is `teammate_spawned` with both ids. **List.** Both are `kind: in_process_teammate`, `type: teammate`, `name`, `teammateId`, `status` `running` or `idle` (`taskStatus` stays `running` between turns). The pane one has no `model`. `kind` therefore does not tell the two apart: an `@` in the id does. A teammate stays in the list while idle. **Events.** In process: `turn.start`, `turn.step`, `tool.call` and `turn.complete` (`reason: answer`) fire with its `agentId`, **once per wake**: the first task is one turn, each message it is woken with another. Its `turn.start` text is the whole `<teammate-message teammate_id="team-lead" summary="…">…</teammate-message>` block. The lead's own turns for the teammate's replies ("Another Claude session sent a message: <teammate-message …>") are ordinary main turns. In a pane: **no event ever carries its `agentId`**, and `agent.report` never fired. **Messages.** In process: `$.session.messages({agentId})` works and keeps working after the teammate is stopped. While the teammate's loop is alive it is **not append-only**: the engine puts a queued mailbox message in early (index 1) and repeats the first task (index 2), so the list read `task, wake, task, a, …` and later `task, wake, task, a, …, wake, a, …`; once the teammate was stopped the same read had the duplicates gone. In a pane: a `deny` ("no conversation of agent … in this session: … running in another process"), at every poll. **`TaskStop` with the id** (`$.tool.call({tool:'TaskStop', task_id})`, no permission prompt in `acceptEdits`): works on all three states. In process and running: `turn.complete` `aborted` with its `agentId` in the same millisecond, and the list drops the teammate at once. In process and idle: no event at all, and the list says `killed` (`taskStatus` `killed`). In a pane: the list says `killed` and the pane closed; no event. The result names `task_type: in_process_teammate` even for the pane one. A stopped teammate's tasks are not resumable by this change. |
| Workflow agents (spike 1.3) | A `Workflow` call (`scriptPath`) answers `async_launched` at once and the main turn completes. Each script `agent()` raises `agent.spawn` with `subagentType: "workflow-subagent"`, `workflow: {runId: "wf_…", agentIndex}`, `description` = the script's `label`, `model`, `background: false`, no `name`, and **`tool_use_id` = the Workflow call's id (shared by every agent of the run)**. `next(e)` resolves `{model, agentId}` (`a<17 hex>`). **`$.agent.list()` never named it** (empty for the whole run). `turn.start`, `turn.step`, `tool.call` and `turn.complete` fire with its `agentId` (once; `turn.complete` carried `reason`, `durationMs`, `answer`). **`agent.report` did not fire.** `$.session.messages({agentId})` is a `deny` ("no conversation of agent … finished with no saved transcript this session reads back"). The workflow's end opens a main turn whose prompt is a `<task-notification>` for the workflow's own task id (`w…`, not an agent id). `TaskStop` with the agent id works and affects that agent only: `turn.complete` `aborted` at once, `task_type: workflow_agent`, message "Workflow … keeps running, and its script gets null for this agent". |
| Main Stop (spike 1.2, `$.turn.abort` of the main turn id) | **A foreground subagent ends with it**; **a background agent does not** (see Spike results). |
| Foreground or background (live check, 2.1.353 interactive) | **In an interactive session every `Agent` call runs in the background**: it answers "Async agent launched successfully" at once, the agent's `meta.json` says `requestShape: "background"`, and the main turn ends while it runs. That holds with `run_in_background` false or omitted and with `CLAUDE_CODE_FORK_SUBAGENT=0`. Foreground agents (the spikes 1.2 and 1.4 facts above) only appear with `claude -p` or `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1` (which removes background agents). So in normal interactive use the page marks every agent `background`, and the "foreground" Stop texts (U9, D8) rarely apply. |

## Goals / Non-Goals

**Goals:**
- One model for subagents, background subagents, resumed agents, nested agents and in-process teammates: an agent with runs.
- Reuse the existing ingest rules, blob store and sealing for agent runs instead of a second format.
- Keep the main conversation's push path, its seq and its SSE ring unaffected by agent traffic.
- Stop one agent with the engine's own mechanism, scoped to agents of the same session.
- Subagent edits carry the same change data as main edits, without making any sealed turn mutable.

**Non-Goals:**
- Streaming a subagent's text by the character. Text shows per finished step. live-turn already excluded subagent streaming, and N parallel drafts would multiply push traffic.
- Runs of workflow-script agents (`agent.spawn` with `workflow`): they are listed with status only (confirmed decision 3, D3). The engine's own forks (compaction, memory), whose `agentId`s no list names, are not listed at all.
- Search inside agent runs. Sealed runs keep their search text on disk, so it can be added later.
- Messaging an agent, or answering a subagent's permission prompt beyond what the existing asks do.
- Teammates in their own terminal pane: listed with status only, no runs.

## Decisions

### D1. Agents are session-level resources with runs; a call links to an agent

An agent is keyed by its engine id. It has a summary and an ordered list of **runs**. A run is one loop turn of the agent: its task, then one per resume or wake. It has the `Turn` shape (`prompt`, `items`, `failed`, `n`, `rev`, `sealed`). A `Call` gains `agent?: string`. An Agent call that started an agent, and a SendMessage call that resumed one, carry it, in main turns and in agent runs alike. Nested agents are reached by following links. Each summary also carries `parent` and `turn`, so the list can show the tree without fetching runs.

```ts
// src/shared/model.ts (additions)
interface Call { /* … */ agent?: string }
type AgentStatus = 'running' | 'waiting' | 'idle' | 'completed' | 'failed' | 'stopped' | 'unknown'
interface AgentSummary {
  id: string
  call: string            // tool_use_id of the Agent call that started it
  parent?: string         // agent id whose run holds that call; absent: the main conversation
  turn?: number           // main turn holding the outermost Agent call; absent until known
  type: string            // subagentType (general-purpose, Explore, a plugin's)
  description: string
  name?: string
  model?: string          // resolved id, e.g. claude-haiku-5-5
  background: boolean
  kind: 'subagent' | 'teammate' | 'workflow'
  statusOnly?: true       // no runs are recorded: a workflow-script agent, or a teammate in its own pane (D3)
  status: AgentStatus
  startedAt: number       // ms epoch
  endedAt?: number
  runStartedAt?: number   // start of the unsealed run (a resume or a wake): the page's elapsed time counts from here
  durationMs?: number     // sum of its runs' turn durations
  runs: number
  rev: number             // the agent's own seq (D4)
  sealed: boolean         // last run sealed and status ended
  live?: { k: number; rev: number }   // the unsealed run, if any
  edits?: number          // successful edit calls over its runs
}
interface AgentIndex extends AgentSummary { runList: IndexTurn[] }  // IndexTurn reused for runs
// SessionIndex: agents?: { total: number; running: number }   (served copies only, like `working`)
```

*Alternative: child streams under the turn, keyed by the Agent call's `tool_use_id`.* Rejected for three reasons:
- A resume arrives under a *different* call (SendMessage), often in a later turn.
- A background agent keeps running after its turn is sealed, so its data would have to change a sealed turn's resource, or live outside it anyway.
- Nested agents would need per-call subtrees.

Keying by agent id handles all three with one link field.

### D2. The link comes from the mod's spawn map, not from the transcript alone

The mod's `agent.spawn` hook records `tool_use_id → agentId` from `next(e)`'s answer. This covers resumes (the SendMessage call's id) and nested spawns (`parentAgentId`). `mirror()` writes `agentId` onto a tool use from that map, falling back to the engine's own `agentId` on the tool use. The daemon's `ToolUseSummary` gains `agentId?`, and `buildCall` sets `Call.agent`.

Why the map: the probe shows that nested Agent tool uses never carry `agentId` in the agent's transcript. The main one is briefly absent while its result is recorded. That would make the message hash flap and send needless pushes. The map is per mod lifetime. After a mod reload, main-loop links still come from the engine's field, and links the daemon already stored stay in sealed turns.

A call whose `agent.spawn` was denied gets no entry and stays a plain failed call.

### D3. Which agents are tracked

An agent is tracked with runs when the mod sees its `agent.spawn` answer with an `agentId` and no `workflow` field. That covers the model's subagents, background agents, teammates spawned by an Agent call, and other plugins' spawns. An `agentId` seen only on `turn.*` or `tool.call` events is ignored: those are the engine's forks, which no list names. (Spike 1.3: a workflow's agents are not in the list either, and do get `turn.*` and `tool.call` events, so those are told apart by their `agent.spawn`, which the mod sees.) On `session.start` and after a reload, the mod also adopts entries of `$.agent.list()` in a non-ended status. Their `call` comes from the main transcript's Agent tool use where it has one.

**Status-only agents** (confirmed decision 3). Two kinds of agent get a summary and no runs, with `statusOnly: true`:
- a spawn whose input has a `workflow` field (`kind: 'workflow'`): the mod registers it from the spawn answer and pushes no messages;
- a teammate that runs in a terminal pane of its own: registered at its `agent.spawn` (an `isTeammate` spawn whose answer has `agentId === teammateId`, an `@` in the id) or adopted from `$.agent.list()` (an id with an `@`), where a `messages` deny is not an error.

Observed source of each field (spikes 1.1 and 1.3):

| Field | Workflow agent | Pane teammate |
|---|---|---|
| `id` | `agent.spawn` answer `agentId` | the address (`agentId` = `teammateId`) |
| `call` | the spawn's `tool_use_id`: the **Workflow** call, shared by the whole run | the Agent call |
| `type`, `description`, `model`, `name` | `workflow-subagent`, the script's `label`, the answer's `model`, none | `teammate`, the call's description, the answer's `model`, the call's name |
| `kind` | `workflow` (from the spawn's `workflow` field) | `teammate` |
| `status` | `running` from the spawn; the end from `turn.complete` of that `agentId` (`answer` → completed, `aborted` → stopped, `error` → failed). `agent.report` does not fire and the list never names it | the list: `running`, `idle`, `killed` → stopped (`taskStatus` is no help: it stays `running`). No events carry its id |
| `startedAt` | the spawn's time | the list's `startTime` |
| `endedAt`, `durationMs` | `turn.complete` (`durationMs`) | none |

Two consequences for the mod. The spawn map (D2) takes no entry for a workflow spawn, because a workflow's agents share one `tool_use_id`: a `Call.agent` link would name only the last. A workflow summary's `turn` is therefore not derived from `Call.agent`; the daemon matches the summary's `call` against the calls of its turn records (group 4). And the end of a pane teammate is seen only by reading the list again, which the mod does on each agent batch and after a `stop-agent`.

`GET a/<id>` serves their summary with an empty `runList`. **`stop-agent` stays `unsupported` for them.** Spike 1.3 shows `TaskStop` with the id works on a workflow agent and on a pane teammate, but with effects the page cannot say in one sentence: the workflow goes on and its script gets `null` for the agent, and a pane teammate's pane is closed. Confirmed decision 3 offers no Stop for them, and a later change can add one with its own wording.

**Forks** (`fork: true`, or `subagentType: "fork"`) inherit the parent's conversation. The mod captures the text of the agent's first `turn.start` and finds the first user message equal to it. It pushes from there (`offset`), so the runs start at the fork's own task (spec "A forked agent starts at its own task"). The same match is how every agent's first task is found, and where the transcript does not start with a user message (a session that does not persist its transcripts, spike 1.2) the mod puts the spawn's `prompt` in front as the first message. If no message matches, it pushes from the last user message before the first assistant message of the agent's own run.

### D4. Push protocol: per-agent diffs on their own sequence

The mod pushes. The daemon cannot read the engine. Each tracked agent has its own acknowledged state (`Acked`), and the same `planPush` is reused unchanged. The pushes go to a new socket route:

```ts
// POST /ingest/agent (socket)
interface AgentPushBody {
  session: string
  agent: string             // engine id
  base: number              // this agent's last acknowledged seq
  from: number              // index into the agent's messages after `offset`
  messages: Msg[]           // mirrored, with links (D2) and edit results (D9)
  info?: AgentInfoPush      // summary fields that changed (from spawn, list, turn.complete)
  ended?: true              // the agent's turn completed: seal its last run
}
// answer: {status: 200, seq} | {status: 409, resync: true} | {status: 400 | 404, error}
```

- **Own seq.** The daemon keeps one `SessionState` per agent (the D5 store) with its *own* `seq`, used for `base` and as the run revision. Agent pushes never bump the session seq. So the main pusher's `base` check is unaffected: spec "Main push between agent pushes". A `409` resyncs that agent alone. The SSE frames of agent events carry no `id:` (D7).
- **Triggers** (mod), all through one agent queue:
  - `agent.spawn` answered: register the agent with its info and push at once.
  - `tool.call` with `e.agentId`: before and after `next`.
  - `turn.step` with `e.agentId`: at a step's start when `index > 0`, which records the previous step's results, and at its end. No draft.
  - `turn.complete` with `e.agentId`: push with `ended`, and with `info` holding status and duration.

  The existing hooks keep their main-only paths. The catch-all `tool.call` hook stops pushing the main transcript for `e.agentId` calls.
- **Throttle.** A per-agent leading and trailing throttle of 1000 ms (`createThrottle`). An `ended` push and the first push skip it. At most one agent push is in flight across all agents. Dirty agents are served round-robin, so eight busy agents share the socket fairly and never block the main pusher, which has its own loop. Each push reads `$.session.messages({agentId})` once.
- **Info.** Built from:
  - the spawn input and answer: type, description, name, background, resolved model, call, parent;
  - `$.agent.list()`, read once per agent push batch: status, model, kind, startTime, parentId;
  - `turn.complete`: reason and `durationMs`.

  The mod keeps the last info per agent, because the list forgets finished agents within ~1 s. It sends only fields that changed. Status mapping:
  - list `running`, `waiting` or `idle` → same;
  - `turn.complete` `answer` → `completed` (a teammate: `idle`);
  - `aborted` → `stopped`;
  - `error` or `refusal` → `failed`;
  - list `killed` → `stopped`.

  Observed (spike 1.1): a teammate's list status is `running` while a wake runs and `idle` after, and its `taskStatus` is always `running`, so the mod maps from `status`. A stopped in-process teammate that was idle raises no event and the list says `killed`; a running one raises `turn.complete` `aborted` and drops out of the list at once. So the mod reads the list after every `stop-agent` and sends the result as info.

  **A teammate's transcript** (spike 1.1) repeats its first task and holds a queued message early while its loop is alive. Before diffing, the mod collapses each run of consecutive user messages with text into the last one of the run (`task, wake, task` → `task`), for `kind: teammate` only. The queued wake then shows once, at its place, when the engine records it. `planPush`'s existing rule (a change before the last turn's first message goes as `from: 0`) covers the rewrite.
- **Resume.** A resume's `agent.spawn` carries `resume.agentId`, `background: true` (also for a foreground agent's SendMessage) and the SendMessage call's `tool_use_id`; the agent's next `turn.start` is run 2 (spike 1.2 probe).
- **Old daemon.** The mod checks the data protocol minor from `/health` before its first agent push (it already reads health). A daemon that doesn't speak agents gets no agent pushes. A `404` on `/ingest/agent` also turns agent pushes off for that daemon.

*Alternative: put agents into the main `IngestBody`.* Rejected. Every agent change would bump the session seq and travel through the main pusher's single in-flight slot. The main live turn would then wait behind agent traffic.

*Alternative: the daemon pulls.* Not possible: only the mod can read the engine.

### D5. Daemon state and storage reuse the turn machinery

The runs of an agent are the turns of its messages under the existing rules (`splitTurns`). A user message with text starts a run, and the resume message is one. So `applyIngest(agentState, body)` gives runs, sealing (`ended` or a later run), revisions, blobs and the live run with no new logic. The agent wrapper adds `info` and its own summary.

Store layout under the session directory:

```
sessions/<sid>/agents/<agentId>/
  state.json            SessionState of the agent + info (authority)
  t/<k>.<rev>.json      sealed run, written once (+ .text.json)
  live.json             the unsealed run (removed once sealed)
  live.msgs.json        raw messages of the last run
sessions/<sid>/blobs/   shared: an agent's tool input/output and change blobs land here
```

- Agent ids are checked against `^[A-Za-z0-9][A-Za-z0-9._@-]{0,127}$`. A teammate's address contains `@`. The store refuses an agent push for a session it has never seen (`404`), because the main push creates the session first.
- `TurnRecord` gains `agents: string[]`, the `Call.agent`s of its calls, collected at build time as `editPaths` already is. The daemon derives each summary's `turn` from it: the main turn whose record names the agent, or the root of its `parent` chain.
- The summary's `status` is served as `unknown` when it is stored as `running`, `waiting` or `idle` but the session's mod has not pushed since this daemon started. This is the same rule as `working`.
- Agents load lazily per session. `index.agents` counts come from an in-memory table filled on first load of the session.

### D6. Routes (under `/api/s/<sid>/`)

| Path | Answer | Cache |
|---|---|---|
| `GET agents` | `{ agents: AgentSummary[], truncated?: true }` ordered by `startedAt`, at most 1,000 (newest kept) | `no-cache`, ETag over the agents' `(id, rev, status)` |
| `GET a/<id>` | `AgentIndex` (summary + `runList`) | sealed agent with `?rev=` equal to its rev: `IMMUTABLE`; else `no-cache` + ETag `"<rev>.<status>"` |
| `GET a/<id>/r/<k>[?rev=<r>]` | a run (`Turn`) | sealed and explicit rev: `IMMUTABLE`; sealed without rev: `no-cache` + ETag; live: `no-store` |
| `POST agents/<id>/stop` | `{result: 'stopped' \| 'not-running'}` (D8) | — |
| `GET blob/<sha1>` | unchanged; agent blobs are session blobs | as today |

The status route and the index stay as they are, except for the new `index.agents`. An unknown agent id is a `404` with no further work.

### D7. Live events: summaries pushed, runs pulled

- **`agent` event**: `AgentSummary` (with `live: {k, rev}`), sent after each agent push that changed the agent's summary or runs. It is broadcast to the session's clients and **not buffered** in the session's ring, so a burst of agent activity can't push turn events out of the 256-entry replay buffer. It has no `id:`, so `Last-Event-ID` stays the session seq.
- **`agents` event**: `{ agents: AgentSummary[] }`, sent on every subscribe right after `version`, and before the replayed turn events. This is what catches up a page that reconnects (spec "Agents on the event stream"). It costs one list per connect.
- **Runs are pulled.** A page that has an agent open fetches `a/<id>/r/<k>` again (live: `no-store`) when the `agent` event's `live.rev` moved. Pages with no agent open transfer only summaries. This matters on the phone. The mod's 1 s throttle bounds the refetch rate.
- `index.agents` changes ride the existing `index` event when the counts change: total, or running flips.

*Alternative: push the run's changed tail, as `live` does for the main turn.* Rejected. Every page, the phone included, would receive every running agent's items whether or not it shows them. With N parallel agents that is N live streams over one SSE connection.

### D8. Stop one agent: `TaskStop` through the control relay

- **Page → daemon.** `POST agents/<id>/stop`, guarded like `stop` (cookie, `X-MDP` and Origin, or the Bearer token), with `X-Request-Id` de-duplicated for 60 s. The daemon returns `404` when the agent isn't in the session's store. When the session's control stream is closed it returns `503 unavailable`, as `stop` does. Otherwise it relays op `stop-agent` with `{agent}` (a new `ControlOp`, with the same 10 s relay timeout).
- **Mod.** The agent must be one it tracks for this session (`404`-equivalent `not_found` otherwise). It reads `$.agent.list()`:
  - the id absent, or in `completed`, `failed` or `killed` → `not-running`;
  - otherwise `await $.tool.call({ tool: 'TaskStop', task_id: id })`.

  A `{deny}` or a rejection answers `unavailable` with the reason. Success answers `stopped`. The new status and the sealed run arrive through the agent's own `turn.complete` push (`reason: aborted`).
- **Safety.**
  - It always passes the engine id, never a name: `TaskStop` also accepts names, and two agents can share one.
  - It never presses keys.
  - It acts only on agents spawned in this session's process.
  - The probe ran it in `default` mode with no prompt and stopped exactly that agent. Its sibling work and the main turn went on.
- **Main Stop is unchanged.** composer-controls' Stop still aborts the main turn only. A background agent alone still doesn't count as a running turn there. Spike 1.2: the main abort **also ends a foreground subagent** (its `turn.complete` is `aborted`, its Agent call errors with `[Request interrupted by user for tool use]`, all within 10 ms), and a **background agent keeps running** to its end and then opens a notice turn (D12). The main Stop's effect on a running teammate was not tried. The page need not treat a main Stop as stopping background agents.
- **After TaskStop (spike 1.1).** The mod reads `$.agent.list()` again and sends the agent's info, because a stopped idle teammate raises no event.

*Alternatives:*
- `$.turn.abort` with the agent's turn id: rejected by the engine (probe).
- `$.agent.call(..., {signal})`: cuts only calls the plugin itself made.
- Keys (Esc in the agents panel): needs the bridge's key path and focus state, and can't target one agent reliably.

### D9. Subagent edits: attach the results the transcript drops

- **Capture.** The mod's `tool.call` hook, for `e.agentId` calls to `Edit`, `Write`, `MultiEdit` or `NotebookEdit`, keeps the returned result keyed by `tool_use_id`. When mirroring that agent's messages, it sets the tool use's `result` from the map. The pushed message then has the same shape as a main edit's, and change-review's `buildTurn` extraction gives the subagent's edit call its `Call.change` (`ref`, `add`, `del`) unchanged.
- **Map bounds.** At most 16 MB of results by JSON length, oldest dropped first. An entry is dropped once the run that holds it is sealed and acknowledged. A dropped or missing entry (mod reload, cap) falls back to change-review's unlocated reconstruction from the input.
- **Edited files.** `deriveFiles` also takes each agent's runs' `editPaths`, attributed to the agent's `turn` (D5). `EditedFile` gains `agents?: string[]`. Only `index.files` changes when a background agent edits later. Sealed turn files are never touched (spec "Background agent edits after the turn ended"). Markdown files a subagent edited become readable through the existing `file` route and watcher, as for main edits.
- **Per-agent changes** (when change-review is present). `GET changes/a/<id>[?rev=][&path=][&full=1][&ctx=all]` returns `{ id, rev, runs: [{ k, rev, files: TurnChanges['files'] }] }` with change-review's limits. It is immutable with `?rev=` once the agent is sealed. The turn scope of the review reads its subagents from the turn's `Call.agent` links and fetches their changes per agent. So the turn's own changes answer stays immutable. `changes/file?path=` includes agent edits in its `turns[].edits` with `agent` set.
- **Merge order with change-review.** Whichever merges second carries the reconciliation:
  - change-review's spec scenario "Turn with subagent work" (which said that subagent edits are left out of the turn scope) becomes "listed per agent";
  - its design's Open question "Subagent edits" is closed;
  - `changes/a/<id>` is added to its routes and proxy list.

  If this change lands first, D9's per-agent changes route waits for change-review's extraction. The edited-files attribution (`EditedFile.agents`) does not wait.

### D10. Size limits

| Limit | Value | Effect |
|---|---|---|
| Run content | none (as turns) | tool I/O stays in blobs, fetched on demand |
| Agents in `GET agents` | 1,000 newest by start | `truncated: true`; `a/<id>` still serves any agent |
| Agent push rate | 1 per agent per 1,000 ms (`ended` and first push exempt), 1 in flight overall | bounds socket traffic and `messages({agentId})` reads |
| Agent transcript read | the engine's newest 4,096 entries | a longer agent resyncs from what is readable, the same limit the main push has today |
| Captured edit results in the mod | 16 MB | beyond: unlocated fallback for the oldest |

### D11. Protocol and herdr-mobile proxy

- `PROTOCOL.minor`: **5** (`AGENTS_MINOR` in `src/shared/ask-protocol.ts`), after 1.1 composer-controls, 1.2 prompt-attachments, 1.3 change-review and 1.4 session-status, which have landed. Pages and hosts detect the feature by `index.agents` being present, never by the number.
- **herdr-app (cross-repo)**: `mobile-web/host/src/mdp/proxy.ts` `allow()` adds:
  - `GET agents`;
  - `GET a/<id>` with query `rev`;
  - `GET a/<id>/r/<k>` (also `a/<id>/r/<k>.<r>`, as `t/<n>.<r>`) with query `rev`;
  - `GET changes/a/<id>` with `rev`, `path`, `full` and `ctx`, once change-review is in;
  - `POST agents/<id>/stop` with `X-Request-Id`, alongside composer-controls' `stop`.

  `<id>` is matched with D5's regex. Runs are not blobs, so the proxy's existing rewrite of `immutable` to `must-revalidate` for non-blob routes applies, and its session-scoped ETags keep revalidation cheap. The event stream needs only the embed's `SSE_NAMES` to add `agent` and `agents`.

### D12. Turns opened by a finished background agent get a daemon label

Confirmed decision 5. A background agent's end starts a main turn whose prompt is the engine's `<task-notification>` block (Engine facts). `buildTurn` already rewrites one kind of prompt: an attachment-only prompt gets a label from its attachments' names (prompt-attachments D9). This is the same kind of daemon label.

- **Recognition.** At `buildTurn`, when the cleaned first user message is one `<task-notification>` block and nothing else, and its task id is an agent in the session's agent table, the turn is a *notice turn*. A notification for anything else (a background shell command, an unknown id) is left as it is. The block's fields (spike 1.4, four captures, all the whole first user message and nothing else):

```
<task-notification>
<task-id>AGENT-ID</task-id>                       the agent's engine id (a background command's is `b…`, a workflow run's `w…`)
<tool-use-id>toolu_…</tool-use-id>                the Agent call that started it
<output-file>…/tasks/AGENT-ID.output</output-file>
<status>completed | killed | failed</status>      killed = stopped with TaskStop
<summary>…</summary>
<note>…</note>                                     agents only, the same text each time
<result>…</result>                                 completed agents only: the final answer
<usage><subagent_tokens>…</subagent_tokens><tool_uses>…</tool_uses><duration_ms>…</duration_ms></usage>   completed agents only
</task-notification>
```

- **Agent id**: `<task-id>`. Recognition tests that the id is in the agent table (a background command's `b…` id, a workflow's `w…` id and an unknown id are not).
- **Status**: `<status>`: `completed` → completed, `killed` → **stopped**, `failed` → failed. Anything else: not a notice.
- **Summary** (the label source is the agent's own name or description, not this): `Agent "<description>" finished`, `Agent "<description>" was stopped by Claude`, `Agent "<description>" failed: <error text>`. A background command's is `Background command "<command>" completed (exit code 0)`, with no `<note>`, `<result>` or `<usage>`.
- **Text** (`notice.text`): `<result>` for completed; for failed, what follows `failed: ` in `<summary>`; none for stopped.
- The same task id can notify more than once (the `<note>` says so: each time the agent stops with no live background children, and again after a resume). Each is its own notice turn, with its own status.
- **Shape.**
  ```ts
  interface Turn { /* … */ notice?: { agent: string; status: 'completed' | 'failed' | 'stopped'; text?: string } }
  interface IndexTurn { /* … */ agent?: string }   // set on a notice turn: the agent it is about
  ```
  `Turn.prompt` and `IndexTurn.prompt` are the label: `Background agent "<name, else description cut to 60 characters>" finished`, `… failed` or `… was stopped`. The status comes from the block, not from the agent's summary, and the name and description are fixed at spawn. So the label never changes after the turn is built, and a sealed turn stays immutable. `notice.text` is the block's summary or result text, when it has one, cut to 4,000 characters. The raw block is not served.
- **Hash and old turns.** `notice` joins the turn's hash input only when present, as `attachments` does, so existing sessions keep their hashes. A turn sealed before this change keeps its raw prompt until a full resync rebuilds it.
- **Order.** The agent is registered at spawn, long before its notification, so the table has it. After a daemon restart the session's agents are loaded before the first main push is applied (D5 loads them lazily; `applyIngest` for the main transcript triggers that load).
- **Search.** The label is the turn's prompt text, so the prompts filter finds it.

*Alternative: the page recognizes the block.* Rejected: the turns list, the sticky bar and search work from the index line, which the daemon writes, and the embed and any other client would each need the same parser.

## Risks / Trade-offs

- [The engine changes the `agentId` fields or the list's retention] → The spawn map (D2) and the captured final info (D4) don't depend on transcript fields or list retention. The engine's fields are only a fallback.
- [`messages({agentId})` reads the whole agent transcript on each push] → 1 s per agent and one push in flight. A later step can switch to ranged reads (`after: uuid`) if profiling shows cost.
- [Text appears per step, not streamed] → It shows within ~1 s of each step's end. The main conversation keeps streaming. This is a stated non-goal, cheap to revisit.
- [Stopping a foreground subagent makes Claude see "interrupted"] → This is the engine's own behaviour. The model reported it and asked the user (probe). The UI planner should say what Stop does to the parent call.
- [Teammates are experimental in the engine] → Reproduced live in spike 1.1 (in process and in a pane). Pane teammates have no events and no readable transcript: the mod lists them from `$.agent.list()` with status only, and a `messages` deny is not an error. An in-process teammate's transcript is not append-only while it lives (D4): the mod collapses the repeats.
- [The fork prefix match fails] → The fallback cut (D3). The worst case is a fork whose first run shows inherited history, which is still correct data.
- [A full resync after the edit-result map dropped entries] → The rebuilt runs lose located diffs for those edits and show unlocated ones. This is rare: an agent-only `409`.
- [Background completion opens a main turn whose prompt is a `<task-notification>` block] → The daemon labels it (D12). A block it cannot parse stays a raw prompt, as today.
- [Many short-lived agents grow the store] → Runs are small. Tool output is content-addressed and shared. The same no-pruning stance as turns.

### Spike results (group 1, Claude Code 2.1.353, 2026-12-20)

All in isolated sessions (see Engine facts). `~/.local/bin/claude` named `versions/2.1.353` before and after; the viewer's own daemon file and the dotfiles repo were untouched.

**1.2, main Stop while a subagent runs** (`$.turn.abort({turnId})` with the main turn's id, 4 s after the subagent started):
- *Foreground* (subagent running `sleep 25`): the subagent's `turn.complete` came with `reason: aborted`, `durationMs: 4020`, `agent.report` `status: stopped`, and the list was empty at once. The parent's Agent call was an error with text `[Request interrupted by user for tool use]`, and the main `turn.complete` (`aborted`, `durationMs` 5203) followed in the same millisecond. The whole stop took about 10 ms; the subagent did not survive.
- *Background* (subagent running `sleep 20`, main running its own `sleep 40`): the main turn aborted at 5.7 s. The agent's list status stayed `running`; its Agent call's result stayed the `async_launched` record. The agent finished by itself 19 s later (`turn.complete` `answer`, `durationMs: 23069`, `agent.report` `completed`) and its notification opened a new main turn. D8 and U9 say so.
- *Teammates*: not stopped by the main abort (they were idle at the time; a running teammate was not tried).

**1.1, teammates**: in the Engine facts row. In process and in a pane, both reproduced.

**1.3, workflow agents**: in the Engine facts row and D3's table.

**1.4, the task notification block**: D12 "Recognition". Four fixtures in `src/daemon/test-fixtures.ts`.

**Live check findings (2026-12-20, interactive 2.1.353, see review-notes.md)**:
- *Every Agent call is background in an interactive session* (Engine facts row above).
- *Stopped agent*: the engine appends a user message `[Request interrupted by user for tool use]` to the agent's transcript. The daemon treats it as the end of the current run (agent runs only), not a new run.
- *Woken by a child's task notification*: the parent's next run starts with the child's `<task-notification>` block. Agent runs go through the D12 recognizer too, so that run's prompt is the notice label and `Turn.notice` is set.
- *Teammate runs* start with `<teammate-message teammate_id="…" summary="…">…</teammate-message>`. The served prompt is the body, led by `<teammate_id>: `.
- *Duration*: the mod sends the sum of the runs' `turn.complete` durations in `info.durationMs`, which for a background agent that waits on a child is far less than its life (3 s against 29 s). The daemon serves, for an ended agent, `durationMs = endedAt − startedAt` (the engine's own "finished · 29s"); a running or idle agent keeps the pushed value. The UI should use `summary.durationMs` as is (`src/web/conversation/agents/status.ts:39` already prefers it) and show each run's own time in the run header if wanted.
- **Known limitation (observation 9)**: a background agent stopped through the mod (`TaskStop`) while the main turn is running gets no notice turn: the engine folds its notification into the running turn. The engine also reports the stop to Claude as "stopped by Claude", so Claude may say it stopped the agent itself.

**Also found**: a hook's own `$.tool.call` (the mod's `TaskStop`) passes through the mod's catch-all `tool.call` hook as a main call with no `agentId`; harmless. A subagent's transcript read under `--no-session-persistence` has no task message (D3).

## Migration Plan

The mod and the daemon ship in one plugin build:
- A new mod on an old daemon sends no agent pushes (D4 health check).
- An old mod on a new daemon simply has no agents, and `index.agents` is `{total: 0, running: 0}`.
- No store migration. Existing sessions have no `agents/` directory. Their Agent calls get links only if a full resync rebuilds them from transcripts that carry the engine's `agentId`.
- herdr-mobile: the host proxy and embed pin update in the same release as the phone UI.
- Rollback: an older daemon ignores `agents/` on disk, and the `Call.agent` field is additive.

## Open Questions

- Throttle value (1 s) and the agents list cap (1,000): tune after the live check.

## Decisions confirmed with the user (2026-12-20)

The user accepted the recommended option on every open decision:

1. **Subagent text shows per finished step, not streamed.** As in Non-Goals and D4 (no draft for agent loops). The page never shows a half-written agent message.
2. **change-review lands first.** This change is applied on top of it and carries the reconciliation of D9: change-review's scenario "Turn with subagent work" becomes "listed per agent", its Open question "Subagent edits" is closed, and `changes/a/<id>` joins its routes and proxy list. This change's `conversation-view` delta ("Tool calls") is therefore copied from change-review's version of that requirement, edit-call sentence and scenario included.
3. **Workflow-script agents and teammates in their own terminal pane get status only, no runs.** Both are listed (`statusOnly: true`, D1 and D3) with their status. The page shows them with a note, does not open them and does not offer Stop.
4. **Stop on a foreground subagent says what it does.** The confirmation says that Claude will see the Agent call as interrupted and may ask what to do next (D8, the probe's observation). See U9.
5. **The daemon labels the turn a finished background agent opens.** The raw `<task-notification>` prompt becomes `Background agent "X" finished` (or failed, or was stopped), a daemon label like the attachment-only prompt labels (D12). The page shows such a turn's prompt as a notice (U10).

**Follow-up decisions (2026-12-20, the recommended options):** change-review is archived before this change, so this change's "Tool calls" delta builds on it. Stop is not offered on status-only agents (spike 1.3: `TaskStop` does work on them, but with effects the page cannot say in one sentence; D3). The fuller scope is kept: Agent calls as their own rows (U1) and the desktop agent view (U5). Stop wording for teammates and the main Stop's effect on a running subagent were settled by spikes 1.1 and 1.2 (U9, D8).

## UI

Covers the desktop `mdp` page and the embed that herdr-mobile mounts (`src/web/`, built to `dist/embed`). The phone target is an iPhone 13 mini, 375×812. Decisions are numbered U1…; each names the alternatives it was chosen over. Requirements: the UI requirements in `specs/subagents/spec.md` (from "Agent call row" on) and the delta in `specs/conversation-view/spec.md` ("Tool calls"). `mobile-conversation-view`, `conversation-navigation` and `viewer-embedding` are not modified: the phone's agents UI, the keys and the embed rules are new behaviour, specified in `subagents`. This also keeps clear of "Toggles", which change-review modifies in flight.

### What the UI needs from the backend (beyond D1–D11)

- `AgentSummary.runStartedAt` (added to D1): the elapsed time of a resumed or woken agent counts from its current run, not from its first start.
- `AgentSummary.statusOnly` and `kind: 'workflow'` (D1, D3; decision 3).
- `Turn.notice` and `IndexTurn.agent` (D12; decision 5).
- Nothing else. The page detects the feature by `index.agents` being present (D11), never by the protocol minor.

### What exists on the page

- `ToolCalls.tsx`: `ToolGroup` folds a `tools` item's calls into one `<details>`. `CallRow` is a `<details>` whose body mounts, and fetches its blobs, only while open. Open state lives in `ui.ts` `toolOpenOverride`, keyed `g:<first call id>` and `c:<call id>`, so it survives remounts and live updates. `e` and the header button flip `toolsOpen` and clear the overrides.
- `TurnView.tsx` renders a turn's items with `<Index>`: `Md` for text, `ToolGroup` for tools. `UserPrompt` collapses a long prompt after four lines.
- `list/controller.ts` virtualizes by turn section. It measures height changes with `ResizeObserver`s, pins the end while following, and otherwise corrects the scroll against an anchor at the top of the screen. Anything that grows inside a turn body needs no change in the controller.
- `data/session.ts` owns the event stream and the per-turn records. The live turn is patched by tail splice, so unchanged items keep their store proxies and their DOM. `data/blobs.ts` fetches content-addressed blobs with an LRU. `data/transport.ts` `SSE_NAMES` is the event list for `EventSource` transports.
- Overlays: `FileView.tsx` is `position: fixed` under `--header-h` with its own scroller and keys, and the conversation stays mounted underneath. change-review's `review/ReviewView.tsx` (lands first) follows the same model, with `review-open` on `appRoot()`.
- Side panels: `TurnsPanel` (left, `t`) and `FilesPanel` (right, 360 px, `F`). On the phone they are a drawer and a bottom sheet over `.sheet-backdrop`. `PhoneHeader` is one crowded row with a `⋯` menu (`.ph-more`).
- Bottom stack: `.composer` publishes `--composer-h`, the asking banner `--ask-h`, session-status's strip `--status-h`. `.new-pill` is centred above them, and `.turn-counter` sits at the right (desktop only).
- Confirmation: composer-controls' `ConfirmMode` is an `alertdialog` in the app root (`.ctl-confirm`), Cancel focused first.

### Where it lives

```
desktop                                                  phone (375 px)
┌───────────────────────────────────────┬──────────┐     ┌──────────────────────────────┐
│ ☰ Title        Tools ▤3 ± ⚇2 🔍 ☾    │ Agents   │     │ ‹ ☰ Title        🔍 ▤3 ⋯    │ header: unchanged
│                                       │ 2 running│     │ ⑂ branch  #12                │ (⋯ gains "Agents · 2 running")
│ ▸ 2 tool calls: Read, Grep            │ ◔ Explore│     │ ▸ 2 tool calls: Read, Grep   │
│ ▾ Agent Explore  find usages          │   find … │     │ ▾ Explore  ◔ running 1m 15s  │ agent row, 2 lines
│ │   ◔ running 1m 15s · Haiku 5.5      │   1m 15s │     │   find usages of the old…    │
│ │ [Open] [Changes 2] [Stop]           │   [Stop] │     │ ┃ [Full screen] [Stop]       │ one level, 10 px indent
│ │ Task: find every usage of …         │ ◔ audit… │     │ ┃ ▸ 3 tool calls: Grep ×3    │
│ │ ▸ 3 tool calls: Grep ×3             │   bg 4m  │     │ ┃ Found 14 usages in …       │
│ │ Found 14 usages in …                │ ──────── │     │ ┃ › Agent general-purpose …  │ nested row: opens the sheet
│ │ ▾ Agent general-purpose  check …    │ ✓ Plan … │     │ ▸ 1 tool call: Bash          │
│ │ │ ▸ 1 tool call: Bash               │   2m 03s │     │              Working…        │
│ ▸ 1 tool call: Bash                   │ ✓ …      │     │ (◔ 2 agents)   [ 3 new ↓ ]   │ indicator, pill
│                          Working…     │          │     │ ─ asking banner ──────────── │
│ (◔ 2 agents running)      Turn 4 / 9  │          │     │ Opus 5.5 High ▓▓░ 42%  …   › │ status strip (session-status)
│ ┌ composer ─────────────────── Send ┐ │          │     │ ( Write the next prompt )    │
└───────────────────────────────────────┴──────────┘     └──────────────────────────────┘
```

Four surfaces, the same in both layouts except for their shells:

| Surface | Desktop | Phone |
|---|---|---|
| Agent row + inline steps | in the turn, nesting to 2 levels | in the turn, 1 level, then the sheet |
| Agent view | overlay under the header (as the file view) | full-screen sheet |
| Agents list | right side panel in the files panel's slot, key `A` | bottom sheet (the files sheet's form) |
| Running indicator | chip at the bottom left, above the bottom bars | the same chip; hidden while the composer has the focus |

### Components (`src/web/conversation/agents/`)

```
state.ts          UI state: open rows, open runs, steps shown per run, the view stack, list open, the confirmation, stop requests
clock.ts          one shared 1 s `now` signal while a running agent is on screen; paused while the document is hidden
format.ts         pure: elapsed and duration ("12s", "2m 14s", "1h 03m"), model short name, status word, the accessible name
status.ts         pure: rowStatus(summary, call, sessionReachable) → { word, tone, ticking, since }
AgentCall.tsx     the row: a disclosure button, the action bar, and the nested AgentRuns when open
AgentRuns.tsx     an agent's runs: run headers, the "Show earlier steps" control, RunView for each open run
RunView.tsx       one run: the task (PromptBox) and its items through ItemsView
AgentView.tsx     the overlay (desktop) / full-screen sheet (phone): bar, AgentRuns, its own scroller, follow and keys
AgentsPanel.tsx   the list: side panel (desktop) / bottom sheet (phone)
AgentsChip.tsx    the running indicator
StopAgent.tsx     the Stop button (with "Stopping…" and the failure note) and the confirmation dialog
NoticePrompt.tsx  a notice turn's prompt (U10)
reveal.ts         revealAgent(id): scroll to the starting call's row and mark it
keys.ts           the agent view's key listener; the panel's arrow keys
../data/agents.ts the data layer (below)
../agents.css     every rule, desktop then a `body.layout-phone` section
```

Changes to existing files:

- `TurnView.tsx`: the `<Index>` over items moves into an exported `ItemsView(p: { session, items, attachments? })`, used by `TurnView` and `RunView`. `UserPrompt`'s collapse logic moves into `PromptBox`, keyed by a string (`t:<n>`, `a:<agent>/<k>`) instead of a turn number. A turn with `notice` renders `NoticePrompt` in place of `UserPrompt`, and the sticky bar and `TurnsPanel` get an agent mark from `IndexTurn.agent`.
- `ToolCalls.tsx`: `ToolGroup` splits its calls into segments (U1). `CallRow` is unchanged for plain calls. A call with `agent` renders `AgentCall`. The import cycle (`ToolCalls` → `AgentCall` → `AgentRuns` → `ItemsView` → `ToolCalls`) is between components that are only called at render time, which ES modules allow. `AgentCall` is still imported through a small `agents/slot.ts` registry (`registerAgentCall`), so `ToolCalls.tsx` has no static import of the agents folder and the document page's bundle is unaffected.
- `App.tsx` mounts `AgentView`, `AgentsPanel`, `AgentsChip` and the stop confirmation. `Header.tsx` gets one button (`⚇` with the total, title "Agents (A)", next to the files button, shown when `index.agents.total > 0`). `PhoneHeader.tsx` gets one row in `.ph-more` and nothing in `.ph-row`.
- `keys.ts`: `A` toggles the list, and the keymap returns early while the agent view or the confirmation is open (keeping `w` and the Stop key).
- `ui.ts` `resetUi()` calls `resetAgentsUi()`. `phone/swipe.ts` returns early while the agent sheet is open.
- `search/state.ts`: stepping to a tools match in a call with `agent` opens the row and its raw part (U11).
- `data/transport.ts`: `SSE_NAMES` gains `agent` and `agents`.

### Data layer (`data/agents.ts`)

Created with the session (`createSession` wires the handlers, as for `controls`), on the `Transport` only.

- **Summaries.** `state.agents: Record<id, AgentSummary>` plus `state.agentOrder: string[]`. The `agents` event (sent on every connect, D7) replaces the table with `reconcile` keyed by `id`. An `agent` event upserts one entry when its `rev` is not older, or its `status` differs. `index.agents` gives the counts for the chip and the header button, so they show before the first `agents` event. A row whose `call.agent` is missing from the table (a list cut at 1,000, or an event not yet in) fetches `a/<id>` once, de-duplicated. The list fetches `GET agents` only when it opens with an empty table and `index.agents.total > 0`.
- **Agent index.** `useAgent(id)` fetches `a/<id>` when an agent is first opened, and again when the summary's `runs` or `live.k` changes or `sealed` flips. A sealed agent is fetched with `?rev=` (immutable in the browser's cache).
- **Runs.** `useRun(id, k)` returns a store record like `TurnRecord`.
  - Sealed: `a/<id>/r/<k>?rev=<r>`, kept in an LRU of 30 runs. It is never fetched again while cached.
  - Live: fetched `no-store` when the `agent` event's `live.rev` is ahead of the record. One request in flight per agent, the latest wanted rev wins. Applied with `reconcile(run, { key: 'id', merge: true })`: items are matched by position and calls by `id`, so unchanged items keep their proxies and `<Index>` keeps their DOM. This is the same guarantee the main live turn gets from its tail splice.
  - A live run is fetched only while something shows it. `useRun` counts its users. `AgentRuns` also reports whether it is near the viewport (an `IntersectionObserver`), and a run far off screen waits. The document being hidden pauses all live fetches. Becoming visible, a reconnect, and scrolling back fetch once.
- **Stop.** `stopAgent(id)` posts `agents/<id>/stop` with a fresh `X-Request-Id`. One automatic retry after a network error reuses the id, so the daemon answers it once (D8).
- **Errors.** A `404` on `a/<id>` or a run through a host means the proxy does not forward the route: the row says "not available through this app version". Other failures show a retry line in place.
- **Gate.** `agentsOn()` = `state.index?.agents !== undefined`. Every surface renders under it. Without it `CallRow` renders Agent calls as it does today.

Nothing in the list controller or in `session.ts`'s turn records changes.

### State (`agents/state.ts`)

Module signals and stores, as `ui.ts` and `controls/state.ts`, cleared by `resetAgentsUi()`:

- `agentRowOpen: Record<'a:<call id>', boolean>`: an agent row's own open state. It is not `toolOpenOverride`, so expand-all does not touch it (U2).
- `runOpen: Record<'<agent>/<k>', boolean>` and `stepsShown: Record<'<agent>/<k>', number>` (U4).
- Nested tool groups and calls keep using `toolOpenOverride` (tool-use ids are unique across the session).
- `viewStack: { agent: string; scrollTop: number }[]`: the agent view and the chain of parents it was entered through. `agentOpen()` = the stack is not empty.
- `agentsListOpen`, `confirming: { agent, opener } | null`, `stops: Record<id, 'sending' | 'not-running' | { error }>`.

`appRoot()` gets `agent-open` and `agents-open`. Opening the agent view closes the file view, the review and search, since only one overlay shows at a time. It pushes one history entry on the desktop page, as `showFile` does. Going to a nested agent replaces it, and the embed pushes nothing.

### Look

- **Row** (desktop): one line, the height of a tool-call row. `▸`, the word `Agent` (or `Message to` for a resuming call), the type as a quiet boxed tag, the description (ellipsis), then right-aligned: the marks (`background`, `teammate`), the model's short name (`Haiku 5.5`, from the resolved id; full id in the `title`) and the status. Status is always a glyph and a word: `◔ running 1m 15s` (the glyph is the "Working…" spinner at .8 rem), `◔ waiting`, `○ idle`, `✓ done 2m 03s`, `✕ failed`, `■ stopped`, `? unknown`.
- **Nesting**: each level is a block with a 2 px left rule (`--agent-rule`) and 14 px of left padding on the desktop, 10 px in total on the phone. Agent text is `.92em` of the conversation's, with the same Markdown styles. Code blocks, tables and diagrams scroll inside themselves, as everywhere.
- **Action bar** (first line of an open row, and the agent view's bar): text buttons `Open` (`Full screen` on the phone), `Changes · 2` (when `edits > 0` and the review is available), `Show call` (view and list only) and `Stop` (danger outline, last, apart from the others by a gap).
- **Run header** (agents with more than one run): `Run 2 · <first line of its message> · 14 steps`, a disclosure.
- **Chip**: a pill like `.turn-counter`, at `left: 1rem` (`body.turns-open` shifts it by the panel's 280 px). `bottom: calc(.9rem + var(--composer-h,0px) + var(--ask-h,0px) + var(--status-h,0px))`, plus `var(--kb,0px)` on the phone. It holds the spinner and `2 agents running` (phone: `2 agents`). It is drawn 28 px tall; on the phone a `::before` gives it a 44 px target, as `.ctl-chip` has.
- **List entry**: two lines. Line 1: status glyph, type, description. Line 2 (muted): `@name`, marks, model, `turn 4`, elapsed or duration, `2 edits`. A nested agent's entry is in a nested `<ul>` under its parent, indented 14 px. Deeper levels stay at that one indent and say `in <parent's description>`. A status-only entry is plain text with the note "Steps are not recorded for this agent."
- **Tokens** in `styles/base.css`, both themes, each at least 4.5:1 on `--bg` and `--panel`: `--agent-rule`, `--ag-run` (the accent), `--ag-ok`, `--ag-stop`, `--ag-fail` (the existing `--err-fg`), `--ag-idle` (`--fg-muted`). A custom stylesheet can override them.
- **Motion**: the spinner, a 160 ms slide for the phone sheets (the `ctl-sheet` keyframes), a 120 ms fade for the overlay, and a 1.2 s highlight on a row that was jumped to. Under `prefers-reduced-motion: reduce` the spinner is the still dot `.working-spin` already becomes, sheets and the overlay appear at once, and the jumped-to row gets a 2 px outline until the next key or tap, with no fade. The elapsed time is text, not motion, and keeps ticking.

### Decisions

**U1. Agent calls leave the tool group and stand as rows of their own.** `ToolGroup` splits a `tools` item into segments: runs of plain calls stay folded groups, and each call with `agent` is a row between them. Delegation is then visible without opening anything. Three parallel agents show as three rows, each with its own status and time, which is what a reader on the phone wants to see at a glance. The first segment keeps the group key `g:<first call id>` when it starts with a plain call, so remembered open state survives. A group's "N tool calls" counts only its own calls. This is the one change to an existing requirement (`conversation-view` "Tool calls").
*Alternatives:* (a) keep Agent calls inside the group and add "2 agents running" to its summary: the reader must open the group to see which, and a running background agent hides behind a group that reads as finished; (b) the daemon emits agent calls as their own item kind: a model change for what is a presentation choice, and it would move sealed turns' hashes.

**U2. An agent row has its own open state, and expand-all leaves it closed.** `e` opens groups and calls in every turn, mounted or not. If it also opened agents, one key would fetch every agent's runs and put them all in the page. An agent row opens only by its own button. Inside an open agent, `e` does open that agent's groups and calls, since they read `toolOpenOverride`.
*Alternative:* expand-all opens agents near the viewport only: a second meaning for one key, and the state of off-screen agents becomes unpredictable.

**U3. Inline nesting has a depth limit, and past it the agent view opens: 2 levels on the desktop, 1 on the phone.** The engine allows depth 3 (`$.agent.limits()`), so on the desktop only a third-level agent leaves the flow. At 2 levels the indent is 32 px of a column that is at least 600 px wide. On the phone one level costs 10 px of 375, and a second level would leave tool-call rows too narrow for their labels. A row past the limit has `›` instead of `▸` and opens the agent view on its agent, where nesting starts again from zero. In the phone's sheet there is no inline nesting at all: a nested row replaces the sheet's content (U6).
*Alternatives:* (a) unlimited inline nesting: unreadable at 375 px and unbounded in the DOM; (b) no inline steps on the phone, always the sheet: loses following a subagent in the flow of the turn, which is the common case of one foreground subagent.

**U4. A run shows its latest steps first: 40 items, then "Show N earlier steps".** `stepsShown` starts at 40 items (a text block or a tool group is one). The control at the top adds 40 at a time. When it prepends, the height it adds is added to the scroll position in the same frame (inline: the list controller's anchor does that already, since follow is off for a reader who is looking at an old step). The live end is where a running agent's news is, and a finished agent's last item is its report. The whole run is still transferred, because D7 pulls runs whole; the cap bounds the DOM and the Markdown work.
*Alternative:* first steps first, as a turn reads: for a running agent the reader would have to scroll past everything to reach what is happening now.

**U5. One agent view for everything that is not inline.** `AgentView` is the overlay model of the file view and the review: fixed under the header, its own scroller, the conversation mounted and live underneath, focus moved to its heading and returned to the opener. It serves background agents (whose call may be many turns back), agents past the inline limit, and the phone. Its bar: `← Conversation` (or `← <parent>` when entered from a parent), type and description, status, model, started and duration, and the action bar. On the desktop the composer stays visible under it, padded by `--composer-h`, as in the review: watching an agent and then steering Claude is one loop.
*Alternatives:* (a) the list entry expands in place inside the side panel: 360 px is too narrow for code and diffs; (b) "jump to the call and open it there" as the only way: watching a background agent started in turn 4 would drag the reader away from turn 12, and follow mode would fight it.

**U6. Phone: the agent view is a full-screen sheet with a stack.** The form of the asks' sheet (`.sheet`, `100dvh`), at z-index 40: above the composer and the list sheets, below the ask sheet (50). `body.layout-phone.agent-open` hides the composer, the new-output pill, the chip and the status strip, but not the asking banner, which is the rule change-review set for its phone review. Bar row 1: a 44 px `‹`, the type and the description (one line). Row 2: the status, the model, and `Stop` at the right while the agent runs. `⋯` holds `Show call` and `Changes`. A nested row pushes onto `viewStack`, and `‹` pops, restoring the parent's `scrollTop`. There is no swipe gesture in the sheet: its content is full of sideways scrollers, and the conversation's swipe handler stands down while it is open.
*Alternative:* a bottom sheet at 72vh like the files sheet: too little room for an agent's steps, and a sheet over a sheet when it is opened from the list.

**U7. The agents list is a right side panel that shares the files panel's slot (desktop) and a bottom sheet (phone).** `.agents-panel` has the files panel's geometry (360 px, under the header, z-index 12) and no hover-peek. Pinning one unpins the other. `A` toggles it. Groups: "Running" (running, waiting, idle; newest first) and "Finished" (newest first). On the phone it is the files sheet's form (rounded top, `max-height: 72vh`, the shared `.sheet-backdrop`, safe-area padding), with rows at least 56 px. An entry's body opens the agent view. A running entry has `Stop` as a separate 44 px control at the row's end, and the row's open target ends 8 px before it.
*Alternatives:* (a) a popover from the chip: it would collide with session-status's details popover, which opens upward from the same corner, and a popover cannot stay open while the reader watches; (b) a tab inside the turns drawer: agents are not turns, and the drawer is the left edge's only use on the phone.

**U8. The running indicator is a chip above the bottom bars, not a header button.** The desktop header collapses to a strip until hovered, and the phone header has no room (its row already holds five controls at 375 px). A count in the header would be hidden when it matters. The chip shows only while `index.agents.running > 0`, so it also tells the reader that the session is still doing something after "Working…" went away (a background agent alone is not a running turn, D8). With no agent running, the list is reached from the desktop header's button, `A`, and the phone's `⋯` menu ("Agents · 7").
*Alternatives:* (a) a part of session-status's strip: that change has not landed and the strip is absent without a status, so the agents UI would depend on it; (b) a line next to "Working…" at the end of the list: invisible once the reader scrolls up.

**U9. Stop always confirms, with text chosen by the agent's situation.** `StopAgent.tsx` renders an `alertdialog` with the look of `ConfirmMode` (`.ctl-confirm`, danger variant), Cancel focused. Title: "Stop this agent?", then the type and description. Body, by case:

| Case (from the summary) | Text |
|---|---|
| foreground, no parent, running or waiting | "Claude is waiting for this agent. If you stop it, Claude sees the Agent call as interrupted and may ask you what to do next. Claude's turn and the other agents keep running. What the agent already did (edits, commands) stays." |
| has a parent | "The agent that started it, *<parent's description>*, sees its call as interrupted and decides what to do. Claude's turn and the other agents keep running. …" |
| background | "It stops now. Claude is told that it was stopped, which can start a new turn. The other agents keep running. …" |
| teammate (in process), running | "The teammate stops its current work and leaves the team; the engine drops it from its list. Claude and the other agents keep running. What it already did stays." (spike 1.1: `TaskStop` ends the turn as `aborted` and the engine drops the teammate) |
| teammate (in process), idle | "The teammate is waiting for a message. Stopping removes it from the team. Claude and the other agents keep running." (spike 1.1: no turn is running, the list says `killed`) |

Spike 1.2 adds one sentence to the page's help for the main Stop, not to this dialog: Stop in the composer also ends a foreground subagent (its call is interrupted) and leaves background agents running (teammates: not tried).

After confirming, the control reads "Stopping…" (disabled, `aria-busy`) until the summary's status leaves running, waiting and idle, or the request fails. Results: `stopped` → wait for the event; `not-running` → "It had already finished."; `503` → "Claude Code is not reachable: nothing was stopped." with "Try again"; `404` → "This agent is no longer known to the session."; no status change 10 s after `stopped` → "Stop was sent, but the agent still reports running." with "Try again". Stop is rendered only when `state.controls` says the control channel is connected, the rule the composer's Stop uses. No key stops an agent. `Cmd/Ctrl+.` stays the main Stop.
*Alternative:* no confirmation, as the composer's Stop: that Stop is a known, single effect, while this one has a different consequence for each kind of agent, and a mistaken tap on a phone row loses a subagent's work in progress.

**U10. A notice turn's prompt is an event line, not a user bubble.** `NoticePrompt` renders `⚇ Background agent "audit the routes" finished` with the duration from the summary, `notice.text` under it as Markdown (collapsed after four lines, through `PromptBox`), and `Open agent`. It has the sticky bar's behaviour and height of an ordinary prompt, so the list's stuck-prompt logic is untouched. The sticky bar and the turns list show the label after an agent glyph (`role="img"`, "agent notice"), next to where `AttCount` puts its paperclip.
*Alternative:* hide such turns' prompts entirely: the turn would have no handle in the turns list or for `h`/`l`.

**U11. Search covers the Agent call's task and report, not the agent's steps, and says so.** The daemon does not search runs (Non-Goals). The Agent call's input and output are ordinary tool text, so the "tools" filter already finds them. Stepping to such a match sets `agentRowOpen` and opens the row's "Task and report (raw)" part, which mounts the two `BlobPart`s. While `index.agents.total > 0`, the search bar shows one muted line: "Agents' steps are not searched."
*Alternative:* a page-side search over loaded runs: it would find text only in agents the reader happened to open, which is worse than a clear limit.

**U12. Elapsed time: one 1 s clock, the page's own.** `clock.ts` ticks only while a ticking status is rendered and the document is visible. Running and waiting show `now − (runStartedAt ?? startedAt)`. Ended agents show `durationMs`. Idle and unknown show no time. A negative value (the phone's clock behind the daemon host's) is clamped to `0s`. When a response carries a `Date` header, the data layer keeps the offset to it and applies it, so a skewed phone clock is corrected to within a second where the host passes the header.
*Alternative:* the daemon sends elapsed times: an event per second per agent for a number the page can compute.

**U13. Live updates touch only what changed.** Three paths, all outside the list controller:
- a summary event updates one store entry, and the rows, entries and the chip that read it re-render their status text only;
- a live run refetch is reconciled in place (data layer), so open calls, loaded blobs and rendered Markdown above the change keep their DOM;
- height changes inside a turn are seen by the controller's `ResizeObserver`s. With follow on, the end stays pinned. With follow off, the anchor at the top of the screen holds the reader's content still. That is conversation-view's "Stable scroll position" with no new code.

Agent steps do not call `onActivity`, so the "N new" pill counts only the main conversation. The agent view has its own small follow rule: it is "at the end" when within 40 px of it, new steps keep it there, and otherwise a "↓ Latest" pill shows in the view. `G` and `End` return to the end.

**U14. Disclosure semantics, not an ARIA tree.** A row is a `<div role="group">` holding a `<button aria-expanded aria-controls>` and the nested block, which is labelled by the button. The row is not a `<details>`, because the action bar's buttons must not sit inside a `<summary>`. The button's name is built in `format.ts` without the ticking seconds: "Agent Explore, find usages of the old API, running". A finished one adds its duration. The list is `<aside aria-label="Agents">` with nested `<ul>`s. One visually hidden `role="status"` region announces endings ("Agent Explore, find usages: completed") and stop results, once each, and nothing for steps or starts. The first `agents` event after load announces nothing.
*Alternative:* `role="tree"` with tree items: a tree wants arrow-key navigation and a single tab stop, and its items would hold buttons, links, code blocks and diffs, which screen readers handle poorly inside tree items.

**U15. Jump to the call.** `reveal.ts` `revealAgent(id)` walks `parent` to the outermost agent, closes any overlay, calls `scrollToTurn(summary.turn, { align: 'start' })`, waits for the section (`waitFor`, as `stepBlock` does), finds `[data-agent-call="<call id>"]`, lands it under the stuck prompt bar and marks it. On the desktop it also opens the outer rows needed to show a nested agent's own row within the inline limit. On the phone it only scrolls and marks. `Show call` is disabled with "not placed yet" while `summary.turn` is absent.

**U16. Changes: one entry point per agent, into change-review's turn scope.** `Changes · N` shows when `summary.edits > 0`, `canReview()` is true and `summary.turn` is known. It calls `openReview({ scope: 't:<turn>', agent: id })`. The review's turn scope (change-review U2) gains a per-agent part: under Claude's own files, one headed block per agent linked from the turn's calls (`Explore: find usages · 2 files +14 −3`), fetched from `changes/a/<id>` (`?rev=` once the agent is sealed, so immutable). The "subagent edits are not listed" note goes away. In the review, "Show in conversation" on an agent's edit calls `revealAgent`, then opens that call inside the agent. An edit call inside an agent's steps renders change-review's `InlineDiff` unchanged, because the call carries `change` (D9).

**U17. Styles and the embed.** `agents.css` is imported by `conversation/index.tsx` and `embed/index.tsx`, so `scope-css` scopes it under `.mdp-embed`. Every selector starts at an `.agent-*`, `.agents-*` or `.ag-*` class, with no rule on bare elements. Every surface mounts inside `appRoot()`. `agent-open` and `agents-open` join the class list removed on unmount, and `resetAgentsUi()` runs with `resetUi()`. There is no new mount option and no new `on.*` hook; `mdp-embed.d.ts` is unchanged. A host's own Back cannot close the agent sheet, as for the file view today (a shared `on.overlay` hook is a possible follow-up).

### Keys (desktop)

| Where | Key | Does |
|---|---|---|
| conversation | `A` | toggle the agents list (focus moves into it when opened by key) |
| agents list | `↑` `↓` `Home` `End` | move between entries |
| agents list | `Enter` / `Space` | open the focused entry's agent view |
| agents list | `Esc` | close, focus back to the opener |
| agent row | `Tab`, then `Enter` / `Space` | focus and toggle |
| agent view | `Esc` | back to the parent, or close |
| agent view | `j k d u Space g G` | scroll the view (`G` also resumes following its end) |
| agent view | `e` | expand or collapse the view's tool calls |
| anywhere | `Cmd/Ctrl+.` | the main Stop, unchanged |

`A` is free in `keys.ts` (`a` is the asks' key; change-review takes `c`, session-status `s`). README's key table gains the row.

### Coexistence with other in-flight changes

- **change-review** (lands first, decision 2). U16 edits its turn scope and its "Show in conversation". This change's `conversation-view` delta is based on its "Tool calls" text. If the order ever flips, the edit-call sentence and scenario are dropped from this delta, and D9's per-agent route waits.
- **session-status** (not landed). The chip's `bottom` already includes `--status-h`, which is unset and so 0 until the strip exists. Whichever lands second adds `agent-open` to the strip's phone hide list. `s` and `A` do not collide.
- **composer-controls** (landed). Its Stop, `Cmd/Ctrl+.`, the `.ctl-confirm` look and the "control channel connected" state are reused, not changed. `keys.ts`'s `controlsOpen()` guard gains a sibling for the stop confirmation.
- **prompt-attachments** (landed). `PromptBox` is extracted from `UserPrompt` without changing its behaviour. `AttCount`'s place in the sticky bar and the turns list is shared with the agent mark, and a notice turn has no attachments.
- **live-turn** (landed). "Working…" stays the last element of the list. The chip is a separate fixed element.

### UI risks

- [A long live run is re-fetched whole about once a second while open] → only runs that are on screen are fetched, one request in flight per agent, none while the document is hidden. D7 accepts the transfer; a tail protocol can replace the fetch inside `useRun` later.
- [Splitting groups around agent rows changes the per-item height estimate of turns with agents] → the estimate is only a stand-in. The section's measured height replaces it on first mount, and the e2e list-anchor cases gain a turn with agents.
- [An open agent with many steps makes its turn very tall] → the 40-item cap (U4), and the agent view for long reads.
- [The page's clock differs from the daemon host's] → clamped at zero and corrected from the `Date` header where present (U12). The duration of an ended agent comes from the daemon and is exact.
- [Stop texts describe engine behaviour seen in one probe] → spikes 1.1 and 1.2 re-checked the teammate and main-Stop cases (settled above); a later engine may change them. The texts live in one table in `StopAgent.tsx`.
- [`reconcile` by position re-renders a text item when an earlier item is inserted] → runs only grow at the end, and a resync that rewrites a run rebuilds it once.
- [Three overlays (file, review, agent) and three right-or-bottom panels] → one overlay and one right panel at a time, enforced in `state.ts`. An e2e case asserts that the bottom stack (chip, pill, banner, strip, composer) never overlaps in either layout.
