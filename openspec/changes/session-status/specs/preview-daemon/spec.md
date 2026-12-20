# Spec Delta

## ADDED Requirements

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
