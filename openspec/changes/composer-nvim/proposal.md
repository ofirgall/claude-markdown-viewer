# Proposal

## Why

Prompts are written in a plain text box, while the person who writes them edits everything else in Neovim. Re-implementing vim in the page would always be partial and would never have their mappings, so the composer should be driven by a real, headless nvim running their own config, as vscode-neovim does for VS Code.

## What Changes

- **Vim mode in the desktop composer**, off by default. A headless nvim holds the prompt's text and handles every key, in insert mode too. Motions, operators, text objects, registers, macros, `.`, undo, marks, search, `:` commands, blockwise visual and the person's mappings are nvim's own.
- **The page draws the prompt** in its own look: cursor per mode, selections, search matches, and one row for the mode, pending keys, macro recording, the `:` and `/` line and messages. Windows that nvim plugins float (which-key and the like) are drawn over the composer.
- **Completion stays the page's.** The `/`, `@`, word and skill lists work as today; nvim's completion of prompt text is off.
- **Leaving and saving:** `Esc` in normal mode with nothing pending saves the draft and leaves the composer. `:w` saves, `:q`, `:wq` and `ZZ` save and leave. None of them sends; `Cmd/Ctrl+Enter` does, in every mode.
- **Settings:** `vimMode`, `nvimCommand` (such as `kv` with a light profile), and two font settings, `textFont` and `monoFont`. Vim mode uses the monospace font, whose default is the companion of the page's text font.
- **Fallback:** without nvim, or when it stops, the composer is today's text box, with the text kept.

Not included: the phone layout and conversations mounted through a proxy, vim keys in note fields and ask forms, and changes to cursor mode (`v`).

## Capabilities

### New Capabilities
- `composer-vim`: writing the prompt through a headless nvim: what nvim owns, what the page draws, keys that stay the page's, saving and leaving, failure, and who may reach it.

### Modified Capabilities
- `prompt-composer`: what `Esc` does in the composer when vim mode is on ("Page keys yield to the composer", "Stop shortcut").
- `conversation-view`: the page's text and monospace fonts can be set.

## Impact

- **Daemon:** a new module that starts and drives nvim over msgpack-RPC, routes under `/api/s/<id>/nvim`, one new event on the session's stream, a protocol minor bump. No new runtime dependency.
- **Page:** `Composer.tsx` and `draft.ts` get a field interface with two implementations, the plain text box and the nvim one.
- **Plugin:** four options in `plugin.json`, passed on by `hooks/register.tsx`; `theme.css` carries the fonts, and hard-coded monospace stacks become one variable.
- **Security:** nvim can run shell commands, so the routes are opt-in and accept only the daemon's own page.
- **Requires** nvim 0.10 or newer on the machine, only for vim mode.
- **In-flight changes:** `composer-sources` and `cursor-copy-annotate` touch the same files; this builds on their code as merged and modifies none of the requirements they modify.
