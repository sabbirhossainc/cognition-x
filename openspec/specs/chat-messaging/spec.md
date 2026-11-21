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
