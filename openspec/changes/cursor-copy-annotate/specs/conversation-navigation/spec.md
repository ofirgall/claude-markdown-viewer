# Spec Delta

## MODIFIED Requirements

### Requirement: Keys yield to typing and overlays
Navigation keys SHALL NOT act while focus is in a text field, or with Ctrl, Alt or Meta held (except `Ctrl+F`). They SHALL NOT act in cursor mode, while labels show or in a note field, which own the keys. In cursor mode `Ctrl+D`, `Ctrl+U`, `Ctrl+F` and `Ctrl+B` scroll, and search opens with `/` or `Cmd+F`. While a diagram is full screen, `←`/`→` SHALL step diagrams and `Esc` SHALL close it.

#### Scenario: Typing in search
- **WHEN** the reader types `l` in the search field
- **THEN** the letter is typed and the turn does not change

#### Scenario: Full-screen diagram
- **WHEN** a diagram is full screen and the reader presses `→`
- **THEN** the next diagram shows and the turn does not change

#### Scenario: Cursor mode
- **WHEN** cursor mode is on and the reader presses `l`
- **THEN** the cursor moves one character and the turn does not change

#### Scenario: Labels
- **WHEN** labels show and the reader types `t` as part of a label
- **THEN** the turns list does not open
