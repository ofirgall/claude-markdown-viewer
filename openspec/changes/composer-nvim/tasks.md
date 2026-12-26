# Tasks

Live checks run in isolated sessions, never in the user's own herdr window. Tests that need nvim are skipped, and say so, when it is not installed.

## 1. Check the unknowns first

Throwaway code, not merged. Record each result in design.md's Context and correct the decision it touches before group 3.

- [x] 1.1 With `KOALA_MODE=edit-prompt KOALA_NO_SESSION=1 kv --embed` and D8's cleaned environment: check that nothing connects to agents-bridge, that `vim.b.completion = false` stops the blink.cmp menu, and measure insert latency again with it off. Verify: the three results are in design.md
- [x] 1.2 Check that which-key's window arrives as `win_float_pos` with its own grid, that its position is usable over a 3-row prompt window in a normal-height UI, and which highlight names search, flash labels and visual carry. Verify: a recorded event log per case, and D2 confirmed or corrected
- [x] 1.3 A scratch page that sends keys by POST to a real nvim and draws the rows: measure key press to paint for 500 keys in Chrome, and at 5 ms intervals. Verify: p95 is under 16 ms with a clean config, or D5's transport is changed to one that meets it
- [ ] 1.4 On the scratch page try a dead key, macOS press-and-hold, Japanese IME, the emoji picker, dictation and Option characters, in Chrome and Safari. Verify: a table of the events each gives is in design.md D3

## 2. Fonts

- [x] 2.1 Replace the hard-coded monospace stacks with `var(--mono)` and the text stack with `var(--font-text)`, defaults unchanged. Verify: `git grep SFMono -- src/web` finds only the definition, and screenshots of a conversation, a diff and a document are the same before and after
- [x] 2.2 Add `textFont` and `monoFont` to `plugin.json`, `hooks/register.tsx` and `themeCss`, with D9's parsing, and document them in the README's options. Verify: unit tests for one family, a list, quotes, `}`, `url()` and empty; e2e that a set font reaches code, paths, a diff and a document page

## 3. nvim in the daemon

- [x] 3.1 Add `src/daemon/msgpack.ts`: encode and decode, extension types, messages split over chunks. Verify: unit tests with round trips and every split point of a recorded stream
- [x] 3.2 Add `src/daemon/nvim-process.ts`: command parsing, environment, UI attach, requests and notifications, ending, pid file (D8). Verify: tests for quoting and shell characters, removed variables, a missing command, an exit during a request, and that no process is left after the daemon is killed
- [x] 3.3 Add the Lua setup: buffer, forced options, completion off, `Esc`, `:w` and quit handling (D2, D6, D7). Verify: tests against real nvim for every scenario of "Esc leaves from normal mode" and "Write and quit commands", also with a config that maps `Esc`
- [x] 3.4 Turn redraw events into state: rows, wide characters, highlights by D2's colour rule, command line, messages, floats, UTF-16 offsets. Verify: unit tests on recorded events with Hebrew, CJK, emoji with joiners, a `$` block and a scrolled prompt
- [x] 3.5 Add input items, batching by `seq`, the barrier and `blocking` (D5). Verify: tests against real nvim for `"`, `f`, a mapping timeout, a repeated `seq`, 200 keys in order, `.` after `replace`, and paste with indentation

## 4. Routes

- [x] 4.1 Add `vimMode` and `nvimCommand` to the plugin's options, and the routes with `guardPage()` (D10). Verify: route tests for vim mode off, Bearer token, missing header, wrong Origin, another session's id, a command in the body being ignored, and a log free of keys and text
- [x] 4.2 Send the `nvim` event unbuffered, name it in `SSE_NAMES`, raise the protocol minor. Verify: route tests for a late mapping result, a reconnect, and an embed host that ignores the event
- [x] 4.3 Call `sweepLeftovers` when the daemon starts and `killAll` when it exits, and tie each nvim to its page: the 30 s and 30 min ends, the session's end, the limit of 8. Verify: tests with a fake clock per case, and that a daemon with only idle nvims still exits
- [x] 4.4 Add `save` to input (D5). Verify: a route test where the draft holds the last key, and one where the draft moved and the conflict answer comes back

## 5. The field interface

- [x] 5.1 Move today's field behaviour behind `Field` as `PlainField` (D4), with `send()` and `write()` awaiting `settle()`. Verify: typecheck, unit tests and all composer, completion, attachment and phone e2e pass with no test edited

## 6. Vim mode on the page

- [x] 6.1 Add `NvimField`: key notation, batching, state by `rev`, keys typed before nvim is ready. Verify: unit tests for the key table on macOS and Linux and for out-of-order states; e2e for "First focus" and "Fast typing"
- [x] 6.2 Draw rows, cursor shapes, the three selections and search marks, sized to the composer and growing to a third of the window. Verify: e2e for `gj` in a wrapped paragraph, a `$` block, an emoji under the cursor and a resize; contrast checked in both themes
- [x] 6.3 Add the mode row: mode, pending keys, recording, command line with completion, messages, long output. Verify: e2e for `:s` preview, an unknown command, `:messages`, `qa…q`, and that the prompt does not move
- [x] 6.4 Draw floats, kept inside the page. Verify: e2e with a small Lua config that opens a float at the cursor, near an edge, and one that takes the cursor
- [x] 6.5 Connect the completion lists (D7). Verify: e2e for each list, `.` and `u` after choosing, `Esc` twice with a list open, and no list outside insert and replace mode
- [x] 6.6 IME, dead keys, Alt, Command keys, paste, attachments and the mouse (D3). Verify: e2e for composition events, an Alt mapping and an unmapped Alt character, a pasted image in normal mode, click, drag and double click
- [x] 6.7 Draft sync, leaving and returning, cursor mode's `i` and back, send and steer from each mode, save on close. Verify: e2e against the bridge stub for a conflict, `u` after a draft from elsewhere, sending right after typing, `:wq` sending nothing, and closing the tab mid-word
- [x] 6.8 Fall back to the plain box with its note and retry. Verify: e2e for a missing command, a kill in insert mode, a stuck nvim and a config error, each keeping the text
- [x] 6.9 Labels, announcements and reduced motion. Verify: e2e on the accessibility tree for value, name and one announcement per mode change

## 7. Documentation

- [x] 7.1 Document vim mode in the README: turning it on, `nvimCommand` with the KoalaVim example, keys that stay the page's, `Esc`, `:w`, `:q`, `vim.g.mdp_composer`, browser-reserved keys, and that nvim can run commands. Verify: each statement is tried on the page

## 8. Integration

- [x] 8.1 Run `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e`. Verify: all pass, a failure also on the previous commit is reported as such, and the rebuilt `dist/` is part of the change
- [ ] 8.2 Write real prompts for a while in an isolated herdr-app with KoalaVim's light profile: which-key, a macro, blockwise edits, `@` files, an image, a sent and a steered prompt. Verify: record what broke here and fix it, and measure latency again on the real page
