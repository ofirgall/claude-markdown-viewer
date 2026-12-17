# agent-asks Specification

## Purpose
Lets the reader answer what Claude asks (questions, plan approval, permission asks) from the conversation page on the desktop or on the phone, as well as from the terminal, with the first answer winning everywhere.

## Requirements

### Requirement: Kinds of asks
Each of these SHALL be an ask: an AskUserQuestion call, an ExitPlanMode plan approval, and a tool permission prompt. MCP elicitations are not asks in this version. An ask SHALL carry its session, a stable id, its kind, what the terminal would show (questions and options, the plan, the tool and its input summary), and when it opened.

#### Scenario: A question opens
- **WHEN** Claude calls AskUserQuestion with two questions in a session whose page is open
- **THEN** an ask of kind question, with both questions and their options, is listed for that session within 1 second

#### Scenario: A permission prompt opens
- **WHEN** Claude's terminal shows a permission prompt for a Bash command
- **THEN** an ask of kind permission, naming the tool and the command, is listed for that session

#### Scenario: Plan approval
- **WHEN** Claude calls ExitPlanMode
- **THEN** an ask of kind plan, holding the plan's Markdown, is listed for that session

### Requirement: The terminal keeps its dialog
Publishing an ask SHALL NOT hide, delay or replace the dialog the terminal shows. A session with no page and no phone open SHALL behave exactly as without this feature.

#### Scenario: Nobody else is looking
- **WHEN** Claude asks a question and no page or phone shows the session
- **THEN** the terminal shows its dialog at once, and answering it there works as before

### Requirement: First answer wins
An ask SHALL be answerable from the terminal, from the desktop page and from the phone. The first answer to arrive SHALL be the one Claude receives. Each later answer SHALL be refused as already answered, and every surface SHALL close its form within 2 seconds of the first answer.

#### Scenario: Answered on the phone
- **WHEN** a question is open on the terminal, the desktop page and the phone, and the reader answers on the phone
- **THEN** Claude receives the phone's answer, and the terminal's dialog and the desktop page's form close

#### Scenario: Answered on the terminal
- **WHEN** the reader answers in the terminal while the phone shows the same question
- **THEN** the phone's form closes and shows "answered on the computer"

#### Scenario: Two answers at once
- **WHEN** the desktop page and the phone send answers to the same ask at nearly the same moment
- **THEN** exactly one is delivered to Claude, and the other surface is told the ask was already answered

### Requirement: Question answers match the terminal's
A question form SHALL offer what the terminal's dialog offers: one choice per single-select question, any number for a multi-select question, and free text under "Other". An answer SHALL reach Claude in the same form as the same choice made in the terminal.

#### Scenario: Multi-select with Other
- **WHEN** the reader picks two options of a multi-select question and types text under "Other" on another question
- **THEN** Claude receives both labels for the first question and the typed text for the second, as if answered in the terminal

### Requirement: Plan approval answers
A plan form SHALL show the plan rendered as Markdown and offer the approval choices the terminal offers, plus rejection with optional feedback text.

#### Scenario: Rejected with feedback
- **WHEN** the reader rejects a plan on the phone with the text "split step 3"
- **THEN** Claude stays in plan mode and receives "split step 3" as the feedback

### Requirement: Permission answers
A permission form SHALL show the tool and the input summary the terminal shows, and offer two choices: "Allow once", which takes effect exactly as the terminal's first choice, and "Deny and interrupt", which interrupts Claude's turn as Esc does in the terminal. Other terminal choices, such as "don't ask again", SHALL be left to the terminal.

#### Scenario: Allowed from the desktop page
- **WHEN** the reader chooses "Allow once" on the desktop page for a pending Bash permission
- **THEN** the command runs, and no rule is added for later calls

#### Scenario: Denied from the phone
- **WHEN** the reader chooses "Deny and interrupt" on the phone for a pending Bash permission
- **THEN** the command does not run, and Claude's turn is interrupted

### Requirement: Asks that cannot be answered remotely
When an ask's kind cannot be answered from a page on this machine, the surfaces SHALL still show the ask, marked "answer on the computer", with no answer controls.

#### Scenario: No way to deliver
- **WHEN** an ask is open whose answer can't be delivered from a page
- **THEN** the phone shows its content and "answer on the computer", and offers no Submit

### Requirement: Asks end with their call
An ask SHALL close when it is answered anywhere, when its call is interrupted or cancelled, and when its session ends. A closed ask SHALL NOT accept answers.

#### Scenario: Interrupted
- **WHEN** the reader presses Esc in the terminal while a question is open on the phone
- **THEN** the phone's form closes and shows that the question was cancelled

#### Scenario: Late answer
- **WHEN** the phone sends an answer to an ask that was already closed
- **THEN** the answer is refused, nothing reaches Claude, and the phone says why
