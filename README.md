# claude-markdown-viewer

<img width="1287" height="998" alt="file-8cead5d4d476b97936fed3e944743bd7" src="https://github.com/user-attachments/assets/470890b2-50dd-494c-96f5-665753d4afe2" />

A Claude Code mod that shows the current conversation as a live Markdown page in your browser, styled after [nvim-md-preview](https://github.com/ywsrock/nvim-md-preview). Run `/mdp` to open it.

## Install

```
/plugin install markdown-preview --marketplace ofirgall/claude-markdown-viewer
```

Or from a shell: `claude plugin install markdown-preview --marketplace ofirgall/claude-markdown-viewer`. In the desktop app: **+** → **Plugins** → **Add marketplace** `ofirgall/claude-markdown-viewer` → **Add plugin**.

Needs Node 18 or newer on the machine (the preview daemon and the `mdp` command run on it). After you update the plugin, open pages switch to the new version within a few seconds, without restarting the session.

## Use

Run `/mdp` in Claude Code. It opens this conversation's page: in a herdr-app web pane when Claude runs inside herdr-app, else in the browser. `/mdp --browser` always uses the browser. If neither can be opened, it prints the address (`http://127.0.0.1:<port>/s/<session>?k=<token>`).

The page shows the conversation as turns (a prompt and its answer), live as it grows: a prompt appears when Claude starts on it, a tool call shows as running until it returns, and the reply grows as Claude writes it. While Claude works, a spinner with "Working…" sits at the end of the conversation (a still dot with reduced motion). It opens at the end of the newest turn and follows it; scrolling up stops following, and reaching the end (or `f`) follows again. The header has the conversation's title, workspace, git branch, pull request and id.

- **Diagrams** (Mermaid): each is titled by the closest heading above it. Drag to pan, Ctrl/⌘ + scroll or pinch to zoom. ⛶ or a double-click opens one full screen, where ‹ › or ←/→ step through the turn's diagrams. A diagram that fails to parse shows the full error and its source with the bad line marked; its copy button copies both.
- **Tool calls** in a row fold into one group; each call opens to its input and output (loaded when opened; a very long one shows a "Load full" button).
- **Long prompts** collapse after 4 lines behind "Read more", and the prompt of the turn on screen stays pinned under the header.
- **Edited files:** the files Claude edited in the turn on screen are in a right panel. Hover the window's right edge or the header's file button to open it; click the button or press `F` to keep it open. Markdown files open rendered in the page, live as Claude edits them, and Esc returns to exactly where you were.
- **Search** (`/` or `Ctrl+F`) covers this turn or all turns; the buttons (or `Alt+A` for the scope, `Alt+P/R/T/C/D`) filter prompts, responses, tools, code and diagrams. Enter and Shift+Enter step through matches.
- **Asks from Claude** (a question, plan approval, a permission prompt or an MCP elicitation) show an "asking" banner above the composer (at the bottom of the page when there is no composer), which never covers the end of the newest turn. Click it or press `a` to open the form over the page, with the first choice focused: `↑`/`↓` move, `Space` toggles a multi-select choice, `1`-`9` pick the numbered choice (a single-select question is answered by it), `Enter` submits, and "Other" takes free text. A plan offers approve or reject with optional feedback; a permission ask offers the terminal's choices; an elicitation has its fields with required marks and Accept, Decline and Cancel. `Esc` closes the form and leaves the ask open (the banner stays and the terminal's dialog is unchanged). The first answer wins wherever it is given: when the terminal or the phone answers first, the form closes within 2 seconds and says where it was answered, and a late answer from the page is refused with the reason. An ask that cannot be answered from a page shows its content and "answer on the computer", with no Submit. With several open asks, ‹ › step through them. The page's keys are off while a form is open.

### Keys

| Key | Action |
| --- | --- |
| `j` / `k` | Scroll down / up (hold to speed up) |
| `d` / `u`, `Space` / `Shift+Space` | Half a screen / a screen down, up |
| `h` / `l`, `←` / `→` | Previous / next turn (previous goes to the turn's start first) |
| `g` / `G` | First turn / the end of the newest turn |
| `f` | Follow the newest turn on or off |
| `]` / `[` | Next / previous code block (across turns) |
| `}` / `{` | Next / previous diagram (across turns) |
| `/`, `Ctrl+F` (`⌘F`) | Search; `Esc` closes it |
| `t` | Turns sidebar |
| `e` | Expand or collapse all tool calls |
| `w` | Content width 50 / 70 / 95% |
| `F` | Pin or unpin the edited-files panel |
| `H` | Pin the header open, or collapse it back to a strip that opens on hover |
| `r` | Reload the page |
| `a` | Open the form of the pending ask (shown by the "asking" banner) |
| `i` | Focus the composer (below the conversation) |
| `m` / `M` | Open the permission-mode picker / the model, effort and thinking picker (when the session's controls are available); arrows move, Enter or Space picks, `Esc` closes |
| `Cmd+.` / `Ctrl+.` | Stop Claude's running turn (also from the composer, which keeps its text and focus); nothing when no Stop button shows |
| `Esc` | Close search; leave a file view or a full-screen diagram; close an ask form (the ask stays open); in the composer, save the draft and leave it |

Keys are off while a text field has the focus, an ask form is open, or a control picker or its confirmation is open.

## Write the next prompt from the page

When the session's agent can be reached, a one-line composer sits under the conversation (it grows up to a third of the window; on the phone layout it stays a bar above the keyboard and grows in place up to 40% of the visible screen, with Send and Steer inline). It edits the agent's *draft*, one per agent, which agents-bridge keeps and other editors (an `$EDITOR` round trip, Neovim, the agent's own prompt box through a plugin) can edit too. There is no composer for an ended session or an agent nothing can reach, and it appears or goes within seconds when that changes.

| Key (in the composer) | Action |
| --- | --- |
| `i` | Focus it (from the page) |
| `Esc` | Save the draft and give the keys back to the page |
| `Cmd/Ctrl+Enter` | Send the text as the agent's next prompt; the draft is cleared on success, kept with the reason on failure |
| `Alt+Enter` | Steer the agent while it works (only shown when the agent supports it) |
| `Cmd/Ctrl+.` | Stop Claude's running turn; the text and the focus stay |

The composer also has a **Send** button, and a **Steer** button when the agent supports steering, which do what `Cmd/Ctrl+Enter` and `Alt+Enter` do. Both are disabled while the box is empty, and clicking them keeps the caret in the box. A prompt sent while Claude is mid-turn waits for the turn to end: it shows as a one-line "Queued — Claude is busy" row in the bar (two at most, then "+N") until it enters, the Send button says it will wait, and a send that never enters becomes an error line with its reason and its text back in an empty draft.

**Syncing** happens at focus boundaries, never per keystroke: the draft is fetched when you focus the composer (and when the tab or window becomes visible or focused) and written when you leave it (blur, tab hidden, window blur, `Esc`). If the draft changed elsewhere while you typed, a "changed elsewhere" marker shows; if both sides changed, the conflict shows both texts and you choose "keep mine" (write over it) or "take theirs" (drop your text). Replaced drafts go to a per-agent history.

### agents-bridge

The composer talks to [agents-bridge](https://github.com/KoalaVim/agents-bridge), a separate program that keeps one draft per agent and delivers it to the agent: through a plugin (this one, for Claude Code), or through the agent's `$EDITOR` round trip (Ctrl-G) for agents without one. The viewer, this plugin and editors such as KoalaVim are all its clients. Install it so `agents-bridge` is on your `PATH`; the plugin starts it (`agents-bridge serve --detach`) when a session starts, and the viewer connects to whatever bridge is running.

To make Ctrl-G go through the bridge, point the agent's `$EDITOR` at it, in the shell that starts the agent:

```sh
export EDITOR="agents-bridge editor"
```

The bridge finds the agent from its terminal (`AGENTS_BRIDGE_AGENT`, `HERDR_PANE_ID`, `HC_TERMINAL_ID`). When no bridge is running or nothing can take the prompt, it runs your own editor instead, so Ctrl-G never hangs or loses the prompt: `$AGENTS_BRIDGE_FALLBACK_EDITOR`, then `$VISUAL`, then `$EDITOR`, then `vi`.

#### Ctrl-G in a KoalaVim pane beside the agent

With [kv](https://github.com/KoalaVim/kv) installed, Ctrl-G can open the prompt in a light [KoalaVim](https://github.com/KoalaVim/KoalaVim) pane split next to the agent (herdr or herdr-app), kept in step with this page's composer. `:q` puts the text back in the agent's prompt box, not sent. Set it for the agents only, so `git commit` and other programs keep your usual editor:

```zsh
# ~/.zshrc (or a file it sources)
if type kv &> /dev/null; then
	claude() { EDITOR='kv --edit-prompt' VISUAL='kv --edit-prompt' command claude "$@"; }
	codex() { EDITOR='kv --edit-prompt' VISUAL='kv --edit-prompt' command codex "$@"; }
fi
```

The same lines live in [ofirgall/dotfiles](https://github.com/ofirgall/dotfiles/blob/master/packages/shell/zsh/my-zsh-conf/env.zsh), ready to copy.

- **Where the pane opens** comes from agents-bridge, not KoalaVim: `config.json` in the bridge's state dir (`~/Library/Application Support/agents-bridge` on macOS, `~/.local/state/agents-bridge` on Linux), for example `{"editor_pane":{"direction":"down","size":0.4}}` for a bottom pane at 40%. The default is `right`, `0.5`. Restart the bridge (`agents-bridge stop`) to apply it; `agents-bridge config` prints what is in effect.
- **Closing is instant** when this plugin is a version with the agents-bridge client: it registers the session with the bridge, which hands the text straight to Claude Code. With an older plugin, or an agent without one, the bridge falls back to pressing Ctrl-G again and writing the text through the `$EDITOR` round trip, which takes a second or two.

**Without agents-bridge** everything else works as before; there is just no composer. `mdp bridge --ensure` prints the bridge's `{port,token,editor}`, `{"missing":true}` when it is not installed, or `{"error":...}`. The protocol is specified in agents-bridge's `SPEC.md`; the viewer's copy of its types is `src/shared/prompt-protocol.ts`.

## Any Markdown file: `mdp`

`mdp` shows any Markdown file on the same page, with the same look, live as the file changes. Put it on your PATH (the plugin's `bin/mdp.mjs` is a small launcher for `dist/mdp.mjs`; it finds `dist/` through the link):

```sh
ln -s "$PWD/bin/mdp.mjs" ~/.local/bin/mdp
```

```sh
mdp notes.md             # open it (a herdr-app web pane inside herdr-app, else the browser)
mdp notes.md --browser   # the browser, even inside herdr-app
mdp notes.md --down      # in herdr-app: split below, not to the right
mdp notes.md --no-open   # print the page's address instead of opening it
mdp url notes.md         # print the page's address
mdp open <url|path>      # open any page (a path is shown as a document) the same way
some-cmd | mdp           # show piped Markdown (a snapshot that does not update)
mdp --help
```

`mdp` registers the file with the preview daemon (started on demand) and opens `/f/<hash>?k=<token>` there. The daemon watches the file's folder only while a page shows it, so editors that replace the file are handled, and the page keeps its scroll position on each update. A deleted file leaves its last content on the page with a "gone" notice. Relative links and images resolve beside the file (only below its folder). The page lists the file's headings in its sidebar (`t`) and uses the look of your newest conversation (theme and custom CSS; `?theme=<name>` on the address overrides the theme). `/mdp` opens the conversation through `mdp open` too, so inside herdr-app it lands in a pane.

## Embed the conversation in another app: `dist/embed/`

Another web application (first herdr-mobile) can mount a session's conversation in one of its own elements. The viewer builds a self-contained bundle for that, `dist/embed/`, which is committed like the rest of `dist/`. The host does not need Solid or the daemon's pages: it gives the embed a **transport**, and every byte of data goes through it.

```json
"dependencies": { "claude-markdown-viewer": "github:<owner>/claude-markdown-viewer#<commit>" }
```

(the package is `private`, so it is consumed as a git dependency, pinned to a commit.) `package.json` exports:

| Import | File |
| --- | --- |
| `claude-markdown-viewer/embed` | `dist/embed/mdp-embed.js` (ESM, Solid bundled; types in `mdp-embed.d.ts`) |
| `claude-markdown-viewer/embed.css` | `dist/embed/mdp-embed.css`, the only stylesheet; every rule is scoped under the mount element's class `.mdp-embed`, so it cannot change the host's styles |
| `claude-markdown-viewer/embed/*` | the rest of the folder: `assets/md.worker-*.js` (the Markdown worker) and the lazy chunks (`assets/mermaid-engine-*.js` and the diagram parsers, loaded when the first diagram nears the screen, not before) |

Serve the **whole folder** from the host's origin: the worker and the chunks are found relative to `mdp-embed.js`, and a service worker can precache them for an offline start. Link `mdp-embed.css` from the page.

```ts
import { mountConversation } from 'claude-markdown-viewer/embed'

const unmount = mountConversation(document.getElementById('conversation')!, {
  session: '3f1c…',                    // the session id; transport paths are relative to it
  transport,                           // below
  layout: 'phone',                     // 'phone' (default) or 'desktop'
  theme: 'dark',                       // optional; the system's mode otherwise
  actions: [{ id: 'terminal', label: 'Terminal', onClick: () => showTerminal() }],
  on: {
    turn: (n, total) => {},            // the turn the reader is on
    ask: asks => {},                   // [{ id, kind, answerable, title }] open for the session, oldest first
    agent: state => {},                // 'reachable' | 'unavailable' | 'ended'
    status: state => {},               // the event stream: 'connecting' | 'live' | 'offline' | 'missing'
    update: ({ daemon, supported }) => {}, // the protocol check failed (below)
  },
})
unmount.openAsk('ask-id') // open the ask form on that open ask (steps to it among several); false when no open ask has the id
unmount() // also unmount.unmount(): stops the event stream, the worker, timers and observers, removes every listener and element it added
```

**Transport.** Two functions and an optional third; the paths are relative to the session API (`/api/s/<id>/` on the daemon):

```ts
interface Transport {
  fetch(path: string, init?: RequestInit): Promise<Response>
  events(path: string, on: (type: string, data: string, id?: string) => void, onState: (s: TransportState) => void): () => void
  upload?(path: string, body: Blob, o?: UploadOptions): Promise<Response>
}
interface UploadOptions {
  signal?: AbortSignal
  onProgress?(sent: number, total: number): void
}
type TransportState = 'connecting' | 'live' | 'offline'
```

- `fetch` adds the host's base URL and credentials (a Bearer token, say) and passes `init` through (method, body, `signal`, `keepalive`). The paths the viewer asks for: `index`, `t/<n>[?rev=<r>]`, `blob/<hash>[?full=1]`, `search?q=&in=`, `file?path=`, `attachments/<id>` (reads); `draft` (GET and POST), `submit` (POST) and `asks/<id>/answer` (POST) (writes). Writes need the daemon's `X-MDP: 1` header; the host adds it, as the page's own transport does.
- `upload(path, body, o)` (optional) carries a prompt's attachment (an image, a PDF or a text file, at most 20 MiB): POST `body` **unchanged** as the raw request body to `path`, which is `attachments?name=<encoded original name>`, with `Content-Type` set to `body.type`, the host's credentials, and, for a proxy that caches writes by id, a fresh `X-Request-Id` per try (the embed retries a network error or `5xx` twice by calling `upload` again). Call `o.onProgress(sent, total)` as bytes go out (`fetch` reports no upload progress, so use `XMLHttpRequest` and its `upload.onprogress`) and stop on `o.signal` (`xhr.abort()`). Resolve with the daemon's answer as a `Response`, whatever its status (`201 {id, name, kind, mediaType, size}`, or a JSON error the chip explains); reject with a `TypeError` on a network failure and a `DOMException` named `AbortError` on abort. Without `upload` the conversation shows no attach control and works as before; with it, attaching is offered once the daemon's protocol is 1.2 or newer, and an upload answered `404` (a host or daemon without the route) withdraws the control for that mounted conversation. The send then goes through `fetch` as `submit` with `{ mode, text, attachments: [<id>, …] }`. Attachments are read back through `fetch` as bytes, `attachments/<id>` (`<id>` is 32 hex characters), for the thumbnails and the viewer, never by an `<img>` or link pointing at the daemon, so a host proxy must allow `POST attachments?name=` (raw body, ≥ 20 MiB) and `GET attachments/<id>` (passing `Content-Type`, `Content-Disposition`, `Content-Security-Policy` and `X-Content-Type-Options` through). The viewer, the drop target and the composer's live region stay inside the mount element; `unmount()` aborts running uploads, closes the viewer and revokes every object URL it made (ready attachments not yet sent stay in the tab's `sessionStorage`, so a reload after the camera brings them back).
- `events(path)` opens **one** event stream at `events?since=<seq>` and returns a function that closes it. Call `on` with each event's name, its data text and its `id`; call `onState('live')` once connected and `onState('offline')` when the stream broke or ended (the embed reconnects with a backoff and `since=`). A host that cannot use `EventSource` (it authenticates with headers) builds this with the exported helper: `events: fetchEvents(fetchOverYourConnection)`.

**Protocol check.** The daemon's index names its data protocol (`protocol: {major, minor}`, also in `mdp daemon --ensure`). The embed supports one major (`SUPPORTED_PROTOCOL_MAJOR`, 1): another major shows an "Update needed" notice instead of any turns, closes the stream and calls `on.update`. A newer minor of the same major renders normally; the daemon only adds fields within a major.

**Things to know.**
- One conversation is mounted at a time, and it scrolls the **host page** (the list works on the window, as on the page), so give it a screen of its own: mount it where it starts at the top of the viewport, with no scrolling ancestor of its own. The header is sticky and the sheets are fixed to the viewport.
- The daemon's `theme.css` and `custom.css` are not part of the data API, so the embed uses its built-in light and dark palettes (`theme`).
- The phone layout reports its answers to asks as `from: 'phone'`; opening a file pushes one history entry (Back closes it).
- The desktop page never switches to the phone layout by window width. To see the phone layout on the daemon's own page, add `?layout=phone` to its address.

## Options

Set in `/plugin` (Configure), or in `settings.json`:

```json
"pluginConfigs": {
  "markdown-preview@claude-markdown-viewer": {
    "options": { "theme": "github-dark-ofir" }
  }
}
```

| Option | Default | |
| --- | --- | --- |
| `theme` | `github` | `github`, `github-dark-ofir`, `catppuccin-mocha`/`-latte`, `tokyo-night`/`-day`, `gruvbox-dark`/`-light`, `rose-pine`/`-dawn`, `dracula`, `nord` |
| `inlineCodeColor` | theme | Color of `` `inline code` `` |
| `strongColor` | theme | Color of **bold** |
| `customCss` | `~/.claude/markdown-preview/custom.css` | A stylesheet loaded last; it can override the theme's CSS variables (see `src/shared/themes.ts`) |

## How it works

One small daemon per machine (`mdp daemon`, started on demand by the mod or `mdp`, gone after 30 idle minutes with no page open) serves every page and keeps every session; the mod and the page are thin.

- **Ingest over a socket.** On session start, each tool call and each turn end, the mod diffs `$.session.messages()` against what the daemon last acknowledged and sends only the changed tail over a Unix socket (`ingest.sock`, owner-only). The daemon applies it idempotently; a gap or a compaction makes it ask for a resync.
- **Sealed, immutable turns.** The daemon splits the conversation into turns. Once a turn is no longer the last, it is written once as `t/<n>.<rev>.json` and never changes; only the live turn is rewritten. Tool inputs and outputs are stored as content-addressed blobs, so they are not part of a turn's payload.
- **Pushed as it happens.** The mod pushes when a turn starts, when a tool call starts and returns, at each model response's start and end, and while text streams (the block being written, at most every 400 ms, as a draft message the recorded one replaces). The index's `working` (the newest turn is unsealed and its mod pushed since the daemon started) drives the page's spinner; a session that ends seals its turn.
- **SSE.** The page loads a small index, then the turns it needs, and listens on a Server-Sent Events stream (`index`, `turn`, `live` with the changed tail, `file`, `style`, `version`). A page that reconnects (after a daemon restart, say) asks with `since=` and gets only what it missed.
- **Lazy blobs.** A tool call's input and output are fetched, through a small queue, only when you open the call.
- **Virtual list.** Only the turns near the screen are in the DOM; the rest are stand-ins of their measured height. Scroll anchoring is done by the page itself, so content stays put while turns above render.
- **Worker rendering.** Markdown is parsed, sanitized and highlighted in a Web Worker and inserted in chunks, so a long answer does not block scrolling.
- **Lazy Mermaid.** The Mermaid engine is a separate chunk loaded when the first diagram nears the screen; diagrams render as they approach and the SVGs are cached.
- **Upgrades.** The mod starts the daemon from the newest installed plugin version. A newer `--ensure` replaces an older daemon (never the reverse), and open pages reload into the new build on their own (the SSE `version` event).
- **Asks.** When Claude asks something (a question, a plan to approve, a permission prompt, an MCP elicitation), the mod publishes it to the daemon (`POST /ask` on the socket; the same id again changes nothing) and keeps `GET /ask/<id>/wait` open, a stream that carries one answer line and ends. The terminal's dialog is untouched. The session index lists the open ones (`asks`) and its SSE stream carries `ask` and `ask-done {id, by, outcome}`, which are replayed by `since=` like the other events. A page or phone answers with `POST /api/s/<id>/asks/<askId>/answer {answer, from: "desktop"|"phone"}` (same protection as the draft routes): `200` when handed to the mod, `409 already_answered` once one answer is delivering or the ask closed (so of two simultaneous answers exactly one wins), `410 closed` for an unknown ask (asks are in memory: gone after a daemon restart, and the mod publishes them again), `503 no_waiter` when the mod's stream is not open (the ask stays open). `GET /api/asks/events` is one SSE stream of every session's ask openings (each with its session id and a one-line summary, and all open ones on connect) and closings, for a host process that raises alerts. The mod closes an ask with `POST /ask/<id>/done {by: "terminal"|"desktop"|"phone", outcome}`.
- **Session controls (the control channel).** The daemon never calls the mod, so the mod holds `GET /control/wait?session=<id>` on the ingest socket: an NDJSON stream with one request line `{id, op, args}` per request (`stop`, `mode`, `model`, `effort`, `thinking`, `commands`). The mod answers each by id with `POST /control/<id>/result {session, ok, result | error, state?}`; requests are answered concurrently, so Stop never waits behind a mode change (mode changes wait for each other). The mod pushes the controls (`POST /controls {session, state}`: mode and the modes seen, model and its options, effort, thinking, busy/idle/waiting, the working directory) 100 ms after any change, including one made in the terminal, and the command list (`POST /commands {session, commands}`) at session start and load, after every command, and on request. It reconnects after a daemon restart (1, 2, 5 s backoff, re-starting the daemon) and re-binds on `/clear`, `/resume` and `/branch`; an older daemon that answers 404 is looked at again once a minute. Stop is the engine's own turn abort (`$.turn.abort`, no keys; a background agent alone is not a turn). The model and thinking go through the `/config` rows (the model choice is saved as your default, as in the terminal) and the effort through `/effort <level>`, queued while Claude works. The permission mode has no engine API, so the mod presses Shift+Tab through agents-bridge's `agent.keys` key `backtab` (protocol minor 2), one press at a time, waiting for the engine to report each mode (1.5 s), and stops at the target, after 6 presses, or back at the start (`mode_unavailable`). Never while a dialog waits, and while Claude works only along a path that passes no mode looser than both ends (plan, default, accept edits, auto, bypass). With an older bridge only `/plan` is offered. A prompt of the form `/name args` from the composer or any bridge client runs that slash command (`$.command.run`, waiting for idle, shown as a queued send); a name that is not a command is refused and the text stays in the draft.
- **Attachments.** A prompt can carry images, PDFs and text files. The page uploads each file as a raw body to `POST /api/s/<id>/attachments?name=<original name>` (same protection as the draft routes; a Bearer proxy needs no `X-MDP` or Origin) and gets `201 {id, name, kind: "image"|"pdf"|"text", mediaType, size, width?, height?}`; nothing is sent to Claude by an upload. The kind comes from the file's bytes, not its name or declared type: PNG, JPEG, GIF, WebP, PDF, and UTF-8 text without NUL bytes (SVG and HTML are text, never served as a page); HEIC is converted to JPEG with macOS `sips` when the page could not; anything else (archives, executables, UTF-16) is `415`. Errors are JSON `{error, message, reason?}`: `400 bad_request`, `404 not_found` (unknown session), `413 too_large` (over 20 MiB; the body is not stored) or `413 quota` (over 200 MiB stored in the session), `415 unsupported` (`reason`: `binary`, `utf16`, `empty`, `heic_unsupported`, `heic_failed`). Files are stored once per session by content (`sessions/<id>/attachments/<32 hex>.<ext>`, directory 0700, files 0600, never in the workspace); the same bytes uploaded twice answer the same id. `GET /api/s/<id>/attachments/<attachmentId>` serves one back (images inline with their own type; PDF and text as `attachment` downloads, text as `text/plain`; always `nosniff` and `Content-Security-Policy: default-src 'none'; sandbox`, cached as immutable), `404` once retention removed it. `POST /api/s/<id>/submit` takes `attachments: [<id>, …]` (at most 10, all from this session, else `400` with `reason: "unknown_attachment"`, nothing sent) beside `mode` and `text` (`text` present, even empty, is used as it is; absent, the draft is): the daemon sends Claude the text followed by one fixed `<mdp-attachments>` block naming each file's absolute path, which Claude reads with its Read tool (the mod lets it read its own session's attachments without a dialog). A text-only submit is unchanged. A slash command cannot take attachments: a submit with attachments whose text starts with `/` (after leading spaces) is refused with `400` and `reason: "command_with_attachments"`, and the composer disables Send for it. Recorded prompts that end with a valid block show as `Turn.attachments` with the block removed from `Turn.prompt`; queued sends report `attachments` (a count) and a dropped or failed one hands back its text and attachments. Retention: a file never sent goes after 24 hours, a sent one 30 days after its last send, and above 2 GiB in all sessions the oldest sent ones go first (checked at start and every 6 hours). `/health` on the ingest socket reports `sessionsRoot`, where the session directories are. Trying it against a scratch daemon (`MDP_RUN_DIR=$(mktemp -d)` and `MDP_SESSIONS_DIR` of its own; the session must have a push):

  ```sh
  curl -sS -X POST -H "Authorization: Bearer $TOKEN" --data-binary @screenshot.png \
    "http://127.0.0.1:$PORT/api/s/$SESSION/attachments?name=screenshot.png"
  # {"id":"3f…","name":"screenshot.png","kind":"image","mediaType":"image/png","size":48213,"width":1280,"height":800}
  ```
- **Proxy access.** A process of the same user (the herdr-mobile host, for one) gets the port, token and data protocol from `mdp daemon --ensure` (one JSON line, `{"port":…,"token":…,"version":…,"protocol":{"major":1,"minor":0}}`; it starts the daemon if needed), and sends the token as `Authorization: Bearer <token>` on `/api/*` instead of the cookie or `?k=`. The Host check still applies; a Bearer write needs no `X-MDP` header or Origin, and a request that carries both an Origin and the Bearer token is refused. The pages (`/s/<id>`, `/assets/`) are not served this way. `GET /api/s/<id>/status` answers `{known, live, title}` (`live`: the mod pushed since the daemon started, an ask is open, or the bridge reaches its agent), to map an agent's transcript id to its conversation.
- **Protocol version.** The session index, `/health` and `--ensure` carry `protocol: {major, minor}` (now `1.2`: `1.1` added the session controls, `1.2` attachments). Within a major version fields are only added; a client that supports one major shows an "update" notice on another.
- **Local only.** The daemon listens on `127.0.0.1`; pages need the per-install token in `?k=` (kept in a cookie after the first load). The pages use no CDN: everything is in `dist/web/`.

## Where data lives

All under `~/.claude/markdown-preview/`:

| Path | What |
| --- | --- |
| `run/` | The running daemon: `daemon.json` (pid, port, version, token; mode 0600) and `ingest.sock` |
| `run/daemon.log` | One line per agents-bridge event (connect, hello, drop, backoff, `mdp bridge --ensure` steps), with ISO timestamps; mode 0600, rotated to `daemon.log.1` at 1 MiB. No tokens or draft text |
| `sessions/<session-id>/` | A conversation: `index.json`, `state.json`, sealed turns `t/<n>.<rev>.json`, `blobs/<hash>`, `live.json` |
| `sessions/<session-id>/attachments/` | Files attached to prompts: `<32 hex>.<ext>` (mode 0600) and `manifest.json`; removed by the retention sweep (24 h unsent, 30 days after the last send) |
| `docs.json`, `snapshots/` | The Markdown files and piped snapshots `mdp` registered |
| `custom.css` | Your stylesheet, if you made one (the `customCss` option can point elsewhere) |

Deleting a session's folder removes it from the page. The folders of the old file-based version (`<session-id>/data.js`, `_assets/`) are not read any more; `_assets/app.js` is replaced once by a notice that points to `/mdp`.

## Develop

```sh
npm ci
claude --plugin-dir /path/to/claude-markdown-viewer     # run a session with the plugin from a checkout
claude plugin validate /path/to/claude-markdown-viewer
```

| Script | What |
| --- | --- |
| `npm run build` | Builds `dist/web/` (the pages, `vite build`), `dist/mdp.mjs` (daemon and CLI, one file) and `dist/embed/` (the [embed](#embed-the-conversation-in-another-app-distembed)) |
| `npm run build:web`, `npm run build:daemon`, `npm run build:embed` | One part |
| `npm run dev` | Vite dev server for the pages (`src/web/`) |
| `npm run typecheck` | `tsc` for `src/` and for the rest |
| `npm test` | Vitest |
| `npm run e2e` | Playwright (Chromium; the list-anchor and sticky specs also run in WebKit). Builds `dist/` first, or reuses it with `MDP_SKIP_BUILD=1`. First time: `npx playwright install chromium webkit`. The `@perf` specs (no long task over 50 ms) run locally only: with `CI` set they are skipped and the rest get two retries |

Layout: `hooks/register.tsx` is the mod (it pushes to the daemon; `hooks/push.ts`), `src/daemon/` the daemon and the `mdp` CLI, `src/web/` the pages (Solid; `src/web/embed/` is the embed's entry), `src/shared/` the types both sides use, `e2e/` the Playwright specs, `openspec/` the design and specs.

**`dist/` is committed**, because the plugin runs from it. It must be what a fresh build produces: run `npm run build` and commit `dist/` with your change. CI builds it again and fails on any difference (`git status --porcelain dist/`). The plugin's version is in `.claude-plugin/plugin.json` (also in `package.json` and `marketplace.json`; a test checks they agree); the daemon stamps itself with it.

Environment variables for the daemon and `mdp` (each also has a flag, `mdp --help`; all are for tests and debugging):

| Variable | What |
| --- | --- |
| `MDP_RUN_DIR` | Run directory (default `~/.claude/markdown-preview/run`); the mod reads it too. Keep it short: it holds a Unix socket |
| `MDP_SESSIONS_DIR` | Where sessions are stored (default `~/.claude/markdown-preview/sessions`) |
| `MDP_DOCS_FILE` | The document registry (default `docs.json` beside the run directory) |
| `MDP_WEB_ROOT` | The pages to serve (default `dist/web` beside the script) |
| `MDP_VERSION` | Version the daemon or `--ensure` stamps (default: `.claude-plugin/plugin.json`) |
| `MDP_IDLE_MS` | Idle time before the daemon exits (default 30 minutes) |
| `MDP_SKIP_BUILD` | `1`: `npm run e2e` reuses the existing `dist/` |

To try the daemon without touching your own data:

```sh
export MDP_RUN_DIR=/tmp/mdp-try/run MDP_SESSIONS_DIR=/tmp/mdp-try/sessions MDP_DOCS_FILE=/tmp/mdp-try/docs.json
node dist/mdp.mjs daemon --ensure      # prints {"port":…,"token":…,"version":…,"protocol":{"major":1,"minor":0}}
mdp url notes.md                       # its address
```

## License

MIT. The page's layout and styles are adapted from [nvim-md-preview](https://github.com/ywsrock/nvim-md-preview) (MIT).
