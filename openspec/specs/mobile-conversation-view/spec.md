# mobile-conversation-view Specification

## Purpose
The conversation's phone layout: the desktop page's reading, navigation, composing and answering features, reached by touch on a narrow screen instead of by keys and hover.

## Requirements

### Requirement: Phone layout
In the phone layout, the conversation SHALL fill the screen width, with a compact header (back, title, branch, pull request) and the composer at the bottom. Features that are reached by hover or keys on the desktop SHALL be reachable by touch.

#### Scenario: Narrow screen
- **WHEN** the conversation is shown in the phone layout on a 390-pixel-wide screen
- **THEN** no content needs horizontal page scrolling, except inside code blocks, tables and diagrams, which scroll on their own

### Requirement: Touch navigation
In the phone layout:
- a horizontal swipe SHALL go to the previous or next turn;
- a header button SHALL open the turns list as a drawer;
- a "follow" button SHALL show when follow mode is off, and turn it back on.

#### Scenario: Swipe to the previous turn
- **WHEN** the reader swipes right on the conversation
- **THEN** the previous turn's prompt is placed at the top, as `h` does on the desktop

#### Scenario: Back to live
- **WHEN** the reader has scrolled up and new content arrives
- **THEN** a pill with the count of new items shows, and tapping it returns to the end and follows

#### Scenario: Swipe inside a code block
- **WHEN** the reader swipes horizontally inside a code block that overflows
- **THEN** the code block scrolls and the turn does not change

### Requirement: Diagrams on the phone
A tap on a diagram SHALL open it full screen, where pinch zooms and drag pans. A swipe SHALL step through the turn's diagrams, and a close button SHALL return to the same place in the conversation.

#### Scenario: Open and return
- **WHEN** the reader taps a diagram, zooms in, then closes it
- **THEN** the conversation is at the same scroll position as before

### Requirement: Edited files and search as sheets
In the phone layout, the edited-files panel and search SHALL open as sheets from header buttons. A Markdown file SHALL open rendered and live, and closing it SHALL return to the same place.

#### Scenario: Open an edited file
- **WHEN** the reader opens the files sheet and taps an edited Markdown file
- **THEN** the file shows rendered, updates while Claude edits it, and Back returns to the conversation where it was

### Requirement: Pending ask in the conversation
While an ask is open for the session, the phone layout SHALL show an "asking" banner above the composer. Tapping the banner SHALL open the ask's form as a full-screen sheet. With several asks open, the sheet SHALL step through them.

#### Scenario: Question arrives while reading
- **WHEN** Claude asks a question while the reader is scrolled up in an older turn
- **THEN** the banner shows without moving the scroll position, and tapping it opens the question form

### Requirement: Composer above the keyboard
In the phone layout, the composer SHALL stay a bar at the bottom of the screen and expand in place when focused, never as a full-screen sheet. It SHALL sit directly above the on-screen keyboard, collapse to one line when it loses focus, and treat moving the app to the background as leaving it, so the draft is written.

#### Scenario: App backgrounded mid-draft
- **WHEN** the reader types in the composer, then switches to another app
- **THEN** the draft is written to the agent's shared draft, and the composer shows it when the reader returns

#### Scenario: The conversation stays visible while composing
- **WHEN** the reader focuses the composer on a phone
- **THEN** the bar expands in place above the keyboard and the conversation stays visible above it

#### Scenario: The box grows to a limit
- **WHEN** the reader types more lines than fit
- **THEN** the box grows with its text up to about 40% of the visible viewport and then scrolls, with Send (and Steer when supported) inline in the bar and the text at least 16px

#### Scenario: The keyboard opens
- **WHEN** the on-screen keyboard opens
- **THEN** the bar sits at the bottom of the visual viewport, the asking banner stays just above it, and the conversation's bottom padding follows the bar's height
