# chat-messaging Specification

## Purpose

Lets a user send a message within a conversation and receive an AI-generated reply that takes the earlier turns of that conversation into account, with both turns stored for later viewing.

## Requirements

### Requirement: Send a message and receive an AI reply
The system SHALL accept a user message for an existing conversation owned by the signed-in user, generate an AI reply using the conversation's prior turns as context, persist both the user message and the reply, and respond with the stored reply.

#### Scenario: Successful send
- **GIVEN** a signed-in user who owns an existing conversation
- **WHEN** they submit valid message content for that conversation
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
The system SHALL respond `401` when the request has no valid session. It SHALL respond `400` when the conversation id is missing or malformed, and `404` when the signed-in user owns no conversation with that id. In each case it SHALL store nothing and SHALL NOT call the AI provider.

#### Scenario: No session
- **WHEN** a client without a session sends a message to an existing conversation
- **THEN** the system responds `401` with `{ "error": <message> }` and the AI provider is not called

#### Scenario: Malformed conversation id
- **WHEN** a signed-in user sends a message with conversation id `"abc"`
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: Unknown conversation
- **WHEN** a signed-in user sends a message with a well-formed id that matches no conversation
- **THEN** the system responds `404` and the AI provider is not called

#### Scenario: Another user's conversation
- **GIVEN** user A owns conversation X with N stored messages
- **WHEN** user B sends a message to X
- **THEN** the system responds `404`, the AI provider is not called, and X still has exactly N stored messages

### Requirement: Messaging works without prior page rendering
The messaging endpoint SHALL establish its own database access, so a request succeeds even when it is the first request a server instance handles.

#### Scenario: Cold server instance
- **GIVEN** a freshly started server instance that has not rendered any page
- **WHEN** a signed-in user sends a valid message to a conversation they own
- **THEN** the request succeeds as in "Successful send"

### Requirement: Sent message is shown immediately
When a user sends a message, the chat view SHALL show it at the end of the conversation right away, together with a pending-reply indicator, without waiting for the AI reply. Once the reply arrives, the view SHALL show the stored user message followed by the reply.

#### Scenario: Follow-up in an existing conversation
- **GIVEN** a signed-in user viewing a conversation with stored messages
- **WHEN** they send "Hello"
- **THEN** "Hello" appears as the last user message before any reply is received, followed by the pending-reply indicator
- **AND** when the reply arrives, the indicator is replaced by the reply and "Hello" appears exactly once

#### Scenario: First message of a new chat
- **GIVEN** a signed-in user on the home page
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

### Requirement: Guests can get a reply without storing anything
The system SHALL offer a guest send that needs no session. It SHALL accept the new message and the guest thread's prior turns from the client, generate a reply with those turns as context, and respond `200` with the reply (role `model`). It SHALL store nothing.

#### Scenario: Guest sends a first message
- **GIVEN** a client without a session
- **WHEN** it makes a guest send with content "Hello" and empty history
- **THEN** the system responds `200` with a reply of role `model`
- **AND** no conversation or message is stored

#### Scenario: Guest follow-up uses the client's history
- **WHEN** a client makes a guest send with history user "A", model "B" and content "C"
- **THEN** the AI provider receives prior history user "A", model "B", followed by the single new user turn "C"

### Requirement: Guest sends are validated before the AI is called
A guest send SHALL apply the same content rules as a stored send. Its history SHALL be an array of at most 40 turns. Each turn has role `user` or `model`, and roles alternate, starting with `user` and ending with `model`. User turns follow the content rules; model turns are non-empty and at most 20,000 characters. Otherwise the system SHALL respond `400` with `{ "error": <message> }` and SHALL NOT call the AI provider.

#### Scenario: Too many turns
- **WHEN** a client makes a guest send with 41 history turns
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: Invalid role
- **WHEN** a client makes a guest send whose history contains a turn with role `system`
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: Roles out of order
- **WHEN** a client makes a guest send whose history is user "A", user "B"
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: History ends with a user turn
- **WHEN** a client makes a guest send whose history is just user "A"
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: Oversized model turn
- **WHEN** a client makes a guest send whose history contains a model turn of 20,001 characters
- **THEN** the system responds `400` and the AI provider is not called

#### Scenario: Invalid content
- **WHEN** a client makes a guest send with content `"   "`
- **THEN** the system responds `400` and the AI provider is not called

### Requirement: Guest provider failure is reported
If the AI provider fails during a guest send, the system SHALL respond `502` with `{ "error": <message> }`.

#### Scenario: AI provider error
- **WHEN** a client makes a valid guest send and the AI provider returns an error
- **THEN** the system responds `502` with `{ "error": <message> }`

### Requirement: A long guest thread keeps working
When the guest thread no longer fits the history limits, the chat view SHALL send only its most recent turns that fit, starting with a user turn. Older turns are left out of the AI's context but stay visible in the thread.

#### Scenario: Thread longer than the limit
- **GIVEN** a guest thread with 50 turns
- **WHEN** the guest sends another message
- **THEN** the send succeeds, its history holds at most the 40 most recent turns, and all 50 earlier turns are still shown

### Requirement: Guest chat happens on the home page
A signed-out user who sends a message SHALL stay on the home page. The view SHALL show the guest thread in place of the prompt suggestions, with the same immediate display, pending indicator, failure handling and one-send-at-a-time rules as a stored conversation. No conversation SHALL be created and the URL SHALL stay `/`.

#### Scenario: First guest message
- **GIVEN** a signed-out user on the home page
- **WHEN** they send "Plan a trip" (typed or from a prompt suggestion)
- **THEN** the URL stays `/`, "Plan a trip" and the pending-reply indicator appear in place of the suggestions, and the reply replaces the indicator when it arrives

#### Scenario: Failed guest send
- **GIVEN** a signed-out user with a guest thread
- **WHEN** they send "Hello" and the guest send fails
- **THEN** "Hello" is removed from the thread, the input contains "Hello", the error is shown, and the earlier turns are unchanged

### Requirement: Guests are told their chat is not saved
While signed out, the home page SHALL show a notice that chats are not saved, with a "Sign in with Google" action.

#### Scenario: Notice is shown
- **WHEN** a signed-out user is on the home page
- **THEN** a notice says chats are not saved while signed out and offers "Sign in with Google"

### Requirement: A guest thread lives only in the current tab
A guest thread SHALL be kept only in memory in the current browser tab. Reloading the page, choosing "New chat", or signing in SHALL discard it. A reply that arrives after the thread was discarded SHALL NOT be shown.

#### Scenario: Reload
- **GIVEN** a signed-out user with a guest thread
- **WHEN** they reload the page
- **THEN** the home page shows the prompt suggestions and no guest messages

#### Scenario: New chat while a reply is pending
- **GIVEN** a signed-out user whose guest reply is pending
- **WHEN** they choose "New chat" before the reply arrives
- **THEN** the home page shows the prompt suggestions, and the late reply is not shown

#### Scenario: Signing in discards the guest thread
- **GIVEN** a signed-out user with a guest thread
- **WHEN** they sign in
- **THEN** they are signed in on the home page, the guest messages are gone, and no conversation was created from them
