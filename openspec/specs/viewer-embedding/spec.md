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
