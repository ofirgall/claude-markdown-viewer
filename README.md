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

The page shows the conversation as turns (a prompt and its answer), live as it grows. It opens at the end of the newest turn and follows it; scrolling up stops following, and reaching the end (or `f`) follows again. The header has the conversation's title, workspace, git branch, pull request and id.

- **Diagrams** (Mermaid): each is titled by the closest heading above it. Drag to pan, Ctrl/⌘ + scroll or pinch to zoom. ⛶ or a double-click opens one full screen, where ‹ › or ←/→ step through the turn's diagrams. A diagram that fails to parse shows the full error and its source with the bad line marked; its copy button copies both.
- **Tool calls** in a row fold into one group; each call opens to its input and output (loaded when opened; a very long one shows a "Load full" button).
- **Long prompts** collapse after 4 lines behind "Read more", and the prompt of the turn on screen stays pinned under the header.
- **Edited files:** the files Claude edited in the turn on screen are in a right panel. Hover the window's right edge or the header's file button to open it; click the button or press `F` to keep it open. Markdown files open rendered in the page, live as Claude edits them, and Esc returns to exactly where you were.
- **Search** (`/` or `Ctrl+F`) covers this turn or all turns; the buttons (or `Alt+A` for the scope, `Alt+P/R/T/C/D`) filter prompts, responses, tools, code and diagrams. Enter and Shift+Enter step through matches.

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
| `i` | Focus the composer (below the conversation) |
| `Esc` | Close search; leave a file view or a full-screen diagram; in the composer, save the draft and leave it |

Keys are off while a text field has the focus.

## Write the next prompt from the page

When the session's agent can be reached, a one-line composer sits under the conversation (it grows up to a third of the window). It edits the agent's *draft*, one per agent, which agents-bridge keeps and other editors (an `$EDITOR` round trip, Neovim, the agent's own prompt box through a plugin) can edit too. There is no composer for an ended session or an agent nothing can reach, and it appears or goes within seconds when that changes.

| Key (in the composer) | Action |
| --- | --- |
| `i` | Focus it (from the page) |
| `Esc` | Save the draft and give the keys back to the page |
| `Cmd/Ctrl+Enter` | Send the text as the agent's next prompt; the draft is cleared on success, kept with the reason on failure |
| `Alt+Enter` | Steer the agent while it works (only shown when the agent supports it) |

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
- **SSE.** The page loads a small index, then the turns it needs, and listens on a Server-Sent Events stream (`index`, `turn`, `live` with the changed tail, `file`, `style`, `version`). A page that reconnects (after a daemon restart, say) asks with `since=` and gets only what it missed.
- **Lazy blobs.** A tool call's input and output are fetched, through a small queue, only when you open the call.
- **Virtual list.** Only the turns near the screen are in the DOM; the rest are stand-ins of their measured height. Scroll anchoring is done by the page itself, so content stays put while turns above render.
- **Worker rendering.** Markdown is parsed, sanitized and highlighted in a Web Worker and inserted in chunks, so a long answer does not block scrolling.
- **Lazy Mermaid.** The Mermaid engine is a separate chunk loaded when the first diagram nears the screen; diagrams render as they approach and the SVGs are cached.
- **Upgrades.** The mod starts the daemon from the newest installed plugin version. A newer `--ensure` replaces an older daemon (never the reverse), and open pages reload into the new build on their own (the SSE `version` event).
- **Local only.** The daemon listens on `127.0.0.1`; pages need the per-install token in `?k=` (kept in a cookie after the first load). The pages use no CDN: everything is in `dist/web/`.

## Where data lives

All under `~/.claude/markdown-preview/`:

| Path | What |
| --- | --- |
| `run/` | The running daemon: `daemon.json` (pid, port, version, token; mode 0600) and `ingest.sock` |
| `run/daemon.log` | One line per agents-bridge event (connect, hello, drop, backoff, `mdp bridge --ensure` steps), with ISO timestamps; mode 0600, rotated to `daemon.log.1` at 1 MiB. No tokens or draft text |
| `sessions/<session-id>/` | A conversation: `index.json`, `state.json`, sealed turns `t/<n>.<rev>.json`, `blobs/<hash>`, `live.json` |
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
| `npm run build` | Builds `dist/web/` (the pages, `vite build`) and `dist/mdp.mjs` (daemon and CLI, one file) |
| `npm run build:web`, `npm run build:daemon` | Either half |
| `npm run dev` | Vite dev server for the pages (`src/web/`) |
| `npm run typecheck` | `tsc` for `src/` and for the rest |
| `npm test` | Vitest |
| `npm run e2e` | Playwright (Chromium; the list-anchor and sticky specs also run in WebKit). Builds `dist/` first, or reuses it with `MDP_SKIP_BUILD=1`. First time: `npx playwright install chromium webkit`. The `@perf` specs (no long task over 50 ms) run locally only: with `CI` set they are skipped and the rest get two retries |

Layout: `hooks/register.tsx` is the mod (it pushes to the daemon; `hooks/push.ts`), `src/daemon/` the daemon and the `mdp` CLI, `src/web/` the pages (Solid), `src/shared/` the types both sides use, `e2e/` the Playwright specs, `openspec/` the design and specs.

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
node dist/mdp.mjs daemon --ensure      # prints {"port":…,"token":…,"version":…}
mdp url notes.md                       # its address
```

## License

MIT. The page's layout and styles are adapted from [nvim-md-preview](https://github.com/ywsrock/nvim-md-preview) (MIT).
