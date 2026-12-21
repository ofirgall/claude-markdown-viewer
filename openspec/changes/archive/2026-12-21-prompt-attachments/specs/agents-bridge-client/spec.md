## MODIFIED Requirements

### Requirement: Page operations are forwarded
The page's draft read, draft write and submit or steer SHALL be forwarded to the bridge as `draft.get`, `draft.put` and `agent.submit` or `agent.steer` for `session:<id>`. A submit or steer with attachments SHALL be forwarded with the text the daemon composed from the page's text and the attachment block. The bridge's result or error code SHALL be passed back to the page: a `conflict` keeps its current text and revision. The page-side checks SHALL run before anything is forwarded.

#### Scenario: Stale write from the page
- **WHEN** the page writes the draft based on a revision the bridge has moved past
- **THEN** the page gets a conflict carrying the bridge's current text and revision, and the draft is unchanged

#### Scenario: Bridge unreachable during a write
- **WHEN** the page writes the draft while the bridge connection is down
- **THEN** the page gets an "unavailable" error and keeps its text

#### Scenario: Submit with attachments
- **WHEN** the page submits "compare these" with two attachment ids of its session
- **THEN** the bridge receives `agent.submit` with "compare these" followed by the attachment block naming both files, and the page gets the bridge's result

#### Scenario: Submit with attachments and no text
- **WHEN** the page submits attachments without a `text` field
- **THEN** the daemon reads the draft first and forwards the draft's text followed by the attachment block, never the block alone in place of a non-empty draft
