# prompt-attachments Specification

## Purpose
Files a person attaches to a prompt from the conversation page or the phone: how they are uploaded, which kinds are accepted, where and how long they are kept, how they reach Claude with the prompt, and how a recorded prompt's attachments are served back for display.

## Requirements

### Requirement: Attachment upload
The daemon SHALL accept one file per upload request for a known session, with the file's bytes as the body and its original name as a parameter. It SHALL answer with an attachment id, the sanitized name, the kind (image, pdf or text), the media type and the size. An upload SHALL NOT send anything to Claude by itself.

#### Scenario: Screenshot uploaded
- **WHEN** the page uploads a PNG screenshot named `Screen Shot.png` for session S
- **THEN** the daemon answers with an id, kind image, media type `image/png` and its size, and nothing is sent to Claude

#### Scenario: Unknown session
- **WHEN** an upload names a session id the daemon does not know
- **THEN** the daemon refuses it and stores nothing

### Requirement: Kinds are identified by content
The daemon SHALL decide a file's kind from its bytes, not its name or declared type. It SHALL accept PNG, JPEG, GIF and WebP images, PDF documents, and text that is valid UTF-8 without NUL bytes. It SHALL refuse every other file, including archives, executables and SVG as an image, with an error naming the reason.

#### Scenario: Log file with no extension
- **WHEN** a UTF-8 log file named `server` is uploaded
- **THEN** it is accepted as text

#### Scenario: Executable renamed
- **WHEN** a Mach-O binary named `photo.jpg` is uploaded
- **THEN** the daemon refuses it as an unsupported kind and stores nothing

#### Scenario: SVG
- **WHEN** an SVG file is uploaded
- **THEN** it is accepted as text, never as an image, and is never served for a browser to render

### Requirement: HEIC fallback
When an uploaded image is HEIC or HEIF, the daemon SHALL convert it to JPEG before storing it, where the machine offers a converter. Where none is available, it SHALL refuse the file with a reason saying the format is not supported.

#### Scenario: HEIC photo the page could not decode
- **WHEN** a HEIC photo reaches the daemon on a Mac
- **THEN** it is stored and answered as a JPEG image

### Requirement: Size and count limits
The daemon SHALL refuse a file larger than 20 MiB, and an upload that would take a session's stored attachments past 200 MiB. A send SHALL carry at most 10 attachments. A refused upload SHALL be reported with its limit, and SHALL leave nothing stored.

#### Scenario: Oversized PDF
- **WHEN** a 35 MiB PDF is uploaded
- **THEN** the daemon refuses it as too large, naming the 20 MiB limit, and stores nothing

#### Scenario: Too many attachments
- **WHEN** a submit carries 11 attachment ids
- **THEN** the daemon refuses the submit and nothing is sent to Claude

### Requirement: Stored per session, outside the workspace
Attachments SHALL be stored in the session's own directory in the daemon's data, readable only by the user, never in the session's workspace. A file uploaded twice to the same session SHALL be stored once and answer the same id.

#### Scenario: Same screenshot twice
- **WHEN** the same image is uploaded twice to session S
- **THEN** both uploads answer the same id and one copy is stored

#### Scenario: Workspace untouched
- **WHEN** a file is attached to a prompt in a session whose workspace is a git repository
- **THEN** no file is created in the workspace and `git status` there is unchanged

### Requirement: Retention
The daemon SHALL remove an attachment that was never sent after 24 hours, and a sent attachment 30 days after its last send. When all stored attachments exceed 2 GiB, it SHALL remove the oldest sent ones first until under the limit. Removal SHALL NOT change any recorded prompt.

#### Scenario: Attached, then abandoned
- **WHEN** a file is uploaded and no send carries it for 24 hours
- **THEN** the daemon deletes it

#### Scenario: Old attachment viewed
- **WHEN** the page asks for an attachment that retention removed
- **THEN** the daemon answers that it is gone, and the turn still shows the attachment's name

### Requirement: Attachments are delivered with the prompt
A submit or steer carrying attachment ids SHALL send Claude the prompt text followed by one fixed block that lists each attachment's name, kind, size and absolute path, and asks Claude to read them. Ids not uploaded to that session SHALL fail the send, and nothing SHALL be sent. A send with attachments and no text SHALL be allowed.

#### Scenario: Photo with a question
- **WHEN** the reader sends "what's wrong with this wiring?" with one photo attached
- **THEN** Claude receives the question and a block naming the photo's path, reads the photo, and answers about it

#### Scenario: Attachment only
- **WHEN** the reader sends a PDF with no text
- **THEN** the prompt is sent with the block alone

#### Scenario: Foreign id
- **WHEN** a submit for session S carries an id uploaded to session T
- **THEN** the daemon refuses it as unknown and nothing is sent

#### Scenario: Command with attachments
- **WHEN** a submit carries attachments and its text, after leading spaces, starts with `/`
- **THEN** the daemon refuses it as a command with attachments and nothing is sent

### Requirement: Recorded prompts show their attachments
When a recorded prompt ends with the daemon's attachment block, and every path in it is inside that session's attachment directory, the turn's prompt SHALL exclude the block, and the turn SHALL list the attachments by id, name, kind, media type and size. Any other text SHALL stay in the prompt as written.

#### Scenario: Turn with a screenshot
- **WHEN** a session's transcript holds a prompt sent with one screenshot
- **THEN** the turn's prompt is the typed text alone, and the turn lists the screenshot

#### Scenario: Look-alike text
- **WHEN** a person types a block that looks like the attachment block but names a path outside the session's attachment directory
- **THEN** the prompt keeps the text as typed and the turn lists no attachments

### Requirement: Queued sends keep their attachments
A queued send SHALL report how many attachments it carries, with a preview made from its text alone. When a queued send is dropped or fails, the ended send SHALL carry its text without the block and its attachments, so they can be put back in the composer.

#### Scenario: Dropped send with a photo
- **WHEN** a send with text and one photo is queued and its session ends before it enters
- **THEN** the ended send carries the typed text and the photo's attachment, and no attachment block text

### Requirement: Attachments are served safely
The daemon SHALL serve a session's stored attachment by id to a reader with the session's read access. Images SHALL be served with their media type; every other kind SHALL be served as a download or plain text, never as a document the browser renders. Responses SHALL forbid content-type sniffing and script execution.

#### Scenario: Thumbnail in a turn
- **WHEN** the page asks for a recorded prompt's image attachment
- **THEN** the daemon serves it as that image type with content-type sniffing disabled

#### Scenario: HTML disguised as text
- **WHEN** the page asks for a text attachment whose content is HTML
- **THEN** it is served as plain text or a download, and no script in it runs

### Requirement: Uploads are protected
Uploads SHALL require the same protection as the page's other writes: the session cookie, the custom request header and a matching Origin, or the daemon's token in a request header with no Origin for a local proxy. A request failing these checks SHALL store nothing. The daemon SHALL never take a storage path from the request.

#### Scenario: Cross-site upload
- **WHEN** another site's page posts a file to the upload route from the reader's browser
- **THEN** the daemon rejects it and stores nothing

#### Scenario: Name with path segments
- **WHEN** a file is uploaded with the name `../../.ssh/authorized_keys`
- **THEN** it is stored under its id in the session's attachment directory, and the sanitized name keeps no path segments

### Requirement: Attachments through the herdr-mobile host
The upload and attachment-read routes SHALL be usable through the herdr-mobile host's proxy, with the daemon's token added by the host, as the other write and read routes are. A repeated upload with the same request id SHALL answer as the first.

#### Scenario: Photo from the phone's camera
- **WHEN** the reader takes a photo in the phone's composer and sends it
- **THEN** the photo is uploaded through the host, and Claude receives it with the prompt
