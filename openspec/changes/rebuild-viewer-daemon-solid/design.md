# Design

## Context

See proposal.md for motivation. Constraints that shape the approach:

- **The mod's API** (`hooks/register.tsx`, types in `.claude-plugin/types/claude-code`). It has no network server and no long-lived process of its own.
  - `$.session.messages()` returns the whole message list on each call. The mod only runs on `tool.call`, `turn.complete` and `session.start`, so updates arrive one message or tool call at a time, never token by token.
  - `$.http.fetch(url, { socketPath })` can POST to a Unix domain socket.
  - `$.process.run` can start a command that detaches. `bin/mdp.mjs` already does this for its watcher.
  - The organization's web-fetch policy applies to `$.http.fetch`.
- **Many sessions, several plugin versions.** Several Claude Code sessions run at once, possibly on different installed plugin versions. Today's `syncShared`/`newestRoot` already resolve the newest installed version.
- **Pages run in two places:** a browser, or a herdr-app web pane opened by `mdp open` through `herdr-app do pane.split`.
- **Measured today:** the largest session is 1.8 MB of Markdown, 56 turns and 972 tool calls.

## Goals / Non-Goals

**Goals:**
- What a page receives per update, and what the mod sends per update, is the size of the change, not the size of the session.
- The page's work per frame and its DOM size are bounded by the viewport, not the session.
- Opening a session shows its end within about 300 ms of the page shell loading.

**Non-Goals:**
- Token-by-token streaming. The mod cannot see tokens.
- Viewing or controlling sessions on other machines.
- Migrating the old `~/.claude/markdown-preview/<id>/` folders.
- Subagent conversations. As today, only the main loop is shown.

## Decisions

### D1. One daemon per machine, Node, shipped in the plugin

`bin/mdp.mjs` becomes the CLI and the daemon (`mdp daemon`), on Node 18+, with no runtime dependencies beyond its bundle.

- **Discovery:** a run directory, `~/.claude/markdown-preview/run/`, holds `daemon.json` (`{ pid, port, version, token }`, mode 0600) and `ingest.sock`.
- **Single instance:** binding the socket is the lock. A second instance that finds the socket alive exits. A dead socket file is unlinked and taken over.
- **Startup:** the mod and the CLI run `node <newest root>/bin/mdp.mjs daemon --ensure`, which starts a detached daemon if none answers, waits until it is ready, and exits.

*Alternatives:* a daemon per session (wastes processes, and pages of ended sessions die with them), or tailing the JSONL transcript (it couples the viewer to an internal file format and duplicates the mod's message model).

### D2. Two listeners: a Unix socket for ingest, loopback TCP for pages

- **Ingest:** the mod POSTs to `ingest.sock` with `$.http.fetch(..., { socketPath })`. The socket sits in a 0700 directory, which restricts it to the user. No token travels over it, and no TCP port is involved.
- **Pages:** the daemon listens on `127.0.0.1` on an ephemeral port, saved in `daemon.json`.
  - Every page URL carries `?k=<token>`. On first load the token moves into an `HttpOnly`, `SameSite=Strict` cookie scoped to that origin, and the page strips it from the address bar.
  - Every request also checks the `Host` header (`127.0.0.1:<port>` only) to block DNS rebinding.
  - The token is per install, created once and kept in `daemon.json`, so links survive restarts (spec: "Token reused across restarts").
  - The port is reused when it's free, so herdr panes keep their URL across restarts.

*Alternative:* loopback TCP for ingest too. Rejected because it needs the token in the mod and widens the attack surface.

### D3. The mod pushes deltas, with sequence numbers

- **Cache:** the mod keeps, per session, the messages it last sent: `count` plus a hash per message.
- **On each hook:**
  1. read `messages()`
  2. find the first changed index
  3. send `{ session, base: <ack seq>, from: index, messages: [...from index on], meta? }`
- **Acknowledgement:** the daemon answers with its new `seq`. If the `base` doesn't match the daemon's seq for the session (daemon restarted, or a push was lost), it answers `409 resync` and the mod sends `from: 0` once.
- **Compaction and rewrites:** a compacted conversation or rewritten history just shows up as an early `from`.
- **Cost:** pushes are coalesced, at most one in flight per session, with the latest state winning. The mod-side diff costs O(messages) hashing per hook. That is cheap next to serializing 1.8 MB, and the hashes are cached by message identity when the engine returns the same objects.
- **Meta:** title, branch and PR keep today's throttled lookups (`readMeta`) and ride along when they change.
- **Ending:** `turn.complete` sends `{ ended: true }` for the live turn, which seals it.

The daemon turns messages into the structured model (D4). The mod sends raw `SessionMessage` rows plus meta, so modeling rules live in one place and can change without a mod upgrade.

### D4. Data model and storage

```
Session { id, seq, meta, turns: Turn[], files: EditedFile[] }
Turn    { n, rev, sealed, prompt, items: (Text{md} | Tools{calls: Call[]})[], failed }
Call    { id, name, label, status: running|done|failed, inRef, outRef, inBytes, outBytes }
```

- **Splitting into turns:** turns are split on user messages with text, as `toMarkdown` does today. System-reminder and command markup is stripped (same `clean` rules).
- **Tool I/O:** inputs and outputs are stored as separate blobs, addressed by content: `sha1` of the content gives the `inRef` and `outRef`.
- **On disk:** `~/.claude/markdown-preview/sessions/<id>/`:
  - `index.json`, rewritten on change (atomic tmp + rename); `state.json`, what ingest needs to resume after a restart (the authority; the index is regenerated from it)
  - `t/<n>.<rev>.json` and `t/<n>.<rev>.text.json` (search text and counts), written when the turn is sealed and never rewritten. A turn's `rev` is the session `seq` at which its content last changed, so a sealed turn rewritten by a resync or compaction lands in a new file and old revs stay readable
  - `blobs/<hash>`, immutable, per session (so the blob route is `GET /api/s/<id>/blob/<hash>`, still `immutable`)
  - `live.json` (the unsealed turn) and `live.msgs.json` (raw messages of the last turn, so the next delta can recompute it), both rewritten
- **Ingest edge cases:** a push whose messages already match what is applied is accepted whatever its base and changes nothing (same seq, empty change summary). `from: 0` skips the common prefix with the applied messages. A `from` before the last turn's first message answers `409 resync` (older raw messages are not kept).
- **In memory:** the index records, the live turn and the last turn's raw messages, plus an LRU (50) of sealed turns.
- **Size:** there is no size cap. Blobs larger than 1 MB are stored whole but served truncated, with a "load full" link.

### D5. HTTP and SSE interface

TCP routes (token + Host checked); every `/api/s/<id>/...` route is per session. Responses over 1 KB are brotli/gzip-compressed (`Vary: Accept-Encoding`); fonts are not.

| Route | Caching |
| --- | --- |
| `GET /s/<id>` → conversation shell; `GET /f/<hash>` → document shell | `no-cache` + ETag |
| `GET /assets/<path>` → bundled app files (content-hashed names, traversal-safe) | `public, max-age=31536000, immutable` |
| `GET /api/s/<id>/index` | `no-cache`, ETag = `"<seq>"`, 304 on `If-None-Match` |
| `GET /api/s/<id>/t/<n>?rev=<rev>` | sealed with `rev`: `immutable` (an older rev is served from its kept file, 404 if none); sealed without `rev`: `no-cache` + ETag = rev; live: `no-store` |
| `GET /api/s/<id>/blob/<hash>` | `immutable`; over 1 MB only the first 1 MB (cut on a UTF-8 boundary) with `X-Mdp-Truncated: <fullBytes>`; `?full=1` serves all |
| `GET /api/s/<id>/file?path=<abs path>` → an edited Markdown file | `no-cache`, ETag = content hash; 404 unless in the session's edited set and Markdown |
| `GET /api/s/<id>/search?q=&in=` | `no-store` |
| `GET /s/<id>/theme.css`, `GET /s/<id>/custom.css` | `no-cache` + ETag |
| `GET /api/s/<id>/events?since=<seq>` (or `Last-Event-ID`) | SSE |

Socket routes (no token): `POST /ingest` (IngestResult as JSON, status 200/400/409), `GET /health`, `POST /admin/exit`. The document data routes (`/api/f/<hash>/...`) come with group 12.

SSE events (`id:` is the session seq; types in `src/shared/model.ts` as `SseEvents`):

| Event | Payload |
| --- | --- |
| `version` | `{ assets }`, first on every connect (no `id`) |
| `index` | the full new index (it is small) |
| `turn` | `{ n, rev }` |
| `live` | `{ n, rev, fromItem, items }`, the changed tail inline, so a live update costs no extra request |
| `file` | `{ path, hash }` |
| `style` | `{}` when theme options or the custom CSS file change |

Each session keeps a ring of its last 256 events. `since` inside the ring replays only what was missed; older (or ahead of a restarted daemon) gets the current `index`, a `turn` event per sealed turn with `rev > since`, and a `live` event with the whole live turn. A heartbeat comment goes out every 15 s.

### D6. Page: Solid + Vite, two entries, one worker, lazy Mermaid

- **Build:** a Vite multi-page build into `dist/web/`: `conversation.html`, `document.html`, shared chunks, `md.worker.js` and a separate `mermaid` chunk. `dist/` is committed so a plugin install needs no build. `npm run build` regenerates it.
- **State:** Solid stores hold the index (prompts, revs, files) and a per-turn record (`unloaded | loading | data`). Fine-grained signals update badges, counters, the pill and the stuck prompt without re-running components (the reason Solid won over Preact; see the exploration notes).
- **The Markdown worker:** runs `marked` and `highlight.js` and returns, per block, `{ key, html, kind }`. The key is a hash of the block's source.
- **The main thread:** sanitizes with DOMPurify, inserts each block once, and then never touches its inside. The live turn's tail diff works by block key: unchanged keys keep their DOM nodes.
- **Mermaid:** loaded with `import()` on the first diagram that comes into view. SVGs are cached in a `Map` keyed by `theme + source` that lives for the whole page. The contrast fix and error view carry over from today's code (`fixContrast`, `showMermaidError`).
- **Tool I/O:** fetched on expand through `/api/s/<id>/blob/<hash>`, highlighted in the worker.

*Alternatives:* Preact (VDOM re-renders on every delta), vanilla (hand-written state sync, which is today's maintenance cost).

**Implementation notes (group 9).**
- **Tool calls (`ToolCalls.tsx`, `data/blobs.ts`):** a group is a `<details>` whose summary shows the count, tool names (`Bash ×3, Read`), failures and the running call; each call is a nested `<details>`; call rows are only in the DOM while their group is open. A call's input and output are `BlobPart`s that mount only while it is open, so nothing is fetched before. Blobs are fetched through a 4-wide queue and cached by hash (immutable); a truncated one (`X-Mdp-Truncated`) shows a notice and a "Load full" button (`?full=1`). Text goes through the Markdown worker as a fenced block (input as `json`), so highlighting stays off the main thread and long blocks insert in chunks.
- **Open state:** kept in a store in `ui.ts` keyed `g:<first call id>` / `c:<call id>`, as overrides over the `toolsOpen` base. `setAllTools(open)` (used by the header button; group 10 binds `e` to `toggleAllTools`) sets the base and clears the overrides. It covers groups and calls, including those in turns that are not mounted. Deviation: expand all opens calls too, so every mounted call fetches its blobs (through the queue); only mounted turns do.
- **Diagrams (`src/web/diagrams/`):** `index.ts` keeps a state per placeholder; `attachDiagram` runs from `finish()` in `render/md.ts` (after the title is set). An `IntersectionObserver` with `rootMargin: 200% 0` (two screens) triggers the render; `import('./mermaid-engine')` is the lazy chunk (`mermaid-engine-*.js`). Renders are serial, a frame apart. The cache holds the contrast-fixed SVG (or the error) by `theme + source` for the page's life; a block attached with a cache hit shows it at once, with no render. The contrast fix needs computed styles, so it runs in a hidden attached box before caching. A theme toggle closes the full-screen view and re-renders the diagrams that are near; far ones render on approach. `window.__mermaid = { loaded, renders }` is a test probe.
- **Full screen (`view.ts`):** steps through the diagrams of the enclosing `section.turn` (or `.doc-body`), rendering the target first (failed ones are skipped); the view owns `←`/`→`/`Esc` with a capturing listener and sets `overlayOpen` in `ui.ts` so the group 10 keymap yields.

### D7. Virtual list: custom, built on top of `content-visibility` (a `virtua` spike confirmed it)

The list is turn-granular. The structure is a column of `<section data-n>` elements, one per turn in the index, always present (cheap even at thousands of turns):

- **Sections far from the viewport** are empty, with a reserved height. The height comes from a measured-height cache keyed by `(n, rev, widthBucket)` and kept in `sessionStorage`; without a measurement, an estimate based on prompt and item count is used.
- **Sections near the viewport:** an `IntersectionObserver` (with a `rootMargin` of 200% vertically) mounts the turn body when its section gets close, and unmounts it when it moves more than 4 screens away. That gap gives hysteresis, so the reader can scroll back and forth without churn.
- **Inside mounted turns,** `content-visibility: auto` with `contain-intrinsic-block-size: auto <h>` lets the browser skip painting long turns. Chromium only (`html.cv`): in WebKit these items flip between their intrinsic and real size while they sit near the viewport edge, which moved the page by thousands of px in the scroll-up test.
- **Scroll anchoring is done by the list, with native `overflow-anchor` off.** In follow mode the list pins to the bottom. Otherwise it anchors to the content at the top of the screen: after each layout change (a `ResizeObserver` on the mounted sections) it measures how far an element picked under the header drifted from where it was, given how far the page scrolled, and scrolls that away in the same frame. Native anchoring was dropped because Chromium applies its adjustment a frame after the layout change (one painted frame with the content displaced), it is applied inconsistently around our own corrections in WebKit, and Safari has none; one rule serves every browser. The anchor element is picked in observer callbacks and, while the page moves, once per frame from a `requestAnimationFrame` (an old anchor would be far from the screen after a jump and could not see a change next to the content being read); no layout is read inside a scroll handler. The section for a navigation target is the anchor right after a jump.
- **No `id="turn-N"` on sections:** with a `#turn-N` address the browser re-scrolls to the element whenever content above it changes while the page loads.

**Spike result (7.1).** Same fixture (`e2e/fixtures/big.ts`: 60 turns, 2.0 MB of Markdown, long replies, ~6 code fences and ~7 tool calls per turn, Mermaid fences), Chromium, 1280x800, scripted scroll of the whole session at 500 px/frame, once with the custom list and once with `virtua`'s `WindowVirtualizer` (`itemSize` 900, `bufferSize` 400, same `TurnView`, a minimal pin-to-bottom `ResizeObserver` added since virtua has no follow mode):

| | custom | virtua |
|---|---|---|
| long tasks over 50 ms | 0 | 0 |
| frame p50 / p99 / max | 17 / 25 / 33 ms | 17 / 35 / 49 ms |
| turns mounted at most | 4 | 4 |
| drift of an element while scrolling up 6000-10000 px through turns taller than their stand-ins | 0.5-0.7 px | 0 (its own shift correction) |
| opens at the end, follow held across 3 live pushes | yes | yes (with the added pin) |
| sticky prompt pinned under the header inside an item | yes | yes (works inside its items in Chromium; the claim above that absolutely positioned items break it did not hold for `WindowVirtualizer`) |

Decision: the custom list stays; `virtua` is not used (the dependency is removed). The two are close; the custom list has the better frame times, has a stuck/current-turn answer for turns that are not mounted (sentinels live in every section, `virtua` would need its offsets cache for that), keeps the hysteresis explicit and needs no new dependency. `virtua`'s advantage is its exact shift compensation; the anchor-drift correction above gets within a pixel. Not measured: WebKit with `virtua`.

The unmeasured-height estimate is `(60 + 26 x promptLines(1-4) + 260 x items + 180 x codeBlocks + 320 x diagrams) x k`, with `k` the measured/estimated ratio over the turns measured so far on this page (clamped 0.35-3, reset when the width bucket changes). A least-squares fit on the fixture's 60 turns gave about 57 + 504 x items + 633 x code blocks (a heavy fixture: mean turn 7700 px), so `k` rises to its clamp there; typical agent turns are far shorter and the unit costs above are tuned for those. Measured heights are cached in `sessionStorage` per `(n, rev, width bucket of 60 px)`.

### D8. Sticky prompts and the current turn

- **Stickiness:** each section holds a *bar* (`.sticky-prompt`, `position: sticky; top: calc(var(--header-h) + 8px)`), a constant-height two-line summary of the prompt taken from the index (`--sticky-h`). It has a negative bottom margin of its own height, so it takes no space and the in-flow prompt underneath keeps its place and stays whole. The section's bottom padding is as tall as the bar, so the next turn's prompt arrives right behind it and pushes it off with no JS. Clamping the in-flow prompt itself was rejected: the box would shrink at the moment it sticks and move everything below it.
- **Detecting stuck:** a zero-height sentinel is the first child of every section (mounted or not). An `IntersectionObserver` whose root is the band from far above the page down to a line just under the header's bottom edge reports the sentinel as intersecting while it is above the line. (A plain "crossed the line" test misses sentinels that jump from below to above in a turn jump or a scrollbar drag, because IntersectionObserver only reports entering and leaving.) The section gets `.stuck`, which fades the bar in. The line is where the section's top is hidden behind the header, so the previous turn's bar, parked above a turn that was just navigated to, never peeks out.
- **When stuck,** the bar clamps the text to two lines (CSS `line-clamp`), with an ellipsis. There is no layout read on scroll.
- **Current turn:** the highest-numbered section whose sentinel is above a second line, 44 px under the header (so a turn scrolled to its start counts as current), or turn 1. It drives the address (`history.replaceState`, throttled to 200 ms; `#turn-N` only while follow is off, so a reload of a followed session still opens at the end), the turn counter, the turns list and the files panel (through the `currentTurn` signal).
- **Long prompts** collapse in the flow after four lines (`fourthLineBottom` measured once the prompt rendered and again on width change) behind "Read more"; the open prompts are kept in a `Set` keyed by turn number while the page is open.

### D9. Follow mode and the pill

- **Follow on:** a `ResizeObserver` on the list keeps `scrollTop` at the bottom.
- **Follow off:** set by the reader's own input that moves away from the bottom: a wheel up, a key (arrow up, page up, home), or an unflagged `scroll` event that moves up (scrollbar drag, touch). Programmatic scrolls (pinning, anchor corrections, navigation) are flagged for a short window, and the reader's wheel, touch and scrollbar press cancel that window so re-pinning while content settles cannot swallow them.
- **Follow back on:** when the reader scrolls down with the end sentinel in view, or the end sentinel comes into view after the reader scrolled. Opening at `#turn-N` does not count as scrolling.
- **The pill:** counts messages and tool calls that `live` events add (a new turn adds its prompt) while follow is off; a call finishing adds nothing. The session keeps the live turn loaded so these can be diffed.

### D10. Keys: a single keymap with smooth scrolling

- **One table:** a single table maps keys to actions. The input-focus check and the full-screen diagram overlay are handled once, before the table.
- **Smooth scrolling:** `j`/`k` drive a `requestAnimationFrame` scroller with velocity while the key is held, instead of relying on `scrollBy({behavior:'smooth'})` repeats. Repeated smooth scrolls stutter and fight each other on key repeat.
- **Turn navigation:** `h`/`l` go through the index (no DOM needed), scroll to the section, then let the virtual list mount it.
- **Cross-turn `[ ] { }`:** uses the index's per-turn counts of code blocks and diagrams, which the daemon computes from the Markdown.

**Implementation notes (group 10).**
- **Files:** `keys.ts` (the keymap and the scroller), `steps.ts` (`] [ } {`), `viewport.ts` (geometry and waiting helpers), `search/state.ts` (engine), `search/matches.ts` (DOM matching and painting), `search/SearchBar.tsx`. `App.tsx` installs the keymap and the search engine; `ui.ts` gained `filesPinned`/`toggleFilesPinned`, and `App` mirrors it as `body.files-pinned` (group 11 hangs the panel off either).
- **Order of checks:** `overlayOpen` first (the keymap does nothing), then `Ctrl/Cmd+F` (the only modifier key), then Ctrl/Alt/Meta and text fields (`input` except checkbox/radio/button, `textarea`, `select`, contenteditable). `Space` also yields on a focused button, `summary`, link or checkbox, so it still presses them.
- **Turn keys:** `h` goes to the start of the current turn when its top is above the start position by more than 4 px, else to the previous turn; `l` on the newest turn is `scrollToEnd` (follow on). `g` is `scrollToTurn(1)`. Jumps are instant (only `j`/`k` are smooth).
- **Scroller:** one rAF loop. A held `j`/`k` accelerates from 520 to 1700 px/s; a tap goes at least 84 px; keyup (or blur/hidden) stops. `d`, `u`, `Space` are eased glides (exponential, about 250 ms) that add up when pressed again. Fractions are carried between frames. Every move calls `userScroll()` first. `Space` moves `innerHeight - barBottom - 24` px, where `barBottom` is the header plus the 8 px gap plus the bar (`2.9rem`, constant: the bar is counted even when the turn is at its start and not stuck yet), so the line at the bottom lands on the first line under the bar.
- **`] [ } {`:** the block lists are DOM queries limited to prompts and assistant text (`.user-prompt`/`.assistant-msg` `.code-wrap` and `.mermaid-block`), the same scope as the index counts (tool-call code is not counted). The landing line is the bar's bottom + 6 px. The turn holding that line is searched first (waiting for it to be `data-ready`), then the neighbours by the index counts; the target turn is `scrollToTurn`ed, waited for until it is ready and has at least the counted blocks (6 s limit), and the block is landed, re-checked up to four times at 120 ms. If the count and the page disagree (an indented code block is a `.code-wrap` but is not counted) the turn is skipped when it has none. The section now carries `data-ready` (set once its text has rendered) for this and for search.
- **Search:** scope (this turn / all turns) and filters are remembered (`cp-search-all`, `cp-search-in`, as before); Alt+A/P/R/T/C/D by `event.code`. "All turns" asks the daemon (`/search?q=&in=`) for the turns with hits and their counts; "this turn" searches the DOM of the turn that is current when the search starts, and runs again (without jumping) when the current turn changes. Matches are found in the DOM of mounted turns by walking text nodes (a match across an element boundary, e.g. `**a** b` for the query `a b`, is missed in the page though the daemon counts it) and painted with the CSS Custom Highlight API (`::highlight(search-hit)`, `search-current`); without it, `<mark>` elements wrap the text and are unwrapped before the next pass. A diagram is one hit, matched by its `data-source` and outlined. A `MutationObserver` on `#content` re-marks (150 ms debounce, in slices under 10 ms) when turns mount or content renders.
- **Stepping:** within a turn through its DOM list; past its end to the next (previous) turn that the daemon reports, wrapping around. Entering a turn: `scrollToTurn` if it is not mounted, wait for `data-ready`, open the tool calls that hold the query (checked against the blobs through the blob cache, the group and the call), wait for their text to render, wait for the layout to be still for four frames, mark, then scroll. A match near the top of its turn lands with the turn start under the header (so the counter names the turn); otherwise a third of the way down the free area. A match inside a collapsed prompt expands it. If the daemon counted something the page does not show, the next hit turn is tried. The count shows `k/total`; `total` is the daemon's, except for the turn being stepped through, whose own DOM count is used.
- **Deviation:** a hit in a tool call is found per call by reading its (possibly truncated, first 1 MB) blobs in the page; a hit past the cut-off is counted by the daemon and not shown. Enter right after typing runs the pending search at once and lands on its first match instead of stepping.
- **Fix in the list controller found by the `g` test:** the end sentinel's observer entry can describe the page from before a jump, which turned follow back on right after `G` then `g`; the entry and the "landing with the end in view" check now measure the sentinel's position when they run.

**Implementation notes (group 11).**
- **Files:** `files.ts` (peek/pin state, relative paths, history), `FilesPanel.tsx`, `FileView.tsx`; `ui.ts` gained `openFile` and `fileNav`; `filesOpen` is gone. One model: hovering the right-edge strip (`.files-edge`), the header button or the panel peeks (closes 250 ms after the pointer leaves); the header button, the panel's Pin button and `F` pin (`body.files-visible`/`.pinned`). The panel lists the current turn's files (`currentTurn`) with paths relative to the workspace and the edit tools used, and has an "All turns" toggle (edit count and turn numbers instead of tools). Tools come from the inputs of the turn's edit calls, read through the blob cache (the index's `EditedFile` carries no tool, and `Call.label` cuts paths at 80 chars).
- **File view:** a fixed overlay under the header with its own scroller; the conversation stays mounted and untouched beneath, so Back needs no restore at all (scrollY, anchor and follow are simply not touched; verified within 2 px). Opening pushes a history entry (`state.mdpFile`, same URL); Esc, the button and browser Back/Forward all go through `popstate`. While it shows: the list controller ignores wheel/keys and does not rewrite the address; the keymap does nothing except `w`/`F`; search cannot open (and closes); j/k/d/u/Space/g/G/Esc are handled by the view. A `hashchange` caused by Back (a stale `#turn-N` on the entry) is ignored for 400 ms (`fileNav.backAt`).
- **Live:** the daemon polls (default 400 ms, `fileMs`) size+mtime of the edited Markdown files (at most 200 per session) of sessions with an open page, and broadcasts `file {path, hash}` on a change (the first sight records a baseline). The page refetches `/api/s/<id>/file?path=` on a matching event and after a reconnect, renders through the shared worker (block-keyed, so the view keeps its scroll). Measured 80-400 ms from write to visible.
- **Deviations:** polling instead of `fs.watch`; relative links and images inside a shown file are not rebased (the document page has `/api/f/<hash>/rel/`, the session route has no equivalent); a non-Markdown file shows its path and a notice (the daemon only serves Markdown); the panel overlays the conversation and does not shift it.

### D11. Search on the daemon

`GET /api/s/<id>/search?q=&in=prompts,responses,tools,code,diagrams` returns `{ turn, item, count }` hits.

- **Plain-text extraction:** the daemon keeps per-turn plain text by kind. It's built once per sealed turn and cached on disk next to `t/<n>.json`.
- **On the page:** the page marks hits in mounted turns. Stepping to a hit in an unmounted turn scrolls there, mounts the turn, then marks the hit.
- **Tool I/O search** goes to the blobs, which are on the same disk.

This replaces today's practice of parsing every turn in the browser for "All turns".

### D12. Plugin upgrades

- **Version announcement:** each mod sends its plugin version in its pushes and in `daemon --ensure`.
- **Replacing the daemon:** a newer version than the daemon's makes the CLI ask the daemon to exit (`POST /admin/exit` on the socket), then start the newer one. The newest-root resolution reuses today's `newestRoot` logic.
- **Reconnecting pages:** pages see their SSE stream drop, reconnect with backoff, get a `version` event with new asset hashes, and reload.
- **No downgrades:** an older mod never replaces a newer daemon. It keeps pushing, because the ingest format is versioned and the daemon accepts older formats.

### D13. Document page

`mdp <file>` makes the daemon watch the file (`fs.watch` on its directory, as today, because editors replace files) while at least one page is subscribed. The page is `document.html`, which shares the Markdown worker, the Mermaid chunk and the styles. Relative links resolve through `GET /api/f/<hash>/rel/<path>`, which serves files beside the document and only below its directory. The per-file background watcher and its `watch.pid` are removed. Piped input is stored as a snapshot document with no watcher.

Implementation (docs.ts, cli.ts):
- **Registration:** `POST /doc` on the socket with `{path}` or `{snapshot:{name,md}}` answers `{hash}`: the first 16 hex chars of sha1 of the absolute path (of name + content for a snapshot). The registry is persisted to `docs.json` beside the run dir (snapshots as `snapshots/<hash>.md`; `--docs-file` / `MDP_DOCS_FILE` override), so links survive daemon restarts.
- **TCP:** `GET /f/<hash>` (shell), `GET /api/f/<hash>` (`{path, name, md, gone, snapshot}`, ETag), `GET /api/f/<hash>/events` (SSE: `version` on connect, then `doc` / `gone` `{hash}`; the page refetches on each and on every reconnect), `GET /api/f/<hash>/rel/<path>` (realpath check against the document's real directory; `..`, absolute paths, escaping symlinks and directories answer 404; sent with `Content-Security-Policy: sandbox` and `nosniff`), `GET /f/<hash>/theme.css` and `custom.css`.
- **Watching:** `fs.watch` on the directory with a 50 ms debounce, plus a 2 s poll for folders whose events do not arrive, both only while at least one SSE page is open. A missing file is `gone` (last content kept); it recovers with a `doc` event when the file returns.
- **Look:** documents have no session options, so `theme.css` / `custom.css` use the options of the most recently active session (newest session directory), else `github`; `?theme=<name>` on the page address overrides the theme. There is no live style swap on the document page.
- **CLI:** `bin/mdp.mjs` is a launcher that imports `dist/mdp.mjs` (found through `realpath` of the symlink). `mdp <file>`, `mdp url <file>`, `mdp open <url|path>` (a path becomes a document), `... | mdp [-]`, flags `--browser --down --no-open`. `mdp url` and `--no-open` print the full address with the token; opening commands print it with the token elided. `--fg` and `--full` are accepted and ignored.
- **Diagrams:** rendered by the shared lazy Mermaid chunk (D6 implementation notes), with the same pan/zoom, full screen and error view.

### D14. Themes and custom CSS

`themes.ts` moves to a module shared by the daemon and the page. The mod sends its options (theme, colors, custom CSS path) with its pushes. The daemon serves `/s/<id>/theme.css`, and serves the user's custom CSS read fresh from disk. A change emits a `version`-like `style` event, and the page swaps the stylesheet in place without reloading.

## Risks / Trade-offs

- **herdr-app panes may not load `http://127.0.0.1`.** → Verify first (task 1.1). If they refuse, keep a `file://` shell that loads the app from the daemon over HTTP, or ask herdr to allow loopback.
  - Verified 2026-12-08: a `@web` pane opened with `herdr-app do pane.split '{"direction":"right","mod":"@web","props":{"url":"http://127.0.0.1:<port>/"},"focus":false}'` loaded the page, opened an `EventSource` that stayed connected, and received one event per second (the page beacons each one back). A `Set-Cookie: k=...; HttpOnly; SameSite=Strict; Path=/` from the page response was sent back on every later request (fetch and SSE), so D2's cookie works. No fallback needed. `herdr-app do pane.close '{"pane":"<id from split>"}'` closes the pane; the SSE connection closed with it.
- **The organization's web-fetch policy may refuse the Unix-socket `$.http.fetch`.** → The mod falls back to `$.process.run(['node', mdp, 'push'], { stdin })`, which does the same POST from Node.
  - Verified 2026-12-08: a throwaway plugin whose `session.start` hook POSTs with `$.http.fetch('http://localhost/ingest', { method: 'POST', body, socketPath })` reached a Node server on the Unix socket during `claude -p "say ok" --plugin-dir <dir>`; the server logged `POST /ingest host=localhost {"hello":"from mod"}`. The `mdp push` fallback (task 5.5) is not needed on this machine and policy; keep it only if a stricter policy shows up. Note: the type docs limit the socket path to about 100 bytes, so `ingest.sock` must live in a short path (macOS allows 103), and `~/.claude/markdown-preview/run/` must stay short.
- **The daemon isn't running when an old bookmark is opened.** → The page cannot start it. A connection error page tells the reader to run `/mdp` or `mdp open`. Links opened by `mdp` always start it first.
- **Sticky prompts and virtualization:** stuck prompts need real sections in normal flow, which rules out absolute-positioned virtualization libraries. → The custom list keeps sections. The `virtua` spike is limited to mount management.
- **Cost of the diff in the mod:** hashing every message on every tool call is O(n). → Hash only messages from the last acknowledged count minus a small window. Do a full rehash only when the count shrinks (compaction).
- **Height estimates for never-measured turns** make the scrollbar inaccurate in long sessions. → Accept it. The pill, `g`/`G` and `h`/`l` don't depend on it, and the cache fills as the reader scrolls.
- **A committed `dist/`** bloats diffs. → Mark it `linguist-generated`, and have CI check that it matches a fresh build.
- **The page can't load when the daemon is down,** a new failure mode compared with `file://`. → The `--ensure` startup in every entry point, the idle exit set long (30 minutes), and the connection error page.

## Migration Plan

1. Ship the daemon and the new page behind the same `/mdp` command. On first run, the mod stops writing `data.js`, `_assets` and per-session folders.
2. Old `file://` pages keep showing their last state. The old shared `_assets/app.js` is replaced once with a page that says "This preview moved: run /mdp", so open old pages tell the reader where to go.
3. `mdp` CLI users relink nothing: the same `bin/mdp.mjs` path gains the daemon.
4. **Rollback:** reinstall the previous plugin version. The old mod writes the old files again, and nothing else depends on the daemon.

## Open Questions

- The idle-exit period (30 minutes or longer) can be tuned after use.
- The exact estimate formula for unmeasured turn heights is left to the spike.
