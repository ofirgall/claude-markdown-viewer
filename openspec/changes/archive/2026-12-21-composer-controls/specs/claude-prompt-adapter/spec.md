## ADDED Requirements

### Requirement: Runs slash commands sent as prompts
When a submit or steer carries text of the form `/name` or `/name args`, and `name` is one of the session's slash commands, the mod SHALL run that command with those arguments, as the person typing it would. The command SHALL wait until Claude is idle, and a steer SHALL behave as a submit. An unknown name SHALL be refused with the reason, and nothing SHALL be sent.

#### Scenario: Compact from the phone
- **WHEN** the bridge submits `/compact keep the plan` while Claude is idle
- **THEN** the session runs `/compact` with the argument `keep the plan`, and the bridge gets success

#### Scenario: Command while Claude works
- **WHEN** the bridge submits `/effort high` while Claude is mid-turn
- **THEN** the command waits, runs when the turn ends, and shows as a queued send until it runs

#### Scenario: Unknown command
- **WHEN** the bridge submits `/nosuch thing`
- **THEN** the bridge gets `applied: false` with the reason "unknown command", nothing is sent to Claude, and the text stays in the draft

### Requirement: Serves the session's controls
The mod SHALL keep a control connection to the viewer daemon for its session, and bind it again when the session is replaced (`/clear`, `/resume`). It SHALL answer the daemon's Stop and control requests (see `session-controls`). It SHALL report the session's controls whenever one changes, whether from a page or from the terminal, and the session's command list.

#### Scenario: After /clear
- **WHEN** the person runs `/clear` in the terminal
- **THEN** the mod's control connection serves the new session id, and the old session's controls become unavailable

#### Scenario: Daemon restarted
- **WHEN** the viewer daemon restarts while the session runs
- **THEN** the mod reconnects its control connection within 5 seconds, and reports its controls and command list again
