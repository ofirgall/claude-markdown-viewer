# Design

## Context

See proposal.md for the motivation. Today a send goes: page `POST /api/s/<sid>/submit {mode, text}` → daemon `routes.ts` guard (cookie + `X-MDP` + Origin, or Bearer for the herdr-mobile proxy) → `bridge-backend.ts` `agent.submit`/`agent.steer` for `session:<id>` → agents-bridge → the mod's plugin client (`hooks/bridge-client.ts`) → `$.prompt.submit({ text })` (steer: `wait: false`). Detached submits are tracked by `hooks/queue-client.ts`, which reports to the daemon's `POST /queue` on the ingest socket (`src/daemon/queue.ts`). The transcript comes back as `SessionMessage`s whose `text` is the text blocks joined; `turns.ts` `clean()` produces `Turn.prompt`.

Constraints from the Claude Code 2.1.352 mod API (`plugin-authoring/types/claude-code.d.ts`):

- `PromptSubmitArgs` = `PromptSubmitInput` minus `origin | turnId | wait | context | command | isMeta`, plus `asUser`, `wait`, `consent`. It keeps `attachments?: readonly PromptSubmitAttachment[]`, but a `PromptSubmitAttachment` is only `{ type, mediaType?, filename?, id? }`: no bytes, and `id` is "opaque, and the engine's to set, as the whole list is". A plugin therefore cannot hand image bytes to `$.prompt.submit`.
- `$.prompt.media({ id })` only reads items of a submission already in flight; it cannot add one.
- `asUser` docs: "`@file` mentions and pasted images are not expanded for a plugin's prompt, `asUser` or not." So an `@path` reference does not attach anything; it is plain text.
- `context` (added by a `prompt.submit` hook) is strings only, and the user never sees it, so it is not in the transcript text we display.
- `SessionMessage` exposes only joined text: even if images entered the conversation, the viewer could not see them.
- `tool.check` (`ToolCheckInput { tool, input, ceiling?, ... }` → `ToolCheckResult { decision: 'allow' | 'ask' | 'deny', reason? }`) lets a hook allow a call, e.g. `on("tool.check", { tool: "Read" }, () => ({ decision: "allow" }))`.

The Read tool reads PNG/JPEG/GIF/WebP as images (resized by the engine), PDFs by page (`pdf_reference` for long ones), and text files.

The herdr-mobile host proxy (`herdr-app/mobile-web/host/src/mdp/proxy.ts`) allow-lists `GET index|events|draft|file|search|t/..|blob/..` and `POST draft|submit|asks/<id>/answer`, and forwards writes as re-serialized JSON parsed by the host's router with a 64 KiB body limit (`host/src/http.ts` `bodyLimit`).

## Goals / Non-Goals

**Goals:**
- Claude sees an attached image as an image and a PDF/text as its content, from both the desktop page and the phone, for submit, steer and queued sends.
- No agents-bridge protocol change; the mod's submit path unchanged.
- Nothing written into the user's workspace; bounded disk use.
- The conversation can show what was attached, from the transcript alone, after a daemon restart.

**Non-Goals:**
- Resumable or chunked uploads (files are ≤ 20 MiB, typically ≤ 2 MiB after page processing).
- Attachments synced across devices before sending (attachments are the composer's local state until sent; the bridge's draft stays text-only).
- Audio, video, Office documents, archives. Image editing/cropping.
- Showing attachments of prompts typed in the terminal (pasted images there are not in `SessionMessage.text`).

## Decisions

### D1. Deliver attachments as file paths in the prompt text; Claude reads them with Read

The daemon composes the prompt text as the typed text plus a fixed trailing block:

```
<typed text>

<mdp-attachments>
The user attached these files to this message. Read each one with the Read tool before answering.
- "wiring.jpg" (image/jpeg, 1.2 MB): /Users/u/.claude/markdown-preview/sessions/<sid>/attachments/<hash>.jpg
- "server.log" (text/plain, 84 KB): /Users/u/.claude/markdown-preview/sessions/<sid>/attachments/<hash>.txt
</mdp-attachments>
```

Names are quoted with quotes/newlines/control characters replaced, so a filename cannot close the block or inject lines. The block is the same for submit and steer.

Why: the engine API offers no way for a plugin to submit image bytes (see Context: `PromptSubmitAttachment` has no bytes and its ids are the engine's; `@` mentions are not expanded for plugin prompts). Read is the engine's own, well-supported path for images, PDFs and text, with the engine's own resizing and page handling, and it works the same from any surface. The text survives resume, compaction summaries and the transcript, which is what the viewer reads.

Alternatives considered:
- `$.prompt.submit({ attachments })`: not possible (no bytes; ids engine-owned).
- Register a mod tool (`$.tool.register`) whose `tool.run` result returns base64 `image` content blocks (allowed: "up to 100 text and base64 image blocks"): works for images but duplicates Read, needs its own PDF/text handling, adds a tool to every session's tool list, and still needs a path or id in the prompt. Kept as a fallback if Read turns out to be unsuitable.
- `@path` mention: not expanded for plugin prompts.
- `context` via a `prompt.submit` hook: strings only, invisible in the transcript.

Trade-off: Claude spends one Read call per attachment (visible as tool calls in the turn), and the model could in principle skip reading; the block's instruction makes that unlikely.

### D2. The mod allows Read of its own session's attachments (`tool.check`)

`hooks/register.tsx` adds `on('tool.check', { tool: 'Read' }, ...)`: when `input.file_path`, resolved with the engine's file APIs to a real path (no symlinks, no `..`), lies inside `<data>/sessions/<own sessionId>/attachments/`, and `ceiling` is not `deny`, answer `{ decision: 'allow', reason: 'markdown-preview attachment' }`; otherwise `next(e)`. The attachment root is derived the same way the daemon derives it (`~/.claude/markdown-preview/sessions`, or the daemon's reported data dir if it is configured elsewhere — the daemon's `/health` gains `sessionsRoot` so the mod never guesses). Only the session's own directory is allowed. The existing asks `tool.check` hook is untouched; since the allow answers before a dialog would open, no ask is published.

Why: attachments live outside the workspace (D3), so in default mode Read would raise a permission dialog for every attachment, which on the phone means an extra ask round-trip. Alternative: put the directory in `permissions.additionalDirectories` via a permission update — persists beyond the session and widens to the whole directory tree; rejected.

### D3. Storage: per-session directory in the daemon's data, content-addressed

`~/.claude/markdown-preview/sessions/<sid>/attachments/` (beside the session store's `state.json`), directory mode 0700, files 0600. File name: first 32 hex chars of SHA-256 of the stored bytes + extension from the sniffed kind (`.png .jpg .gif .webp .pdf .txt`). A `manifest.json` per session records `{ id, name, kind, mediaType, size, uploadedAt, lastSentAt? }`; it is rewritten atomically (temp + rename) under the session's existing per-session chain. The attachment id is the hash; it is meaningful only inside its session (submit looks it up in that session's manifest).

Why not the workspace (e.g. `.claude/attachments/`): pollutes `git status`, risks committing photos, needs gitignore edits, and differs per workspace; the Read permission problem is solved by D2 instead. Why per session: confinement (a session's Claude may read only its own files), and cleanup follows the session.

Dedupe: an upload whose hash already exists answers the existing id and updates nothing but `uploadedAt` (so an abandoned re-upload is not swept early).

### D4. Upload API: one raw body per file

- `POST /api/s/<sid>/attachments?name=<urlencoded original name>` with the bytes as the body (`Content-Type` advisory only). Answer `201 { id, name, kind, mediaType, size, width?, height? }` (width/height for images, read from the header bytes).
- `GET /api/s/<sid>/attachments/<id>` serves the stored file (D7).
- `DELETE` is not offered: removing a chip in the composer only drops the id; unsent files are swept (D6).
- `POST /api/s/<sid>/submit { mode, text?, attachments?: string[] }`.

The daemon streams the body to a temp file in the session's attachment directory while hashing and counting, aborts at 20 MiB + 1 byte (`413 too_large`), sniffs the first bytes, then renames into place (or discards if the hash exists). Errors: `400 bad_request`, `404` unknown session, `413 too_large` / `quota`, `415 unsupported` (with `reason`).

Why raw over multipart: one file per request keeps parsing trivial (no multipart parser dependency, no boundary handling), lets the page upload in parallel with per-file progress (XHR/fetch upload), and lets the herdr-mobile proxy pipe it without parsing. Resumable uploads are unnecessary at these sizes on a LAN/tailnet.

### D5. Kinds, sniffing and image processing

Daemon sniffing (magic bytes, never the name or declared type): PNG `89 50 4E 47`, JPEG `FF D8 FF`, GIF `GIF8`, WebP `RIFF....WEBP`, PDF `%PDF-`, HEIC/HEIF (`ftyp` with `heic|heix|hevc|mif1|msf1`), else text if the whole file is valid UTF-8 with no NUL (UTF-8 BOM allowed), else `415`. SVG is text by this rule and never served as `image/svg+xml`. Executables, archives, Office files fail as binary.

Image processing is the page's job (UI planner details): decode with `createImageBitmap`/`<img>` (iOS Safari decodes HEIC; the iOS file picker also usually hands over JPEG), honour EXIF orientation, re-encode to JPEG q≈0.85 (PNG when the source is PNG with alpha or a small screenshot), long edge ≤ 2048 px (Claude downsizes past ~1568 px anyway), which also strips EXIF/GPS. Animated GIFs are sent as-is; every other still image is re-encoded, also one already within bounds, so its metadata is removed (UI U4). Why the page: phone photos are 3–12 MB; shrinking before upload saves the slow phone uplink and the host proxy, and the browser already has the decoders; the daemon then needs no image library.

Daemon fallback for HEIC only (a browser that cannot decode it, e.g. desktop Chrome): on macOS run `/usr/bin/sips -s format jpeg <tmp> --out <tmp2>` with a fixed argv (no shell) and a 20 s timeout, then re-sniff; without `sips`, `415 unsupported` "HEIC is not supported here". The daemon does not resize other images (the engine's Read resizes them for the model).

Limits: 20 MiB per file; 200 MiB stored per session; 10 attachments per send; 2 GiB across sessions (D6). 20 MiB covers PDFs and long logs; text larger than Read's window is still read in part, which is Claude's normal behaviour.

### D6. Retention

A sweep runs at daemon start and every 6 hours: delete manifest entries (and files) never sent and uploaded > 24 h ago; sent entries whose `lastSentAt` > 30 days; then, while the total over all sessions exceeds 2 GiB, the oldest-sent first. Files not in any manifest (crash leftovers, temp files > 1 h) are deleted. The daemon's idle exit is unaffected (the sweep never keeps it alive). Recorded prompts are never rewritten; a gone attachment is a `404` that the page shows as unavailable, keeping the name from the turn.

### D7. Serving attachments

Read access as the other session data routes (cookie or `?k=` token on the desktop page, Bearer via the proxy). Headers: `X-Content-Type-Options: nosniff`, `Content-Security-Policy: default-src 'none'; sandbox`, `Cache-Control: private, max-age=31536000, immutable` (content-addressed). Images: their sniffed type, `Content-Disposition: inline`. PDF and text: `Content-Disposition: attachment; filename*=` with the sanitized name; text as `text/plain; charset=utf-8`. Never HTML or SVG media types.

### D8. Submit composes; the bridge is unchanged

`routes.ts` submit: validate `attachments` (array of ≤ 10 ids matching `/^[0-9a-f]{32}$/`, each in this session's manifest and on disk), resolve the text (`text` if given, else `bridge.draftGet` text), compose (D1), set `lastSentAt`, and call `bridge.submit|steer(id, composed)` with explicit text. Text-only submits are byte-for-byte as today. agents-bridge carries text up to its 4 MiB line limit; the block adds well under 2 KB. The bridge's history keeps the composed text — acceptable, it is what was sent.

### D9. Recognizing the block in recorded prompts (turn model)

A shared parser (`src/shared/attachment-block.ts`, used by daemon and tests) matches a trailing `<mdp-attachments>…</mdp-attachments>` at the end of the cleaned prompt, parses each `- "name" (type, size): path` line, and accepts the block only when every path is `<sessionsRoot>/<this sid>/attachments/<32 hex>.<ext>`. Then `Turn.prompt` is the text before the block and `Turn.attachments: { id, name, kind, mediaType, size }[]` is added (absent when none). `buildTurn` changes, so the turn hash changes only for prompts with attachments. Search over prompts uses the stripped text plus attachment names. The data protocol (`src/shared/ask-protocol.ts` `PROTOCOL`) gets a minor bump: additive fields.

The page shows attachments from `Turn.attachments` and fetches images by `GET attachments/<id>`; it never parses prompt text itself.

### D10. Queued sends

The mod's queue client is unchanged (it reports the composed text it submitted). `queue.ts` runs the D9 parser on the reported text: `preview` is made from the typed text alone; `QueuedSend` gains `attachments?: number`; `QueueEnded` for `dropped`/`failed` carries `text` without the block and `attachments: { id, name, kind, mediaType, size }[]`, so the page can restore both into the composer (ids still valid: they were sent, so retention keeps them 30 days).

### D11. herdr-app changes (cross-repo)

- `mobile-web/host/src/mdp/proxy.ts` `allow()`: `POST attachments` (query `name`) and `GET attachments/<id>` (id `/^[0-9a-f]{32}$/`).
- The upload route must stream the raw body (no `readJson`, no 64 KiB limit): its own limit of 20 MiB + small overhead, piped to the daemon with `Content-Type`/`Content-Length`, `X-Request-Id` required and cached via `actions.once` like other writes (answer ≤ 1 KiB). `addRawRoute` POST currently parses JSON for `write()`; the upload branch reads `req` directly.
- `GET attachments/<id>` piped like `blob`, with `content-disposition`, `content-security-policy`, `x-content-type-options`, `content-length` added to `PASS_HEADERS` for this route.
- `submit` body passes `attachments` through unchanged (already JSON, small).
- Rebuild/bump the bundled `dist/embed`; the phone's version check tolerates the minor bump.

### D12. Security summary

Writes guarded exactly as draft/submit (`guard(ctx, true)`); session id validated; storage path built only from the session id and the hash; original names sanitized (strip path segments, control chars, cap 120 chars) and used only for display and the quoted block; content sniffed; files never executed or opened by the daemon except the fixed-argv `sips` HEIC conversion; served with nosniff + sandbox CSP; logs carry id, kind and size, never names' contents or bytes. The Read allowance is per session and realpath-checked.

## Risks / Trade-offs

- [Claude skips reading an attachment] → the block's explicit instruction; the attachment's Read shows in the turn, so a missed one is visible.
- [Each attachment costs a Read tool call and tokens, and shows as a tool call in the turn] → accepted; the UI may fold Read calls on attachment paths (UI planner).
- [A future engine version expands `@`/images for plugin prompts or adds byte attachments] → D1 is isolated in the composer of the block; switching later changes only the daemon's compose step and D9's parser.
- [Prompt text shows absolute paths in the terminal's transcript view] → accepted; the paths are local to the user's machine.
- [`sips` decoding untrusted HEIC] → only on macOS, fixed argv, timeout, input from an authenticated user's own device; the page path normally avoids it.
- [A person types a fake block] → D9 accepts only paths inside the session's own attachment directory; a fake block that names real own files merely shows them as attachments.
- [Disk growth] → per-session and global caps with the sweep.
- [herdr-app ships later than the viewer] → the phone keeps working without attachments: the composer offers attach only where the transport can upload, and withdraws it when an upload answers 404 (UI U2), and submit without `attachments` is unchanged.

## Migration Plan

Additive. Older pages ignore `Turn.attachments` and show the stripped prompt. An older daemon answers 404 to uploads; the page hides attaching then. Rollback: remove the routes; recorded prompts then show the block as plain text, which is still readable.

## Open Questions

- Exact image bounds (2048 px vs 1568 px long edge) and JPEG quality: tune during implementation; does not change specs.

**Host upload buffering (apply note).** The herdr-mobile host reads an upload fully, at most 20 MiB + 64 KiB, before forwarding it. It does not pipe the request to the daemon. So an oversized body gets `413` without contacting the daemon, and `MdpClient`'s retry and re-discovery on 401 or a refused connection keep working. The cost is up to about 20 MiB of memory per upload in flight, on the user's own machine. Streaming would need a stream body in `MdpClient.request` and a no-retry rule for it.

## Decisions confirmed with the user (2026-12-19)

The user accepted the recommended option on every open decision:
- **Delivery:** attachments go as file paths in the prompt and Claude reads them with Read. The mod tool that returns image blocks stays in reserve.
- **HEIC:** the page converts. The daemon falls back to macOS `sips` with fixed arguments.
- **Limits and retention:** 20 MiB per file, 200 MiB per session, 10 per send. Unsent files go after 24 hours, sent ones after 30 days, and above 2 GiB in total the oldest sent ones go first.
- **Device-local:** attachments stay on the device that picks them until sent. The bridge draft stays text-only.
- **Phone file picker (U1):** a curated `accept` list, checked on a real iPhone in task 11.3.
- **Send during upload (U9):** Send waits for the uploads and can be cancelled.
- **Re-encoding (U4):** every still image is re-encoded, so location data is always removed.
- **PDFs on desktop (U14):** they open in a new tab.
- **Dropped sends (U10):** a dropped send's attachments are not restored into a non-empty composer.

## UI

Covers the page and the embed (`src/web/`), and what the UI needs from the backend. Decisions are numbered U1…; each names the alternatives it was chosen over.

### What the UI needs from the backend (beyond D1–D12)

- `IndexTurn.attachments?: number` and, for a prompt with no text, `IndexTurn.prompt` set to a label made from the attachment names (`wiring.jpg`, `wiring.jpg + 2 more`), so the sticky bar, turns list and search results need no turn fetch (U12). Additive, same minor bump as D9.
- `Turn.attachments[]` as D9 gives it. No width/height is needed (U11 uses fixed tiles).
- `QueuedSend.attachments?: number` and `QueueEnded.attachments?: {id,name,kind,mediaType,size}[]` as D10.
- Upload errors as JSON `{ error: 'too_large' | 'unsupported' | 'quota' | 'bad_request' | 'not_found', message?, reason? }`, so the chip can say why.
- The herdr-mobile app's transport gains `upload` (U3); the host proxy is D11.

### Component structure (`src/web/conversation/`)

```
attachments/
  state.ts        the composer's attachment list (signals), the per-file state machine, limits, persistence (U8)
  process.ts      image preparation: decode, orient, scale, re-encode, thumbnail (U4); pure enough to unit-test the size/format rules
  upload.ts       queue with concurrency 3, progress, abort, retry policy (U5); the only caller of transport.upload
  intake.ts       file input, paste and drop → File[] → state.add(); the on-page refusals (U6, U7)
  AttachButton.tsx   the "+"/paperclip button and its hidden <input type=file multiple>
  AttachmentTray.tsx the chip row in the composer (Chip: thumbnail or file chip, ring/bar, remove, retry)
  DropTarget.tsx  the desktop drag overlay (mounted by App.tsx, not by the composer)
  PromptAttachments.tsx  tiles and chips under a sent prompt (used by TurnView's UserPrompt)
  Viewer.tsx      the image viewer (desktop dialog, phone full screen) and the text sheet; opened from chips and tiles
  gestures.ts     pinch / double-tap / pan / swipe for the phone viewer (pointer events)
  media.ts        attachment bytes through the transport → object URLs, with a small LRU and revocation (U11)
  labels.ts       sizes ("1.2 MB"), kinds, error texts, accessible names
attachments.css   imported by conversation.css's entry and by the embed; phone rules in phone.css under body.layout-phone
```

Changes to existing files: `Composer.tsx` (tray, attach button, send rules, queued count), `draft.ts` (`send()` takes the ready ids, allows empty text with attachments, restores from `QueueEnded.attachments`, `resetDraft()` clears and aborts), `TurnView.tsx` (`<PromptAttachments>` after `.prompt-body`, outside the four-line collapse), `ToolCalls.tsx` (U13), `TurnsPanel.tsx` and the sticky bar (U12), `data/transport.ts` and `embed/mdp-embed.d.ts` (U3), `icons.tsx` (paperclip, file, PDF, retry, close), `App.tsx` (drop target), `keys.ts`/`phone/swipe.ts` (stand down while the viewer is open, through the existing `overlayOpen`).

### The composer's layout (shared with `composer-controls`)

`composer-controls` (stop, mode, model, slash commands, `@file`) is not planned yet (its change directory holds only `.openspec.yaml`), so this change fixes the zones both will use:

```
.composer
  notes            conflict · changed elsewhere · error            (exists)
  queue notes      queued / not sent lines                         (exists; gains a 📎 count)
  .composer-tray   attachment chips, one row, scrolls sideways     (new; only when there are attachments)
  .composer-field  [.composer-lead] textarea                       (lead holds the attach button on the phone)
  .composer-row    [.composer-tools] hint ……………… [Steer] [Send]    (tools holds the attach button on the desktop)
```

- `.composer-tools` is the left group of the toolbar row: icon buttons, 28 px on the desktop. Attach is its first item. `composer-controls` adds its mode and model pickers after it and Stop beside Send; its slash and `@file` popovers anchor to `.composer-field` and open upwards, over the tray. Whichever change lands second rebases onto these class names; neither needs the other.
- Desktop: the attach button is in the toolbar row (the row always shows there). Phone: the toolbar row is hidden while the bar is collapsed, so the button sits in `.composer-lead`, to the left of the text pill, bottom-aligned: a 36 px round button with a 44 px hit area, so the collapsed bar stays exactly one row and as tall as today. This is the iMessage / ChatGPT arrangement.
- Phone: the row with Send shows when the field is focused **or** the composer holds attachments (`.composer.has-att`), since a photo can be sent without ever opening the keyboard.
- `--composer-h` keeps following the bar through the existing ResizeObserver, so the list's bottom padding, the asking banner and the follow pill move with the tray without new code.

### Look

- Chips match the app's existing surfaces: `var(--panel)` on `var(--stroke)` 1 px, radius 10 px (the composer's own 8 px field and the phone's 18 px pill stay). Image chip: a square thumbnail, 64 px desktop / 56 px phone, `object-fit: cover`. File chip: same height, 120–200 px wide, a kind icon, the name with a middle ellipsis (the extension stays visible) and a muted second line (`PDF · 2.1 MB`).
- Remove is a 18 px round `×` on the chip's top-right corner (always visible on the phone, on hover/focus on the desktop), with an enlarged hit area (32 px phone).
- State on an image chip: preparing = dimmed thumbnail and an indeterminate ring; uploading = dimmed thumbnail and a determinate ring (SVG `stroke-dashoffset`, `var(--accent)`); ready = plain thumbnail; failed = `var(--err-border)` edge, `var(--err-bg)` wash and a retry glyph in the middle. A file chip uses a 2 px bar along its bottom edge in place of the ring. The reason of a failure is the chip's `title`/accessible description and is also written once under the tray as a `.composer-note.err` line (`wiring.heic — HEIC isn't supported here`), since a 56 px tile cannot hold a sentence.
- Chips enter with a 120 ms scale/opacity and leave with 100 ms; both are removed under `prefers-reduced-motion`, where the ring is a still arc with the percentage as text in the tile.
- Sent prompts: tiles of 96 px (desktop) / 80 px (phone) in a wrapping row under the text, inside the prompt's box; file chips as in the composer, without remove. A thumbnail has the 1 px stroke and a `var(--code-bg)`-like backing, so white screenshots and transparent PNGs have an edge in both themes.
- Viewer: desktop `rgba(0,0,0,.8)` backdrop (both themes: photos read best on dark), the image fitted with 4vh margins, a top bar with the name, `2 / 3`, Download and Close; phone: full screen on `#000`, controls in the safe areas, 44 px targets, the bar fades after 2 s of zooming (never under reduced motion).
- Drop target: the content column gets an inset 2 px dashed `var(--accent)` frame and a centred "Drop to attach to the next prompt" card; the rest of the page dims slightly. No movement.

### Decisions

**U1. The native file chooser, one input, no custom action sheet.** One hidden `<input type="file" multiple>` inside the attach button. On iOS this already opens the system menu with Photo Library, Take Photo and Choose Files; a custom sheet in front of it would mean two menus for one choice. On the phone the input has `accept="image/*,application/pdf,text/*,.log,.md,.json,.csv,.yaml,.yml,.toml,.xml,.ts,.tsx,.js,.jsx,.py,.go,.rs,.sh,.sql,.diff,.patch"`, so the camera entry is photo-only and the library shows only images; on the desktop there is no `accept` (the daemon sniffs; U6 refuses the obvious). No `capture` attribute: it would skip the library. Alternatives: a custom three-item sheet with three inputs (double menu on iOS, more code); no `accept` on the phone (lets the reader record a video that is then refused). Known cost: a file whose extension iOS does not map to a listed type (an extensionless log) is greyed in Files; the exact list is tuned in the live check on a real iPhone.

**U2. Attach is offered only where `transport.upload` exists and the daemon's protocol minor includes attachments.** This replaces the "upload probe" mentioned under Risks: no request is spent to find out. The desktop page's transport always has it; the herdr-mobile app adds it in the same release as its host's proxy routes (the app is served by its host, so they move together). A `404` on a real upload (daemon older than the page, or a host without the route) marks attaching unavailable for that mounted conversation, withdraws the button and says so on the chip. Alternatives: probe `GET attachments/<zeros>` (a 404 from the daemon and from an old proxy look the same); a `MountOptions.attachments` flag (a second thing for the host to keep in step with its transport).

**U3. `Transport.upload` — an optional, binary, progress-reporting operation.**

```ts
upload?(path: string, body: Blob, o?: { signal?: AbortSignal; onProgress?(sent: number, total: number): void }): Promise<Response>
```

`path` is `attachments?name=<encoded>`; the body is sent as it is, with the blob's type as `Content-Type`. `fetch` has no upload progress (request streams need HTTP/2 and are not in Safari), so `sameOrigin()` implements it with `XMLHttpRequest` (`upload.onprogress`, `abort()` from the signal, `x-mdp: 1`, same-origin credentials) and wraps the answer in a `Response`. The herdr-mobile app implements it the same way against `/api/mdp/<machine>/<address>/attachments` with its Bearer token and a fresh `X-Request-Id` per try. `Transport.fetch` is unchanged and still carries the JSON submit and the attachment reads (`GET attachments/<id>` → `blob()`). Alternatives: add `onProgress` to `fetch`'s init (not a `RequestInit` field; every host transport would silently drop it); upload through `fetch` with an indeterminate spinner (no progress on a phone uplink, where it matters most); chunked uploads with our own progress (D4 rejected resumable uploads).

**U4. Image preparation in `process.ts`, on the main thread, one image at a time.** For a file whose type is `image/*` or whose name ends in `.heic/.heif`:
1. GIF and SVG are passed through untouched (animation; SVG is text for the daemon).
2. Decode with `createImageBitmap(file, { imageOrientation: 'from-image', resizeWidth, resizeHeight, resizeQuality: 'high' })`, asking for the target size directly so a 48 MP photo never becomes a full-size bitmap (iOS canvas limit ≈ 16.7 MP). If that throws (older Safari options, HEIC in some paths), decode through an `<img>` on an object URL and `decode()`, which honours EXIF orientation, and draw it straight into the target-size canvas.
3. Target: long edge ≤ 2048 px, never upscaled. Draw to a canvas, `toBlob`: JPEG at quality 0.85 on a white backing; PNG is kept when the source is PNG and the PNG result is ≤ 2 MiB (screenshots stay sharp, alpha survives). Re-encoding is what removes EXIF, GPS included, so **every still image is re-encoded, also one already within bounds** (this tightens D5's "already within bounds are sent as-is", which now holds for animated GIFs only).
4. A 192 px JPEG thumbnail is made from the same bitmap for the chip, so ten chips do not keep ten decoded 2048 px images alive on a phone. Bitmaps are `close()`d and canvases dropped at once.
5. The name keeps its stem and takes the output's extension (`IMG_0412.HEIC` → `IMG_0412.jpg`); a pasted image is `Pasted image HH.MM.SS.png`.
6. Decode failure: upload the original bytes (D5's daemon fallback handles HEIC; anything else is sniffed and refused there), with a generic file-chip look until the daemon answers.

No WebP output: Safari's canvas cannot encode it and silently returns PNG. Alternatives: a worker with `OffscreenCanvas` (a second worker asset for the embed's host to serve, Safari ≥ 16.4 only; the decode and `toBlob` are already off-thread and only `drawImage` blocks, for tens of ms); a WASM HEIC decoder for desktop Chrome (≈ 1 MB for a case `sips` already covers); keeping originals within bounds (leaves location in small JPEGs).

**U5. Per-file states and uploads.** `preparing → uploading(sent/total) → ready(id)` or `failed(reason, retryable)`. Three uploads run at once; the rest wait as `preparing`. Network errors, `5xx` and `503` are retried twice with backoff (1 s, 3 s) before the chip fails with Retry; `413`, `415`, `400` fail at once with removal only. Retry re-sends the prepared blob, which is kept until the upload succeeds and dropped after. Removing a chip aborts its XHR. The daemon dedupes by content, so a retry or a second attach of the same file costs no storage. A removed attachment is not deleted on the daemon (D4: the sweep takes it).

**U6. Refusals on the page, before any upload.** More than 10 in the composer (the extra files are not added; one note says how many and why); a prepared file over 20 MiB; a folder (from a drop, via `webkitGetAsEntry`); types that are plainly unreadable by their declared type or extension (`video/*`, `audio/*`, archives, Office files, disk images). Everything else goes to the daemon, whose sniffing is the authority. Notes are `.composer-note.err` lines that go away at the next successful add or after 8 s.

**U7. Paste and drop (desktop layout only).** Paste in the textarea: when the clipboard has files and carries no `text/html` or `text/rtf`, attach the files and prevent the default; otherwise let the text paste (a spreadsheet or a document copy carries both text and a picture of it; the reader wants the text). Drop: `dragenter`/`dragleave` on the window with a depth counter, only for drags whose types include `Files`; the overlay shows while a composer is reachable; `dragover` and `drop` are always default-prevented for file drags, so a missed drop never navigates the page to the file. A drop focuses the composer. Alternative: a drop zone only on the composer bar (a 40 px target; every chat app accepts the whole window). Long pasted text becoming a text attachment is not in this change.

**U8. Attachments are local to the composer and survive a reload.** They are not in the shared draft (D: non-goal), so draft sync, conflict and "take theirs" never touch them. Ready attachments (`{id,name,kind,mediaType,size}`) are mirrored to `sessionStorage` under `mdp:att:<session id>` and restored on mount, thumbnails re-fetched through `media.ts`. The reason is iOS: it often reloads a web app that was pushed out by the camera, and the photo the reader just took would be gone. In-flight uploads are not restored. A stored id that answers `404` on restore is dropped silently. Alternative: IndexedDB with the blobs (restores in-flight files too; far more code for a rare case).

**U9. Send rules.** Send and Steer are enabled when there is text or at least one attachment, and no attachment is `failed`. The body is `{ mode, text, attachments: ids }`, with `text` always present, also when empty, so the daemon never substitutes the draft (D8). Pressing Send while something is `preparing`/`uploading` arms a waiting send: the button reads "Sending when uploaded…" with a cancel `×`, the field stays editable, and the send goes out when every chip is ready; any failure disarms it and keeps everything. Success clears text and chips and removes the `sessionStorage` entry. Alternatives: disable Send until uploads finish (the reader waits and watches a ring on a slow uplink; iMessage and WhatsApp do not make you wait); send without the unfinished ones (silently drops what the reader attached).

**U10. Queued and dropped sends.** The queued line gains `📎 2` (an icon and the count, `aria-label="2 attachments"`) before the preview. On `QueueEnded` dropped/failed: the text rule stays as it is today; `attachments` return as ready chips when the composer holds none (no upload: the ids are still valid, D10), else they are left out and the "Not sent" line says `· 2 attachments not restored`.

**U11. Attachment bytes: one loader, object URLs, fixed tiles.** `media.ts` fetches `attachments/<id>` through `transport.fetch`, makes an object URL, and keeps at most 24 of them (LRU; revoked on eviction and on unmount). `<img src>` pointing at the daemon is not used, even on the desktop page, so the embed (Bearer token, another origin) and the page share one path. Tiles are fixed squares with `object-fit: cover`, so a turn's height is known before any image loads (the list's "stable scroll position" holds without width/height in the model); the fetch starts when `TurnView` mounts, which the virtual list already limits to nearby turns. A `404` shows the "no longer available" tile with the name. The stored image (≤ 2048 px, a few hundred KB) doubles as the thumbnail. Alternatives: a daemon thumbnail route (D5: the daemon has no image library); aspect-ratio tiles (needs dimensions in `Turn.attachments` and makes rows ragged).

**U12. Labels for attachment-only prompts come from the daemon's index.** See "needs from the backend". The page only adds a small paperclip and count to a turns-list row when `IndexTurn.attachments` is set. Alternative: the page composes the label after fetching the turn (the turns list and sticky bar would flash empty rows).

**U13. Reads of attachments stay visible, with the name.** In `ToolCalls.tsx`, a `Read` whose `file_path` ends in `/attachments/<id>.<ext>` for an id in the turn's `attachments` shows `Read wiring.jpg · attachment` in place of the path. They are not hidden: they are real tool calls, already folded into the turn's tool group, and a missing Read is the visible sign that Claude skipped a file (Risks). Alternative: hide them (hides exactly the evidence the risk note relies on).

**U14. Opening.** Images: `Viewer.tsx`. Desktop: `role="dialog"`, `aria-modal`, focus trapped, `Esc` and a backdrop click close, `←/→` step through the prompt's (or the composer's) images, focus returns to the opener; mounted in `appRoot()` like the diagram overlay, with `overlayOpen` set so page keys and turn swipes stand down. Phone: full screen; `gestures.ts` gives pinch (1×–5×, around the pinch centre), double-tap (fit ↔ 2.5× at the tap), pan when zoomed (clamped to the image), sideways swipe to step and downward swipe to dismiss when at fit (the image follows the finger and the backdrop fades; past 120 px or a fast flick it closes, else it springs back; under reduced motion it closes or stays with no follow animation). The body scroll is locked the way the diagram view locks it, so the conversation is where it was. Text: fetched through `media.ts`, shown as a text node in a `<pre>` (first 256 KiB, then "Download the rest"), a dialog on the desktop and a `.sheet` on the phone; nothing is ever put into the DOM as markup. PDF: no in-page renderer (pdf.js is ≈ 1 MB for a rare action). Desktop: the bytes become a blob URL typed `application/pdf` (the type comes from the attachment's `kind`, never from the response) opened in a new tab, where the browser's sandboxed viewer shows it. Phone: `navigator.share({ files })` where `canShare` allows it (Quick Look / Save to Files), else a download link. Alternatives: reuse `diagrams/view.ts` pan-zoom (built around an SVG's viewBox and its own tool row; only its scroll lock and overlay mounting are reused); always download PDFs (the brief asks to open them, and a new tab is one step less).

**U15. Accessibility.** The tray is a `role="list"` named "Attachments"; each chip is a list item holding a preview button (`"wiring.jpg, image, 1.2 MB, uploading 40 percent"`), a remove button (`"Remove wiring.jpg"`) and, when failed, a retry button. Roving focus: `Tab` enters the tray at one chip, `←/→` move between chips, `Delete`/`Backspace` on a chip removes it and focus goes to the next chip, else the previous, else the textarea. A visually hidden `aria-live="polite"` region says "wiring.jpg attached", "wiring.jpg uploaded", "wiring.jpg failed: …", "removed"; progress itself is not announced tick by tick. The attach button is a real `<button aria-label="Attach files">`; the file input is `tabindex="-1"` and hidden from the accessibility tree. Focus rings use the existing `:focus-visible` style. All controls keep the composer's `onMouseDown → preventDefault`, so tapping them does not blur the field, write the draft, or drop the phone's keyboard. No new page key and no shortcut for attach (`⌘U`/`Ctrl+U` belong to the browser).

**U16. Phone sizing (iPhone 13 mini, 375×812).** With the keyboard open the visual viewport is about 430 px tall. Bar with attachments: tray 56 + 8, field ≥ 36, row 44, padding ≈ 14 → ≈ 160 px. The textarea's growth cap changes from "40% of the visual viewport" to "40% of the visual viewport minus the tray's height" when attachments are present, and the whole bar is capped at two thirds, so the conversation keeps a third. The tray never wraps (`overflow-x: auto; scroll-snap-type: x proximity; overscroll-behavior-x: contain`), and `phone/swipe.ts` treats a swipe that starts in the tray as the tray's, like code blocks.

**U17. Embed.** `mdp-embed.d.ts` gains the optional `upload` on `Transport`; nothing else in `MountOptions` changes. The viewer, the drop target and the live region mount inside `appRoot()`, the new CSS goes through `scope-css` with the rest, and `unmount` aborts uploads, closes the viewer and revokes every object URL (`resetDraft()` + `media.reset()`).

### UI risks

- [The iOS `accept` list greys out a readable file] → tuned on a real device in the live check; falling back to no `accept` is a one-line change (U1).
- [`createImageBitmap` options differ across Safari versions] → the `<img>` fallback path; both paths are covered by an e2e that checks the uploaded bytes' size and the absence of EXIF.
- [Memory on the phone with ten 12 MP photos] → one image prepared at a time, target-size decode, 192 px thumbnails, bitmaps closed at once.
- [`composer-controls` lands with another toolbar layout] → the zones above are the contract; the second change to land adapts.
- [PDF in a blob URL tab] → the user's own file, shown by the browser's sandboxed PDF viewer; the type is forced by the page.

