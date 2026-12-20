# Spec Delta

## MODIFIED Requirements

### Requirement: Structured turn model
The daemon SHALL represent a session as turns. Each turn has its number, its prompt, and an ordered list of assistant text blocks and tool calls. Each tool call has a name, a one-line label, a status (running, done, failed) and references to its input and output. A successful edit call SHALL also carry a reference to its recorded change and that change's added and removed line counts.

#### Scenario: Prompt with only tool results
- **WHEN** a user message carries only tool results
- **THEN** no new turn starts; the results attach to their tool calls

#### Scenario: System reminders
- **WHEN** a prompt contains system-reminder or command wrapper markup
- **THEN** the stored prompt excludes it

#### Scenario: Edit call counts without fetching
- **WHEN** a page renders a turn whose Edit call added 12 lines and removed 3
- **THEN** the turn resource gives the call's counts 12 and 3 and a reference to its change, and no hunk
