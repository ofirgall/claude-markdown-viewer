## ADDED Requirements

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
