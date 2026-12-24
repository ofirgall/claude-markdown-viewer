# Spec Delta

## ADDED Requirements

### Requirement: Notes go out with a send
A send or steer SHALL add the reader's notes after the typed text, numbered in the order they were made, each with its place, its quote and its text. It SHALL be allowed with notes and no text. On success the notes SHALL clear with the text; on failure both SHALL stay.

#### Scenario: Text and notes
- **WHEN** the reader sends "Please fix these" with two notes
- **THEN** Claude gets one prompt with that text and then both notes, and the notes are gone from the page

#### Scenario: Notes only
- **WHEN** there is one note and the text field is empty
- **THEN** Send is enabled and sends the note alone

#### Scenario: Refused
- **WHEN** a send with notes fails because the agent has a dialog open
- **THEN** the text and the notes stay, with the reason shown

### Requirement: Place of a note
A note in a sent prompt SHALL say where its quote is from: the turn for a reply, prompt or tool call, the agent for a subagent's step, the path for a file, and the path, line numbers and side for a diff when they are known.

#### Scenario: Diff lines
- **WHEN** a note on added lines 40 to 44 of `src/a.ts` is sent
- **THEN** its place reads `src/a.ts`, lines 40 to 44, and names the change it was read in

### Requirement: Commands leave notes behind
A slash command SHALL be sent without the notes, which SHALL stay for the next prompt. The composer SHALL say so while the text is a command and there are notes.

#### Scenario: Run a command
- **WHEN** the reader sends `/compact` with two notes
- **THEN** the command runs as typed and both notes are still listed

### Requirement: Notes never enter the draft
Notes SHALL NOT be written to the agent's shared draft, so another editor of the draft never shows them.

#### Scenario: Leaving the composer
- **WHEN** the reader leaves the composer with text and two notes
- **THEN** the draft holds the typed text only
