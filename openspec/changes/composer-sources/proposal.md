# Proposal

## Why

The composer completes a leading `/` command and an `@` file, and nothing else. KoalaVim's prompt editor also completes identifiers already on screen and skill names anywhere in the text, so the same prompt is slower to write on the page, and slowest on the phone, where typing `queryIndex` or `paths-routes.ts` by hand is hardest.

## What Changes

- **Words from the conversation:** typing three characters of an identifier that appears in the session's prompts, replies or code offers it. On the desktop this is a list; on the phone it is one row of chips above the field.
- **Skills in mid-text:** a `/` that starts a later word offers the session's user, plugin and MCP commands, inserted as text. Only a leading `/` still runs a command.
- **Passive lists:** the two lists above open while the reader is just typing, so nothing is highlighted until Tab is pressed, and Enter stays a newline until then.
- **Remote use:** the daemon serves the words once as a cached catalogue and the page matches them, so suggestions need no round trip per keystroke. `@` rows narrow in the page while the next answer is on its way.
- **Hosts:** a host that does not forward the new route gets a composer without word suggestions. herdr-app's phone host needs one allow-list entry.

Out of scope: typo-tolerant matching, a calculator source, words from neighbouring herdr panes, snippets, a dictionary, and any use of blink.cmp or frizbee.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `prompt-completion`: adds the word catalogue: what it holds, its bounds, how it stays current, and who may read it.
- `prompt-composer`: adds word completion and mid-text skills, changes the autocomplete keys for passive lists, and lets file rows narrow while an answer is pending.
- `mobile-conversation-view`: limits the phone's list to `/` and `@`, and adds the chip row for words.

## Impact

- **Daemon:** a new read route `GET /api/s/<id>/words` and the extraction behind it (`src/daemon/`).
- **Page and embed:** `src/web/conversation/complete/`, `Composer.tsx`, styles, and a rebuilt `dist/`.
- **herdr-app (another repository):** `mobile-web/host/src/mdp/proxy.ts` allows `GET words`; the phone app is rebuilt with the new embed.
- **Dependencies:** none added.
