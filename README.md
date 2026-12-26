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
- **Tool calls** in a row fold into one group; each call opens to its input and output (loaded when opened; a very long one shows a "Load full" button). An Edit, Write or NotebookEdit call that changed a file shows its added and removed lines on its row (`+12 −3`, the group shows its total) and opens to the diff of that edit (up to 120 lines, then "Open in review"), with its raw input and output one step further inside.
- **Review of changes:** a turn whose edit calls changed files ends with a summary ("3 files changed +42 −7 in 5 edits", a sum of its edits, and the files by name); it opens the review of that turn, or of one of its files. See [Review of changes](#review-of-changes).
- **Agents:** a call that started or resumed a subagent is a row of its own between the tool groups, with the agent's type, description, model and live status (`◔ running 1m 15s`, `✓ done 2m 03s`, `■ stopped`), marked when it runs in the background or is a teammate. Open the row to follow the agent's own work in place: its task, its text and tool calls (the latest 40 steps first, with "Show earlier steps"), its runs when it was resumed, and the call's raw task and report; an agent it started opens in place one level deeper (two levels), and past that in the agent view. `Open` shows one agent over the conversation, with all of its runs; it follows the agent's end while you are at it, `← Conversation`, `Esc` or the browser's Back return where you were. The header's `⚇` button (or `A`) lists every agent of the session, running first, nested under the agent that started it; "Show call" scrolls to the call that started one. While an agent runs, a chip at the bottom left says how many do, also after Claude's turn ended. "Expand all" (`e`) leaves agent rows closed, and an agent's steps load only when you open it.
- **Images in a prompt:** each `[Image #N]` whose image the page has shows as a chip in the sentence, and the images show as thumbnails under the prompt. Rest the pointer on a chip or a thumbnail, or move the keyboard focus to it, for a larger preview (`Esc` closes it); click it or press `Enter` or `Space` to open it full size. The thumbnail of the chip you are on is marked. On the phone there is no preview: tap the chip or the thumbnail.
- **Long prompts** collapse after 4 lines behind "Read more", and the prompt of the turn on screen stays pinned under the header.
- **Edited files:** the files Claude edited in the turn on screen are in a right panel. Hover the window's right edge or the header's file button to open it; click the button or press `F` to keep it open. Markdown files open rendered in the page, live as Claude edits them, and Esc returns to exactly where you were; their `Rendered | Diff` switch shows the file's diff. Every file has a `Diff` button (its change in the turn, or over the session in the all-turns list), any other file opens its diff when chosen, and "Review changes" opens the review of the session.
- **Search** (`/` or `Ctrl+F`) covers this turn or all turns; the buttons (or `Alt+A` for the scope, `Alt+P/R/T/C/D`) filter prompts, responses, tools, code and diagrams. Enter and Shift+Enter step through matches.
- **Status:** on the desktop the composer carries it: a ring with the context's percentage (empty before the first reading), each limit from 80% with the time left, and the other limits while the composer is open in a wide window; click it or press `s` for the details. On the phone, and at the bottom of a page without a composer, it is one row that shows what the terminal's status line shows: the model with Thinking, Fast, the effort and the auto-compact window (`Opus 5.5 · Thinking · Fast · High · 300K`); a context bar that fills toward the point where Claude Code compacts, green to red, with its percentage ("AC off" when auto-compact is off, `—` before the first reading); the 5-hour and weekly limits (`5h 62%`, `wk 41%`) with this session's share as the bar's stronger leading part ("4.2% here" where there is room) and the time left once a limit reaches 80%; or, without limits (an API key), the estimated cost (`≈ $1.23`); the worktree when it is not the one the session started in; and the account's email. A narrow window drops the email, the worktree, the share text, the window tag and Thinking/Fast, in that order. Hover a part for its full sentence; click the row or press `s` for the details (every figure in full: tokens used of the threshold, the limits' reset times in your local time with the time left and when each was read, the cost, the account, the worktree's path and branch, the model's id). **Old figures are marked:** a limit reading older than 15 minutes is muted (its age is in the details), a limit whose reset time has passed reads `reset`, and when Claude is not working and the status is older than 15 minutes the whole row is muted and ends with "as of 14:32" ("as of yesterday 14:32"). On the phone the row is 32 px with the model, the effort, the context and both limits (a limit's countdown takes its bar's place from 80%); a tap opens a sheet with everything, and the row hides while you type, while a file, a full-screen diagram, the review or an ask's form is open.
- **Asks from Claude** (a question, plan approval, a permission prompt or an MCP elicitation) show an "asking" banner above the composer (at the bottom of the page when there is no composer), which never covers the end of the newest turn. Click it or press `Enter` (while no button, link or text field has the focus; the banner names the key only then) to open the form over the page, with the first choice focused. The press that opens the form never answers it, however long you hold it: let go and press again. In the form, `↑`/`↓` move, `Space` toggles a multi-select choice, `1`-`9` pick the numbered choice (a single-select question is answered by it), `Enter` submits, and "Other" takes free text. A plan offers approve or reject with optional feedback; a permission ask offers the terminal's choices; an elicitation has its fields with required marks and Accept, Decline and Cancel. `Esc` closes the form and leaves the ask open (the banner stays and the terminal's dialog is unchanged). The first answer wins wherever it is given: when the terminal or the phone answers first, the form closes within 2 seconds and says where it was answered, and a late answer from the page is refused with the reason. An ask that cannot be answered from a page shows its content and "answer on the computer", with no Submit. With several open asks, ‹ › step through them. The page's keys are off while a form is open.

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
| `Enter` | Open the form of the pending ask (shown by the "asking" banner), when no button or link has the focus |
| `v` | Cursor mode: move over the text, select and copy it ([below](#cursor-mode)) |
| `y` | Copy something on screen by typing the label on it, or the selected text ([quick copy](#quick-copy)) |
| `a` | Add a note to something on screen, or to the selected text ([notes](#notes)) |
| `i` | Focus the composer (below the conversation) |
| `s` | Open or close the status details (when the session has a status); `Esc` closes them |
| `c` | Open the review of changes (the last scope shown; the working tree the first time) |
| `A` | Open or close the agents list (when the session has agents); `↑`/`↓`, `Home`/`End` move, `Enter` opens an agent's view, `Esc` closes. In the agent view: `j k d u Space g G` scroll it, `e` expands or collapses tool calls, `Esc` goes back |
| `m` / `M` | Open the permission-mode picker / the model, effort and thinking picker (when the session's controls are available); arrows move, Enter or Space picks, `Esc` closes |
| `Cmd+.` / `Ctrl+.` | Stop Claude's running turn (also from the composer, which keeps its text and focus); nothing when no Stop button shows |
| `Esc` | Close the status details or search; leave a file view or a full-screen diagram; close an ask form (the ask stays open); in the composer, save the draft and leave it |

Keys are off while a text field has the focus, an ask form is open, or a control picker or its confirmation is open; while the agent view shows, it owns the scrolling keys and `Esc`. In cursor mode (below) the letters belong to the cursor.

### Cursor mode

`v` puts a vim-style cursor on the text of the view in front (the conversation, the review, an open file or an agent), to read, select and copy from the keyboard. An indicator says "Cursor", "Visual" or "Visual line" and shows an unfinished command. While it is on, the letters belong to the cursor and follow mode is off (leaving does not turn it back on). It is on the desktop layout only.

| Key (in cursor mode) | Action |
| --- | --- |
| `v` (from the page) | Start the cursor where it last was in this view, or at the top of what shows |
| `h` `l` `←` `→` | Left / right in the line |
| `j` `k` `↓` `↑` | Down / up a row, across blocks and turns |
| `w` `b` `e` `ge`, `W` `B` `E` | By word, or by space-separated word |
| `0` `^` `$` | Start of the row, its first character, its end |
| `f` `F` `t` `T` + a character, then `;` `,` | Find in the line, and repeat |
| `%` | The matching bracket |
| `{` `}` | Previous / next block |
| `H` `M` `L` | Top, middle, bottom row of the screen |
| `gg` `G` | Start / end of the view; `5G` is turn 5 in the conversation, line 5 elsewhere |
| `Ctrl+D` `Ctrl+U` `Ctrl+F` `Ctrl+B` | Half a screen / a screen down, up, with the view |
| `]` `[` | Next / previous code block (in the review, hunk) from the cursor |
| `1`-`9` | A count before a motion (`3w`, `5j`) |
| `v` / `V` | Select by character / by line (at most 30 turns); again to stop |
| `o` | Jump to the other end of the selection |
| `gv` | Select the last selection again |
| `iw` `aw` `ip` `ap` `is`, `i"` `i(` `i[` `i{` and `a…` | Text objects, after `v` or `y` |
| `y` | Copy the selection (the browser's copy gives the same text); with a motion or a text object (`yw`, `y$`, `yi"`) copy that; `yy` copies the line |
| `/`, then `Enter`, `n` `N` | Search and put the cursor on a match; next / previous match (extends a selection) |
| `Enter` | Open what the cursor is on: a link, a tool call or agent row, a long prompt, an annotated passage's note; with a selection, add a note to it |
| `aa` | Add a note to the selection (a single `a` starts a text object, as in `ap`) |
| `a` | Without a selection, show [labels](#quick-copy) and add a note to the thing picked |
| `y` + a label | Without a selection, `y` also shows labels: type one to copy that thing, and the cursor stays |
| `i` | Focus the composer; its `Esc` comes back to the cursor |
| `Esc` | Drop the unfinished command, then the selection, then leave cursor mode |

A click moves the cursor and a drag selects. An ask's form, a picker or a full-screen diagram opened over it has the keys until it closes.

### Quick copy

`y` with nothing selected puts a letter label on each thing on screen that can be copied, in the conversation, the review, an open file and an agent. Type the label: the thing is copied, it flashes and the page says what was copied. Nothing scrolls or moves. With text selected, `y` copies the selection and shows no labels. Desktop layout only.

| Label on | Copies |
| --- | --- |
| Code block | Its code |
| Diagram | Its source |
| Inline code | Its text |
| Link | Its address |
| Paragraph, heading, list item, table row, prompt | Its plain text (a list item without the items under it) |
| Tool call | The whole command or path, also when the page shows it shortened |
| Agent row | The agent's description |
| File path (review) | The path, relative to the workspace |
| Hunk (review) | Its new lines, all of them also when the diff shows only part |

Only things whose start shows and is not covered by the header, the stuck prompt or the composer get one. Labels are one letter (home row first) when there are at most 26 things, and two letters otherwise; after the first letter only the matching ones stay, and `Backspace` takes it back. `Esc`, any key that is no label, a click, your own scrolling or a resize removes them and does nothing else. In cursor mode the labels after `y` begin with `c d m o p q r s u v x z` only, the letters that cannot follow `y`, so `yy`, `yiw`, `y2w` and the other yanks work with the labels showing.

### Notes

Notes are comments on passages that go to Claude with your next prompt. Desktop layout only.

- **Make one:** select text with the mouse and press `a`; in cursor mode select and press `aa` or `Enter`; or press `a` with nothing selected and type the label on a thing; or right-click selected text and pick **Add note** (the page's menu also has **Copy**; without a selection, or with `Shift`, the browser's own menu opens). In the field, `Enter` saves, `Shift+Enter` adds a line and `Esc` closes without saving; an empty note is not saved. The keys then go back to where they were.
- **Edit or delete:** an annotated passage stays tinted and carries the note's number. Activate the number (or `Enter` on the passage in cursor mode).
- **The list:** while there are notes, a row above the composer counts them. It opens to each note's place, quote and text, with **Go to** (also into the review, a file or an agent), **Edit** and **Delete**; `↑` `↓` move in it. **Copy all** copies what a send would add. Without a composer (an ended session) the row is at the bottom of the page.
- **Send:** **Send** and **Steer** add the notes after what you typed, also with an empty field, and clear them once Claude has the prompt; a failed send keeps both. A `/command` is sent as typed and the notes wait. Notes are never written to the shared draft.
- **Kept:** per session, in the tab, over a reload. A passage whose text changed keeps its note and quote, and the list says so.
- **Limits:** 50 notes; a quote over 1,500 characters is sent with its middle left out (and how much); notes may add at most 80,000 characters.

For "Please fix these." and two notes, Claude receives:

```text
Please fix these.

Notes:

1. Turn 1, reply
> Intro paragraph here.
Say what it is for.

2. Turn 1, reply
> function greet(name: string) {
>   const path = "src/app.ts"
Take the path as an argument.
```

The place of a note reads `Turn 4, reply` (or `prompt`, or `Bash call`), `Subagent "description" (agent id)`, a file's path, or for a diff `src/a.ts, lines 40-44, new side (working tree)`.

### Review of changes

A code-review view of what changed, over the conversation (which keeps its place, its follow mode and its live updates underneath; the composer stays below it). Open it with `c`, the header's `±` button ("Review changes"), a turn's summary or one of its paths, an open edit call's "Open in review", or the edited-files panel (a file's `Diff`, "Review changes", or a file that is not Markdown). `← Conversation`, `Esc` or the browser's Back return to the conversation where it was; reopening brings back the scope, the file, the place and what was collapsed or expanded.

- **Scopes**, switched in the review's bar: **Turn** *n* (Claude's edits in that turn; ‹ › step to the previous and next turn that changed files; edits by subagents are not listed there), **Session** (every file Claude edited, each with its change over the session and a "By turn" strip), **Working tree** (uncommitted changes, from git, including changes made by commands, subagents or you) and **Branch** (the branch's changes since it left the default branch, commits included). The git scopes name their base ("Compared with origin/main @ a1b2c3d"), refresh by themselves after an edit or command and when the page comes back into view, and have a Refresh button; a workspace that is not a git repository says so, and the turn and session scopes still work.
- **Files:** a list on the left (status letter, path, counts, a ✓ for viewed; `t` toggles it, and below 1000 px it is a dropdown), every file stacked on the right with a sticky header: collapse, status, path, counts, markers (position not known, previous content unknown, modified by you, replace all, notebook cell, also changed outside Claude's edits), Copy path, Viewed, and Net / edits for a file edited more than once. Mark files viewed (they collapse, "3 of 12 viewed"); a mark goes when the file changes again. Big (over 400 changed lines), deleted and generated files (lock files, `*.min.*`, `*.map`, `dist/`, `*.snap`) start collapsed.
- **Diffs:** unified, or split side by side when the column is at least 900 px wide (`s`, remembered). Old and new line numbers, `+`/`−` signs and backgrounds; a selection copies the code only. Syntax colours, and changed words marked inside a changed line. "⋯ N unchanged lines" between hunks open by "↑ 20", "↓ 20" or "All" when the daemon knows the file's content. A hunk's header copies its new lines or the hunk as a patch. Live updates keep the row you are reading where it is, and say "Updated: N files changed".
- **Limits:** a diff shows 1,500 lines at a time ("Show 1,500 more lines"); the daemon cuts one at 3,000 lines ("Show full" goes to 50,000), lists at most 1,000 files of a git scope (and says how many there are), leaves the later edits of a very large turn out until you load them, and keeps file content for net changes up to 1 MB.

| Key (in the review) | Action |
| --- | --- |
| `Esc` | Back to the conversation |
| `l` / `h`, `→` / `←` | Next / previous file |
| `]` / `[` | Next / previous hunk, across files (a collapsed file opens) |
| `j` / `k`, `d` / `u`, `Space` / `Shift+Space`, `g` / `G` | Scroll, as in the conversation |
| `s` | Unified or split |
| `x` / `e` | Collapse or expand the current file / all files |
| `m` | Mark the current file viewed, or not |
| `t` | Show or hide the file list |
| `b` | Switch between the working tree and the branch |
| `r` | Refresh (not a page reload) |
| `w` | Content width, as in the conversation |

**On the phone** (`?layout=phone`, and the embed's phone layout) the review fills the screen under the header: first the scope's list of files (the scopes scroll sideways at the top), then one file at a time with `← Files`, the path and a `⋯` menu (Copy path, wrap long lines or scroll them sideways, net change or edits, Mark viewed), and a bar at the bottom with the file's place ("3 / 12"), ‹ › for the previous and next file and ▲ ▼ for hunks. A sideways swipe on a file goes to the next or previous file (a swipe on code scrolled sideways scrolls it instead; the conversation's turn never changes). Lines wrap by default. The composer is hidden while the review shows; an ask's banner stays over it. Open it from a turn's summary, an open edit call, the files sheet (`Diff`, "Review changes") or "Review changes" in the header's `⋯` menu.

The review needs a daemon that serves changes (data protocol 1.3): with an older daemon there is no summary, count or review button, and tool calls open as before. Through a host app that does not forward the change routes, the review says it is not available through that app version.

## Write the next prompt from the page

When the session's agent can be reached, a composer floats under the conversation. At rest it is one line with the permission mode, the model, the running agents and the context; focus it (`i` or a click) and it opens into a card with Attach, Send and the rest, and it stays open while it holds something to send (the field grows up to a third of the window; on the phone layout it stays a bar above the keyboard and grows in place up to 40% of the visible screen, with Send and Steer inline). It edits the agent's *draft*, one per agent, which agents-bridge keeps and other editors (an `$EDITOR` round trip, Neovim, the agent's own prompt box through a plugin) can edit too. There is no composer for an ended session or an agent nothing can reach, and it appears or goes within seconds when that changes.

| Key (in the composer) | Action |
| --- | --- |
| `i` | Focus it (from the page) |
| `Esc` | Save the draft and give the keys back to the page (in [vim mode](#vim-mode), from normal mode) |
| `Cmd/Ctrl+Enter` | Send the text as the agent's next prompt; the draft is cleared on success, kept with the reason on failure |
| `Alt+Enter` | Steer the agent while it works (only shown when the agent supports it) |
| `Cmd/Ctrl+.` | Stop Claude's running turn; the text and the focus stay |

The composer also has a **Send** button, and a **Steer** button while Claude works when the agent supports steering, which do what `Cmd/Ctrl+Enter` and `Alt+Enter` do. Both are disabled while the box is empty, and clicking them keeps the caret in the box. A prompt sent while Claude is mid-turn waits for the turn to end: it shows as a one-line "Queued — Claude is busy" row in the bar (two at most, then "+N") until it enters, the Send button says it will wait, and a send that never enters becomes an error line with its reason and its text back in an empty draft.

**Autocomplete** (when the session's controls are available). A `/` at the start of the text lists the session's commands, and `@` lists files of its workspace: `↑`/`↓` move, `Enter` or `Tab` chooses. Two more lists open while you write, and take no keys until you ask:

- **Words:** from the third character of a word, up to 10 identifiers from the conversation and the names of edited files (`que` offers `queryIndex`), ignoring case: words that start with what you typed, then words with a part that does, words that contain it, and words that hold its characters in order; shorter first. Choosing one replaces the typed word, with no space added. A match follows your typing without asking the daemon again. On the phone layout the words show as chips instead: one row of at most 8 on top of the prompt field, best first, that scrolls sideways and lies over the conversation; a tap writes the word and keeps the keyboard open, and `Enter` is a new line.
- **Skills in mid-text:** a `/name` later in the text lists your, plugins' and MCP commands by name (not the built-ins). Choosing one writes `/name ` as text: the prompt is still sent as a prompt.

In these two lists `Tab` highlights the first row, then `Tab`, `Shift+Tab` and `↑`/`↓` move and `Enter` chooses. Until then `Enter` is a new line, `↑`/`↓` move the caret, and pointing at a row does not choose it (a click does). In every list `Esc` closes the list only, and `Cmd/Ctrl+Enter` sends the text as typed.

**Syncing** happens at focus boundaries, never per keystroke: the draft is fetched when you focus the composer (and when the tab or window becomes visible or focused) and written when you leave it (blur, tab hidden, window blur, `Esc`). If the draft changed elsewhere while you typed, a "changed elsewhere" marker shows; if both sides changed, the conflict shows both texts and you choose "keep mine" (write over it) or "take theirs" (drop your text). Replaced drafts go to a per-agent history.

### Vim mode

On the desktop layout the composer can be driven by a headless nvim running your own config: motions, operators, registers, macros, undo, search, `:` commands and your mappings are nvim's, and the page draws the prompt in its own look, with a row for the mode, pending keys, the `:` and `/` line and nvim's messages. It is off by default; the phone layout and embeds keep the plain box. Turn it on with `vimMode` (needs nvim 0.10 or newer):

```json
"pluginConfigs": {
  "markdown-preview@claude-markdown-viewer": {
    "options": { "vimMode": true, "nvimCommand": "nvim" }
  }
}
```

`nvimCommand` is the program with its arguments and leading `NAME=value` words, run without a shell. For a light [KoalaVim](https://github.com/KoalaVim/KoalaVim) profile: `KOALA_MODE=edit-prompt KOALA_NO_SESSION=1 kv`.

**nvim can run commands on your computer (`:!`, plugins) without Claude's permission prompts.** So only the viewer's own page on this computer can start it or send it keys, not a host app or an embed. What it shows goes to that page only.

| Key | Action |
| --- | --- |
| `Esc` | nvim's own: leaves insert, replace or visual mode, or drops what is pending. In normal mode with nothing pending (and no macro recording) it saves the draft and leaves the composer; your normal-mode `Esc` mapping still runs. With a list open it closes the list only |
| `:w` | Save the draft and stay |
| `:q`, `:wq`, `ZZ` (also `:q!`, `:x`, `ZQ`) | Save the draft and leave. Nothing is sent or dropped, and no file is written |
| `Cmd/Ctrl+Enter`, `Alt+Enter`, `Cmd/Ctrl+.` | Send, steer, stop, in every mode |
| `Cmd+C`, `Cmd+X`, `Cmd+V` (macOS) | Copy or cut the visual selection; paste as it is, as one undo step |
| `Cmd+A`, `Cmd+Z`, `Shift+Cmd+Z` (macOS) | Select all, undo, redo |
| `Ctrl+Shift+C`, `Ctrl+Shift+V` (Linux, Windows) | Copy, paste |
| `Alt` + a key | Your `<M-…>` mapping for the mode, if there is one; else what the keyboard layout types |
| Other keys, `Ctrl` combinations included | nvim's. Browsers on Linux and Windows keep `Ctrl+W`, `Ctrl+N` and `Ctrl+T` for themselves |

- **Completion** is the page's lists, as above. nvim's insert menus are off for the prompt (blink.cmp and nvim-cmp too). Completion in the `:` line is nvim's.
- **Look:** the prompt is monospace (`monoFont`) and shows the raw text (render-markdown and concealing are off there). Popups such as which-key show over the composer in nvim's colours.
- **If nvim fails:** when it is not found or is killed, the composer becomes the plain box with your text, says why and offers **Try again**. When it stops answering for 2 seconds, **Use the plain box** is offered.
- **One nvim per page**, started when the composer is first focused. It ends when the page or the session has been gone for 30 seconds, after 30 minutes without focus, after `:qa`, or with the daemon; the next focus starts a new one with the same text (without the old undo history and registers). At most 8 run; past that the longest unused one (idle for a minute or more) makes room.
- **Your config** can tell it runs in the composer by `vim.g.mdp_composer` (or `$MDP_COMPOSER`). The agent's and its pane's variables (`CLAUDE*`, `HERDR_*`, `HC_*`, `AGENTS_BRIDGE_*`) are removed from its environment.

  ```lua
  if vim.g.mdp_composer then
    vim.keymap.set('i', 'jk', '<Esc>')
  end
  ```

- **Known limits:** a mapping on `<Esc><Esc>` does not fire; `<C-w>c` leaves the composer, like `:q`; in insert mode `Ctrl+N`, `Ctrl+P` and `Ctrl+X`, which ask for nvim's completion, do nothing unless you map them.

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

- `fetch` adds the host's base URL and credentials (a Bearer token, say) and passes `init` through (method, body, `signal`, `keepalive`). The paths the viewer asks for: `index`, `t/<n>[?rev=<r>]`, `blob/<hash>[?full=1]`, `search?q=&in=`, `file?path=`, `attachments/<id>`, and for the review of changes `changes/t/<n>`, `changes/file`, `git` and `git/file` with their query parameters (reads; see "Changes and the workspace diff" below); `draft` (GET and POST), `submit` (POST) and `asks/<id>/answer` (POST) (writes); and for the composer's completion `commands`, `paths?q=` and `words` (reads; a host forwards `words` with its `If-None-Match` and `ETag`, and one that answers `404` for it gets no word chips, while `/` and `@` complete as before). Writes need the daemon's `X-MDP: 1` header; the host adds it, as the page's own transport does.
- `upload(path, body, o)` (optional) carries a prompt's attachment (an image, a PDF or a text file, at most 20 MiB): POST `body` **unchanged** as the raw request body to `path`, which is `attachments?name=<encoded original name>`, with `Content-Type` set to `body.type`, the host's credentials, and, for a proxy that caches writes by id, a fresh `X-Request-Id` per try (the embed retries a network error or `5xx` twice by calling `upload` again). Call `o.onProgress(sent, total)` as bytes go out (`fetch` reports no upload progress, so use `XMLHttpRequest` and its `upload.onprogress`) and stop on `o.signal` (`xhr.abort()`). Resolve with the daemon's answer as a `Response`, whatever its status (`201 {id, name, kind, mediaType, size}`, or a JSON error the chip explains); reject with a `TypeError` on a network failure and a `DOMException` named `AbortError` on abort. Without `upload` the conversation shows no attach control and works as before; with it, attaching is offered once the daemon's protocol is 1.2 or newer, and an upload answered `404` (a host or daemon without the route) withdraws the control for that mounted conversation. The send then goes through `fetch` as `submit` with `{ mode, text, attachments: [<id>, …] }`. Attachments are read back through `fetch` as bytes, `attachments/<id>` (`<id>` is 32 hex characters), for the thumbnails and the viewer, never by an `<img>` or link pointing at the daemon, so a host proxy must allow `POST attachments?name=` (raw body, ≥ 20 MiB) and `GET attachments/<id>` (passing `Content-Type`, `Content-Disposition`, `Content-Security-Policy` and `X-Content-Type-Options` through). The viewer, the drop target and the composer's live region stay inside the mount element; `unmount()` aborts running uploads, closes the viewer and revokes every object URL it made (ready attachments not yet sent stay in the tab's `sessionStorage`, so a reload after the camera brings them back).
- `events(path)` opens **one** event stream at `events?since=<seq>` and returns a function that closes it. Call `on` with each event's name, its data text and its `id`; call `onState('live')` once connected and `onState('offline')` when the stream broke or ended (the embed reconnects with a backoff and `since=`). A host that cannot use `EventSource` (it authenticates with headers) builds this with the exported helper: `events: fetchEvents(fetchOverYourConnection)`.

**Protocol check.** The daemon's index names its data protocol (`protocol: {major, minor}`, also in `mdp daemon --ensure`). The embed supports one major (`SUPPORTED_PROTOCOL_MAJOR`, 1): another major shows an "Update needed" notice instead of any turns, closes the stream and calls `on.update`. A newer minor of the same major renders normally; the daemon only adds fields within a major.

**Things to know.**
- One conversation is mounted at a time, and it scrolls the **host page** (the list works on the window, as on the page), so give it a screen of its own: mount it where it starts at the top of the viewport, with no scrolling ancestor of its own. The header is sticky and the sheets are fixed to the viewport.
- The daemon's `theme.css` and `custom.css` are not part of the data API, so the embed uses its built-in light and dark palettes (`theme`).
- The [review of changes](#review-of-changes) is part of the embed (its phone layout unless `layout: 'desktop'`): it shows when the daemon's protocol minor is 3 or more, needs no mount option, adds no history entry (a host that wants its Back to close the review has no hook for it yet), and leaves no class (`review-open`) or state behind on unmount. Pass the `worktree` event through with the others.
- [Vim mode](#vim-mode) is never part of the embed. A host gets no `nvim` events (protocol 1.7), which go to the page that owns the nvim, and can ignore the index's `vim` field.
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
| `textFont` | system interface font | Font of the page's text: a family or a list (`Inter`, or `"IBM Plex Sans", serif`). The built-in fonts follow, so a missing one falls back |
| `monoFont` | `ui-monospace` | Font of code, paths, diffs and the composer in [vim mode](#vim-mode), in the same form. A value that is not a list of family names is ignored |
| `vimMode` | `false` | Write the prompt with your own nvim ([vim mode](#vim-mode)). nvim can run commands without Claude's permission prompts |
| `nvimCommand` | `nvim` | The command vim mode runs, with arguments and leading `NAME=value` words; no shell |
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
- **Images pasted in the terminal.** The engine's messages carry a prompt's text but not its images, so the daemon reads them from the session's own Claude Code transcript (`<config>/projects/<dir>/<session id>.jsonl`; not a documented format, and anything unexpected leaves the prompt as plain text). The mod sends the file's path with a push when it is new or changed; the daemon takes it only when it is absolute, named `<session id>.jsonl` and really a regular file of that name, and for a session without one it searches `<CLAUDE_CONFIG_DIR or ~/.claude>/projects`. No page or proxy request can choose the file, and paths written in a prompt are never read. It looks in the background, so no push or page request waits: after a push, for the changed turns whose prompt has `[Image #N]` (at once, then after 250 ms, 1 s, 3 s and 10 s, until the images are there or the transcript has moved on without any), and once per daemon run when a page opens a session, for turns recorded without them. A turn is matched to its transcript row by the prompt's text, equal texts paired from the newest; while the transcript holds fewer rows of a text than there are turns with it, none of them is paired. Each image is stored like an upload (same content checks and limits, not the 10 per send) and counts as sent when stored, so retention removes it 30 days later; the turn still lists it, and it is not stored again. It is listed in `Turn.attachments` as `Image #N` with `mark: N` (`Image` without `mark` when the number is not certain). The turn gets a new `rev` and the pages `index` and `turn` events; the mod's next push is not refused for it. Images in tool results and in subagents' conversations are not read.
- **Proxy access.** A process of the same user (the herdr-mobile host, for one) gets the port, token and data protocol from `mdp daemon --ensure` (one JSON line, `{"port":…,"token":…,"version":…,"protocol":{"major":1,"minor":0}}`; it starts the daemon if needed), and sends the token as `Authorization: Bearer <token>` on `/api/*` instead of the cookie or `?k=`. The Host check still applies; a Bearer write needs no `X-MDP` header or Origin, and a request that carries both an Origin and the Bearer token is refused. The pages (`/s/<id>`, `/assets/`) are not served this way. `GET /api/s/<id>/status` answers `{known, live, title}` (`live`: the mod pushed since the daemon started, an ask is open, or the bridge reaches its agent), to map an agent's transcript id to its conversation.
- **Protocol version.** The session index, `/health` and `--ensure` carry `protocol: {major, minor}` (now `1.7`: `1.1` added the session controls, `1.2` attachments, `1.3` the change routes and the `worktree` event, `1.4` the session status, `1.5` agents, `1.6` `Attachment.mark`, the number of a terminal prompt's image, `1.7` vim mode's nvim routes and `nvim` event). Within a major version fields are only added; a client that supports one major shows an "update" notice on another.

- **Words.** `GET /api/s/<id>/words` (same protection as the draft routes) answers `{rev, words}`: at most 5,000 distinct identifiers from the session's prompts, Claude's replies and the code in them, and the base names of the files it edited, newest turn first. A word has 4 to 80 characters and an inner capital, a digit beside letters, `_`, `$`, or an inner `.` or `/`; a word with only a hyphen counts when it is in code. Hashes and UUIDs are left out, and tool input and output, what a `!` or local slash command printed, subagents' text and task notifications are never read. The answer is compressed, with `rev` as its ETag (`304` when the words are the same); `404` for an unknown session. A client checks for the `404`, not the protocol number.
- **Changes and the workspace diff (protocol 1.3).** All GET, read-only, under `/api/s/<id>/`; a client checks `protocol.minor >= 3` first. Recorded edits (what Claude's Edit, Write and NotebookEdit calls changed): `changes/t/<n>[.<rev>]?[rev=][&path=][&full=1][&ctx=all]` (a turn's files, each with a net diff and its edits; `full` and `ctx` need `path`; a sealed turn at an explicit rev is immutable, the live turn is `no-store`) and `changes/file?path=[&ctx=all]` (one edited file across the session; `404` for a path Claude never edited). The workspace diff, from git: `git?base=head|branch` answers `{root, base: {kind, sha, label}, files: [{path, oldPath?, status, add, del, binary?}], total, truncated?}` (no hunks; `status` is `added|modified|deleted|renamed|untracked`; `add: -1` is an untracked file over 1 MB; at most 1,000 files, `total` counts all) or, with status `200`, `{unavailable: 'no-workspace'|'not-a-repo'|'timeout'|'error', message}`; `git/file?base=&path=[&full=1][&ctx=all]` answers one file's `{path, oldPath?, status, add, del, binary?, hunks, truncated?, expandable, base: {sha}}`, `404` unless the path is in the summary for that base (at most 2 s old, else it is recomputed first), the same `unavailable` object at `200` when git fails. `head` is `HEAD` (an empty tree before the first commit), `branch` is where the branch left the default branch (on the default branch: its upstream, else `HEAD`); `base.label` says which. Any other `base`, `full` other than `1` or `ctx` other than `all` is `400`. Diffs are cut at 3,000 lines (`truncated.lines` is the total; `full=1` or `ctx=all` raise the cap to 50,000). The workspace is the session's `meta.workspace`; git runs read-only (no shell, `GIT_OPTIONAL_LOCKS=0` and a private copy of the index, no fsmonitor, external diff or textconv, 5 s for a summary and 10 s for a file, one process per session and four overall). The SSE event `worktree` (`{}`) says the workspace may have changed after an Edit, Write or Bash call completed, at most once per second per session (a leading and a trailing hint); it is not replayed on reconnect. Changes made outside the session show on the next request.
- **Agents (protocol 1.5).** Subagents, background agents, teammates and workflow-script agents are one model: an agent with runs. A client checks that the index has `agents` (`{total, running}`; running counts running and waiting agents) and never the protocol number. Reads, all GET under `/api/s/<id>/`, `404` for an unknown session or agent and `400` for a malformed agent id (`[A-Za-z0-9][A-Za-z0-9._@-]{0,127}`; a teammate's address has an `@`, which may be sent as `%40`):
  - `agents` answers `{agents: AgentSummary[], truncated?: true}` ordered by start, at most the newest 1,000 (`a/<id>` still serves any). `Cache-Control: no-cache` with an ETag over each agent's id, revision, status and turn, so an unchanged list is a `304`.
  - `a/<id>[?rev=]` answers the summary plus `runList` (one index line per run, `n` the run's number). A sealed agent asked with `rev` equal to its own is `immutable`; anything else is `no-cache` with the ETag `"<rev>.<status>"`.
  - `a/<id>/r/<k>[.<rev>][?rev=]` answers one run in the shape of a turn (`n` = `k`). A sealed run with a revision is `immutable`; a sealed run without one is `no-cache` with its revision as the ETag; the run still going is `no-store`. A status-only agent (a workflow-script agent, a teammate in a pane of its own) has no runs: its `a/<id>` has an empty `runList` and `r/<k>` is a `404` with `{error: "no_runs"}`.
  - `changes/a/<id>[?rev=][&path=][&full=1][&ctx=all]` answers `{id, rev, runs: [{k, rev, files}]}`, the agent's recorded edits per run in the shape of `changes/t/<n>`'s files; a sealed agent at its own `rev` is `immutable`, a running one `no-store`. `changes/file` lists an agent's edits with `agent` set, and `index.files[].agents` names the agents that edited a file.
  - A write, guarded like `stop`: `POST agents/<id>/stop` (`{from?}`, optional `X-Request-Id`, de-duplicated for 60 s) relays one engine task stop to the session's Claude Code and answers `{result: "stopped" | "not-running"}`; `404` for an agent not in the session (nothing is relayed), `409` for a status-only agent (`unsupported`), `503` when the session is not reachable, `504` when it does not answer in 10 s. The main turn and the other agents go on.
  - Events on the session's stream: `agents` (`{agents, truncated?}`) is sent on every connect right after `version` and before anything replayed; `agent` (an `AgentSummary`) is sent after each push that changed an agent's summary or runs, at most about once a second per agent. Both are broadcast only: they carry no `id:` and are never put in the replay buffer, so a burst of agent activity cannot push turn events out of it. `index` also goes out when the agent counts or `files` change (its `id:` is the session's current seq). A page pulls a run again (`no-store`) when the `agent` event's `live.rev` moved. A turn a finished background agent opened has `notice: {agent, status, text?}` and `prompt` `Background agent "…" finished` (or `failed`, `was stopped`); its index line has `agent`.
  - Status: `running`, `waiting`, `idle` (a teammate between turns), `completed`, `failed`, `stopped`, or `unknown`: a stored running, waiting or idle agent is `unknown` until the session's Claude Code pushes after a daemon start.
  - The mod pushes `POST /ingest/agent` on the socket (`{session, agent, base, from, messages, info?, ended?}`): per-agent diffs on the agent's own sequence, so a main push is never disturbed; `409 resync` for a delta for an agent the daemon lacks, `404` `{status: 404, error: "unknown session"}` for a session it has never been pushed.
- **Local only.** The daemon listens on `127.0.0.1`; pages need the per-install token in `?k=` (kept in a cookie after the first load). The pages use no CDN: everything is in `dist/web/`.

## Where data lives

All under `~/.claude/markdown-preview/`:

| Path | What |
| --- | --- |
| `run/` | The running daemon: `daemon.json` (pid, port, version, token; mode 0600) and `ingest.sock` |
| `run/daemon.log` | One line per agents-bridge event (connect, hello, drop, backoff, `mdp bridge --ensure` steps), with ISO timestamps; mode 0600, rotated to `daemon.log.1` at 1 MiB. No tokens or draft text |
| `sessions/<session-id>/` | A conversation: `index.json`, `state.json`, sealed turns `t/<n>.<rev>.json`, `blobs/<hash>`, `live.json` |
| `sessions/<session-id>/agents/<agent-id>/` | An agent of the conversation (subagent-view): `state.json`, its runs `t/<k>.<rev>.json`, `live.json`. Its tool output and edit blobs are in the session's `blobs/` and `snap/` |
| `sessions/<session-id>/status.json` | The session's last status report (model, context, limits, cost, account, worktree), kept so an ended session still shows its last figures. It holds the account's email |
| `sessions/<session-id>/attachments/` | Files attached to prompts, and copies of the images pasted in the terminal: `<32 hex>.<ext>` (mode 0600) and `manifest.json`; removed by the retention sweep (24 h unsent, 30 days after the last send) |
| `docs.json`, `snapshots/` | The Markdown files and piped snapshots `mdp` registered |
| `custom.css` | Your stylesheet, if you made one (the `customCss` option can point elsewhere) |

Outside that folder the daemon writes one file in your Claude config directory (`$CLAUDE_CONFIG_DIR`, else `~/.claude`): `statusline-usage.json`, with its lock directory `statusline-usage.json.lock` while an update runs. It is the usage ledger that estimates how much of the 5-hour and weekly limits each session took. A status line script that keeps the same ledger (same file, same lock) shares it, so the terminal and the page agree and either one can keep it current. The page follows the plugin's own copy of the algorithm: if you change the algorithm in your script, the two stop agreeing. Set `MDP_STATUS_LEDGER` to point the daemon at another file (for tests and live checks).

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
| `MDP_PROJECTS_DIR` | Where transcripts are searched for terminal images (default `<CLAUDE_CONFIG_DIR or ~/.claude>/projects`); no flag |
| `MDP_WEB_ROOT` | The pages to serve (default `dist/web` beside the script) |
| `MDP_VERSION` | Version the daemon or `--ensure` stamps (default: `.claude-plugin/plugin.json`) |
| `MDP_IDLE_MS` | Idle time before the daemon exits (default 30 minutes) |
| `MDP_SKIP_BUILD` | `1`: `npm run e2e` reuses the existing `dist/` |

To try the daemon without touching your own data:

```sh
export MDP_RUN_DIR=/tmp/mdp-try/run MDP_SESSIONS_DIR=/tmp/mdp-try/sessions MDP_DOCS_FILE=/tmp/mdp-try/docs.json MDP_PROJECTS_DIR=/tmp/mdp-try/projects
node dist/mdp.mjs daemon --ensure      # prints {"port":…,"token":…,"version":…,"protocol":{"major":1,"minor":0}}
mdp url notes.md                       # its address
```

## License

MIT. The page's layout and styles are adapted from [nvim-md-preview](https://github.com/ywsrock/nvim-md-preview) (MIT).
