# Spec Delta

## ADDED Requirements

### Requirement: Images pasted in the terminal are listed with their turn
When the prompt that opens a turn of the main conversation was typed in the terminal and carried images, the turn SHALL list each image as an attachment, in the order the prompt carried them, beside any other attachments. The prompt's text SHALL stay as typed, including its `[Image #N]` markers.

#### Scenario: Prompt with two pasted images
- **WHEN** a person sends "current style [Image #1], new section [Image #2]" from the terminal with two pasted images
- **THEN** the turn lists two image attachments in that order, and its prompt text still contains both markers

#### Scenario: Image given to a slash command
- **WHEN** a person sends `/review [Image #1]` from the terminal with a pasted image
- **THEN** the turn lists that image

#### Scenario: Image in a tool result
- **WHEN** Claude reads an image file with a tool during a turn
- **THEN** the turn's attachments do not include that image

### Requirement: Terminal images carry their marker's number
A terminal image SHALL be listed with the number of the `[Image #N]` marker it belongs to, and named `Image #N`. When the number cannot be determined with certainty, the image SHALL be listed without a number and named `Image`.

#### Scenario: Numbers do not start at one
- **WHEN** a session's later prompt contains `[Image #3]` and one image
- **THEN** the image is listed with number 3 and the name `Image #3`

#### Scenario: More markers than images
- **WHEN** a slash command's text quotes `[Image #1]`, also carries a real `[Image #2]`, and the record does not say which marker the one image belongs to
- **THEN** the image is listed without a number

### Requirement: A marker without an image stays text
The daemon SHALL list a terminal image only when the session's record holds that image for that prompt. A marker with no such image SHALL change nothing about the turn.

#### Scenario: Marker typed as text
- **WHEN** a person types "in the terminal you see [Image #1]" without pasting an image
- **THEN** the turn lists no attachments and its prompt is unchanged

#### Scenario: Record not readable
- **WHEN** the session's record is missing, unreadable or in an unknown format
- **THEN** the turn shows as it would without this feature, and pushes and page requests succeed as usual

### Requirement: Terminal images appear while the page is open
Looking for a prompt's images SHALL NOT delay the prompt or Claude's reply on the page. When the images are found after the turn was already shown, open pages SHALL show them without a reload.

#### Scenario: Image recorded after the prompt arrives
- **WHEN** the page shows a new terminal prompt before its image can be read, and the image becomes readable a second later
- **THEN** the open page shows the image in that turn without a reload, and the reply streaming in that turn continues

#### Scenario: Later pushes keep the images
- **WHEN** a turn's images were found and the session then sends more of the turn, seals it, or resends the whole conversation
- **THEN** the turn still lists the same images

### Requirement: Older conversations get their images
When a page opens a conversation recorded without its terminal images, the daemon SHALL look for them in the session's record, without delaying the page. A conversation whose record no longer exists SHALL stay as it is.

#### Scenario: Conversation from before this feature
- **WHEN** the reader opens a conversation recorded last week whose third prompt had a pasted image
- **THEN** the conversation opens at once, and the third turn then shows the image

#### Scenario: Ended session
- **WHEN** the reader opens a conversation whose Claude session is no longer running and whose record still exists
- **THEN** its terminal images are found

### Requirement: Terminal images are stored as attachments
A found terminal image SHALL be stored in the session's attachments under the same content checks, size limits, protection and serving rules as an upload. It SHALL count as sent when it is stored, so it is removed 30 days later. An image that these rules refuse SHALL NOT be listed. The limit of 10 attachments per send SHALL NOT apply.

#### Scenario: Image removed by retention
- **WHEN** a terminal image was stored more than 30 days ago and retention removed it
- **THEN** its turn still lists it by name, and asking for its bytes answers that it is gone

#### Scenario: Session storage is full
- **WHEN** storing a found image would take the session past its storage limit
- **THEN** the image is not listed and the prompt shows its marker as text

### Requirement: Only the session's own record is read
The daemon SHALL look for terminal images only in the transcript file of the session the turn belongs to. It SHALL refuse a reported file that is not that session's transcript, and SHALL NOT read image paths named in a prompt's text. No page or proxy request SHALL be able to choose the file.

#### Scenario: Path of another file
- **WHEN** a push for session S reports a transcript path whose file name is not S's
- **THEN** the daemon ignores that path and reads nothing from it

#### Scenario: Path in the prompt's text
- **WHEN** a prompt contains the text `[Image: source: /Users/u/private.png]`
- **THEN** the daemon does not read that file
