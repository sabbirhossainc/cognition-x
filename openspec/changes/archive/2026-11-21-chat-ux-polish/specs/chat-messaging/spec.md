# Spec Delta

## ADDED Requirements

### Requirement: Sent message is shown immediately
When a user sends a message, the chat view SHALL show it at the end of the conversation right away, together with a pending-reply indicator, without waiting for the AI reply. Once the reply arrives, the view SHALL show the stored user message followed by the reply.

#### Scenario: Follow-up in an existing conversation
- **GIVEN** a user viewing a conversation with stored messages
- **WHEN** they send "Hello"
- **THEN** "Hello" appears as the last user message before any reply is received, followed by the pending-reply indicator
- **AND** when the reply arrives, the indicator is replaced by the reply and "Hello" appears exactly once

#### Scenario: First message of a new chat
- **GIVEN** a user on the home page
- **WHEN** they send "Plan a trip" (typed or from a prompt suggestion)
- **THEN** the app opens the new conversation's page, which shows "Plan a trip" and the pending-reply indicator before the reply is received

### Requirement: Failed send keeps the user's text and reports the error
If sending fails, the chat view SHALL remove the unsent message, put its text back in the message input, and show an error. When the server responds with `{ "error": <message> }`, that message SHALL be shown; otherwise a generic send error SHALL be shown. A failed send SHALL leave the stored conversation unchanged.

#### Scenario: AI provider failure
- **GIVEN** a user viewing a conversation
- **WHEN** they send "Hello" and the server responds `502` with `{ "error": "Failed to generate a response" }`
- **THEN** "Hello" is no longer shown as a message, the input contains "Hello", and the error "Failed to generate a response" is shown

#### Scenario: Network failure
- **WHEN** a user sends a message and the request fails without a response
- **THEN** the text is back in the input and a generic send error is shown

#### Scenario: Error can be dismissed
- **GIVEN** a send error is shown
- **WHEN** the user dismisses it
- **THEN** the error is no longer shown

### Requirement: Only one send is pending at a time
While a reply is pending, the chat view SHALL NOT accept another message: the Send button, the Enter key, and the prompt suggestions SHALL NOT submit a message until the pending send has finished, successfully or not.

#### Scenario: Pressing Send twice
- **GIVEN** a user has sent a message and the reply is pending
- **WHEN** they type another message and press Send or Enter
- **THEN** no second message is submitted, and the typed text stays in the input

### Requirement: Pending reply stays in its conversation
A reply that arrives after the user has switched to another conversation or to the home page SHALL NOT be shown in the view they are now on. The exchange SHALL still be stored in the conversation it was sent to.

#### Scenario: Switching conversations while waiting
- **GIVEN** a user sent a message in conversation A and the reply is pending
- **WHEN** they open conversation B before the reply arrives
- **THEN** conversation B shows only its own messages, without the pending-reply indicator, both before and after A's reply arrives
- **AND** opening A afterwards shows the sent message and its reply

### Requirement: Message length is limited before sending
The chat view SHALL NOT submit a message longer than 1000 characters. When the typed text exceeds the limit, the character counter SHALL be highlighted as over the limit and Send SHALL be disabled.

#### Scenario: Over the limit
- **WHEN** a user has typed 1001 characters
- **THEN** the counter shows 1001/1000 highlighted as over the limit, and neither Send nor Enter submits the message

#### Scenario: At the limit
- **WHEN** a user has typed exactly 1000 characters
- **THEN** the message can be sent
