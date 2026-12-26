# Tasks

## 1. Reading images from the transcript

- [x] 1.1 Add `mark?: number` to `Attachment` and `transcript?: string` to `IngestBody` in `src/shared/model.ts`, and set `PROTOCOL` to 1.6 (D11). Verify with `npm run typecheck` and the existing protocol tests updated to 1.6
- [x] 1.2 Add `src/daemon/transcript-images.ts`: stream the file, collect prompt rows, companion rows, image references and numbers (D3). Verify with unit tests on small made-up rows for each case in the design's table, plus: numbers 3 and 4, more markers than images, sidechain and tool-result rows, a broken line, a missing file, and a half-written last line
- [x] 1.3 Add the matching of rows to turns (D4) as a pure function. Verify with unit tests for one match, equal texts paired from the end, a compacted session with fewer turns than rows, and prompts that differ only after 400 characters
- [x] 1.4 Add locating and checking the transcript path (D2) with a configurable projects root. Verify with unit tests that a relative path, another session's file name, a symlink to another file and a directory are refused, and that a session without a reported path is found under the projects root

## 2. Keeping images on turns

- [x] 2.1 Add `images` to `TurnRecord` and carry it through `applyIngest` (D5). Verify with tests in `src/daemon/ingest.test.ts` that images stay after growth, sealing, a push from 0 and an identical push, and are dropped when the prompt's text changes
- [x] 2.2 Add `pushSeq` to `SessionState` and compare `base` with it (D5). Verify with tests for a push after the seq moved without a push, a duplicate, a stale base, and a stored state without `pushSeq`
- [x] 2.3 Add `setImages` to `SessionStore`: queued, one seq bump, a new rev per changed turn, persisted (D5). Verify with store tests that the old rev's file is unchanged, the new rev lists the images, the index count is right, a changed prompt is skipped, and all of it holds after reopening the store
- [x] 2.4 Store found images through `Attachments.put` and `markSent` (D7). Verify with tests that the same bytes under two numbers are stored once and listed twice, a refused type and a full session leave the image out, and the sweep removes a stored image after 30 days while the turn still names it

## 3. Looking at the right time

- [x] 3.1 Send the transcript's path from the mod, reset it on `session.load`, and do not keep a `null` (D2). Verify with `hooks/push.test.ts` that it is sent once and again when it changes, and with a register-level test that a loaded session never sends the previous session's path
- [x] 3.2 Look for images after a push, with retries, merging and the concurrency limits (D6). Verify with route tests under fake or shortened delays: images present at once, written later, a marker typed as text that is searched no further once settled, and an ingest answer that does not wait for a slow read
- [x] 3.3 Look for images once when a page asks for the index (D6). Verify with a route test that a session stored without images answers the index at once and then gets them, and that a second index request reads nothing
- [x] 3.4 Emit `index` and `turn` events after `setImages`, and refetch on the page when the attachment count differs (D8). Verify with a route test of the events and a `data/session` test in which a `live` event overtakes the refetch and the turn still ends with its images
- [x] 3.5 Document in the README's "How it works" where terminal images come from, their storage and retention, `Attachment.mark` and protocol 1.6. Verify the text against the built behavior

## 4. Chips and preview on the page

- [x] 4.1 Add the chip pass over a prompt's text and call it from `UserPrompt` (D9). Verify with unit tests that code, links and markers without an image stay text, that a second run changes nothing, and that the text content is the same before and after
- [x] 4.2 Add `ImagePreview` with its timing, placement and closing rules (D10). Verify with unit tests for the placement function (each edge, a tiny image, a window smaller than the limit)
- [x] 4.3 Connect chips and image tiles to the preview, mark the chip's tile, and open the viewer from a chip by position with focus returning to it (D7, D9, D10). Verify with a new `e2e/terminal-images.spec.ts`: hover, passing over, focus and Esc, edge placement, no layout shift, the marked tile, opening image 2 and closing, a missing image, a page attachment's tile, and two numbers with the same bytes
- [x] 4.4 Check that the rest of the page still reads the prompt's text through a chip. Verify with e2e that native copy, quick copy, cursor mode's yank, search highlight, a note on a passage containing a chip, and the four-line collapse give the same results as for plain text
- [x] 4.5 Open the viewer from a chip in the phone layout, with no preview and the touch area from the spec. Verify in `e2e/phone-attachments.spec.ts` with a tap and a long press, and that the line height is the same with and without chips
- [x] 4.6 Style chips, preview and marked tile for dark and light themes, and add the hover preview to the README's reading section. Verify with screenshots of both themes, and that chip text and focus ring meet WCAG AA contrast

## 5. Integration

- [x] 5.1 Add an e2e test of the whole path with a scratch projects root: push a prompt, append its transcript rows late, and see chip and thumbnails appear on the open page while the reply streams; then reopen after a daemon restart. Verify it passes in Chromium and WebKit
- [x] 5.2 Verify the embed: preview and chips render inside the mount element, bytes go through the transport, and unmounting with a preview open leaves no element, timer or listener (`e2e/embed.spec.ts`)
- [x] 5.3 Try it with a real Claude session against a scratch daemon: a pasted image in a prompt, two images in one prompt, an image with a slash command, `/clear` followed by another image, and an older conversation. Record the Claude Code version and the results in this file
- [x] 5.4 Run `npm run build`, `npm run typecheck`, `npm test` and `npm run e2e`. Verify that all pass, that any failure also present before this change is reported as such, and that the rebuilt `dist/` is part of the change

## Live check (5.3)

2026-12-26, Claude Code 2.1.358, the plugin from this branch with `--plugin-dir`, a scratch daemon and workspace. Images were pasted as file paths (bracketed paste), as a terminal's drag and drop does.

| Case | Result |
|---|---|
| Two images in one prompt | Chips 1 and 2 and both thumbnails on the open page 0.2 s after the prompt |
| Slash command with an image | Chip 4 and its thumbnail |
| `/clear`, then a prompt with an image and a typed `[Image #9]` | Chip 5 and its thumbnail, `[Image #9]` stays text; the new session's own transcript is used |
| Two conversations recorded before this change (copies; one with a slash command) | All 4 prompts with images filled in on opening |
| Image sent while Claude works | Claude sees it; the prompt itself is not on the page, as before this change (design, Context) |

## Final run (5.4)

`npm run build` and `npm run typecheck` pass; `npm test` 1512 passed, 2 skipped. e2e, 525 tests: 522 passed, 1 skipped, 2 failed. Both failures also occur on `main` (ae3b011) without this change:

- `asks.spec.ts` "holding Enter on a permission ask…": the test presses `a` expecting nothing, but `a` starts quick copy since 1.6.0. When the reply has rendered by then, the labels take the next `Enter`. Repeated, it failed on `main` in 29 of 40 runs and here in 40 of 40.
- `files.spec.ts` "open a Markdown file, edit it on disk…": 1 of 8 repeated runs failed on `main` and 1 of 8 here.
