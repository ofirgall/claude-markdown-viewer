# Design

## Context

See proposal.md for the motivation. How things work today:

- The mod pushes `$.session.messages()` to the daemon. A `SessionMessage` holds the prompt's joined text and no images, so the daemon never learns of them.
- Turns are built in `turns.ts` `buildTurn` from messages alone. A sealed turn is written once as `t/<n>.<rev>.json` and served as immutable for its rev. `rev` is the session seq at which the turn last changed.
- `applyIngest` keeps a turn when the hash of its content is unchanged, and rebuilds everything on a push from 0.
- The page shows `Turn.attachments` (tiles, viewer, `GET attachments/<id>`). A `turn` event makes it refetch a turn, live or sealed. A `live` event carries items only.

What Claude Code 2.1.358 writes to `<config>/projects/<dir>/<session id>.jsonl`, checked on 109 local session files:

| Case | Rows |
|---|---|
| Typed prompt | One `user` row: text blocks and `image` blocks (base64), `imagePasteIds: [1, 2]` in the order of the image blocks |
| Slash command | A `user` row with string content (`<command-name>…`), no images. Then an `isMeta` row with the same `promptId` holding the image blocks, without `imagePasteIds` |
| Marker typed as text | A `user` row with the marker, no image blocks, no `imagePasteIds` |
| Source note | An `isMeta` row `[Image: source: <path>]`; the path is often under `/private/tmp` |

Paste numbers go on through a session (1, 3, 4 were seen). Images were 7 to 360 KiB, at most 2000 px on a side. Scanning a 59 MiB file for the relevant lines took 0.03 s with the file cached.

A prompt sent while Claude works, and taken in the middle of its turn, is an `attachment` row of type `queued_command` (with its images and `imagePasteIds`). The engine does not list it in `$.session.messages()`, so the page shows neither its text nor a turn for it, before and after this change.

## Goals / Non-Goals

**Goals:**
- Ingest stays pure and synchronous; finding images never blocks a push or a page request.
- Images survive every way a turn is rebuilt: growth, sealing, a push from 0, a daemon restart.
- One serving path, one viewer and one retention rule for all prompt images.

**Non-Goals:**
- Following the transcript file as a source for anything else.
- Reconstructing Claude Code's branch history from `parentUuid`.
- Showing prompts taken in the middle of a turn: they have no turn on the page, so their images have no place either.

## Decisions

### D1. Read images from the transcript file, in the daemon

The file holds the exact bytes for new and old prompts. The daemon has file access, a queue per session and the attachment store.

Alternatives:
- `prompt.submit` with `$.prompt.media({ id })` in the mod: a documented API, but only during a submission. It misses all earlier prompts, sees prompts before they are accepted, and moves up to 4 MiB a call through the mod.
- The `[Image: source: …]` paths: temporary files, some already gone, and text a person could type. Never read.

### D2. Where the file is

The mod already finds the file for the session's title. It sends the path as `IngestBody.transcript` when it is new or changed, under the same rule as `meta` (`Acked` remembers what was sent). The mod's cached path is currently never reset on `session.load`, and a `null` found before the file exists is kept: both are fixed, so the path always belongs to the current session.

The daemon accepts a path only when it is absolute, its base name is exactly `<session id>.jsonl`, and its real path is a regular file with that same base name. It keeps it in `SessionState.transcript`. For sessions whose mod never sent one, it looks for `<config>/projects/*/<session id>.jsonl`, with `<config>` from `CLAUDE_CONFIG_DIR` or `~/.claude`. The projects root is an option of the routes that only `main.ts` sets (or `MDP_PROJECTS_DIR`), so tests never read the real one. No HTTP route takes a path.

### D3. The reader: `src/daemon/transcript-images.ts`

A module with no HTTP and no store. It streams the file line by line and `JSON.parse`s only lines that can matter: those containing `"type":"user"` and not a tool result. It keeps, per main-conversation prompt row (`isSidechain` false, not `isMeta`, text non-empty after `clean`):

- `text`: the row's text blocks joined as `SessionMessage.text` is, then `clean`ed
- its images as references (row's byte offset and block index), not bytes, so a long session does not hold them all in memory
- `settled`: whether a row follows that is neither this prompt's companion nor metadata

An `isMeta` row with the same `promptId` adds its image blocks to the prompt before it, only while no reply has followed and never when it carries `sourceToolUseID`, so an image a tool produced later cannot attach to the prompt. `clean` is the function `turns.ts` uses, so both sides compare the same text.

**Numbers.** With `imagePasteIds` of the same length as the image blocks, the i-th image gets the i-th number. Without it, the distinct markers in the text, in order, are used only when there are as many of them as images. Otherwise the images get no number.

Any unexpected shape skips the row. An unreadable file gives an empty result and one log line, without the path's content or the prompt.

### D4. Matching rows to turns

By equal cleaned text. When several prompts have the same text, rows and turns are paired from the end: compaction drops old turns, and a rewound attempt comes before the one that replaced it. A text with fewer rows than turns is not paired at all: the newest row is probably not written yet, and pairing from the end would give its turn an older image. The stored index line (`prompt`, at most 400 characters) is a cheap first filter; the full `Turn.prompt` decides.

`SessionMessage.uuid` would be exact, but the engine gives it only on reads that name `last`, `after` or `name`, and turns already stored do not have it.

### D5. Images live on the turn's record

`TurnRecord` gains `images?: { key: string; list: Attachment[] }`, where `key` is the hash of the prompt text. It is persisted in `state.json` with the record.

- `record.hash` stays the hash of the content built from messages, so pushes compare as they do today.
- After `buildTurn`, `applyIngest` appends the old record's `images.list` to the turn when `key` matches the new prompt. This covers growth, sealing and a push from 0. When the prompt differs, the images are dropped and looked up again.
- `IndexTurn.attachments` counts both kinds.

A new store method `setImages(id, updates)` runs in the session's queue. It re-checks each turn's prompt key, bumps `seq` once, gives each changed turn that `rev`, and persists: a sealed turn to a new file, the live turn to `live.json`. A new rev is required because browsers cache a sealed turn's rev as immutable.

The next push from the mod carries the old `base` and gets a `409` resync, which the protocol handles by a push from 0; that costs a full resend per found image. To avoid it, `SessionState` gains `pushSeq`, the seq last acknowledged to the mod. `base` is compared with `pushSeq`, and a no-change push still answers the current `seq`. States stored without `pushSeq` use `seq`.

Alternative: a separate file merged when a turn is served. Rejected: it breaks the immutable cache and needs merging in every reader (search, words, changes, index).

### D6. When to look

- **After a push**: for turns that changed in it, whose prompt contains `[Image #<digits>]` and whose record has no images. Tried at once, then after 250 ms, 1 s, 3 s and 10 s. It stops when images are found or the row is `settled` without any. A push that seals the turn gives it one more try.
- **When a page opens a session** (`GET index`): once per session and daemon run, in the background, for all turns without images. One pass over the file serves all turns. It covers old conversations and lookups lost to a restart.

At most one read per session at a time, and two across sessions. Requests that arrive during a read are merged into the next one. That a turn has no images is remembered in memory by turn and prompt key, so a marker typed as text is not searched again on every push. Found images are on the record.

### D7. Storing

Each image is decoded and passed to `Attachments.put` with the name `Image #N.png` (the extension from its bytes), which sniffs, limits, hashes and removes duplicates. `markSent` follows, so the 30-day rule applies from then. A refusal leaves that image out and logs its reason. Once a record has images they are never looked up again, so an image that retention removed shows "No longer available" and is not stored a second time. The exception is a turn whose number moves (compaction): its images are looked up again, which can bring a removed one back while the transcript still holds it.

`Attachment` gains `mark?: number`. The listed `name` is `Image #N`, or `Image` with no number; the file name in the manifest is only used for storage. Two markers can point at the same bytes, so page code identifies a prompt's image by its position, not by its id alone.

### D8. Telling pages

After `setImages`, the daemon emits `index` (the count) and one `turn` event per changed turn, for the live turn too. The page refetches a live turn on `turn` already, and a `live` event that races ahead wins by its rev. Because such an event carries no attachments, the page refetches the turn once more when the index entry's `attachments` count differs from the loaded turn's.

### D9. Chips

`[Image #1]` survives Markdown as text (there is no link definition for it). After `Md` settles, and again when the attachments change, a function walks the text nodes of `.prompt-text`, skips `code`, `pre` and links, and wraps each marker with a listed `mark` in `<span class="img-chip" role="button" tabindex="0" aria-label="Image 1, open">`. It is idempotent and unwraps chips whose image is gone.

- A `span`, not a `button`: cursor mode, notes and quick copy leave form controls out of the text, and the chip's text must stay part of the prompt.
- The marker's characters stay unchanged inside the chip, so copying, search highlights and note anchors see the same text. The style adds a background and an inset ring, which take no room, so lines break and the four-line collapse measures as for plain text. Search joins the text on both sides of a chip, and `Enter` in cursor mode opens it.
- Not a `marked` extension: the renderer runs in a worker, caches by text and does not know the attachments.

Only the main conversation's `UserPrompt` passes attachments; agents' prompts are untouched.

### D10. The preview

One `ImagePreview` component per mounted conversation, inside the mount element (the embed's rule), positioned `fixed`, `pointer-events: none`, below the viewer's layer. Chips and image tiles call `showPreview(el, attachment)` and `hidePreview()`.

- Opens after 150 ms of rest; on `:focus-visible` as soon as the element stands still (focus scrolls it into view, which would close the preview again). A pointer that moves from one image to another within 300 ms switches at once.
- Listens to pointer events and ignores `pointerType: 'touch'`; never shows in the phone layout.
- At most 480 by 360 px, and the window less a 12 px margin; never larger than the image. Above or below the element, whichever side has room, then moved sideways to fit.
- Bytes come from `media.ts` `getMedia`, shared with the tiles, so a hover normally makes no request. While loading, a skeleton of the final size limit shows; a missing image shows its name and "No longer available".
- Esc closes the preview before any other Esc action on the page. A scroll that moves the image's chip or tile, opening the viewer and unmounting close it too. Closing the viewer returns the focus without opening the preview again. With reduced motion there is no fade.

The tile of an image that is gone keeps its tooltip and gets no preview; its chip shows the note. The matching tile gets the class `marked` while its chip is hovered or focused. The preview is `aria-hidden`: the chip's label already names the image and its action.

### D11. Protocol

`PROTOCOL` goes to 1.6. Nothing checks the minor for this: a page shows chips when attachments carry `mark`. An older page with a new daemon shows the thumbnails only; a new page with an older daemon shows plain text.

## Risks / Trade-offs

- [The transcript format is undocumented and may change] → Every shape is checked, and anything unknown falls back to today's plain text. Fixture tests hold rows in the format recorded above, so a change shows as a clear difference.
- [`pushSeq` changes the push protocol's bookkeeping, where a mistake loses or repeats messages] → The mod's side does not change. Tests cover a push after `setImages`, a duplicate push, a stale `base`, and a restart between the two.
- [Two prompts with the same text, one rewound, could swap images] → Pairing from the end is right for the usual rewind and compaction. Text with `[Image #N]` rarely repeats, because numbers go on through a session.
- [Copies use disk beside the transcript] → Images are small, stored once per session, and under the existing 200 MiB, 2 GiB and 30-day limits.
- [Images from long ago count as sent on the day the conversation is opened] → Accepted: they are kept 30 days from when they became useful.
- [Reading a very large transcript on open] → One streamed pass in the background, one per session per daemon run.
- [Each image shows twice in a prompt] → Chosen by the user; the marked thumbnail ties the two together.

## Migration Plan

No data migration: `images`, `pushSeq` and `transcript` are optional, and older sessions are filled in when opened. The plugin update restarts the daemon as usual. Rolling back is safe: an older daemon ignores the added state fields, and turns already revised keep their attachments in the stored file, which older pages show as thumbnails. A later full resend under the old daemon rebuilds them without images.
