# subagents Specification

## Purpose
Covers the subagents and teammates a Claude session starts: their own recorded steps, their link to the call that started them, their status, the session's list of agents, stopping one agent, and attributing their edits. Readers on the desktop page and the phone use it to follow and review delegated work.

## Requirements

### Requirement: Subagent runs are recorded
The daemon SHALL keep each subagent's and teammate's own transcript, as pushed by the mod, as that agent's runs. The first run is the task the agent was given. Each later run is one resume or wake. A run SHALL have the shape of a turn: its prompt, then its text blocks and tool calls in order. Each tool call has a status and on-demand input and output.

#### Scenario: Foreground subagent with tool calls
- **WHEN** Claude starts a subagent that runs Bash, then Read, then Edit, and replies
- **THEN** the agent's first run lists those three calls in order with their statuses, followed by its reply text

#### Scenario: Resumed agent
- **WHEN** Claude sends a message to an agent that already finished, and the agent runs again
- **THEN** the agent has a second run whose prompt is that message, and the first run is unchanged

#### Scenario: Tool output of a subagent call
- **WHEN** a page asks for the output of a tool call in a subagent's run
- **THEN** it is served as for a main conversation call, on demand and not embedded in the run

### Requirement: Agent calls link to their agent
An Agent tool call that started an agent SHALL carry that agent's id in the turn model. So SHALL a message call that resumed one. A call in an agent's own run that started another agent SHALL carry it too, so nested agents can be followed from the top. A call that started no agent SHALL carry none.

#### Scenario: Agent call in a turn
- **WHEN** a page loads a turn in which Claude started a subagent
- **THEN** the Agent call in the turn resource names that agent's id

#### Scenario: Nested subagent
- **WHEN** a subagent itself starts another subagent
- **THEN** the Agent call in the outer agent's run names the inner agent's id, and the inner agent's summary names the outer agent as its parent

#### Scenario: Refused Agent call
- **WHEN** an Agent call is refused before any agent starts
- **THEN** the call carries no agent id and is shown as a failed call

### Requirement: Agent summary
Each agent SHALL have a summary. It holds the agent's id; the Agent call that started it; its parent agent, if any; the main turn its outermost Agent call is in; its type; the description; its name, if any; the resolved model; foreground or background; subagent or teammate; its status; when it started; when it ended or for how long it ran; how many runs it has; and its revision.

#### Scenario: Model alias resolved
- **WHEN** Claude starts a subagent with the model `haiku`
- **THEN** the summary names the model the agent actually runs on, not the alias

#### Scenario: Background subagent
- **WHEN** Claude starts a subagent in the background
- **THEN** its summary says it runs in the background, and the main turn its call is in

### Requirement: Agent status follows the engine
An agent's status SHALL be one of running, waiting, idle, completed, failed, stopped or unknown, as the engine reports it. Waiting means held on its own work. Idle is a teammate between turns. Unknown is used when the session's Claude Code is no longer pushing. A finished agent's summary SHALL keep its final status and duration after the engine forgets the agent.

#### Scenario: Agent finishes
- **WHEN** a subagent replies and its run ends
- **THEN** its status is completed and its duration is set, and they stay so after the engine stops listing it

#### Scenario: Agent stopped
- **WHEN** a subagent is stopped while it runs
- **THEN** its status becomes stopped and its open run is sealed

#### Scenario: Session gone
- **WHEN** a page loads a session whose Claude Code exited while an agent was recorded as running, and the daemon restarted
- **THEN** that agent's status is unknown, not running

### Requirement: Agents list
The daemon SHALL serve the list of every agent a session started: subagents, background subagents and teammates, nested ones included. Each entry is its summary, ordered by start. The list SHALL stay available after the agents ended and after the daemon restarts. The session index SHALL say how many agents the session has and how many are running.

#### Scenario: Background agent outlives its call
- **WHEN** Claude launched a background subagent, its Agent call already returned and the turn ended, and the subagent still works
- **THEN** the agents list shows it as running, and the index counts it as running

#### Scenario: Ended session
- **WHEN** a page opens the agents list of a session that has ended
- **THEN** every agent the session started is listed with its final status

### Requirement: Live subagent updates
Pages of a session SHALL be told of an agent's change within two seconds: a summary change, a new or finished tool call, or a finished step. Each agent's changes SHALL reach pages at most about once a second. A subagent's text SHALL appear when its step ends, not streamed character by character. An open agent's current run SHALL be fetchable at its latest state.

#### Scenario: Subagent starts a tool call
- **WHEN** a running subagent starts a Bash call while a page has that agent open
- **THEN** the page can show the call as running within two seconds

#### Scenario: Many agents at once
- **WHEN** eight subagents run in parallel, each making several tool calls a second
- **THEN** each agent's changes reach the page at most about once a second, and the main conversation's live updates are not delayed by them

### Requirement: Sealed runs are immutable
A run SHALL be sealed once the agent's turn ends or a later run of the same agent starts. A sealed run's resource SHALL never change and SHALL be cacheable indefinitely. A resume SHALL add a run and SHALL NOT change a sealed one.

#### Scenario: Re-fetching a finished run
- **WHEN** a page requests a sealed run it fetched before
- **THEN** the browser serves it from its cache without contacting the daemon

#### Scenario: Run still going
- **WHEN** a page requests the run an agent is still in
- **THEN** the response is not cached and reflects its current state

### Requirement: Agent data on demand
Turn resources SHALL carry only an Agent call's link, never the agent's runs. The agents list and an agent's summary SHALL NOT carry run bodies. A run is transferred only when a page opens that agent. A subagent's tool inputs and outputs are transferred only when a page expands them.

#### Scenario: Turn with many agent calls
- **WHEN** a page renders a turn in which Claude started five subagents, none of them opened
- **THEN** none of their runs is transferred

### Requirement: A forked agent starts at its own task
For an agent forked from a conversation, the runs SHALL start at the fork's own task. They SHALL NOT repeat the conversation it inherited.

#### Scenario: Fork of the main conversation
- **WHEN** Claude forks a subagent from a long main conversation
- **THEN** the agent's first run starts with the fork's task, and holds none of the main conversation's earlier turns

### Requirement: Stop one agent
A page SHALL be able to stop one running, waiting or idle agent of its session, as the engine's own task stop does. The main turn and the other agents SHALL go on. A stopped foreground subagent's Agent call SHALL end as interrupted. Stopping an agent that already ended SHALL change nothing and report that it was not running. It SHALL NOT press keys.

#### Scenario: Stop a foreground subagent
- **WHEN** a page stops a subagent while Claude waits on its Agent call
- **THEN** the subagent ends within two seconds as stopped, its Agent call ends as interrupted, the request reports stopped, and Claude's turn goes on

#### Scenario: Stop a background subagent
- **WHEN** a page stops a running background subagent after Claude's turn ended
- **THEN** the subagent ends as stopped, and nothing else in the session changes

#### Scenario: Stop an agent that finished
- **WHEN** a stop request arrives for an agent that already completed
- **THEN** nothing changes and the request reports not running

#### Scenario: Session not reachable
- **WHEN** a stop request arrives while the session's mod is not connected
- **THEN** the request fails as unavailable and nothing is stopped

### Requirement: Agent stop requests are protected
A stop request SHALL be accepted only with the same protection as the session's other write requests. It SHALL name an agent recorded for that session. An agent id from another session or no session SHALL be refused without reaching Claude Code. A retried request carrying the same request id SHALL be answered as the first was, without stopping again.

#### Scenario: Agent of another session
- **WHEN** a stop request names an agent id that this session never started
- **THEN** it is refused as not found, and no stop reaches Claude Code

#### Scenario: Retried stop through the host
- **WHEN** the herdr-mobile host retries a stop with the same request id
- **THEN** the second request gets the first answer

### Requirement: Subagent edits are attributed
Successful edit calls in an agent's runs SHALL count in the session's edited files. They are attributed to the main turn holding the outermost Agent call, and to the agent. Where the daemon records change data for edit calls, a subagent's edit call SHALL carry it as a main conversation's edit call does. Attributing a later edit SHALL NOT change any sealed turn's resource.

#### Scenario: Subagent edits a file
- **WHEN** a subagent started in turn 4 edits `src/a.ts`
- **THEN** the edited files list `src/a.ts` with turn 4 and that agent, and the edit call in the agent's run carries its added and removed line counts

#### Scenario: Background agent edits after the turn ended
- **WHEN** a background subagent started in turn 4 edits a file after turn 4 was sealed
- **THEN** the file is listed under turn 4 and that agent, and turn 4's sealed resource is unchanged

### Requirement: Per-agent changes
Where the daemon serves change data for review, it SHALL serve each agent's changes. This uses the shape it uses for one turn's changes, grouped by the agent's runs. The answer for an ended agent at a given revision SHALL be immutable. A turn's review SHALL be able to list its subagents' changes, by agent, from the turn's Agent call links.

#### Scenario: Review a turn that delegated
- **WHEN** a reader reviews turn 4, in which Claude and two subagents edited files
- **THEN** the review can show Claude's own changes and each subagent's changes, each attributed

#### Scenario: Ended agent's changes
- **WHEN** a page requests the changes of a completed agent at its current revision twice
- **THEN** the second answer comes from the browser's cache

### Requirement: Status-only agents
Workflow-script agents and teammates that run in a terminal pane of their own SHALL be listed with a summary and a status, and marked as having no recorded runs. The daemon SHALL NOT record runs for them, and a request for their runs SHALL answer that there are none. The engine's own internal forks SHALL NOT be listed at all.

#### Scenario: Teammate in its own pane
- **WHEN** a session has a teammate that runs in a terminal pane of its own
- **THEN** the agents list holds it with its name and status, marked as status only, and it has no runs

#### Scenario: Workflow-script agent
- **WHEN** a workflow script starts an agent
- **THEN** the agents list holds it with its status, marked as status only, and no run of it is stored

### Requirement: Turns opened by a finished background agent are labelled
When a background agent's end opens a main turn whose prompt is the engine's task notification for that agent, the daemon SHALL label the turn. The prompt and the index line SHALL say that the agent finished, failed or was stopped, by its name or description, and the turn SHALL name the agent. The raw notification SHALL NOT be served as the prompt. A notification that names no agent of the session SHALL be left as it is.

#### Scenario: Background agent completes
- **WHEN** a background agent described as "audit the routes" completes and its notification opens turn 7
- **THEN** turn 7's prompt and index line read `Background agent "audit the routes" finished`, and the turn names that agent

#### Scenario: Background agent stopped
- **WHEN** a background agent is stopped and its notification opens a turn
- **THEN** the turn's label says the agent was stopped

#### Scenario: Notification of something else
- **WHEN** a turn's prompt is a task notification for a background shell command
- **THEN** the prompt is served as before

### Requirement: Agent call row
A call that started or resumed an agent SHALL show as a row with the agent's type, its description, its status and its model. A background agent and a teammate SHALL be marked as such. The status SHALL be the agent's, not the call's: running with the elapsed time of its current run, waiting, idle, done with its duration, failed, stopped or unknown. The row SHALL show the agent's status even when the call itself already returned.

#### Scenario: Running foreground subagent
- **WHEN** Claude started an Explore subagent 75 seconds ago and waits on it
- **THEN** its row shows "Explore", the description, the model, and "running" with an elapsed time that advances

#### Scenario: Background agent whose call returned
- **WHEN** a background subagent's Agent call returned at once and the agent still works
- **THEN** its row is marked background and shows running, not done

#### Scenario: Stopped agent
- **WHEN** a foreground subagent was stopped, so its Agent call ended as an error
- **THEN** its row shows stopped, not failed

#### Scenario: Session gone
- **WHEN** a session's Claude Code exited while an agent ran
- **THEN** the agent's row shows unknown, with no advancing time

### Requirement: Agent call opens to its steps
An agent's row SHALL open in place to the agent's own work, nested under the row: its task, then its text and tool calls in order, shown as the conversation shows them at a smaller scale. Its tool calls SHALL fold, open and load as tool calls do in the conversation. The call's raw input and output SHALL stay reachable inside the opened row. An opened row SHALL stay open across live updates and when its turn leaves and re-enters the rendered range.

#### Scenario: Opening a finished subagent
- **WHEN** the reader opens the row of a subagent that ran Bash, Read and Edit and then replied
- **THEN** the task, a group of three tool calls and the reply text show nested under the row

#### Scenario: Tool call inside an agent
- **WHEN** the reader opens a Bash call inside an opened agent
- **THEN** its input and output load and show, as for a call of the main conversation

#### Scenario: Scrolling away and back
- **WHEN** the reader opens an agent, scrolls far enough that its turn is no longer rendered, and scrolls back
- **THEN** the agent is still open, with the same nested calls open

### Requirement: Agent steps load on demand
The page SHALL fetch an agent's runs only when the reader opens that agent. A closed agent row SHALL cost no request beyond the agent summaries. A long run SHALL first show its latest steps, with a control that shows earlier ones. A finished run fetched once SHALL NOT be fetched again while the page is open.

#### Scenario: Turn with five closed agents
- **WHEN** a turn with five Agent calls is rendered and none is opened
- **THEN** the page requests no run

#### Scenario: Long run
- **WHEN** the reader opens an agent whose run has 200 steps
- **THEN** the latest steps show first, with a control that shows earlier steps

#### Scenario: Reopening a finished agent
- **WHEN** the reader closes and reopens a finished agent
- **THEN** its steps show without a new request

### Requirement: Nested agents open in place to a limit
An agent started by another agent SHALL show as an agent row inside its parent's steps. On the desktop page it SHALL open in place there, down to two levels of nesting below the conversation or below the agent view's own agent. A row deeper than that SHALL open the agent view for its agent instead.

#### Scenario: Agent inside an agent
- **WHEN** the reader opens a subagent that itself started a subagent, and opens the inner row
- **THEN** the inner agent's steps show nested one level deeper, indented

#### Scenario: Third level
- **WHEN** the reader activates an agent row that sits two levels deep
- **THEN** the agent view opens on that agent, and the conversation's nesting does not grow

### Requirement: Agent view
The page SHALL offer a view of one agent over the conversation. It shows the agent's type, description, status, model and times, and all of its runs with their steps. It SHALL be reachable from the agent's row, the agents list and a labelled background-finish turn. Closing it SHALL return to the conversation at the position it had. A nested agent opened from it SHALL offer a way back to its parent.

#### Scenario: Open from the list
- **WHEN** the reader chooses a background agent in the agents list
- **THEN** the agent view shows that agent's runs, and closing it shows the conversation where it was

#### Scenario: Parent and back
- **WHEN** the reader opens a nested agent from the agent view of its parent and goes back
- **THEN** the parent's view shows again at the scroll position it had

### Requirement: Resumed agents show their runs
An agent with more than one run SHALL show each run under a header with the run's number and the first line of the message that started it. The latest run SHALL be open and the earlier ones closed. A call that resumed an agent SHALL read as a message to that agent and open to the same agent.

#### Scenario: Agent resumed once
- **WHEN** the reader opens an agent that ran its task and was later resumed by a message
- **THEN** two run headers show, the second open with its steps and the first closed

#### Scenario: The resuming call
- **WHEN** a turn holds the call that resumed an agent
- **THEN** its row reads as a message to that agent, with the agent's current status

### Requirement: Agent rows update live
An agent's row, the agents list and the running count SHALL follow the agent's status within two seconds, without a reload. An open running agent SHALL show each new tool call, each tool call's end and each finished piece of text within two seconds. Its text SHALL appear when a step ends, not letter by letter. Updates SHALL change only what changed: steps already shown, open calls and loaded outputs SHALL stay as they are.

#### Scenario: New tool call in an open agent
- **WHEN** an open running agent starts a Bash call
- **THEN** the call appears as running at the end of its steps within two seconds, and an output the reader had opened above it stays open and loaded

#### Scenario: Agent finishes
- **WHEN** a running agent completes while its row is closed
- **THEN** the row changes to done with its duration within two seconds

#### Scenario: Reconnect
- **WHEN** the page reconnects after agents changed while it was away
- **THEN** rows, the list and the count show the current statuses, and an open agent shows its current steps

### Requirement: Live agent steps keep the reader's place
Steps arriving in an open agent SHALL follow the conversation's rules for new output. While the reader follows the end, the end stays in view. Otherwise the content on screen SHALL NOT move. Agent steps SHALL NOT count in the new-output pill. The agent view SHALL follow its own end while the reader is at it, and offer a way back to the end otherwise.

#### Scenario: Reading above an open agent
- **WHEN** the reader reads text above an open running agent and new steps arrive in it
- **THEN** the text being read stays where it is

#### Scenario: Following with an open agent in the live turn
- **WHEN** follow is on and an open agent in the live turn receives steps
- **THEN** the end of the conversation stays in view

#### Scenario: Scrolled up in the agent view
- **WHEN** the reader has scrolled up in the agent view of a running agent and steps arrive
- **THEN** the view does not move, and a control returns to the end

### Requirement: Running agents indicator
While at least one agent of the session is running, the page SHALL show a small indicator with the count of running agents, visible without opening anything and wherever the reader has scrolled. Activating it SHALL open the agents list. It SHALL be absent when no agent is running. It SHALL NOT cover the composer, the asking banner or the new-output pill.

#### Scenario: Background agent after the turn ended
- **WHEN** Claude's turn ended and one background agent still runs
- **THEN** the indicator shows one running agent, although no "Working…" shows

#### Scenario: Last agent finishes
- **WHEN** the only running agent completes
- **THEN** the indicator goes away within two seconds

### Requirement: Agents list on the page
The page SHALL offer a list of every agent the session started, with running, waiting and idle agents first. Each entry SHALL show type, description, name, status with elapsed time or duration, model, its marks (background, teammate, workflow) and the turn that started it. A nested agent SHALL show under its parent. Choosing an entry SHALL open the agent view. The list SHALL be reachable whenever the session has agents, also when none is running.

#### Scenario: Mixed session
- **WHEN** a session has one running background agent, one idle teammate and five finished subagents
- **THEN** the list shows the running agent and the teammate first, then the finished ones, each with its status

#### Scenario: Nested agent in the list
- **WHEN** a subagent started another subagent
- **THEN** the inner agent's entry shows under the outer agent's entry

#### Scenario: Ended session
- **WHEN** the reader opens the list of a session that ended
- **THEN** every agent shows with its final status, and no entry offers Stop

### Requirement: Jump to an agent's call
From an agent's list entry and from the agent view, the reader SHALL be able to go to the call that started the agent. The conversation scrolls to that call's row, renders its turn if needed, and marks the row. For a nested agent, the conversation SHALL show the row of its outermost agent. The action SHALL be unavailable while the agent's turn is not known.

#### Scenario: Background agent started long ago
- **WHEN** the reader is at turn 12 and chooses "Show call" on an agent started in turn 4
- **THEN** the conversation shows turn 4 with that Agent call's row in view and marked

### Requirement: Status-only entries
An agent marked as status only SHALL show in the agents list with its status and a note that its steps are not recorded. Its entry SHALL NOT open an agent view and SHALL NOT offer Stop. A call row linked to such an agent SHALL show its status and open only to the call's input and output.

#### Scenario: Pane teammate
- **WHEN** the list holds a teammate that runs in its own terminal pane
- **THEN** its entry shows the name, the status and the note, and nothing to open or stop

### Requirement: Stop an agent from the page
A running, waiting or idle agent with recorded runs SHALL offer Stop in its opened row, in its list entry and in the agent view. Stop SHALL be offered only while the session's Claude Code can be reached. It SHALL be separate from the composer's Stop, which still stops Claude's turn. There SHALL be no key that stops an agent without the confirmation.

#### Scenario: Finished agent
- **WHEN** an agent has completed
- **THEN** none of its surfaces offers Stop

#### Scenario: Claude Code not connected
- **WHEN** the session's Claude Code is not reachable
- **THEN** no agent offers Stop

### Requirement: Stop explains its effect
Before stopping, the page SHALL ask for confirmation, naming the agent and saying what stopping does. For a foreground subagent: Claude sees its Agent call as interrupted and may ask what to do next. For a background agent: Claude is notified that it was stopped. In both cases Claude's turn and other agents go on, and work already done stays. Cancel SHALL be the default choice.

#### Scenario: Foreground subagent
- **WHEN** the reader presses Stop on a subagent Claude is waiting on
- **THEN** a confirmation names the agent and says that Claude will see the call as interrupted and may ask what to do, and nothing is stopped until the reader confirms

#### Scenario: Cancel
- **WHEN** the reader presses Escape in the confirmation
- **THEN** nothing is stopped and the focus returns to the Stop button

#### Scenario: Nested agent
- **WHEN** the reader presses Stop on an agent started by another agent
- **THEN** the confirmation says that the parent agent, named, will see its call as interrupted

### Requirement: Stop results are shown
After a confirmed stop, the control SHALL read as stopping until the agent's status changes or the request fails. A failure SHALL be shown at the control with a way to try again, and SHALL say that nothing was stopped. An agent that had already ended SHALL be reported as such, not as an error. Pressing twice SHALL NOT send two stops.

#### Scenario: Stopped
- **WHEN** the reader confirms and the agent stops
- **THEN** the row shows stopped within two seconds and Stop goes away

#### Scenario: Not reachable
- **WHEN** the reader confirms and the session's Claude Code cannot be reached
- **THEN** a message at the control says nothing was stopped, and offers to try again

#### Scenario: Already finished
- **WHEN** the agent completed between the press and the request
- **THEN** the page says the agent had already finished, and shows it as done

### Requirement: Background-finish turns read as notices
A turn labelled as opened by a finished background agent SHALL show its prompt as a notice, not as something the person wrote. The notice names the agent, says how it ended, and offers to open the agent. The sticky prompt bar, the turns list and search results SHALL show the label with a mark that it is an agent notice.

#### Scenario: Notice turn in the conversation
- **WHEN** the conversation shows a turn opened by the end of background agent "audit the routes"
- **THEN** its prompt reads as a notice that the agent finished, with a control that opens that agent, and no raw notification text shows

#### Scenario: Notice turn in the turns list
- **WHEN** the reader opens the turns list
- **THEN** that turn's line shows the label and the agent mark

### Requirement: Subagent changes are reachable from the agent
Where the page offers the change review, an agent that edited files SHALL show how many edits it made, in its opened row, its list entry and the agent view, with a control that opens the review on that agent's changes. A turn's review SHALL list its subagents' changes under each agent, apart from Claude's own. An edit call inside an agent's steps SHALL open to its diff as an edit call of the main conversation does.

#### Scenario: From the agent to its changes
- **WHEN** the reader activates "Changes" on an agent that edited two files in turn 4
- **THEN** the review opens on turn 4 with that agent's two files in view, attributed to the agent

#### Scenario: Turn that delegated
- **WHEN** the reader reviews turn 4, in which Claude and two subagents edited files
- **THEN** the review shows Claude's changes and each subagent's changes under its own heading, and no note says subagent edits are missing

#### Scenario: Agent without edits
- **WHEN** an agent edited nothing
- **THEN** no "Changes" control shows for it

### Requirement: Search and agent steps
Search SHALL cover an Agent call's task and report, as it covers other calls' input and output, and stepping to such a match SHALL open the row to where the match is. Search SHALL NOT cover agents' own steps. While the session has agents, the search bar SHALL say so.

#### Scenario: Match in an agent's report
- **WHEN** a search matches text in a subagent's final report
- **THEN** stepping to it opens that Agent call's row and its raw output, and marks the match

#### Scenario: Text only in an agent's steps
- **WHEN** the query matches only a subagent's intermediate tool output, in a session with agents
- **THEN** search finds nothing and the bar says agents' steps are not searched

### Requirement: Agent rows fit a small phone
In the phone layout, an agent row SHALL fit a 375-pixel-wide screen in at most two lines, with the status always visible. It SHALL open in place to one level of nesting, indented by at most 12 pixels. An agent row inside an opened agent SHALL open the agent sheet instead of nesting deeper. Nothing SHALL make the page scroll sideways.

#### Scenario: Long description
- **WHEN** an agent with a 120-character description shows on a 375-pixel-wide phone
- **THEN** its row takes at most two lines, the description is cut with an ellipsis, and the status shows in full

#### Scenario: Nested agent on the phone
- **WHEN** the reader taps an agent row inside an opened agent
- **THEN** the agent sheet opens on that agent, and the page's width stays 375 pixels with no sideways scroll

### Requirement: Agent sheet on the phone
In the phone layout, the agent view SHALL be a full-screen sheet with a back control, the agent's type, description, status and model, and Stop while it runs. A nested agent SHALL replace the sheet's content, and back SHALL return to its parent, then to the conversation where it was. The composer SHALL be hidden under the sheet. A pending ask SHALL still be shown.

#### Scenario: Open and return
- **WHEN** the reader opens an agent's sheet, opens a nested agent in it and presses back twice
- **THEN** the parent shows first, then the conversation at the scroll position it had

#### Scenario: Ask while the sheet is open
- **WHEN** Claude asks a question while the agent sheet is open
- **THEN** the asking banner shows over the sheet

### Requirement: Agents list as a sheet on the phone
In the phone layout, the agents list SHALL open as a sheet from the bottom, from the running agents indicator and from the header's "more" menu. The header row SHALL gain no button. A tap on an entry SHALL open that agent's sheet. Stop SHALL be a control of its own on a running entry.

#### Scenario: From the menu
- **WHEN** the reader opens the header's "more" menu in a session with agents
- **THEN** it holds an "Agents" entry with the running count, and choosing it opens the list sheet

#### Scenario: Header unchanged
- **WHEN** a session has running agents on a 375-pixel-wide phone
- **THEN** the header has the same buttons and height as in a session without agents

### Requirement: Touch targets of the agents UI
In the phone layout, every control of the agents UI SHALL have a touch target of at least 44 by 44 pixels: an agent row, the indicator, a list entry, Stop, back, the confirmation's buttons and the control that shows earlier steps. Stop SHALL NOT sit where a tap meant to open a row or an entry lands on it.

#### Scenario: Indicator
- **WHEN** the running agents indicator shows on the phone
- **THEN** its touch target is at least 44 pixels high and wide, whatever its drawn size

#### Scenario: Stop next to an entry
- **WHEN** a running entry shows in the list sheet
- **THEN** its Stop target and its open target do not overlap

### Requirement: The indicator stacks with the bottom bars
The running agents indicator SHALL sit above the composer, the asking banner and any status strip, and move with them. On the phone it SHALL be hidden while the composer is focused, while a file, the review or an agent sheet is open, and SHALL NOT overlap the new-output pill on a 375-pixel-wide screen.

#### Scenario: Ask banner appears
- **WHEN** an ask opens while the indicator shows
- **THEN** the indicator moves up above the banner

#### Scenario: Keyboard open
- **WHEN** the reader focuses the composer on the phone
- **THEN** the indicator is hidden until the composer loses the focus

### Requirement: Agents keys
On the desktop page, a key SHALL toggle the agents list. The arrow keys SHALL move between its entries, Enter SHALL open the focused entry, and Escape SHALL close the list and return the focus to where it was. Agent rows SHALL be reachable with Tab and toggled with Enter or Space. While the agent view is open it SHALL own the scrolling keys and Escape, and the conversation's keymap SHALL stand down. Keys SHALL do nothing while the reader types.

#### Scenario: Open an agent by keys
- **WHEN** the reader presses the agents key, moves to the second entry with the down arrow and presses Enter
- **THEN** the agent view opens on that agent, with the focus in it

#### Scenario: Escape from the agent view
- **WHEN** the reader presses Escape in the agent view
- **THEN** the view closes and the focus returns to the control that opened it

#### Scenario: Typing
- **WHEN** the reader types the agents key's letter in the composer
- **THEN** the letter is typed and the list does not open

### Requirement: Agents are accessible
An agent row SHALL be a disclosure: a button that states whether it is expanded and controls the nested steps, which are grouped under the agent's name. Its accessible name SHALL give type, description and status in words. Status SHALL never be given by colour or motion alone. The list SHALL convey nesting by nested lists. The elapsed time SHALL NOT be announced as it ticks. An agent's end and a stop's result SHALL be announced politely, once.

#### Scenario: Screen reader on a row
- **WHEN** a screen reader user focuses a running agent's row
- **THEN** it reads as a collapsed button named by the type, the description and "running"

#### Scenario: Agent ends
- **WHEN** a running agent fails
- **THEN** one polite announcement names the agent and says it failed, and nothing is announced for its steps

#### Scenario: Confirmation
- **WHEN** the stop confirmation opens
- **THEN** it is an alert dialog that holds the focus, with Cancel focused, and its text is read

### Requirement: Agents in both themes and with reduced motion
The agents UI SHALL use the page's theme colours in the light and the dark theme, with status text and marks at a contrast of at least 4.5 to 1 on their background. With reduced motion requested, the running mark SHALL NOT spin, sheets and the view SHALL NOT slide, and the mark on a jumped-to row SHALL NOT flash.

#### Scenario: Light theme
- **WHEN** the page is in the light theme
- **THEN** the words running, done, failed, stopped and unknown each meet 4.5 to 1 on the row's background

#### Scenario: Reduced motion
- **WHEN** the reader's system asks for reduced motion and an agent runs
- **THEN** the running mark is still, and the elapsed time still advances

### Requirement: Agents UI needs a daemon that serves agents
The page SHALL show the agents UI only when the session's index reports agents. Against a daemon or a host that does not, Agent calls SHALL show as plain tool calls, and no indicator, list or agent view SHALL be offered. An agent route that a host does not forward SHALL show as unavailable in place, with the rest of the conversation working.

#### Scenario: Older daemon
- **WHEN** the page loads a session from a daemon without agents
- **THEN** Agent calls show as plain tool calls, as before

#### Scenario: Host that does not forward runs
- **WHEN** the reader opens an agent through a host that answers 404 for its runs
- **THEN** the row says its steps are not available through this app version, and its raw input and output still open

### Requirement: Agents in the embedded viewer
In the embedded conversation, every agents surface SHALL render inside the mount element, with styles that do not reach the host page. All agents data SHALL go through the host's transport. The agent view SHALL add no history entry. Unmounting SHALL close every agents surface and drop its state, so a later mount starts clean.

#### Scenario: Sheet inside the mount
- **WHEN** the embed shows the agent sheet in the phone layout
- **THEN** the sheet is a descendant of the mount element, and the host's own elements keep their styles

#### Scenario: Remount
- **WHEN** the host unmounts the conversation with an agent sheet open and mounts another session
- **THEN** no sheet, list or confirmation shows, and no agent of the first session is listed
