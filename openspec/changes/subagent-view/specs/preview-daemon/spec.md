# Spec Delta

## ADDED Requirements

### Requirement: Subagent pushes
The mod SHALL push each subagent's transcript to the daemon as it changes. The rules are the session's: only the changed tail, applied idempotently, with a full resend of that one agent when the daemon lacks it. Subagent pushes SHALL NOT disturb the session's own pushes. A main push after any number of agent pushes SHALL be accepted without a resync.

#### Scenario: Main push between agent pushes
- **WHEN** the mod pushes a subagent's new tool call, then the main conversation's next message
- **THEN** the daemon accepts the main push as a delta, with no resync

#### Scenario: Daemon lost one agent
- **WHEN** the daemon has no state for a subagent and receives a delta for it
- **THEN** it asks for that agent's full resend only, and the session's other data is untouched

#### Scenario: Repeated agent push
- **WHEN** the same agent push arrives twice
- **THEN** the agent's runs and summary are the same as after one push

### Requirement: Agents on the event stream
The daemon SHALL send a session's pages an event for each change of an agent's summary, including a revision of its current run. It SHALL send the current list of agent summaries on every connect, so a page that reconnects is caught up on agents without replaying their history. Agent events SHALL NOT push the session's turn events out of the replay buffer.

#### Scenario: Reconnect after sleep
- **WHEN** a page reconnects after its agents changed while it was away
- **THEN** it receives the current summaries of the session's agents, together with what it missed of the turns

#### Scenario: Agent status changes
- **WHEN** a background subagent completes
- **THEN** connected pages of that session receive its new summary within two seconds

### Requirement: Data protocol minor for agents
The daemon SHALL report a higher data protocol minor when it serves agents: the link on Agent calls, the agents list, agent summaries and runs, their events, and the agent stop. All of these SHALL be additions, so a client of an earlier minor keeps working unchanged.

#### Scenario: Older embed
- **WHEN** an embed built before this change loads a session that used subagents
- **THEN** it renders the conversation as before, with Agent calls as plain calls, and ignores the agent fields and events
