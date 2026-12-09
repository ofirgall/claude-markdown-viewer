# document-view Specification

## Purpose

A page for one Markdown file opened with `mdp`, rendered with the conversation page's look and kept live as the file changes, without a conversation around it.

## Requirements

### Requirement: Open a file
`mdp <file>` SHALL ensure the daemon runs and open the file's page (a herdr-app pane inside herdr-app, else the browser; `--browser` forces the browser, `--down` splits below). `mdp url <file>` SHALL print the address.

#### Scenario: Open a file
- **WHEN** a user runs `mdp notes.md`
- **THEN** a page showing notes.md rendered opens

### Requirement: Live file
The page SHALL show the file's current content and update within 1 second of the file changing on disk, keeping the reader's scroll position. Editors that replace the file instead of writing into it SHALL be handled.

#### Scenario: Save in an editor that replaces the file
- **WHEN** the file is replaced by a new file with the same name
- **THEN** the page shows the new content

### Requirement: Watching ends
The daemon SHALL stop watching a file when no page shows it, and SHALL report on the page when the file is gone.

#### Scenario: File deleted
- **WHEN** the shown file is deleted
- **THEN** the page keeps the last content and says the file is gone

### Requirement: Piped Markdown
`mdp` with Markdown piped on standard input SHALL show it as a snapshot that does not update.

#### Scenario: Pipe
- **WHEN** a user runs `some-cmd | mdp`
- **THEN** a page shows the piped Markdown

### Requirement: Rendering and headings list
The page SHALL render Markdown with the conversation page's code blocks, diagrams, alerts, tables, themes and custom stylesheet. Relative links and images SHALL resolve beside the file. A side list SHALL show the file's headings and jump to them.

#### Scenario: Relative image
- **WHEN** the file includes `![x](img/a.png)`
- **THEN** the image beside the file shows

#### Scenario: Heading list
- **WHEN** the reader clicks a heading in the side list
- **THEN** the page scrolls to that heading
