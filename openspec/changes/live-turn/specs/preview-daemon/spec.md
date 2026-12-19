# Spec Delta

## ADDED Requirements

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
