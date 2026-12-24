# Spec Delta

## ADDED Requirements

### Requirement: Word chips on the phone
In the phone layout, matching words SHALL show as one row of at most 8 chips directly above the prompt field, best match first, scrolling sideways and never wrapping. The row SHALL lie over the conversation without changing the bar's height or the conversation's scroll position. Chips SHALL be at least 44 pixels tall. No row SHALL show when nothing matches.

#### Scenario: Suggestions while typing
- **WHEN** the reader types `rename que` with the keyboard open on a 375 by 812 screen
- **THEN** one row of chips with `queryIndex` shows above the field, and the bar is as tall as before

#### Scenario: Swiping the chips
- **WHEN** the reader drags the row sideways
- **THEN** the row scrolls, and the conversation does not change turn

### Requirement: Choosing a chip
Tapping a chip SHALL replace the typed word with the chip's word exactly once, keep the keyboard open, and leave the caret after it. This SHALL hold while the keyboard is still composing the word.

#### Scenario: Tap
- **WHEN** the field reads `rename que` and the reader taps `queryIndex`
- **THEN** the field reads `rename queryIndex`, and the keyboard is still open

#### Scenario: The keyboard is composing
- **WHEN** the keyboard still underlines `que` as a word being composed and the reader taps `queryIndex`, then types a space
- **THEN** the field reads `rename queryIndex ` with no leftover or repeated letters

#### Scenario: Enter
- **WHEN** chips show and the reader presses Enter on the keyboard
- **THEN** a line break is inserted and no chip is chosen

## MODIFIED Requirements

### Requirement: Autocomplete on the phone
In the phone layout, the autocomplete list of a `/` command or an `@` mention SHALL open directly above the prompt field, as wide as the bar, over the bottom of the conversation. It SHALL NOT change the bar's height or the conversation's scroll position, and it SHALL never reach under the header: about four and a half rows show, and the rest scroll. Rows SHALL be at least 44 pixels tall. Tapping a row SHALL choose it and keep the keyboard open. Words show as chips instead ("Word chips on the phone").

#### Scenario: Keyboard open on a small phone
- **WHEN** the reader types `/` with the keyboard open on a 375 by 812 screen
- **THEN** the list shows between the header and the prompt field, the newest turn is still partly visible, and the bar is as tall as before

#### Scenario: Tap to choose
- **WHEN** the reader taps `compact` in the list
- **THEN** the field reads `/compact `, the keyboard is still open, and the caret is at the end

#### Scenario: Scrolling the list
- **WHEN** the reader drags inside the list
- **THEN** the list scrolls, and the conversation neither scrolls nor changes turn
