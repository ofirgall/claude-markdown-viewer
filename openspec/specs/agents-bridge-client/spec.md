# agents-bridge-client Specification

## Purpose
How the viewer uses agents-bridge, the standalone program that holds one draft prompt per agent (its protocol is defined in the agents-bridge repository's `SPEC.md`). The viewer daemon is a `ui` client of it: it backs the page's composer with the bridge's drafts and operations. The viewer never holds drafts itself.

## Requirements

### Requirement: Finds and connects to the bridge
The viewer daemon SHALL find agents-bridge through the bridge's discovery file `bridge.json`, in the bridge's state directory. It SHALL then connect to the port named there as a JSON-lines client. It SHALL say `hello` with role `ui`, the token from that file, and protocol major version 1, then subscribe to all agents. The daemon SHALL NOT start the bridge itself.

#### Scenario: Bridge running
- **WHEN** the viewer daemon starts while agents-bridge is running
- **THEN** it connects, says hello as `ui`, and receives `draft.changed` events

#### Scenario: Bridge not installed
- **WHEN** agents-bridge is not installed and no `bridge.json` exists
- **THEN** the viewer works as before, and no session shows a composer

### Requirement: Reconnects after the bridge restarts
When the connection drops or `hello` fails, the viewer daemon SHALL re-read `bridge.json`, because the port and token change on every bridge start, and reconnect with a backoff of at most 5 seconds. After reconnecting it SHALL subscribe again, and push each open page's current draft and `ops` to it.

#### Scenario: Bridge restarted
- **WHEN** agents-bridge restarts while a page with a composer is open
- **THEN** within 5 seconds of the new `bridge.json` the page's composer is usable again, with the draft the bridge persisted

### Requirement: Session to agent mapping
The viewer SHALL address a session's agent as `session:<id>`. It SHALL also record the agent key the mod reports for the session with its transcript pushes. It SHALL route a bridge event to the pages of every session whose agent key, or `session:<id>` alias, is the event's agent.

#### Scenario: Event for a pane-keyed agent
- **WHEN** the bridge emits `draft.changed` for `app:T`, and the mod reported session S as agent `app:T`
- **THEN** the page of session S receives the `draft` event with the new text, revision and ops

### Requirement: Page operations are forwarded
The page's draft read, draft write and submit or steer SHALL be forwarded to the bridge as `draft.get`, `draft.put` and `agent.submit` or `agent.steer` for `session:<id>`. A submit or steer with attachments SHALL be forwarded with the text the daemon composed from the page's text and the attachment block. The bridge's result or error code SHALL be passed back to the page: a `conflict` keeps its current text and revision. The page-side checks SHALL run before anything is forwarded.

#### Scenario: Stale write from the page
- **WHEN** the page writes the draft based on a revision the bridge has moved past
- **THEN** the page gets a conflict carrying the bridge's current text and revision, and the draft is unchanged

#### Scenario: Bridge unreachable during a write
- **WHEN** the page writes the draft while the bridge connection is down
- **THEN** the page gets an "unavailable" error and keeps its text

#### Scenario: Submit with attachments
- **WHEN** the page submits "compare these" with two attachment ids of its session
- **THEN** the bridge receives `agent.submit` with "compare these" followed by the attachment block naming both files, and the page gets the bridge's result

#### Scenario: Submit with attachments and no text
- **WHEN** the page submits attachments without a `text` field
- **THEN** the daemon reads the draft first and forwards the draft's text followed by the attachment block, never the block alone in place of a non-empty draft

### Requirement: Composer visibility follows the bridge
A session's page SHALL show the composer only while the viewer is connected to the bridge and at least one of the session agent's `ops` is not `null`. The index and the `draft` SSE event SHALL carry `ops`, so the page can show or hide the composer and its steer hint without reloading.

#### Scenario: Plugin registers after the page opened
- **WHEN** a page is open with no composer, and the mod then registers the session's agent with the bridge
- **THEN** the composer appears without a reload
