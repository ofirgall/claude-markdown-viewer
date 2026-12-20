# Spec Delta

## MODIFIED Requirements

### Requirement: Toggles
`t` SHALL toggle the turns list, `f` follow mode, `e` expanding all tool calls, `w` the content width presets, `F` pinning the files panel, `H` pinning the header open, `/` and `Ctrl+F` search, `r` reload. `c` SHALL open the review of changes.

#### Scenario: f while scrolled up
- **WHEN** the reader presses `f` with follow mode off
- **THEN** the page goes to the end and follow mode is on

#### Scenario: c opens the review
- **WHEN** the reader presses `c` in the conversation
- **THEN** the review of changes opens over the conversation
