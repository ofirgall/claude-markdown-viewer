# Proposal

## Why

When Claude delegates to subagents, the conversation page shows each Agent call as one opaque row. The row has a prompt going in and a report coming out. The subagent's own work isn't shown: its tool calls, its text, the edits it made, whether it is still running. Background subagents and teammates don't show at all once their launching call returns. Delegation is now a large share of the work in long sessions, so a reader on the desktop page or the phone can't follow or review that work. They also can't stop one subagent that went wrong without stopping Claude entirely.

## What Changes

- **Subagent runs are recorded.** The mod pushes each subagent's own transcript to the daemon while it runs, as it already does for the main conversation. The daemon models it as the agent's runs (its first task, plus one run per resume), with the same items, tool calls and on-demand blobs as a turn. Finished runs are sealed and immutable.
- **Agent calls link to their subagent.** An Agent call (and a SendMessage that resumes an agent) carries the id of the agent it started. A nested subagent links from its parent agent's call the same way.
- **Agent status.** Each agent has a summary: type, description, name, model, foreground or background, subagent or teammate, status (running, waiting, idle, completed, failed, stopped), start time, elapsed or duration, run count, and the main turn it belongs to.
- **Agents list.** A session-level list of every agent the session started, so background subagents and teammates stay visible after their launching call returned. Pages get live status changes over the event stream. The index says how many agents are running.
- **Background-finish turns are labelled.** The turn that a finished background agent opens gets a daemon label (`Background agent "X" finished`) instead of the raw task notification, and the page shows it as a notice.
- **Live updates.** A running subagent's new tool calls and text show within about a second. Its text appears per finished step, not as streamed characters.
- **Stop one agent.** A page can stop a single running subagent or teammate. The mod does it through the engine's own task stop. Claude's main turn and the other agents go on. A stopped foreground subagent's Agent call ends as interrupted, and Claude carries on from there.
- **Subagent edits are attributed.** Edits made by subagents count in the session's edited files, attributed to the turn whose Agent call started them and to the agent. Each agent's edit calls carry the same change data as the main conversation's (change-review), so a turn's review can list its subagents' changes by agent. This replaces change-review's current statement that subagent edits show only in the git views.
- **Pages (desktop and phone embed).** An Agent call opens to its subagent's steps, live, with status, elapsed time, type and model. Nested agents open the same way. An agents list shows the session's agents, including background ones and teammates, with a Stop action on running ones. The UI requirements and the UI part of design.md are written by the UI planner.
- **Data protocol** gets an additive minor bump (the next free minor at merge). Pages and hosts detect the feature by the index's `agents` field.
- **herdr-mobile (cross-repo).** The host proxy allows the new read routes and the stop write. The phone ships a viewer build with the agents UI.
- Not in scope: streaming a subagent's text character by character; search inside subagent runs; the runs of workflow-script agents and of teammates in their own terminal pane (both are listed with status only); the engine's internal forks (compaction, memory); answering a subagent's permission prompt from the page beyond what asks already do; sending a message to an agent from the page.

## Capabilities

### New Capabilities
- `subagents`: the subagents and teammates of a session. Covers their recorded runs and their link to the Agent call that started them, their status and the agents list, live updates, stopping one agent, attribution of their edits, and how the desktop page and the phone show them. The UI planner adds the UI requirements to the same spec.

### Modified Capabilities
- `preview-daemon`: new requirements only (ADDED). The ingest protocol gains subagent pushes, the data protocol minor rises, and pages see the agents in the index and on the event stream. "Structured turn model" is left unmodified, because change-review modifies it in flight. The Agent call's link to its agent is specified in `subagents`.
- `conversation-view`: "Tool calls" is modified: a call that started or resumed an agent stands outside the folded groups, and expand-all leaves agents' steps closed. The block is based on change-review's version of that requirement, because change-review lands first.
- `mobile-conversation-view`, `conversation-navigation`, `viewer-embedding`: not modified. The phone's agents UI, the agents key and the embed rules are new behaviour, specified in `subagents`.

## Impact

- **Mod** (`hooks/register.tsx`, `hooks/push.ts`, `hooks/controls.ts`):
  - an `agent.spawn` hook records the link from call id to agent id;
  - a per-agent pusher reads `$.session.messages({ agentId })` and pushes per-agent diffs, throttled;
  - `turn.start`, `turn.step`, `turn.complete` and `tool.call` route subagent events to it;
  - edit results captured at the subagent's `tool.call` are attached to its pushed messages;
  - a `stop-agent` control op calls the engine's `TaskStop` for one agent id.
- **Daemon** (`src/daemon/`):
  - a socket route for agent pushes;
  - per-agent state that reuses the turn-ingest rules;
  - store layout `agents/<id>/…` sharing the session's blobs;
  - read routes `agents`, `a/<id>`, `a/<id>/r/<k>`, and the write `agents/<id>/stop` through the control relay;
  - SSE events `agent` and `agents`;
  - `index.agents` counts, and edited files attributed to agents.
- **Shared model** (`src/shared/model.ts`, `messages.ts`, `controls-protocol.ts`):
  - `Call.agent`, `ToolUseSummary.agentId`;
  - the `AgentSummary`, `AgentIndex` and agent push body types;
  - the `stop-agent` op, the new SSE events, and the `PROTOCOL` minor.
- **change-review (in flight).** Subagent edit calls carry `Call.change` like main ones. A per-agent changes route is added, and the turn scope's "subagent edits are not listed" note goes away. Whichever change merges second reconciles the change-review spec (see design D9).
- **herdr-app (cross-repo).** `mobile-web/host/src/mdp/proxy.ts` `allow()` adds the agent read routes and the `agents/<id>/stop` write with `X-Request-Id`. The embed's SSE event list adds `agent` and `agents`.
- **Disk.** Each session store grows by its agents' runs. These are content-addressed blobs shared with the session, and sealed run files written once.
