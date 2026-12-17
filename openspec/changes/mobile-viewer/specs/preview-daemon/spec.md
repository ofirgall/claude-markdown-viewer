# Spec Delta

## ADDED Requirements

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
