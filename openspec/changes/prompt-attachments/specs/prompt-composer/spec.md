## ADDED Requirements

### Requirement: Attaching files
The composer SHALL offer an attach control that opens the system's file chooser, and SHALL add every chosen file to the next prompt as an attachment. Several files SHALL be addable at once. The control SHALL show only where uploads can be carried: when they cannot, the composer SHALL work as a text composer with no attach control.

#### Scenario: Choose two files
- **WHEN** the reader activates the attach control and chooses a PNG and a PDF
- **THEN** two attachment chips show above the text field, and nothing is sent to Claude

#### Scenario: Uploads not available
- **WHEN** the page is connected in a way that cannot carry uploads
- **THEN** no attach control shows, pasting and dropping files add nothing, and text sends work as before

### Requirement: Paste and drop on the desktop
On the desktop page, pasting a copied image or copied files into the composer SHALL attach them, and dragging files over the page SHALL show a drop target that attaches them on drop. A paste that carries formatted text SHALL paste as text. A drop SHALL never make the browser leave the page.

#### Scenario: Paste a screenshot
- **WHEN** the reader copies a screenshot and presses the paste key in the composer
- **THEN** the screenshot shows as an attachment chip, and the text is unchanged

#### Scenario: Paste from a spreadsheet
- **WHEN** the clipboard holds copied cells as text and as a picture
- **THEN** the text is pasted and nothing is attached

#### Scenario: Drop on the page
- **WHEN** the reader drags a log file from the desktop over the conversation and drops it
- **THEN** a drop target shows during the drag, the file becomes an attachment chip, and the page stays open

#### Scenario: Drop with no composer
- **WHEN** a file is dropped on the page of an ended session
- **THEN** nothing is attached and the browser does not open the file in place of the page

### Requirement: Attachment chips
Each attachment SHALL show as a chip above the text field: an image as a thumbnail, any other file by its name, kind and size. A chip SHALL have a remove control, and removing SHALL cancel an upload in progress. Activating a ready chip SHALL open the attachment as it opens from a sent prompt. The chips SHALL stay on one row that scrolls sideways.

#### Scenario: Remove while uploading
- **WHEN** the reader removes a chip whose upload is half done
- **THEN** the chip goes, the upload stops, and the next send does not carry that file

#### Scenario: Many attachments
- **WHEN** eight images are attached
- **THEN** the chips stay on one row that scrolls sideways, and the text field keeps its place

### Requirement: Upload state on the chip
A chip SHALL show its state: being prepared, uploading with the share already sent, ready, or failed with the reason. A failure that a new try can fix SHALL offer Retry on the chip; any other failure SHALL offer only removal. State changes SHALL be announced to assistive technology.

#### Scenario: Progress
- **WHEN** a 4 MB photo uploads over a slow link
- **THEN** its chip shows how much has been sent, then shows as ready

#### Scenario: Connection lost
- **WHEN** an upload fails because the viewer cannot be reached
- **THEN** the chip shows it failed with a Retry control, and Retry uploads the same file again without choosing it again

#### Scenario: Refused kind
- **WHEN** the daemon refuses a file as an unsupported kind
- **THEN** the chip shows the reason and offers removal, not Retry

### Requirement: Images are prepared before upload
Before an image leaves the device, the page SHALL turn it upright, remove its embedded metadata, including location, and scale it so its long edge is at most 2048 pixels. Animated GIFs SHALL be uploaded unchanged. An image the browser cannot decode SHALL be uploaded as it is, for the daemon to accept or refuse.

#### Scenario: Phone photo
- **WHEN** a 12-megapixel portrait photo taken with location on is attached
- **THEN** the uploaded image is upright, at most 2048 pixels on its long edge, and holds no location data

#### Scenario: HEIC the browser cannot decode
- **WHEN** a HEIC photo is attached in a browser that cannot decode HEIC
- **THEN** the original file is uploaded, and the chip shows the daemon's answer: ready, or the reason it was refused

### Requirement: Limits are shown before uploading
The composer SHALL hold at most 10 attachments. Files past that limit, files over 20 MiB after preparation, folders, and kinds that are plainly unreadable (video, audio, archives) SHALL be refused on the page with a message naming the file and the reason, without uploading them.

#### Scenario: Eleventh file
- **WHEN** the reader chooses 4 files while 8 are attached
- **THEN** 2 are added, and a message says 2 were not added because a prompt takes at most 10

#### Scenario: Video
- **WHEN** the reader chooses a video
- **THEN** it is not uploaded, and a message says videos cannot be attached

### Requirement: Sending with attachments
A send or steer SHALL carry the composer's ready attachments with its text, and SHALL be allowed with attachments and no text. On success the chips SHALL clear with the text. On failure the text and the chips SHALL stay, with the reason shown. A send SHALL NOT go out while an attachment has failed and is still in the composer.

#### Scenario: Photo with a question
- **WHEN** the reader attaches a photo, types a question and presses the send key
- **THEN** one send carries the text and the photo, and the composer's text and chips clear

#### Scenario: Attachment only
- **WHEN** one PDF is attached and the text field is empty
- **THEN** Send is enabled and sends the PDF alone

#### Scenario: Failed attachment
- **WHEN** one of two attachments has failed
- **THEN** Send is disabled and says why, until the failed one is retried successfully or removed

#### Scenario: Send refused
- **WHEN** a send with attachments fails because the agent has a dialog open
- **THEN** the text and the chips stay in the composer and the reason is shown

### Requirement: Send waits for uploads
When the reader sends while attachments are still being prepared or uploaded, the composer SHALL show that the send is waiting, and SHALL send once every attachment is ready. The reader SHALL be able to cancel the waiting send. If an attachment fails meanwhile, the send SHALL be called off, with the text and the chips kept.

#### Scenario: Send pressed early
- **WHEN** the reader presses the send key while a photo is at 40%
- **THEN** the composer shows the send is waiting for the upload, and the prompt is sent with the photo when the upload finishes

#### Scenario: Upload fails while waiting
- **WHEN** the upload fails while a send is waiting
- **THEN** nothing is sent, and the chip shows the failure with the text still in the field

### Requirement: Queued and dropped sends show attachments
A queued send that carries attachments SHALL show their count on its line. When a queued send with attachments is dropped or fails, its attachments SHALL return to the composer as ready chips, without a new upload, if the composer holds no attachments; otherwise the composer's attachments SHALL be left as they are.

#### Scenario: Queued with photos
- **WHEN** a send with text and two photos waits for Claude
- **THEN** the queued line shows the start of the text and that it carries 2 attachments

#### Scenario: Dropped send
- **WHEN** a queued send with one photo is dropped and the composer is empty
- **THEN** the error line names the reason, the text returns to the field and the photo returns as a ready chip

### Requirement: Attachments are the composer's own
Attachments SHALL belong to the composer on this device and SHALL NOT be part of the shared draft: draft syncs, conflicts and their resolution SHALL leave the chips as they are. Ready attachments that were not sent SHALL still be in the composer after the page is reloaded in the same tab or app.

#### Scenario: Take theirs
- **WHEN** a draft conflict shows while two files are attached and the reader takes the other version
- **THEN** the text becomes the other version and both chips stay

#### Scenario: App reloaded after the camera
- **WHEN** the phone reloads the app after the reader returns from the camera with one uploaded photo attached
- **THEN** the photo's chip is in the composer again

### Requirement: Attachments are keyboard-operable
Every attachment action SHALL be reachable by keyboard: the attach control, each chip, its remove and retry controls. Each control SHALL have an accessible name that includes the file's name, and a visible focus mark. Removing a chip by keyboard SHALL move focus to a neighbouring chip, or to the text field when none is left.

#### Scenario: Remove by keyboard
- **WHEN** the reader moves focus to the second of three chips and presses Delete
- **THEN** that attachment is removed and focus is on a neighbouring chip

#### Scenario: Screen reader
- **WHEN** a screen reader user moves to a chip that is uploading
- **THEN** it reads the file's name, kind, size and upload state
