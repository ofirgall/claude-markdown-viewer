# prompt-completion Specification

## Purpose
The completion sources behind the conversation page's composer. These are the session's slash-command catalogue and fuzzy completion over the session's workspace files. The capability also fixes the form a file mention takes in prompt text.

## Requirements

### Requirement: Slash-command catalogue
For a live session whose mod is connected, the daemon SHALL serve the slash commands the person can run in that session. Each entry SHALL have its name without the slash, its one-line description, and its source: built-in, plugin, user or MCP. Plugin entries SHALL also name the plugin. The order SHALL be the one the terminal's typeahead uses.

#### Scenario: Skills and plugin commands listed
- **WHEN** a page asks for the catalogue of a session with the `opsx` plugin and a user skill installed
- **THEN** the list holds the built-in commands, `opsx:propose` with its plugin named, and the user skill, each with its description

#### Scenario: Mod not connected
- **WHEN** the session's mod has no control connection
- **THEN** the catalogue request is answered as unavailable

### Requirement: Catalogue stays current
The catalogue SHALL be refreshed when the session starts or is replaced, after a command runs, and when a page asks for a catalogue older than 30 seconds. An unchanged catalogue SHALL be answered as not modified to a caller that sent its tag.

#### Scenario: Plugin reloaded
- **WHEN** the person runs `/reload-plugins` after installing a plugin with a new command
- **THEN** the next catalogue request lists the new command

### Requirement: Workspace file completion
The daemon SHALL complete file and directory paths for a query over the session's workspace: the session's working directory. In a git work tree, it SHALL cover tracked files plus untracked files that git does not ignore, and their directories. Outside git, it SHALL use a bounded walk that skips `.git` and `node_modules`. Paths SHALL be relative to the working directory.

#### Scenario: Ignored files left out
- **WHEN** a page queries `dist` in a repository whose `.gitignore` ignores `dist/`
- **THEN** no path under `dist/` is returned

#### Scenario: New untracked file
- **WHEN** Claude has just created `notes/plan.md`, which is untracked and not ignored, and a page queries `plan`
- **THEN** `notes/plan.md` is among the results within a few seconds of its creation

### Requirement: Fuzzy match and ranking
A query SHALL match a path whose characters contain the query's characters in order, ignoring case. Results SHALL rank a match in the file's base name above one spread over directories, contiguous runs above scattered ones, and shorter paths first among equals. Files the session edited SHALL rank first among equals. An empty query SHALL return the session's edited files, then top-level entries.

#### Scenario: Base name first
- **WHEN** a page queries `comp` in a workspace with `src/web/Composer.tsx` and `config/mapping.ts`
- **THEN** both are returned, and `src/web/Composer.tsx` ranks first, because its match lies in the base name

#### Scenario: Empty query
- **WHEN** a page queries an empty string in a session that edited `README.md`
- **THEN** `README.md` is the first result

### Requirement: File completion is confined and bounded
File completion SHALL return only paths inside the workspace, and never file contents. The query SHALL be used only as a match pattern, never joined to a path, so `..`, absolute paths and `~` can't reach outside. It SHALL return at most 50 results by default and 100 at most. It SHALL index at most 100,000 paths, and say when the index was cut short.

#### Scenario: Traversal attempt
- **WHEN** a page queries `../../etc/passwd`
- **THEN** only workspace paths that fuzzily match those characters are returned, and nothing outside the workspace

#### Scenario: Large repository
- **WHEN** the workspace has 400,000 tracked files
- **THEN** completion answers from the first 100,000 indexed paths, marks the result as truncated, and later queries answer from the cached index without re-listing

### Requirement: File completion is protected
File completion and the command catalogue SHALL be served only to a caller with the page's session cookie or the daemon's Bearer token, and only for a live session whose mod reported its working directory.

#### Scenario: Ended session
- **WHEN** a page queries file completion for a session whose mod has ended
- **THEN** the daemon answers that the workspace is unavailable, and lists nothing

### Requirement: Mention form
A completed file mention SHALL be written into the prompt text as `@` followed by the relative path, with a trailing `/` for a directory. A path that holds whitespace or quotes SHALL be written as `@"path"`. This is the form Claude Code's own prompt writes.

#### Scenario: Path with a space
- **WHEN** the reader picks `docs/My Notes.md` from the completion
- **THEN** the composer's text gets `@"docs/My Notes.md"`

### Requirement: Results say what they are
Each file completion result SHALL say whether it is a directory, and whether the session edited it, so a page can mark both without another request.

#### Scenario: An edited file
- **WHEN** a page queries `read` in a session that edited `README.md`
- **THEN** the result for `README.md` is marked as edited, and is not marked as a directory
