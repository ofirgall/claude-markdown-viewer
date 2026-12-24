# Spec Delta

## ADDED Requirements

### Requirement: Word catalogue
The daemon SHALL serve the distinct identifiers found in a session's prompts, Claude's replies and the code in them, and the base names of the files the session edited. Tool input and output, and what a `!` or local slash command printed, SHALL NOT be a source. Words from newer turns SHALL come first. Subagents' text SHALL NOT be a source.

#### Scenario: Identifier from a reply
- **WHEN** Claude's reply mentions `queryIndex` and a page asks for the session's words
- **THEN** `queryIndex` is in the catalogue once, however often it was mentioned

#### Scenario: Only in tool output
- **WHEN** `AWS_SESSION_TOKEN` appears only in the output of a Bash call
- **THEN** it is not in the catalogue

#### Scenario: Only in a shell command's output
- **WHEN** the person runs `!env` and `AWS_SESSION_TOKEN` appears only in what it printed
- **THEN** it is not in the catalogue

### Requirement: What counts as an identifier
A word SHALL be in the catalogue when it has 4 to 80 characters and an identifier's shape: an inner capital, a digit beside letters, `_`, `$`, or an inner `.` or `/`. A hyphenated word SHALL count only when it appears in code. Ordinary words, numbers, hexadecimal hashes and UUIDs SHALL be left out.

#### Scenario: Prose left out
- **WHEN** a reply reads "The follow-up change renames `paths-routes.ts` and `agents-bridge`"
- **THEN** the catalogue gains `paths-routes.ts` and `agents-bridge`, and not `change`, `renames` or `follow-up`

#### Scenario: A commit hash
- **WHEN** a reply names the commit `de22938`
- **THEN** the hash is not in the catalogue

### Requirement: Word catalogue is bounded
The catalogue SHALL hold at most 5,000 words. When a session has more, the words of the newest turns SHALL be kept.

#### Scenario: A very long session
- **WHEN** a session's turns hold 20,000 distinct identifiers
- **THEN** the answer holds 5,000, and includes those of the newest turn

### Requirement: Word catalogue stays current
The catalogue SHALL include the text of the running turn as the daemon last received it. An unchanged catalogue SHALL be answered as not modified to a caller that sent its tag.

#### Scenario: Claude just wrote it
- **WHEN** the running turn's text gains `createWordCatalog` and a page asks again
- **THEN** the answer includes `createWordCatalog`

#### Scenario: Nothing new
- **WHEN** a page asks again with the tag of its last answer and no turn has changed
- **THEN** the answer is "not modified" and carries no words

### Requirement: Word catalogue is protected
The word catalogue SHALL be served only to a caller with the page's session cookie or the daemon's Bearer token, under the same rules as the session's draft. An unknown session SHALL be answered as not found.

#### Scenario: No credentials
- **WHEN** a request without the cookie or the token asks for a session's words
- **THEN** it is refused and no word is returned
