# Spec Delta

## Purpose

Lets a reader copy a thing on the screen, such as a command, a path or a paragraph, by typing a short label shown on it instead of selecting it.

## ADDED Requirements

### Requirement: Labels to copy
On the desktop layout, `y` with nothing selected SHALL show a letter label at the start of each thing on screen that can be copied. Typing a label SHALL copy that thing, remove the labels and confirm the copy. The page SHALL NOT scroll or change its layout.

#### Scenario: Copy a command
- **WHEN** the reader presses `y` and types the label on a code block
- **THEN** the block's code is on the clipboard, the block flashes and the labels are gone

#### Scenario: Selected text
- **WHEN** text is selected with the mouse and the reader presses `y`
- **THEN** the selected text is copied and no labels show

#### Scenario: Nothing to label
- **WHEN** nothing on screen can be copied
- **THEN** the page says so and the keys stay the page's

### Requirement: What gets a label
Labels SHALL be put on code blocks, diagrams, inline code, links, paragraphs, headings, list items, table rows, prompts and tool calls, and in the review on file paths and hunks. Only things whose start is in view and not covered by a bar SHALL get one.

#### Scenario: Paragraph with inline code
- **WHEN** a paragraph on screen contains two inline code spans and a link
- **THEN** the paragraph, each span and the link have a label of their own, and no label hides another

#### Scenario: Under the bars
- **WHEN** a paragraph starts behind the stuck prompt or the composer
- **THEN** it gets no label

### Requirement: What a label copies
A label SHALL copy a code block's code, a diagram's source, an inline code span's text, a link's address, a tool call's command or path, a file's path relative to the workspace, a hunk's new lines, and the plain text of anything else.

#### Scenario: Link
- **WHEN** the reader picks the label of a link
- **THEN** its address is copied, not its text

#### Scenario: Tool call
- **WHEN** the reader picks the label of a Bash call
- **THEN** its whole command is copied, also when the page shows it shortened

### Requirement: Typing a label
Labels SHALL be one letter when there are few enough things and two letters otherwise, and no label SHALL be the start of another. After a first letter only the labels that start with it SHALL stay. Backspace SHALL take a letter back.

#### Scenario: Two letters
- **WHEN** 60 things are on screen and the reader types the first letter of a label
- **THEN** only labels with that letter stay, showing the letter still to type

### Requirement: Leaving the labels
`Esc`, a key that is no label, a click or the reader's own scrolling SHALL remove the labels and do nothing else. While labels show they SHALL take every key without a modifier. New output SHALL NOT move a label to another thing.

#### Scenario: Cancel
- **WHEN** labels show and the reader presses `Esc` in the review
- **THEN** the labels go and the review stays open

#### Scenario: Output arrives
- **WHEN** Claude writes while labels show
- **THEN** each label still copies the thing it was put on, or goes away with it

### Requirement: Labels in cursor mode
In cursor mode without a selection, `y` SHALL also show the labels while it waits for a motion or text object. No label SHALL start with a key that can follow `y`, so both ways work.

#### Scenario: Operator
- **WHEN** the reader types `yiw` in cursor mode
- **THEN** the word under the cursor is copied and the labels go at `i`

#### Scenario: Label
- **WHEN** the reader types `y` and a shown label in cursor mode
- **THEN** the labelled thing is copied and the cursor stays where it was

### Requirement: Labels are readable
Labels SHALL be legible in the light and dark themes over text, code and diffs, SHALL NOT rely on colour alone, and SHALL NOT animate when reduced motion is set. Screen readers SHALL be told how many labels show and what was copied.

#### Scenario: Dark theme over a diff
- **WHEN** labels show over added and removed lines in the dark theme
- **THEN** each label's text has a contrast of at least 4.5:1 with its own background
