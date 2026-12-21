# conversation-navigation Specification

## Purpose

The keyboard model of the conversation page: moving between turns and through the scroll the way a reader moves through an agent conversation, with keys that never fire while typing.

## Requirements

### Requirement: Turn back and forward
`h` and `←` SHALL go to the previous turn, and `l` and `→` to the next turn, placing that turn's prompt at the top under the header. Going back SHALL first go to the start of the current turn when the reader is inside it.

#### Scenario: Next turn
- **WHEN** the reader presses `l` while turn 10 is current
- **THEN** turn 11's prompt is at the top and follow mode is off unless turn 11 is the newest

#### Scenario: Back from the middle of a turn
- **WHEN** the reader presses `h` while reading the middle of turn 10
- **THEN** the page goes to the start of turn 10, and a second `h` goes to turn 9

#### Scenario: Past the newest turn
- **WHEN** the reader presses `l` on the newest turn
- **THEN** the page goes to its end and follow mode turns on

### Requirement: Line scrolling
`j` and `k` SHALL scroll down and up by a few lines, smoothly. Holding the key SHALL scroll continuously.

#### Scenario: Hold j
- **WHEN** the reader holds `j`
- **THEN** the page scrolls down continuously without jumps

### Requirement: Page scrolling
`d` and `u` SHALL scroll down and up by half the viewport. `Space` and `Shift+Space` SHALL scroll down and up by the viewport minus the stuck prompt and header.

#### Scenario: Space
- **WHEN** the reader presses `Space`
- **THEN** the line that was at the bottom of the viewport is now just below the stuck prompt

### Requirement: Conversation top and end
`g` SHALL go to the start of the first turn and `G` to the end of the newest turn, turning follow mode on.

#### Scenario: G
- **WHEN** the reader presses `G`
- **THEN** the end of the newest turn is in view and follow mode is on

### Requirement: Code and diagram stepping
`]`/`[` SHALL step to the next/previous code block and `}`/`{` to the next/previous diagram, continuing into neighbouring turns.

#### Scenario: Next code block in the next turn
- **WHEN** the reader presses `]` after the last code block of a turn
- **THEN** the page goes to the first code block of the next turn that has one

### Requirement: Toggles
`t` SHALL toggle the turns list, `f` follow mode, `e` expanding all tool calls, `w` the content width presets, `F` pinning the files panel, `H` pinning the header open, `/` and `Ctrl+F` search, `r` reload. `c` SHALL open the review of changes.

#### Scenario: f while scrolled up
- **WHEN** the reader presses `f` with follow mode off
- **THEN** the page goes to the end and follow mode is on

#### Scenario: c opens the review
- **WHEN** the reader presses `c` in the conversation
- **THEN** the review of changes opens over the conversation

### Requirement: Keys yield to typing and overlays
Navigation keys SHALL NOT act while focus is in a text field, or with Ctrl, Alt or Meta held (except `Ctrl+F`). While a diagram is full screen, `←`/`→` SHALL step diagrams and `Esc` SHALL close it.

#### Scenario: Typing in search
- **WHEN** the reader types `l` in the search field
- **THEN** the letter is typed and the turn does not change

#### Scenario: Full-screen diagram
- **WHEN** a diagram is full screen and the reader presses `→`
- **THEN** the next diagram shows and the turn does not change
