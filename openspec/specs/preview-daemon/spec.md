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
The daemon SHALL represent a session as turns. Each turn has its number, its prompt, and an ordered list of assistant text blocks and tool calls. Each tool call has a name, a one-line label, a status (running, done, failed) and references to its input and output. A successful edit call SHALL also carry a reference to its recorded change and that change's added and removed line counts.

#### Scenario: Prompt with only tool results
- **WHEN** a user message carries only tool results
- **THEN** no new turn starts; the results attach to their tool calls

#### Scenario: System reminders
- **WHEN** a prompt contains system-reminder or command wrapper markup
- **THEN** the stored prompt excludes it

#### Scenario: Edit call counts without fetching
- **WHEN** a page renders a turn whose Edit call added 12 lines and removed 3
- **THEN** the turn resource gives the call's counts 12 and 3 and a reference to its change, and no hunk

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

### Requirement: The turn is pushed as it happens
The mod SHALL push the live turn while it runs, not only when a tool call returns or the turn ends. It SHALL push when the turn starts, when a tool call starts, when a tool call returns, when each model response ends, and when the turn completes.

#### Scenario: New prompt
- **WHEN** the person submits a prompt and Claude starts a turn
- **THEN** pages of that session show the prompt as a new live turn within 1 second, before any tool call returns

#### Scenario: Long tool call
- **WHEN** Claude starts a Bash call that runs for a minute
- **THEN** pages show that call as running within 1 second of its start

#### Scenario: Text between tool calls
- **WHEN** a model response ends with text and no tool call follows yet
- **THEN** pages show that text without waiting for the next tool call or the turn's end

### Requirement: Streamed text is shown as it is written
While a model response streams text, the mod SHALL push the text written so far as a draft message of the live turn, at most once every 400 ms. When the transcript records the response, the recorded message SHALL replace the draft. A draft SHALL never be sealed into a turn.

#### Scenario: A long answer with no tool calls
- **WHEN** Claude writes a reply for 20 seconds without calling a tool
- **THEN** pages show the reply growing while it is written, updated at least every second

#### Scenario: Draft replaced
- **WHEN** a response's text was shown as a draft and the response ends
- **THEN** the live turn holds the recorded message once and no copy of the draft

#### Scenario: Thinking is not shown
- **WHEN** a response streams thinking before its text
- **THEN** no thinking text is pushed

### Requirement: A session that ends seals its turn
When a session ends (exit, or a `/clear`, `/resume` or similar that leaves the conversation), the mod SHALL seal that conversation's live turn.

#### Scenario: Exit mid-turn
- **WHEN** the person quits Claude Code while a turn is running
- **THEN** the session's last turn is sealed and its index no longer reads as working

### Requirement: The index says whether Claude is working
The session index SHALL carry `working`. It is true when the newest turn is not sealed and the session's mod has pushed since the daemon started, and false otherwise. A change of `working` SHALL reach connected pages as an index change, and a cached index SHALL NOT be served once `working` has changed.

#### Scenario: Turn running
- **WHEN** a turn is in progress and its session has pushed
- **THEN** the index reads `working: true`

#### Scenario: Turn completed
- **WHEN** the turn completes
- **THEN** connected pages receive an index change and the index reads `working: false`

#### Scenario: Daemon restarted mid-turn
- **WHEN** the daemon restarts while a session's last turn is unsealed and that session has not pushed since
- **THEN** the index reads `working: false`

### Requirement: Control relay
The daemon SHALL relay a page's Stop and control requests to the session's mod over the mod's control connection, and return the mod's result. With no connection, the request SHALL be answered as unavailable at once. The daemon SHALL fail a request when the mod has not answered within 10 seconds, and say so. It SHALL relay only to the mod of the session named in the request path.

#### Scenario: Mod answers
- **WHEN** a page sends Stop and the session's mod is connected
- **THEN** the daemon forwards it, and answers the page with the mod's result

#### Scenario: Mod silent
- **WHEN** the mod does not answer a relayed request within 10 seconds
- **THEN** the page gets a timeout error, and a late answer from the mod is dropped

### Requirement: Controls and commands kept per session
The daemon SHALL keep, in memory, the last controls and command list each session's mod reported. It SHALL serve them to pages, carry the controls on the index, and send a `controls` event on every change through the session's event ring, so catch-up after a reconnect includes it. When the mod's connection ends, the session's controls SHALL become unavailable.

#### Scenario: Page reconnects
- **WHEN** a page's event stream reconnects with `since` after the mode changed
- **THEN** the catch-up includes the `controls` event with the new mode

### Requirement: Data protocol 1.1
The daemon SHALL report data protocol version 1.1 when it serves the controls, Stop, command catalogue and file completion. All of these SHALL be additions, so a 1.0 client keeps working unchanged.

#### Scenario: Older embed
- **WHEN** an embed built for protocol 1.0 loads a session from a 1.1 daemon
- **THEN** it renders the conversation as before, and ignores the `controls` field and event

### Requirement: Status reports from the mod
The daemon SHALL accept a session's status reports from the mod on its local socket only. It SHALL check each report's shape and bounds and reject a malformed one without changing the stored status. A report SHALL replace the session's previous status.

#### Scenario: Malformed report
- **WHEN** a report for a session carries a non-numeric token count
- **THEN** the daemon rejects it, and pages keep the session's previous status

#### Scenario: Report over TCP
- **WHEN** a request on the daemon's TCP port tries to post a status report
- **THEN** the daemon refuses it

### Requirement: Session status in the index
The session index SHALL include the session's latest status, with the derived figures (context fill, share of each limit window, account-wide readings) and the time it was read. A session that has never reported SHALL have no status. The index's validator SHALL change when the status changes.

#### Scenario: Page opens mid-session
- **WHEN** a page loads the index of a running session that has reported its status
- **THEN** the index carries the model, the context fill and the limit readings

#### Scenario: Revalidation after a status change
- **WHEN** only the status changed since a client last loaded the index
- **THEN** a conditional request for the index returns the new index, not "not modified"

### Requirement: Status events
The daemon SHALL send a `status` event with the whole new status to a session's pages each time it changes. When an account-wide reading changes, it SHALL send one to every other session of that config directory with a page open. A page that reconnects SHALL receive the current status.

#### Scenario: Turn ends
- **WHEN** the mod reports a new context fill
- **THEN** the session's connected pages receive a `status` event within 100 ms of the report

#### Scenario: Limit moves in another session
- **WHEN** session B reports the weekly window at 41% and session A, in the same config directory, has a page open
- **THEN** session A's page receives a `status` event with the weekly window at 41%

#### Scenario: Phone reconnects
- **WHEN** the phone's event stream reconnects through the herdr-mobile proxy
- **THEN** it receives the session's current status

### Requirement: Status kept across restarts
The daemon SHALL keep each session's last status on disk and serve it after a restart or after the session ended, with the time it was read, so a page can tell it is old.

#### Scenario: Ended session
- **WHEN** a page opens a session whose Claude Code process exited yesterday
- **THEN** the page receives the status the session last reported, with yesterday's read time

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
