# viewer-embedding Specification

## Purpose
Lets another web application, first herdr-mobile, host the conversation view as a component, fetching only the preview daemon's data through its own connection, never the daemon's pages.

## Requirements

### Requirement: Mountable conversation
The viewer SHALL provide a packaged entry that mounts a session's conversation into an element given by the host application and unmounts it cleanly. It SHALL render the same conversation features as the desktop page. The host application SHALL NOT need to use the viewer's UI framework.

#### Scenario: Mounted in a Preact app
- **WHEN** herdr-mobile mounts the conversation of a session into an element on its conversation screen
- **THEN** the session's turns, Markdown, code, diagrams and tool calls render there, with live updates

#### Scenario: Unmounted
- **WHEN** the host application unmounts the conversation
- **THEN** its event stream, workers and timers stop, and no element or listener remains

### Requirement: Host-supplied transport
The mounted conversation SHALL get every piece of data (index, turns, blobs, files, drafts, asks, event stream and writes) through a transport the host application provides. It SHALL NOT load pages, scripts or styles from the daemon.

#### Scenario: Through the herdr-mobile host
- **WHEN** the conversation is mounted with a transport that sends requests through the herdr-mobile host with the device's credentials
- **THEN** all data loads through that transport, and no request goes to the daemon's own address

#### Scenario: Event stream without EventSource
- **WHEN** the transport delivers the event stream over an authenticated streaming fetch
- **THEN** live updates, reconnects and catch-up after missed events work as on the desktop page

### Requirement: Self-contained assets
The packaged entry SHALL include its own code, styles, Markdown worker and lazily loaded diagram engine, so a host application can serve them from its own origin and cache them for offline start.

#### Scenario: Diagram engine on demand
- **WHEN** the first diagram nears the screen in the mounted conversation
- **THEN** the diagram engine loads from the host application's origin, and not before

### Requirement: Host hooks
The mounted conversation SHALL let the host application add header actions (such as "switch to terminal"), learn about state changes (the current turn, a pending ask, the session's agent ending), and choose the layout (phone or desktop).

#### Scenario: Terminal switch
- **WHEN** herdr-mobile mounts a conversation with a "Terminal" header action
- **THEN** the action shows in the conversation's header, and tapping it calls herdr-mobile's handler

### Requirement: Version compatibility
The mounted conversation SHALL check the daemon's data protocol version. When the versions are incompatible, it SHALL show that the viewer or the app needs an update instead of rendering wrong data.

#### Scenario: Older phone app, newer daemon
- **WHEN** the daemon's data protocol major version is newer than the mounted conversation supports
- **THEN** the conversation shows an "update the app" notice and no turns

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
