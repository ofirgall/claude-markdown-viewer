# preview-daemon Specification

## Purpose

A local server that holds each Claude Code session's conversation as structured, incrementally updated data and serves the preview pages and their live updates, so page cost does not grow with conversation length.

## Requirements

### Requirement: Single local instance started on demand
The daemon SHALL run as at most one instance per user per machine. The mod and the `mdp` CLI SHALL start it when it is not running and reuse it when it is.

#### Scenario: First session starts the daemon
- **WHEN** a session starts and no daemon is running
- **THEN** a daemon starts and the session's pushes reach it

#### Scenario: Second session reuses it
- **WHEN** a daemon is already running and another session starts
- **THEN** no second daemon starts and both sessions are served by the running one

#### Scenario: Concurrent starts
- **WHEN** two sessions try to start the daemon at the same moment
- **THEN** exactly one daemon keeps running and both sessions connect to it

### Requirement: Loopback only, token required
The daemon SHALL listen only on the loopback interface. Every request, including page loads, data, event streams and pushes, SHALL require a per-install secret token. A request without a valid token SHALL be rejected without revealing session data.

#### Scenario: Request without token
- **WHEN** a request for a session's data arrives without the token or with a wrong one
- **THEN** the daemon answers with an authorization error and no conversation content

#### Scenario: Remote connection
- **WHEN** a host other than the local machine tries to connect
- **THEN** the connection is not accepted

#### Scenario: Token reused across restarts
- **WHEN** the daemon restarts
- **THEN** page links issued before the restart keep working

### Requirement: Idle exit
The daemon SHALL exit after a period with no connected pages and no pushes. The period SHALL be at least 30 minutes.

#### Scenario: Nothing connected
- **WHEN** no page has been connected and no session has pushed for the idle period
- **THEN** the daemon exits

#### Scenario: A page is open
- **WHEN** a page keeps its event stream open
- **THEN** the daemon does not exit

### Requirement: Upgrade restart
When a session runs a newer plugin version than the running daemon, the daemon SHALL be replaced by the newer version. Open pages SHALL reconnect and load the new page version without user action.

#### Scenario: Plugin upgraded mid-session
- **WHEN** a session with a newer plugin version connects to an older daemon
- **THEN** the older daemon exits, the newer one starts, and open pages reload into the new version within 10 seconds

### Requirement: Incremental session updates
The mod SHALL send the daemon only what changed since its last acknowledged push: new messages, changed tool calls, title and meta. The daemon SHALL apply each push to its session model idempotently.

#### Scenario: Tool call finishes
- **WHEN** a tool call in the live turn gets its result
- **THEN** the push carries only that call's change, not the conversation

#### Scenario: Daemon lost the session
- **WHEN** the daemon has no state for a session (for example after a restart) and receives a delta
- **THEN** it asks for a full resync and the mod sends the whole session once

#### Scenario: Repeated push
- **WHEN** the same push arrives twice
- **THEN** the session model is the same as after one push

### Requirement: Structured turn model
The daemon SHALL represent a session as turns. Each turn has its number, its prompt, and an ordered list of assistant text blocks and tool calls. Each tool call has a name, a one-line label, a status (running, done, failed) and references to its input and output.

#### Scenario: Prompt with only tool results
- **WHEN** a user message carries only tool results
- **THEN** no new turn starts; the results attach to their tool calls

#### Scenario: System reminders
- **WHEN** a prompt contains system-reminder or command wrapper markup
- **THEN** the stored prompt excludes it

### Requirement: Sealed turns are immutable
A turn SHALL be sealed once a later turn starts or the session's turn completes and it can no longer change. A sealed turn's resource SHALL never change and SHALL be served with cache headers that let the browser keep it indefinitely.

#### Scenario: Re-fetching a sealed turn
- **WHEN** a page requests a sealed turn it has fetched before
- **THEN** the browser serves it from its cache without contacting the daemon

#### Scenario: Live turn
- **WHEN** a page requests the turn that is still growing
- **THEN** the response is not cached and reflects its current revision

### Requirement: No conversation size limit
The daemon SHALL keep every turn of a session, with no trimming of older messages by total size.

#### Scenario: Very long session
- **WHEN** a session's content exceeds 10 MB
- **THEN** every turn remains available to the page

### Requirement: Session index
The daemon SHALL serve a per-session index holding the title, meta (workspace, branch, repository URL, pull request, id), the turn count, each turn's number, prompt summary, revision and failure state, and the edited files with the turns that edited them.

#### Scenario: Index without turn bodies
- **WHEN** a page loads a session with 500 turns
- **THEN** the index lists all 500 turns without any turn's body or tool output

### Requirement: Tool input and output on demand
Tool call inputs and outputs SHALL be separate resources. A page fetches one only when that call is expanded or searched. Turn resources SHALL NOT embed them.

#### Scenario: Collapsed tool calls
- **WHEN** a page renders a turn with 40 collapsed tool calls
- **THEN** none of their inputs or outputs is transferred

### Requirement: Live event stream
The daemon SHALL push events over a server-sent event stream per session: index changed, turn changed with its new revision, live turn content changed with the changed tail, edited file changed, and new page version available. A reconnecting page SHALL catch up from its last seen revision.

#### Scenario: Text added to the live turn
- **WHEN** a session pushes a new assistant message
- **THEN** connected pages of that session receive an event within 100 ms of the push

#### Scenario: Reconnect after sleep
- **WHEN** a page reconnects with the last revision it saw
- **THEN** it receives what changed since then, not the whole session

### Requirement: Persistence across restarts
The daemon SHALL store sessions on disk so that a session's page loads after the daemon restarts or after the session has ended.

#### Scenario: Ended session
- **WHEN** a page for a session whose Claude Code process has exited is opened
- **THEN** the conversation as last pushed is shown

### Requirement: Edited Markdown files
The daemon SHALL serve the current content of Markdown files Claude edited in a session and push an event when one changes on disk while a page shows it.

#### Scenario: File edited while open
- **WHEN** a page shows an edited Markdown file and it changes on disk
- **THEN** the page receives the new content within 1 second

### Requirement: Opening pages
`/mdp` and `mdp open` SHALL ensure the daemon runs, then open the session's page as a herdr-app pane inside herdr-app or in the browser otherwise (`--browser` forces the browser). When nothing can open it, the command SHALL print the page's address.

#### Scenario: Daemon not running
- **WHEN** a user runs `mdp open` for an ended session and no daemon is running
- **THEN** the daemon starts and the page opens with the session's conversation

### Requirement: Ask registry
The daemon SHALL hold each session's open asks as published by the mod. It SHALL list them with the session's index, stream `ask` and `ask-done` events to the session's pages, and accept answers. It SHALL deliver exactly one answer per ask to the mod, and refuse the others as already answered. Asks SHALL NOT be kept across a daemon restart: the mod publishes them again.

#### Scenario: Page opens during an ask
- **WHEN** a page opens a session that has an open question
- **THEN** the index the page loads lists the question

#### Scenario: Daemon restarted with an ask open
- **WHEN** the daemon restarts while a question is open in a running session
- **THEN** the mod publishes the question again, and pages that reconnect show it

#### Scenario: Answer after the terminal answered
- **WHEN** an answer arrives for an ask the mod already reported closed
- **THEN** the daemon refuses it as already answered and sends nothing to the mod

### Requirement: Asks across sessions
The daemon SHALL serve one event stream of every session's ask openings and closings on the machine, each carrying the session id and the ask's summary, so a host process can raise alerts without following every session.

#### Scenario: Alert for a session nobody watches
- **WHEN** Claude asks a question in a session with no page open, and a host process follows the all-sessions ask stream
- **THEN** the host process receives the ask's opening with its session id within 1 second

### Requirement: Answers are protected
Answering an ask SHALL require the same protection as the page's draft writes: from a page, its session cookie, the custom request header and a matching Origin; from a proxy, the token as described under proxy access. Any other request SHALL be refused, and nothing SHALL reach Claude.

#### Scenario: Cross-site answer
- **WHEN** another site's page posts an answer to the daemon from the reader's browser
- **THEN** the daemon refuses it and the ask stays open

### Requirement: Proxy access by a local host process
A process of the same user on the machine SHALL be able to discover the daemon's port, token and data protocol version (`mdp daemon --ensure`, starting the daemon when needed), and use the daemon's data API, event streams and write routes with the token in a request header and no cookie. The daemon SHALL still listen on loopback only. The page routes SHALL NOT be needed through this path.

#### Scenario: The herdr-mobile host forwards a turn
- **WHEN** the herdr-mobile host requests a session's turn with the token in the header
- **THEN** the daemon serves the turn as it would to a page

#### Scenario: Discovery
- **WHEN** a local process runs `mdp daemon --ensure`
- **THEN** it prints the port, token, daemon version and data protocol version as JSON, after starting the daemon if none was running

#### Scenario: Header token without the right Host
- **WHEN** a request carries the token in the header but a Host other than the daemon's loopback address
- **THEN** the daemon refuses it

### Requirement: Session lookup by transcript
The daemon SHALL let a caller with the token find a session by its id, and report whether the session is known and live, so a host process can map an agent's transcript path to its conversation.

#### Scenario: Agent with a transcript label
- **WHEN** the herdr-mobile host asks about the session id taken from an agent's transcript file name
- **THEN** the daemon answers whether that session is known and whether it is live
