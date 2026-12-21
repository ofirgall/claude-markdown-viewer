## ADDED Requirements

### Requirement: Prompts show their attachments
A prompt sent with attachments SHALL show them under its text: images as thumbnails, other files as chips with name, kind and size. They SHALL stay visible when a long prompt is collapsed. Thumbnails SHALL load only for turns near the screen and SHALL take the same room before and after loading, so the scroll position does not move.

#### Scenario: Prompt with a screenshot and a log
- **WHEN** a turn's prompt was sent with a screenshot and a log file
- **THEN** the prompt shows the typed text, then the screenshot's thumbnail and a chip naming the log, and no attachment block text

#### Scenario: Thumbnail loads late
- **WHEN** a thumbnail finishes loading while the reader reads a later turn
- **THEN** the content on screen does not move

#### Scenario: Attachment removed by retention
- **WHEN** a prompt's attachment is no longer stored
- **THEN** its place shows the name marked as no longer available, and it cannot be opened

### Requirement: Opening an attachment
Activating an image attachment SHALL open it in a viewer over the page at the size that fits the window, with its name, a way to step through the prompt's other images and a close control. The viewer SHALL trap focus, close with Esc and return focus to the thumbnail, and page keys SHALL NOT act while it is open. A text attachment SHALL open as plain text, never rendered as a page. A PDF SHALL open in the system's or browser's PDF viewer.

#### Scenario: View a screenshot full size
- **WHEN** the reader clicks a prompt's thumbnail, presses the right arrow, then Esc
- **THEN** the image shows large, the prompt's next image shows, the viewer closes, and focus is back on the thumbnail with the scroll position unchanged

#### Scenario: HTML in a text attachment
- **WHEN** the reader opens a text attachment whose content is HTML with a script
- **THEN** the markup shows as text and no script runs

#### Scenario: PDF
- **WHEN** the reader activates a PDF chip
- **THEN** the PDF opens in a PDF viewer outside the conversation, and the conversation stays where it was

### Requirement: Attachment-only prompts are labelled
A prompt that has attachments and no text SHALL be labelled by its attachments wherever a prompt's text stands for the turn: the sticky prompt bar, the turns list and search results. A prompt with text and attachments SHALL keep its text as the label, with a mark that it carries attachments in the turns list.

#### Scenario: PDF sent alone
- **WHEN** a turn's prompt is one PDF with no text
- **THEN** the turns list and the sticky bar show the PDF's name in place of an empty line

### Requirement: Attachment reads are named
A tool call that reads one of its turn's attachments SHALL show the attachment's name in place of its storage path.

#### Scenario: Claude reads the photo
- **WHEN** Claude reads the attached `wiring.jpg` at the start of a turn
- **THEN** the tool call shows as reading `wiring.jpg`, marked as an attachment

### Requirement: Attachments follow theme and motion settings
Attachment chips, thumbnails, the drop target and the viewer SHALL use the page's dark and light themes, and SHALL show without movement when the reader prefers reduced motion: upload progress SHALL then show as a still figure.

#### Scenario: Reduced motion
- **WHEN** the reader's system asks for reduced motion and an upload is running
- **THEN** the chip shows the percentage sent with no spinning or sliding, and the viewer opens and closes without a transition

#### Scenario: Light theme
- **WHEN** the page is in the light theme and a prompt has a white screenshot attached
- **THEN** the thumbnail has a visible edge against the page
