# chat-interface Specification

## Purpose

Defines how a conversation is shown and composed: how user and AI messages are laid out and formatted, the copy actions, the edge fading of the scrolling message list, and the compact prompt bar.

## Requirements

### Requirement: User messages are shown in a filled bubble
Each user message SHALL be shown right-aligned in a filled, rounded bubble whose width fits its content, up to a maximum width. The text SHALL be shown as plain text, with line breaks kept and no Markdown formatting. User messages SHALL NOT show an avatar.

#### Scenario: Multi-line user message
- **WHEN** a user's stored message is "line one\nline two" with `**bold**` in it
- **THEN** it shows right-aligned in a filled bubble on two lines, and `**bold**` is shown literally

### Requirement: AI replies are shown as unboxed Markdown
Each AI reply SHALL be shown left-aligned across the full width of the message column, with no bubble background and no border, next to a small app logo. Its content SHALL be rendered as GitHub-flavored Markdown: headings, paragraphs, bold and italic, ordered, unordered and task lists, tables, blockquotes, horizontal rules, links, inline code and fenced code blocks.

#### Scenario: Formatted reply
- **WHEN** an AI reply contains a `## Steps` heading, a numbered list and a table
- **THEN** a heading, a numbered list and a bordered table are shown, with no bubble or border around the reply as a whole

#### Scenario: Plain reply
- **WHEN** an AI reply is a single sentence with no Markdown
- **THEN** it shows as one paragraph of unboxed text

#### Scenario: Links open safely
- **WHEN** an AI reply contains a link
- **THEN** the link opens in a new tab with `rel="noopener noreferrer"`

#### Scenario: Raw HTML is not executed
- **WHEN** an AI reply contains `<script>alert(1)</script>` or `<img src=x onerror=alert(1)>`
- **THEN** no script runs and no HTML element is created from it

### Requirement: Code blocks are highlighted and labelled
Fenced code blocks in AI replies SHALL be syntax-highlighted using a scheme that matches the active theme. Each block SHALL show a header with the language name, or "text" when none is given, and SHALL scroll horizontally instead of wrapping or overflowing the column.

#### Scenario: Block with a language
- **WHEN** a reply contains a fenced block tagged `js`
- **THEN** it shows highlighted JavaScript under a header reading "js"

#### Scenario: Long line
- **WHEN** a code block contains a 300-character line
- **THEN** the block scrolls horizontally and the page itself does not scroll horizontally

### Requirement: Messages can be copied
Every stored user message and AI reply SHALL have a copy button that puts the message's raw content on the clipboard. For AI replies that is the Markdown source. After a successful copy, the button SHALL show a "Copied" state for about two seconds. If the clipboard is unavailable or refuses the write, the button SHALL show a "Copy failed" state instead, and nothing else changes.

#### Scenario: Copy an AI reply
- **GIVEN** an AI reply whose content is "**Hi** there"
- **WHEN** the user presses its copy button
- **THEN** the clipboard contains "**Hi** there" and the button shows "Copied", then returns to its normal state

#### Scenario: Copy is unavailable while pending
- **GIVEN** a user message that is still pending
- **THEN** it shows no copy button until it has been stored

#### Scenario: Clipboard denied
- **WHEN** the user presses a copy button and the clipboard write is rejected
- **THEN** the button shows "Copy failed" and no error notice is raised

### Requirement: Code blocks can be copied
Each code block in an AI reply SHALL have its own copy button in its header that copies only that block's code, without the fence markers or language tag. It SHALL give the same "Copied" and "Copy failed" feedback as the message copy button.

#### Scenario: Copy one block
- **GIVEN** a reply with two code blocks
- **WHEN** the user presses the copy button of the second block
- **THEN** the clipboard contains exactly the second block's code

### Requirement: Message list fades at scrollable edges
The scrolling message list SHALL fade its content out over a short band at the top edge while content is scrolled above it, and at the bottom edge while content remains below it. An edge with nothing beyond it SHALL show no fade. The fade SHALL blend into the active theme's background.

#### Scenario: Scrolled to the bottom
- **GIVEN** a conversation longer than the viewport, scrolled to the bottom
- **THEN** the top edge fades and the bottom edge does not

#### Scenario: Scrolled to the middle
- **WHEN** the user scrolls to the middle of a long conversation
- **THEN** both edges fade

#### Scenario: Short conversation
- **GIVEN** a conversation that fits without scrolling
- **THEN** neither edge fades

### Requirement: Compact prompt bar
The message input SHALL be a single rounded bar, centered and as wide as the message column, holding a multi-line text field and an icon send button. The text field SHALL start one line high, grow with its content up to a maximum height, and then scroll. Enter SHALL send and Shift+Enter SHALL insert a new line. The send button SHALL have the accessible name "Send message" and be disabled whenever sending isn't allowed.

#### Scenario: Growing input
- **WHEN** the user types 3 lines
- **THEN** the bar grows to fit 3 lines

#### Scenario: Very long input
- **WHEN** the user pastes 40 lines
- **THEN** the bar stops growing at its maximum height and the text field scrolls

#### Scenario: Empty input
- **WHEN** the text field is empty or whitespace only
- **THEN** the send button is disabled

### Requirement: Scrolling follows new messages
When the user sends a message or a reply arrives, the message list SHALL scroll to show the newest content. Opening a conversation SHALL show its latest messages.

#### Scenario: Reply arrives
- **GIVEN** the user just sent a message
- **WHEN** the reply arrives
- **THEN** the list scrolls to the bottom, so the reply is in view
