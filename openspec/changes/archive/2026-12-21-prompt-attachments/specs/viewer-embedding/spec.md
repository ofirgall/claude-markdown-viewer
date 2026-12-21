## ADDED Requirements

### Requirement: Uploads through the host's transport
The mounted conversation SHALL upload attachments through an upload operation of the host-supplied transport that takes a file's bytes unchanged, reports how much has been sent, and can be cancelled. The operation SHALL be optional: when the host's transport does not provide it, the mounted conversation SHALL offer no attaching and SHALL otherwise work as before. It SHALL NOT upload to the daemon's own address.

#### Scenario: Photo through the herdr-mobile host
- **WHEN** the reader attaches a photo in a conversation mounted with a transport that provides the upload operation
- **THEN** the photo's bytes go through that transport with the device's credentials, the chip shows the progress the transport reports, and no request goes to the daemon's own address

#### Scenario: Older host application
- **WHEN** the conversation is mounted with a transport that has no upload operation
- **THEN** the composer shows no attach control, and reading, composing text and answering asks work as before

#### Scenario: Host cannot reach the upload route
- **WHEN** an upload through the transport is answered as not found
- **THEN** the chip shows that attaching is not available, the attach control is withdrawn for that conversation, and text sends still work

### Requirement: Attachments are read through the transport
The mounted conversation SHALL load a prompt's attachments, for thumbnails, the viewer and opening files, through the host-supplied transport as binary data, and SHALL show them inside the element it was mounted in. It SHALL NOT point an image or a link at the daemon.

#### Scenario: Thumbnail in herdr-mobile
- **WHEN** a mounted conversation shows a prompt with an image attachment
- **THEN** the image's bytes are fetched through the transport, and the thumbnail and the full-screen viewer show them inside the host application's screen

#### Scenario: Unmounted with the viewer open
- **WHEN** the host application unmounts the conversation while an image is open full screen or an upload is running
- **THEN** the viewer closes, the upload stops, and no element, listener or held image data remains
