# session-controls Specification

## Purpose
What a live session's conversation page (desktop or phone) can see and change about the running Claude Code session: stopping the current turn, and the permission mode, model, effort and thinking settings, with the safety rules each change follows.

## Requirements

### Requirement: Controls state
For a live session whose mod is connected, the daemon SHALL publish the session's controls. These are:
- the permission mode and the modes offered;
- the model, as the `/config` Model row names it, its resolved id, and the row's options;
- the effort level, with its levels;
- whether thinking is on;
- whether Claude is busy, idle or waiting on the person.

The index SHALL carry the controls, and a `controls` event SHALL carry every change.

#### Scenario: Changed in the terminal
- **WHEN** the person presses Shift+Tab in the terminal and the mode becomes `acceptEdits`
- **THEN** open pages of the session get a `controls` event with mode `acceptEdits` within a second

#### Scenario: Mod not connected
- **WHEN** the session's mod has no control connection to the daemon, for example because it is an older version or has ended
- **THEN** the index says the controls are unavailable, and every control request is refused as unavailable

### Requirement: Stop the running turn
A Stop request SHALL end Claude's running main turn as the engine's own abort does. Running tools SHALL be stopped, and the turn sealed as aborted. It SHALL NOT press keys. A Stop while no main turn runs SHALL change nothing and report that Claude was idle. A background agent alone SHALL NOT count as a running turn.

#### Scenario: Stop while Claude works
- **WHEN** a page sends Stop while Claude is mid-turn
- **THEN** the turn ends within two seconds, the session's `working` flag turns false, and the request reports `stopped`

#### Scenario: Stop twice
- **WHEN** a second Stop arrives after the turn already ended
- **THEN** nothing changes and the request reports `idle`

#### Scenario: Stop under a permission ask
- **WHEN** Stop is sent while a permission ask of the turn is open
- **THEN** the turn ends, and the ask closes on every surface

### Requirement: Switch the permission mode
A mode request SHALL change the session's permission mode to the named mode only through what the terminal itself offers, its Shift+Tab cycle. It SHALL report success only once Claude Code reports the target mode. A mode the cycle does not offer in the session SHALL be refused as unavailable, with the mode left as it was.

#### Scenario: Plan mode from the phone
- **WHEN** the session is idle in `default` mode and the phone requests `plan`
- **THEN** the session ends in `plan` mode, and the request and the `controls` event both say `plan`

#### Scenario: Bypass not offered
- **WHEN** the session was started without bypass permissions allowed, and a page requests `bypassPermissions`
- **THEN** the request is refused as unavailable, and the session's mode is the one it had before

#### Scenario: Keys not supported
- **WHEN** agents-bridge cannot press Shift+Tab for the session's agent
- **THEN** only `plan` can be requested, entered through the `/plan` command once Claude is idle, and every other mode is refused as unsupported

### Requirement: Looser modes need confirmation
A request for `bypassPermissions` or `auto` SHALL be refused unless it explicitly says it was confirmed. The daemon SHALL log every mode change it relays, with the mode before and after and the surface it came from. A switch to a tighter mode SHALL need no confirmation.

#### Scenario: Unconfirmed bypass
- **WHEN** a request for `bypassPermissions` arrives without the confirmation flag
- **THEN** it is refused as needing confirmation, and no key is pressed

#### Scenario: Confirmed bypass
- **WHEN** a confirmed request for `bypassPermissions` arrives for a session whose cycle offers it
- **THEN** the mode becomes `bypassPermissions`, and daemon.log names the change and the surface

### Requirement: No looser mode while Claude works
While Claude is busy, a mode switch SHALL be made only when no mode passed on the way is looser than both the current and the target mode. The order, tightest first, is plan, default, acceptEdits, auto, bypassPermissions. Any other switch SHALL be refused as busy. While Claude is idle, any switch the cycle offers SHALL be made.

#### Scenario: Accept edits while working
- **WHEN** Claude is busy in `default` mode and a page requests `acceptEdits`
- **THEN** the mode becomes `acceptEdits`

#### Scenario: Leaving plan mode while working
- **WHEN** Claude is busy in `plan` mode and a page requests `default`, and the cycle would pass `bypassPermissions` on the way
- **THEN** the request is refused as busy, and the mode stays `plan`

### Requirement: Switch the model
A model request SHALL set the model through the session's `/config` Model row. It SHALL accept only one of that row's options. It SHALL take effect from Claude's next model request, even mid-turn. A locked row or a refused value SHALL be reported with the reason, and the model left as it was.

#### Scenario: Sonnet from the phone
- **WHEN** a page requests the model `sonnet`, which the row offers
- **THEN** the request succeeds, and the `controls` event shows `sonnet` with its resolved model id

#### Scenario: Not an option
- **WHEN** a page requests a model name that the row does not list
- **THEN** the request is refused as a bad value, and nothing changes

### Requirement: Switch the effort level
An effort request SHALL set the level as the terminal's `/effort <level>` does, for one of the levels offered. While Claude is busy, the change SHALL be queued, and the request SHALL report `queued`. The `controls` event SHALL show the new level once it applies.

#### Scenario: Effort while idle
- **WHEN** Claude is idle and a page requests effort `high`
- **THEN** the request reports `done`, and the controls show effort `high`

#### Scenario: Effort while busy
- **WHEN** Claude is mid-turn and a page requests effort `low`
- **THEN** the request reports `queued`, and the controls show `low` after the turn ends

### Requirement: Toggle thinking
A thinking request SHALL turn thinking on or off through the session's `/config` Thinking row. When the row is locked or missing, the request SHALL be refused with the reason, and the controls SHALL mark thinking as not changeable.

#### Scenario: Locked by policy
- **WHEN** the Thinking row is locked by managed settings and a page requests thinking off
- **THEN** the request is refused as locked, and thinking stays as it was

### Requirement: Control requests are protected
Stop and control changes SHALL be accepted only as writes: the page's cookie, the custom header and a matching Origin, or the daemon's Bearer token from a local host process. A rejected request SHALL press no key and change nothing.

#### Scenario: Cross-site Stop
- **WHEN** another site's page posts to the Stop endpoint from the reader's browser
- **THEN** the daemon rejects it, and Claude's turn goes on

### Requirement: A queued effort change is reported
While an effort change waits for Claude to be idle, the session's controls SHALL carry the queued level next to the level in force, so every open page shows it. The queued level SHALL be cleared when it applies, and when the session is replaced or ends.

#### Scenario: Seen from another page
- **WHEN** the phone requests effort `low` while Claude is mid-turn at `high`, and the desktop page is open
- **THEN** the desktop page's controls show `high` in force and `low` queued, and `low` in force after the turn ends
