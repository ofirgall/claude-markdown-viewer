# claude-prompt-adapter Specification

## Purpose
How the Claude Code mod plugs a session into agents-bridge as its `plugin` client. It links the session to its pane, and performs the bridge's read, fill, submit and steer operations with Claude Code's own prompt API, without key presses.

## Requirements

### Requirement: Registers its session
When a Claude Code session starts with the mod loaded, the mod SHALL start agents-bridge if it isn't running, through `mdp bridge --ensure`. It SHALL then `plugin.register` the session id, its pane key if any, and its operations over the bridge's `/v1` HTTP transport. It SHALL register again after the bridge restarts.

#### Scenario: Session in a herdr-app terminal
- **WHEN** a session starts in herdr-app terminal T
- **THEN** the bridge links `session:<id>` to `app:T`, and lists read, fill, submit and steer as plugin operations

#### Scenario: Bridge restarted
- **WHEN** agents-bridge restarts while the session is running
- **THEN** the mod re-reads the bridge's port and token and registers again within 5 seconds, and the page's composer becomes usable again

### Requirement: Works without agents-bridge
When agents-bridge is not installed, the mod SHALL skip the bridge and keep working as a viewer-only mod.

#### Scenario: agents-bridge not installed
- **WHEN** `agents-bridge` is not on `PATH`
- **THEN** the mod logs it once at debug level, pushes transcripts as before, and makes no bridge requests

### Requirement: Reports its agent to the viewer
The mod SHALL include the session's agent key with its transcript pushes to the viewer, when the session runs in a host pane. The viewer uses it to route the bridge's events to the session's page.

#### Scenario: Push from a herdr-app terminal
- **WHEN** a session in herdr-app terminal T pushes its transcript
- **THEN** the push carries the agent key `app:T`, scoped by the terminal socket when one is set

### Requirement: Reads and fills the prompt box
The mod SHALL answer a read with the prompt box's current text. It SHALL answer a fill by replacing the box's text. When Claude Code refuses the fill, for example because a dialog is open, the mod SHALL report `applied: false` with the reason. It SHALL NOT report success.

#### Scenario: Fill while idle
- **WHEN** the bridge asks the mod to fill "fix the test"
- **THEN** the prompt box shows "fix the test", and the bridge gets `applied: true`

#### Scenario: Fill under a dialog
- **WHEN** the bridge asks for a fill while a permission dialog is open
- **THEN** the box is unchanged, the bridge gets `applied: false` with the reason, and the text stays in the draft

### Requirement: Submits and steers
The mod SHALL answer a submit by sending the text as the next prompt. When a turn is running, the text SHALL be queued after it. The mod SHALL answer a steer by sending the text into the running turn. When no turn is running, a steer SHALL behave as a submit. The mod SHALL reply as soon as the text is accepted, without waiting for the turn to finish.

#### Scenario: Submit while a turn runs
- **WHEN** the bridge submits text while Claude is mid-turn
- **THEN** the text is queued and becomes the next prompt when the turn ends

#### Scenario: Steer while a turn runs
- **WHEN** the bridge steers text while Claude is mid-turn
- **THEN** the running turn receives the text without waiting for it to end
