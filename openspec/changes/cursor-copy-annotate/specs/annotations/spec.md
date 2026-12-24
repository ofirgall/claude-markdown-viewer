# Spec Delta

## Purpose

Lets a reader comment on passages of the conversation, its files and its changes, collect those notes, and give them to Claude together with the next prompt.

## ADDED Requirements

### Requirement: Annotating a selection
On the desktop layout the reader SHALL be able to add a note to the selected text: with `a` for a mouse selection, and with `aa` or `Enter` for a selection made in cursor mode, where a single `a` starts a text object.

#### Scenario: Mouse selection
- **WHEN** the reader selects a sentence with the mouse and presses `a`
- **THEN** a note field opens beside it, with the sentence marked

#### Scenario: Cursor selection
- **WHEN** the reader presses `V`, `j` and `aa` in cursor mode
- **THEN** a note field opens for the two lines

#### Scenario: Text object still works
- **WHEN** the reader presses `v` and then `ap` in cursor mode
- **THEN** the paragraph is selected and no note field opens

### Requirement: Annotating from the right-click menu
On the desktop layout, a right click on the page with text selected in the view in front, by the mouse or in cursor mode, SHALL open a small menu of the page in place of the browser's, with "Add note", which opens the note field as `a` does, and "Copy", which copies the selection. Without a selection, and with Shift held, the browser's own menu SHALL open. The menu SHALL work from the keyboard and close on `Esc`, a click elsewhere or scrolling, giving the focus and the selection back.

#### Scenario: Note from the menu
- **WHEN** the reader selects a sentence with the mouse, right-clicks it and picks "Add note"
- **THEN** the note field opens for that sentence, as with `a`

#### Scenario: No selection
- **WHEN** the reader right-clicks text with nothing selected
- **THEN** the browser's own menu opens

#### Scenario: Shift
- **WHEN** the reader holds Shift and right-clicks a selection
- **THEN** the browser's own menu opens

#### Scenario: Esc
- **WHEN** the menu is open and the reader presses `Esc`
- **THEN** the menu closes and the selection is still there

### Requirement: Annotating by label
`a` with nothing selected SHALL show the labels quick copy shows, and typing one SHALL open the note field for that thing. The labels SHALL say which of the two they are for.

#### Scenario: Comment on a paragraph
- **WHEN** the reader presses `a` and types the label on a paragraph
- **THEN** the note field opens for the whole paragraph

#### Scenario: Ask pending
- **WHEN** an ask is pending and the reader presses `a`
- **THEN** the labels show and the ask's form does not open

### Requirement: Writing a note
The note field SHALL take the focus. `Enter` SHALL save the note, `Shift+Enter` SHALL add a line, and `Esc` SHALL close it without saving. An empty note SHALL NOT be saved. Afterwards the keys SHALL return to where they were, cursor mode included.

#### Scenario: Save
- **WHEN** the reader types a note and presses `Enter`
- **THEN** the note is listed, its passage is marked, and the page has the keys again

#### Scenario: Esc
- **WHEN** the reader presses `Esc` while editing a saved note
- **THEN** the saved note is unchanged

### Requirement: Marks on the text
An annotated passage SHALL stay marked with its note's number, in every view that shows it. Activating the number SHALL open the note to edit or delete it.

#### Scenario: Scrolled away and back
- **WHEN** the turn of an annotated passage leaves the rendered part of the page and comes back
- **THEN** the passage is marked again

#### Scenario: Passage changed
- **WHEN** the annotated text no longer exists because the file or diff changed
- **THEN** the note stays in the list, says that its text has changed, and keeps its quote

### Requirement: List of notes
While there are notes, a row above the composer SHALL show how many. It SHALL open to a list with each note's place, the start of its quote and its text, and actions to go to the passage, edit and delete it. All of it SHALL work from the keyboard.

#### Scenario: Go to the passage
- **WHEN** the reader picks a note on a file in the review from the conversation
- **THEN** the review opens on that file with the passage in view

#### Scenario: Delete
- **WHEN** the reader deletes the last note
- **THEN** its mark and the row are gone

### Requirement: Notes without a composer
While the session has no composer, the row of notes SHALL show at the bottom of the page. With or without a composer it SHALL offer to copy all notes as the text a send would add.

#### Scenario: Ended session
- **WHEN** the session has ended and the reader has two notes
- **THEN** the row shows, and "Copy all" puts both quotes and notes on the clipboard

### Requirement: Notes are kept until sent
Notes SHALL survive a reload of the page in the same tab, and SHALL belong to one session. They SHALL NOT leave the page until they are sent or copied.

#### Scenario: Reload
- **WHEN** the reader reloads the page with three notes
- **THEN** the three notes and their marks are there

### Requirement: Limits on notes
A session SHALL hold at most 50 notes. A quote longer than 1,500 characters SHALL be shortened in the middle in what is sent, with the number of characters left out. A note that would take the added text past 80,000 characters SHALL be refused with the reason.

#### Scenario: Long quote
- **WHEN** a note is on a code block of 9,000 characters
- **THEN** the sent quote has its start and end and says how much was left out
