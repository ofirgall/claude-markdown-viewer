## ADDED Requirements

### Requirement: Attaching on the phone
In the phone layout, the attach control SHALL sit in the composer bar beside the text field, in both its collapsed and its expanded state, with a touch target of at least 44 pixels. Tapping it SHALL open the system's chooser, which offers taking a photo, the photo library and files. Choosing SHALL NOT need the keyboard to be open.

#### Scenario: Take a photo
- **WHEN** the reader taps the attach control, chooses to take a photo, and accepts it
- **THEN** the photo shows as a chip in the composer bar and uploads

#### Scenario: Several from the library
- **WHEN** the reader picks three photos from the photo library
- **THEN** three chips show and upload

#### Scenario: Collapsed bar
- **WHEN** the composer is not focused and holds no attachments on a 375×812 screen
- **THEN** the bar is one row holding the attach control and the one-line text field

### Requirement: Attachments keep the bar a bar
In the phone layout, attachments SHALL add one row of chips to the composer bar, scrolling sideways, never wrapping, and the bar SHALL stay at the bottom, above the keyboard when it is open. While the composer holds attachments, Send SHALL show whether or not the text field is focused. With the keyboard open, the conversation SHALL keep at least a third of the visible viewport.

#### Scenario: Ten photos with the keyboard open
- **WHEN** ten photos are attached and the keyboard is open on a 375×812 screen
- **THEN** the chips are one row that scrolls sideways, the bar sits above the keyboard, and at least a third of the visible viewport still shows the conversation

#### Scenario: Send without the keyboard
- **WHEN** the reader attaches a photo from the collapsed bar and types nothing
- **THEN** Send shows in the bar and sends the photo, without the keyboard opening

#### Scenario: Long text with attachments
- **WHEN** the reader types many lines while attachments are present
- **THEN** the text field stops growing earlier and scrolls, so the bar still leaves the conversation its third

### Requirement: Full-screen image viewer on the phone
In the phone layout, tapping an image attachment, in a prompt or in the composer, SHALL open it full screen. There, pinch and double-tap SHALL zoom, a drag SHALL pan a zoomed image, a sideways swipe SHALL step through the prompt's images, and a downward swipe or the close button SHALL return to the conversation at the same place. Turn swipes SHALL NOT act while the viewer is open.

#### Scenario: Zoom and dismiss
- **WHEN** the reader taps a thumbnail, pinches to zoom into a detail, double-taps to fit, then swipes down
- **THEN** the image zooms, fits again, and the viewer closes with the conversation at the same scroll position

#### Scenario: Swipe between images
- **WHEN** a prompt has three images and the reader swipes left in the viewer
- **THEN** the next image shows, and the conversation behind does not change turn

#### Scenario: Swipe down while zoomed
- **WHEN** the image is zoomed in and the reader drags down
- **THEN** the image pans and the viewer stays open

### Requirement: Files open from the phone
In the phone layout, tapping a text attachment SHALL open it as a full-screen sheet of plain text with a close control. Tapping a PDF SHALL hand it to the system's viewer or share sheet, and closing that SHALL return to the conversation at the same place.

#### Scenario: Open a log
- **WHEN** the reader taps a log file's chip in a prompt
- **THEN** the log's text shows full screen, and Close returns to the same place in the conversation
