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

### Requirement: Reads its session's attachments without asking
The mod SHALL allow Claude's Read tool on a file inside its own session's attachment directory without a permission dialog, after resolving links. It SHALL leave every other permission decision, including other sessions' attachments, as the engine and settings make it, and SHALL NOT loosen a deny made by an administrator.

#### Scenario: Attached photo in default permission mode
- **WHEN** a prompt with an attached photo reaches Claude in a session that asks before reading outside the workspace
- **THEN** Claude reads the photo with no permission dialog

#### Scenario: Another session's attachment
- **WHEN** Claude in session S tries to read a file in session T's attachment directory
- **THEN** the mod does not allow it, and the usual permission decision applies

#### Scenario: Link out of the directory
- **WHEN** a path inside the attachment directory is a link to a file elsewhere
- **THEN** the mod does not allow it, and the usual permission decision applies

### Requirement: Submits stay text
The mod SHALL submit a prompt that carries attachments exactly as any other prompt, as text, so a queued submit, a steer and the queued-send reports behave as for a prompt without attachments.

#### Scenario: Steer with a screenshot
- **WHEN** the bridge steers a text that ends with an attachment block while Claude is mid-turn
- **THEN** the running turn receives the text, and Claude can read the screenshot it names
