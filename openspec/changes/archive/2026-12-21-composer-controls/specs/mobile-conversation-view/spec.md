## ADDED Requirements

### Requirement: Stop on the phone
In the phone layout, while Claude works and the session's controls are available, the bar SHALL show a Stop button at the right end of the prompt field's row, in the collapsed and the expanded bar alike. It SHALL be at least 44 by 44 CSS pixels, and the collapsed bar SHALL stay one row of the same height as without it. Tapping Stop SHALL NOT open or close the keyboard.

#### Scenario: Collapsed bar, Claude working
- **WHEN** Claude is mid-turn and the composer is not focused on a 375-pixel-wide screen
- **THEN** the bar is one row with the prompt field and a Stop button, and tapping Stop ends the turn

#### Scenario: Stop while typing
- **WHEN** the reader taps Stop with the keyboard open and text in the field
- **THEN** the turn is stopped, the keyboard stays open and the text is kept

### Requirement: Controls on the phone
In the phone layout, the collapsed bar SHALL show the permission mode as an icon badge in the prompt field's row, and the expanded bar SHALL show the mode chip and the model chip in the row with Send. A badge or chip SHALL open its picker as a sheet from the bottom that leaves the conversation visible above it. The confirmation for a looser mode SHALL be a sheet too, with Cancel and the confirm action as full-width buttons.

#### Scenario: Mode from the collapsed bar
- **WHEN** the reader taps the mode badge while the composer is not focused
- **THEN** the mode sheet opens without the keyboard, and picking "Plan" requests plan mode and closes the sheet

#### Scenario: Back to typing
- **WHEN** the reader opens the model sheet from the expanded bar and closes it
- **THEN** the draft was written when the sheet opened, and focus returns to the prompt field with its text

#### Scenario: Bypass on the phone
- **WHEN** the reader picks "Bypass permissions" in the mode sheet
- **THEN** a confirmation sheet names the mode and what it allows, and nothing is requested until the reader confirms

### Requirement: The expanded bar fits a small phone
On a 375-pixel-wide screen, the row with Send SHALL hold the mode chip, the model chip, Steer when offered and Send on one line without horizontal scrolling. Chips SHALL shorten their text before any button is pushed out, and each SHALL stay at least 44 pixels wide.

#### Scenario: Longest labels
- **WHEN** the session is in bypass mode on `sonnet[1m]` at effort `xhigh`, steering is offered, and the bar is expanded on a 375-pixel-wide screen
- **THEN** both chips, Steer and Send are fully inside the bar, and the chips' text is ellipsized

### Requirement: Autocomplete on the phone
In the phone layout, an autocomplete list SHALL open directly above the prompt field, as wide as the bar, over the bottom of the conversation. It SHALL NOT change the bar's height or the conversation's scroll position, and it SHALL never reach under the header: about four and a half rows show, and the rest scroll. Rows SHALL be at least 44 pixels tall. Tapping a row SHALL choose it and keep the keyboard open.

#### Scenario: Keyboard open on a small phone
- **WHEN** the reader types `/` with the keyboard open on a 375 by 812 screen
- **THEN** the list shows between the header and the prompt field, the newest turn is still partly visible, and the bar is as tall as before

#### Scenario: Tap to choose
- **WHEN** the reader taps `compact` in the list
- **THEN** the field reads `/compact `, the keyboard is still open, and the caret is at the end

#### Scenario: Scrolling the list
- **WHEN** the reader drags inside the list
- **THEN** the list scrolls, and the conversation neither scrolls nor changes turn

### Requirement: Touch targets of the controls
In the phone layout, every control this capability adds (Stop, the mode badge, chips, sheet rows, list rows and the confirmation's buttons) SHALL have a touch target of at least 44 by 44 CSS pixels. Reasons for disabled options SHALL be visible text, never only a hover hint.

#### Scenario: Disabled mode on the phone
- **WHEN** Claude is busy in plan mode and the reader opens the mode sheet
- **THEN** "Default" is disabled, and the reason shows under its name
