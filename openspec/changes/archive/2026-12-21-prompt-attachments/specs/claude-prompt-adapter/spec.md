## ADDED Requirements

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
