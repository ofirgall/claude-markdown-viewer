# Proposal

## Why

On the phone, herdr-mobile can only show an agent's conversation as the full desktop page in a web pane, which is keyboard-driven and the wrong shape for a phone. It answers a blocked agent by typing raw bytes into its terminal, which can't drive a multi-select question or a plan approval. Neither the phone nor the desktop page can answer what Claude asks (questions, plan approval, permission asks, MCP elicitation): only the terminal can.

This change makes the viewer a first-class conversation surface on the phone: hosted inside herdr-mobile as a dependency, streaming only the daemon's data, never its pages. It also lets every surface answer Claude's asks. Whatever the phone gains, the desktop `mdp` page gains too.

## What Changes

- **The viewer becomes embeddable.** The viewer repo exports a mountable conversation entry (`mount(el, {transport, layout})`), a Solid island that herdr-mobile (Preact) mounts. The page's data layer goes through a transport interface. The desktop page uses the daemon directly; the phone uses the herdr-mobile host's proxy. All rendering stays in this repo (markdown worker, highlighting, lazy Mermaid, tool groups, composer, ask forms), so both surfaces share one implementation.
- **A phone layout of the conversation.** The same turns, live follow, Markdown, code, diagrams and tool calls:
  - gestures in place of keys: swipe between turns, a turns drawer, tap a diagram to open it full screen with pinch zoom;
  - the edited-files panel and search behind header buttons;
  - a full-screen composer sheet with Send and Steer buttons.
- **Claude's asks are answerable from any surface.** The mod hears:
  - AskUserQuestion: single and multi-select, "Other" text, several questions per call;
  - ExitPlanMode plan approval;
  - permission asks.

  MCP elicitations are left out of this version: Claude Code 2.1.352 doesn't let a mod hear them (spike S3).

  It publishes each pending ask to the daemon. The daemon keeps an ask registry and streams `ask` and `ask-done` events. The desktop page and the phone show an ask form; the terminal keeps its own dialog. The first answer wins, and the other surfaces close.
  - Where a mod can't supply the answer itself, the answer is given by driving the terminal's open dialog with keys. Permission asks are always answered this way, because the engine alone decides them.
- **Desktop parity.** The desktop `mdp` page gains:
  - the ask forms;
  - an "asking" banner above the composer;
  - Send and Steer buttons beside the composer's keys.
- **Daemon access for the herdr-mobile host.** On every machine, the host can discover the daemon's port and token (`mdp daemon --ensure`, run over the host's ssh route for remote machines). It then forwards the daemon's JSON API and SSE to the phone. The daemon still listens on loopback only.
- **Companion change in herdr-app (`mobile-web`), not in this repo.**
  - The host gains an `/api/mdp/:machine/...` proxy and agent-to-session mapping, from the `claude.transcript` label.
  - The phone gains:
    - tapping an agent opens its conversation where it used to open a terminal, with a button to switch to terminal mode;
    - asks reach the phone through the existing alert system (push notifications and the Inbox "Needs you" row).

## Capabilities

### New Capabilities
- `agent-asks`: how Claude's pending asks (questions, plan approval, permission asks) are published by the mod, held by the daemon, shown on the pages, and answered from any surface, the first answer winning; including the key-driving path for asks a mod can't answer itself.
- `viewer-embedding`: the mountable conversation entry, its transport interface, and how a host application (herdr-mobile) packages, mounts and feeds it.
- `mobile-conversation-view`: the conversation's phone layout: gestures, drawers and sheets, the full-screen diagram view, and how the phone layout maps the desktop page's features.

### Modified Capabilities
- `conversation-view`: the page shows a pending ask as a form and an "asking" banner, and removes them once answered anywhere.
- `preview-daemon`: the daemon holds the ask registry and serves its events and answer route. Its port and token can be discovered by a local host process that proxies it for a paired phone.
- `prompt-composer` (introduced by `prompt-bridge`, which must be archived first): explicit Send and Steer buttons, and a full-screen sheet in the phone layout. Sync still happens on focus boundaries, where the app going to the background counts as a blur.

## Impact

- **Web:**
  - a new mount entry and transport interface over `src/web/conversation/data/`;
  - phone layout components;
  - an ask form and banner;
  - composer buttons;
  - a library-mode Vite build of the mount entry.
- **Daemon:**
  - an ask registry with routes to publish, list and answer asks;
  - `ask` and `ask-done` SSE events;
  - discovery output that a host process can use.
- **Mod (`hooks/`):**
  - `tool.call` hooks on AskUserQuestion and ExitPlanMode;
  - a `tool.check` observation for permission asks;
  - asks pushed to the daemon, and answers received back.
- **Key-driving:** through a new agents-bridge op, `agent.keys` (its `driver-keys` change), which presses keys in the agent's terminal through its driver. It is a separate change in that repository.
- **herdr-app `mobile-web`:**
  - adds a dependency on this package's built embed, which bundles Solid inside it, so herdr-mobile itself doesn't import Solid;
  - adds the host proxy route, the conversation screen with a terminal toggle, and new ask alert kinds.
- **Risks and open spikes:**
  - whether a `tool.call` hook can answer while the terminal dialog is open, and whether that closes it;
  - whether key-driving the dialogs is reliable;
  - whether plan approval follows the same path.

  The design depends on their results.
