# chat-messaging Specification

## Purpose

Lets a user send a message within a conversation and receive an AI-generated reply that takes the earlier turns of that conversation into account, with both turns stored for later viewing.

## Requirements

### Requirement: Send a message and receive an AI reply
The system SHALL accept a user message for an existing conversation, generate an AI reply using the conversation's prior turns as context, persist both the user message and the reply, and respond with the stored reply.

#### Scenario: Successful send
- **GIVEN** an existing conversation
- **WHEN** a client submits valid message content for that conversation
- **THEN** the system responds `201` with the stored AI reply, which has role `model`
- **AND** the conversation's history contains the user message followed by the AI reply

#### Scenario: Conversation activity timestamp updated
- **WHEN** a message is sent successfully
- **THEN** the conversation's last-updated time is set to the time of the exchange, so it sorts first in the conversation list

### Requirement: New user turn is sent to the AI exactly once
The context sent to the AI provider SHALL consist of the conversation's previously stored turns, in chronological order, followed by the new user message exactly once.

#### Scenario: First message of a conversation
- **GIVEN** a conversation with no messages
- **WHEN** a client sends "Hello"
- **THEN** the AI provider receives empty prior history and the single new user turn "Hello"

#### Scenario: Follow-up message
- **GIVEN** a conversation whose stored turns are user "A" then model "B"
- **WHEN** a client sends "C"
- **THEN** the AI provider receives prior history user "A", model "B", followed by the single new user turn "C"

### Requirement: Failed generation stores nothing
The system SHALL persist the user message and the AI reply only when generation succeeds. If the AI provider fails, no message SHALL be stored and the conversation's history SHALL be left unchanged.

#### Scenario: AI provider error
- **GIVEN** a conversation with N stored messages
- **WHEN** a client sends a valid message and the AI provider returns an error
- **THEN** the system responds `502` with `{ "error": <message> }`
- **AND** the conversation still has exactly N stored messages

### Requirement: Server assigns message roles
The system SHALL store every client-submitted message with role `user`, regardless of any role value in the request. Only the system SHALL create messages with role `model`.

#### Scenario: Client attempts to submit a model message
- **WHEN** a client submits a message with `role: "model"`
- **THEN** the stored submitted message has role `user`

### Requirement: Message content is validated
The system SHALL reject message content that is missing, not a string, empty or whitespace-only, or longer than 1000 characters, responding `400` with `{ "error": <message> }` and storing nothing.

#### Scenario: Empty content
- **WHEN** a client submits content `"   "`
- **THEN** the system responds `400` and no message is stored

#### Scenario: Content too long
- **WHEN** a client submits content of 1001 characters
- **THEN** the system responds `400` and no message is stored

#### Scenario: Content at the limit
- **WHEN** a client submits content of exactly 1000 characters
- **THEN** the message is accepted

### Requirement: Target conversation is validated
The system SHALL respond `400` when the conversation id is missing or malformed, and `404` when no conversation with that id exists. In both cases it SHALL store nothing and SHALL NOT call the AI provider.

#### Scenario: Malformed conversation id
- **WHEN** a client sends a message with conversation id `"abc"`
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: Unknown conversation
- **WHEN** a client sends a message with a well-formed id that matches no conversation
- **THEN** the system responds `404` and the AI provider is not called

### Requirement: Messaging works without prior page rendering
The messaging endpoint SHALL establish its own database access, so a request succeeds even when it is the first request a server instance handles.

#### Scenario: Cold server instance
- **GIVEN** a freshly started server instance that has not rendered any page
- **WHEN** a client sends a valid message to an existing conversation
- **THEN** the request succeeds as in "Successful send"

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
The chat view SHALL NOT submit a message longer than 1000 characters. The character counter SHALL be hidden while the typed text is under 900 characters, and shown as `<count>/1000` from 900 characters on. When the typed text exceeds the limit, the counter SHALL be highlighted as over the limit and Send SHALL be disabled.

#### Scenario: Over the limit
- **WHEN** a user has typed 1001 characters
- **THEN** the counter shows 1001/1000 highlighted as over the limit, and neither Send nor Enter submits the message

#### Scenario: At the limit
- **WHEN** a user has typed exactly 1000 characters
- **THEN** the message can be sent

#### Scenario: Short message
- **WHEN** a user has typed 20 characters
- **THEN** no character counter is shown

#### Scenario: Approaching the limit
- **WHEN** a user has typed 900 characters
- **THEN** the counter shows 900/1000, not highlighted
