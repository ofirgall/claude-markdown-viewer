# Proposal

## Why

The conversation page's composer (desktop `mdp` page and the phone, which embeds the same viewer inside herdr-mobile) can only send text. A person who wants Claude to look at a screenshot, a photo of a whiteboard, an error log or a PDF has to go back to the terminal. Top-tier AI chat apps let you attach these to a prompt; the composer should too, especially on the phone, where the camera and photo library are the natural inputs.

## What Changes

- The composer can attach images (camera, photo library, screenshots, paste, drag and drop) and files (PDF, text such as logs, code, JSON, CSV) to the prompt it sends. Attachments show as removable chips with thumbnails before sending, with upload progress and per-file errors.
- Images are made upload-ready on the page before they leave the device: decoded (HEIC included where the browser can), oriented, stripped of metadata (location), and scaled to a long edge Claude actually uses. The daemon converts HEIC itself only as a fallback.
- The viewer daemon gets a token-protected upload API. It identifies each file by its content (not its name or declared type), refuses kinds Claude cannot read and anything executable, enforces size and count limits, stores each file once per session in the session's own data directory (never in the workspace), and removes them after a retention period.
- A send (submit or steer) carries the uploaded attachments' ids. The daemon turns them into a short, fixed block appended to the prompt text that names each file's absolute path, so Claude reads them with its Read tool (images as images, PDFs by page, text as text). agents-bridge needs no protocol change: the prompt is still text.
- The Claude Code mod lets Claude read its own session's attachments without a permission dialog, and nothing beyond them.
- The conversation shows a prompt's attachments: the daemon recognizes its own block in a recorded prompt, removes it from the prompt text, and lists the attachments on the turn; the page shows them as thumbnails and file chips and opens them on demand. Queued sends keep their attachments, and a dropped send gives them back to the composer.
- herdr-mobile (separate repo) forwards the new upload and attachment-read routes for the phone.

## Capabilities

### New Capabilities
- `prompt-attachments`: Files attached to a prompt from the conversation page: upload, accepted kinds and limits, per-session storage and retention, how they reach Claude with the prompt, how they are served back, and how a recorded prompt's attachments are recognized for display.

### Modified Capabilities
- `agents-bridge-client`: "Page operations are forwarded" — a submit or steer from the page may carry attachment ids; the daemon composes the prompt text from the text and the attachments before forwarding it to the bridge.
- `claude-prompt-adapter`: new requirement — the mod lets Claude read the session's own attachments without asking, and only those.
- `prompt-composer`: new requirements — attaching (chooser, paste, drop), chips with upload state, image preparation, limits, sending with attachments, a send that waits for uploads, queued and dropped sends, keyboard operation.
- `conversation-view`: new requirements — a sent prompt shows its attachments, opening them (image viewer, text, PDF), labels for attachment-only prompts, named attachment reads, themes and reduced motion.
- `mobile-conversation-view`: new requirements — attaching from the phone's bar (camera, library, files), the bar stays a bar with attachments, the full-screen image viewer, opening files.
- `viewer-embedding`: new requirements — uploads through an optional upload operation of the host's transport, attachments read through the transport.

## Impact

- **Daemon** (`src/daemon/`): new attachments module (upload, sniffing, storage, manifest, retention sweep, HEIC fallback via macOS `sips`), routes for upload and read, submit route change (`routes.ts`), queue parsing of composed text (`queue.ts`), turn building strips and lists attachments (`turns.ts`), search over prompts uses the stripped text.
- **Shared model** (`src/shared/model.ts`, `queue-protocol.ts`, `ask-protocol.ts`): `Turn.attachments`, queued-send attachment count and dropped-send attachments; data protocol minor bump (additive).
- **Mod** (`hooks/register.tsx`): a `tool.check` hook for `Read` that allows paths inside the session's attachment directory. Submit itself is unchanged.
- **Page and embed** (`src/web/`): composer attachments UI, client-side image processing, uploads through the transport, attachment display in turns (UI planner).
- **agents-bridge**: no change.
- **herdr-app (cross-repo)**: `mobile-web/host/src/mdp/proxy.ts` allow-list gains `POST attachments` (raw, streamed, its own body limit above the host's 64 KiB JSON limit, `X-Request-Id` idempotency) and `GET attachments/<id>` (piped, safe headers passed back); the host's JSON body parsing must be bypassed for the upload route; mobile-web's bundled `dist/embed` is updated; the app's conversation transport gains the upload operation (the file input itself is the embed's).
- **Disk**: attachments live under `~/.claude/markdown-preview/sessions/<id>/attachments/`, bounded by per-session and global caps.
