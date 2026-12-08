# Proposal

## Why

The preview ships the whole conversation as one `data.js` blob (1.8 MB in long sessions, trimmed at 3.5 MB), which the page reloads every second and the mod rewrites on every tool call. Any change rebuilds the whole turn on screen, including every Mermaid diagram. Every cost grows with conversation length, and the page shows one turn at a time instead of reading like an agent conversation. Rebuilding around incremental data and a scrollable, virtualized conversation makes long sessions cheap and the page feel like a top-tier agent viewer.

## What Changes

- **BREAKING**: Replace the `file://` page and its `data.js` polling with a local daemon (`mdp` daemon, one per machine, `127.0.0.1` only, URL token) that serves the pages over HTTP and pushes updates over Server-Sent Events.
- **BREAKING**: The mod stops writing whole-conversation Markdown. It pushes structured deltas to the daemon (new messages, tool status/results, title and meta).
- The daemon keeps a structured model per session: finished turns are sealed once to disk and served as immutable, cacheable resources. Tool inputs and outputs are separate resources, fetched only when a call is expanded. The 3.5 MB trim goes away.
- New page built with Solid and a bundler: the whole conversation is one continuous scroll in a virtual list. Only turns near the viewport are in the DOM, with a measured-height cache.
- The page opens at the bottom and follows new output. When the reader has scrolled away, a "↓ N new" pill appears.
- Each turn's prompt sticks under the header while its turn is on screen, and shrinks to 1–2 lines while stuck. The next prompt pushes it off.
- Keys: `h`/`l`/`←`/`→` go to the previous/next turn, `j`/`k` scroll smoothly by lines, `d`/`u` scroll half a page, `Space`/`Shift+Space` a full page, `g`/`G` go to the top/end of the conversation.
- Rendering off the main thread: Markdown parsing and code highlighting run in a Web Worker. Mermaid loads as a lazy chunk on the first diagram, renders only diagrams near the viewport, and caches each SVG by source. A live turn re-renders only its changed tail blocks.
- Kept from today, rebuilt on the new model: themes and custom CSS, content width, header meta (title, workspace, branch, PR, id), tool-call grouping, long-prompt collapse, diagram pan/zoom/full screen and error display, code copy and navigation, search across turns, the edited-files panel, and live update of open pages after a plugin upgrade.
- **BREAKING**: `mdp file.md` (doc mode) becomes its own page served by the same daemon, with file changes pushed over SSE instead of a per-file background watcher.

## Capabilities

### New Capabilities

- `preview-daemon`: the local server: lifecycle (start on demand, single instance, idle exit, upgrade restart), access control, ingesting session deltas, the per-session model and on-disk store, and the HTTP/SSE interface pages use.
- `conversation-view`: the conversation page: continuous virtualized scroll, opening and following, the new-output pill, sticky shrinking prompts, lazy turn and tool-I/O loading, incremental live rendering, diagrams and code, search, edited files, themes and meta.
- `conversation-navigation`: the keyboard model for the conversation page: turn back/forward, smooth line and page scrolling, conversation top/end, code and diagram stepping, and the existing toggles.
- `document-view`: the single-file page opened by `mdp file.md`: live rendering of one Markdown file pushed by the daemon, with its headings as a table of contents.

### Modified Capabilities

<!-- none: the project has no specs yet -->

## Impact

- `hooks/register.tsx`: rewritten to start/locate the daemon and push deltas instead of writing `data.js`, `conversation.md` and assets per session.
- `web/`: replaced by a bundled Solid app (conversation and document entries, a Markdown/highlight worker, a lazy Mermaid chunk). Adds a build step and a `dist/` that the plugin ships.
- `bin/mdp.mjs`: becomes the daemon entry and the CLI that starts it and opens pages. The per-file background watcher is removed.
- New dependencies: `solid-js`, a bundler (Vite), a virtual-list library under evaluation (`virtua`), marked, DOMPurify, highlight.js and mermaid bundled instead of loaded from CDNs.
- Existing `~/.claude/markdown-preview/` folders and old `file://` links stop updating. The daemon can import nothing from them; old sessions show only if their mod pushes again.
- herdr-app panes must load `http://127.0.0.1` URLs. This is unverified and is checked first.
