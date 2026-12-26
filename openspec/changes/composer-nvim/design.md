# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- `Composer.tsx` owns a `<textarea>`; `draft.ts` holds `text()` and syncs it at focus boundaries; `complete/` works from `(text, caret)` and returns an `Edit`. Attachments, notes, sending and conflicts use `text()` only.
- The daemon speaks HTTP and one SSE stream per page. There is no WebSocket and no runtime dependency beyond `diff` and `solid-js`.
- Page writes pass `guard()`: cookie, `X-MDP` and Origin, or the Bearer token of a proxy.
- The daemon is detached and started by a session's hook, so it inherits that agent's pane variables.

Measured on 2026-12-26 (nvim 0.12.4, macOS, RPC only, no HTTP or drawing):

| | clean config | KoalaVim, `KOALA_MODE=edit-prompt` |
|---|---|---|
| start | 12 ms to the first reply | 82 ms (lazy.nvim's `startuptime`) |
| key, normal | 0.13 ms | p50 0.3, p99 1.1 ms |
| key, insert | not measured | p50 3.2, p99 17.5 ms |
| memory | 15 MB | 122 MB |

Checked with a small msgpack client against a clean nvim: with `ext_multigrid` the prompt's window arrives as its own grid, wrapped at the attached width with `linebreak`; `gj gk g$` follow those rows; Hebrew and emoji arrive intact; D6's `:q` and `Esc` handling works; D7's completion insert repeats with `.` and undoes in one step; `nvim_paste` keeps lines.

Key press to paint through HTTP on a scratch page (task 1.3; clean nvim, 500 keys, p50/p95 in ms, no highlights drawn; every key arrived once and in order):

| | insert, 60 ms apart | insert, 5 ms apart |
|---|---|---|
| Chromium, headed, 120 Hz | 5.4 / 6.6 | 13.6 / 22.9 |
| Chromium, headless, 60 Hz | 2.2 / 5.1 | 30.5 / 51 |
| WebKit, headless, 60 Hz | 10 / 18 | 11 / 19 |

At typing pace the DOM is updated within 6 ms (p95) in all three; WebKit's rest is waiting for the next frame. At 5 ms intervals a page with no server at all needs 13 to 24 ms (p95).

With KoalaVim's light profile and D8's environment (tasks 1.1, 1.2): no socket to agents-bridge was ever open; `vim.b.completion = false` stops blink.cmp's insert menu, and insert keys then take p50 0.5, p99 1.5 ms instead of 2.1 and 11.7 (first of two runs, back to back); which-key comes as `win_float_pos` windows; our own `mdp://prompt` buffer works.

On the finished page, keys 45 ms apart, key press to paint in a headed Chromium window at 120 Hz: p95 7.5 ms with a clean nvim, 10.0 ms with KoalaVim (240 keys each). Headless at 60 Hz: 17.5 and 16.7 ms, of which the page's update takes 7 to 8 and the rest waits for the frame.

**Not checked:** real input methods (task 1.4, D3).

## Goals / Non-Goals

**Goals:**
- One authority for the text at any time: nvim in vim mode, the textarea otherwise. No two-way merge.
- Everything after the field (draft, completion sources, attachments, notes, send) stays one implementation.
- No vim semantics in TypeScript.

**Non-Goals:**
- A general nvim GUI: tabs, splits, file editing. A plugin that opens a split gets no guarantee beyond the prompt staying safe.
- Vim mode through a proxy or on the phone.

## Decisions

### D1. nvim owns insert mode too

vscode-neovim leaves typing to VS Code and syncs afterwards. That is behind its unsupported insert mappings (#52), its replayed dot-repeat, its two undo stacks (#475) and some desyncs (#2606). A prompt is small and nvim is on the same machine, so every key goes to nvim.

*Alternative: insert in the textarea, diff on `Esc`.* Zero typing latency, but it brings those problems back.
*Alternative: codemirror-vim.* No nvim needed, but no config, plugins or full ex commands.

### D2. nvim lays out, the page draws

nvim gets a UI of `cols x rows` measured from the composer in the monospace font, with `ext_linegrid`, `ext_multigrid`, `ext_cmdline`, `ext_messages`, `ext_popupmenu`, `ext_hlstate`. The prompt window's grid gives the rows. The page draws each as a run of DOM text and measures ranges for the cursor and marks, so bidirectional text and font fallback stay the browser's.

This is why vim mode is monospace: nvim's wrapping is the page's wrapping, so row motions, `H M L`, `zt`, blockwise visual, macros and search marks need no code here.

- **Options forced on the prompt window:** `wrap`, `linebreak`, no number, sign, fold or status columns, `laststatus=0`, `showtabline=0`, `cmdheight=0`. Set after the config and again on `BufWinEnter`.
- **Raw text:** the prompt shows its characters as they are. KoalaVim's render-markdown conceals and adds icons and lines, which hides what will be sent; it is turned off for the buffer (`buf_disable()`) with `conceallevel=0`, set again when changed.
- **Colours:** text uses the page's colours. `Visual`, `Search`, `CurSearch`, `IncSearch` and `Substitute` use page variables. They are found anywhere in a highlight's stack, by `ui_name` first and then `hi_name` (`CurSearch` reports `hi_name=Search`). Another highlight is drawn as given when it sets its own background (flash labels), else only its bold, italic, underline and undercurl are kept, so a dark colour scheme stays legible on a light page.
- **Growth:** the UI keeps a normal terminal's height. The daemon asks `nvim_win_text_height` and sizes only the prompt's grid (`nvim_ui_try_resize_grid`) up to the page's maximum; past it nvim scrolls. `nvim_win_set_height` is not used: the rows it frees go to `cmdheight`.
- **Floats:** one anchored to the prompt's grid is placed from `anchor`, `anchor_row` and `anchor_col`, flipped by the page near an edge; `screen_row` is clamped by nvim and can cover the cursor. One anchored to the editor in its lower half (which-key) sits on top of the composer, capped and scrollable; in the upper half (notifications) at the page's top right. One anchored to another float keeps its place on that float.

*Alternative: proportional font, page wraps.* It needs overrides for every row motion; vscode-neovim's break in visual mode (#2412) and in macros.
*Alternative: draw nvim's whole screen on a canvas (firenvim).* Least code, but the composer becomes a terminal, without the page's look, lists or accessibility.

### D3. The textarea stays, as the input

The `<textarea>` keeps focus, name and ARIA role, with transparent text and caret over the drawn layer. Its value and selection follow nvim after each answer. Keeping it gives IME, dictation, paste, mobile fallback, assistive technology and the existing tests' handle.

| Event | Goes to nvim as |
|---|---|
| `keydown` in normal, visual, operator-pending and command-line mode; in insert and replace mode only keys that type nothing (`Esc`, `Enter`, arrows, `Ctrl` and mapped Alt combinations) | a key in nvim's notation, `preventDefault` |
| `beforeinput` `insertText` in insert and replace mode | its characters as keys, so mappings such as `jk` work, `preventDefault` |
| `beforeinput` `insertReplacementText` (press-and-hold accents, corrections) | `replace` of its target range |
| `compositionend` | literal text |
| `paste` with text | `nvim_paste` |
| click, drag, double click, wheel | `nvim_input_mouse` on the prompt's grid, at the drawn row and cell, with `mouse=a`: placing, selecting and word selection are nvim's own |

- In insert mode typed characters are taken from `beforeinput`, not `keydown`: cancelling the `keydown` would also stop the browser's dead keys and press-and-hold. Measured in Chromium and WebKit: `insertText` can be cancelled, `insertCompositionText` cannot, and a cancelled `keydown` gives no `beforeinput`.
- A `keydown` with `isComposing` or `keyCode` 229 is ignored: Safari sends the key that commits a composition after `compositionend`, with 229 only, and it would reach nvim as `Enter`.
- `Dead` keys are left to the browser in insert mode. While composing, the textarea's own text shows at the cursor, and an answer from nvim does not write the textarea's value or selection until the composition ends.
- Real input methods, dictation, the emoji picker and press-and-hold are **not verified**: automation cannot produce them. Task 1.4 stays open for a person.
- **Alt:** matched by `code`, since macOS gives the composed character as `key`. The snapshot lists the `<M-…>` mappings per mode. Mapped: the key is sent. Not mapped: the character the layout gives. `Alt+Enter` stays Steer.
- **Command keys** on macOS: `C` and `X` copy or cut the visual selection, `V` pastes, `A` is `ggVG`, `Z` and `Shift+Z` undo and redo. Elsewhere `Ctrl` is nvim's, and `Ctrl+Shift+C/V` copy and paste. A browser that keeps `Ctrl+W/N/T` for itself (Linux, Windows) cannot be overridden; the README says so.

### D4. A field interface

`src/web/conversation/field.ts`: the composer, completion, attachments and sending see a `Field` and `text()` only. `PlainField` is the behaviour from before; `NvimField` implements it over D5.

- `settle()` returns nothing or a promise: `send()` and `write()` wait only when there is one, since a save on page close must leave inside the event's handler.
- `edit()` takes completion's new text and caret, `setAll()` a draft that replaced the text, `key()` the keys the lists left alone.
- `registerField()` swaps the implementation at run time. The `<textarea>` stays, so focus and text stay.
- `refresh()` must settle too before it compares, or a fetched draft could overwrite keys in flight.

### D5. Transport: requests that answer with state

```
page                         daemon                      nvim
 | POST input {seq,[j,j,x]}    |                           |
 |---------------------------->| nvim_input / paste / ...  |
 |                             |-------------------------->|
 |   keys typed meanwhile      | barrier + snapshot        |
 |   wait for the next batch   |<------------------------->|
 |<----------------------------|                           |
 | {rev, text, mode, ...}      |   later: timers, mappings |
 |<------- SSE `nvim` {rev} ---|<--------------------------|
```

- `POST nvim` `{cols, rows, text}` starts one: `201 {id}`. `POST nvim/<id>/input` `{seq, items}`; items are `key`, `text`, `paste`, `replace`, `mouse`, `set`, `resize` (`src/shared/nvim-protocol.ts`). `DELETE nvim/<id>` ends it.
- **Order:** one request in flight, the rest batched, `seq` checked. A repeated `seq` gets the stored answer and applies nothing.
- **Settled:** after the items the daemon asks `nvim_get_mode`; when `blocking` (nvim waits for a character, as after `"` or `f`) it answers from the last snapshot plus the mode. Otherwise an `nvim_exec_lua` snapshot is the barrier. It does not wait for mapping timeouts: their result comes as an event.
- **State** has a growing `rev`: text (only when changed), cursor and selection in UTF-16 units, mode, rows, highlights, command line, messages, floats. The page draws the highest `rev`, whichever way it came.
- **Events** go only to the event stream of the page that owns the nvim (it names itself with `page=`), with the nvim's `id`, unbuffered like `worktree`: another tab has no use for them and a proxy must not see them. After a reconnect the page asks for the full state.
- **Saving on close:** an input may carry `save: {base}`; the daemon applies the items and then writes the draft. `pagehide` sends this with `keepalive`, so a key in flight is not lost.

*Alternative: a WebSocket.* Lower overhead, but a new protocol to write without a dependency, a second connection to authenticate, and it would not remove the wait for the frame, which is what is left of the time (see Context).

### D6. Leaving and saving, decided in nvim

The page cannot know what is pending when keys are batched, so nvim decides and notifies.

- **`Esc`:** a buffer-local normal-mode mapping, set after the config. It runs the mapping that was there, then notifies `leave` if `v:count` is 0, `v:register` is the default, no macro is being recorded and the prompt window is current. A pending operator or a character wait never reaches a normal-mode mapping.
- **`:w`:** the buffer is `acwrite`, named `mdp://prompt`; `BufWriteCmd` notifies `write` and clears `modified`.
- **`:q` and the like:** `QuitPre` clears `modified` (or `:qa` stops at a confirm prompt), opens a second window on the same buffer without autocommands, notifies `leave`, and lets the quit close the first. `:qa` does end nvim: exit code 0 counts as leaving, and the next focus starts a new one with the same text.

`leave` blurs the field, and the existing blur handler writes the draft.

### D7. Completion

`complete/` gets `(text, caret)` from the snapshot when the mode is insert or replace, else no caret. Its keys are taken before anything is sent, as now. Choosing sends `replace`: backspaces and the text through `nvim_feedkeys(…, 'n')`, not a buffer edit, so it belongs to the running insert without the person's mappings. nvim's insert menus for the buffer are turned off with `vim.b.completion = false` (blink.cmp), `complete=` and `autocomplete` off, and nvim-cmp's buffer setup when it is loaded. Other plugins can test `vim.g.mdp_composer`. A menu that still opens is drawn as a float, so nothing invisible takes `Enter`. Completion in the `:` line stays nvim's. `Ctrl+Space`, which opened the plugin's menu, does nothing in insert mode unless mapped: it would fall through to `Ctrl+@`.

### D8. Process life

- **Command:** `nvimCommand` is split into words with quotes, and leading `NAME=value` words go to the environment. No shell. `--embed` is added. For KoalaVim: `KOALA_MODE=edit-prompt KOALA_NO_SESSION=1 kv`.
- **Environment:** agent and pane variables (`HERDR_*`, `HC_*`, `AGENTS_BRIDGE_*`, `KOALA_EDIT_PROMPT_*`, `NVIM`, `CLAUDE*`) are removed, or a config that knows agents-bridge would sync the same draft a second time. `MDP_COMPOSER=1` is set; the working directory is the session's.
- **UI first:** with `--embed` nvim waits for `nvim_ui_attach` before it loads the config, so attaching is the first request.
- **Ending:** close stdin, `SIGTERM` after 1 s, `SIGKILL` after 3 s. When a page's event stream has been gone for 30 s its nvim ends. At most 8 run; the least recently focused, unfocused one goes first. A pid file in the run dir lets a new daemon end those a crashed one left, after checking the command line.
- **Stuck:** 2 s without an answer while not `blocking` shows "nvim is not answering" with "Use the plain box"; a dead process falls back at once.

### D9. Settings and fonts

Options reach the daemon with the session's pushed options, as `theme` does: `vimMode`, `nvimCommand`, `textFont`, `monoFont`. The daemon reads the command from there; no route accepts one.

`theme.css` sets `--font-text` and `--mono`. Values are parsed as a family list and written back quoted; anything else is dropped. The built-in stack is always appended, so a missing family falls back. The default `--mono` begins with `ui-monospace`, which on macOS is SF Mono, drawn to match the page's San Francisco text. Hard-coded stacks in the styles become `var(--mono)`. In vim mode the composer uses `--mono` at the text's size.

### D10. Access

nvim runs `:!`, so these routes are stronger than the draft's. `guardPage()` is `guard()` without the Bearer path, and the routes answer 404 unless the session's `vimMode` is on. An nvim id is random and bound to its session. The log gets starts, exits and errors, never keys or text.

This is not a new power for someone holding the page's cookie, who can already send Claude a prompt, but it skips Claude's permission asks. Hence opt-in and page only.

## Risks / Trade-offs

- **[A person's config breaks an assumption: remapped `:q`, statusline plugins, forced options]** → the options and mappings are set last and checked in the snapshot; `nvimCommand` can point to a light profile or `nvim --clean`.
- **[Insert latency of a heavy config: p99 17.5 ms measured with KoalaVim]** → much of it may be its completion, which is off here; task 1.1 measures again. The 16 ms budget is for a default config.
- **[Double `Esc` out of habit leaves the composer]** → accepted: chosen by the user. `i` returns to the same place.
- **[Markdown-rendering plugins change what is drawn (concealed marks, virtual text)]** → drawn as nvim says; the text sent is always the buffer.
- **[Reported floats assume a terminal-size screen, the composer may be 3 rows]** → the UI is attached at a normal height and only the prompt's window is sized to the text; task 1.2 checks which-key.
- **[An unprintable or huge paste]** → the draft's size limit applies; paste goes in chunks.

## Migration Plan

Off by default, so an update changes nothing but the font variables, whose defaults equal today's stacks. Turning the setting off returns the plain box on the next page load. The new event and routes raise the protocol's minor version; older pages ignore them.
