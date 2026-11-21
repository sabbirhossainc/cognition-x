# conversation-management Specification

## Purpose

Lets users create, list, open, rename and delete chat conversations, with predictable responses for invalid input and for conversations that do not exist.

## Requirements

### Requirement: List conversations by recent activity
The system SHALL return all conversations ordered by last-updated time, most recent first.

#### Scenario: Ordering
- **GIVEN** conversation X updated after conversation Y
- **WHEN** a client lists conversations
- **THEN** X appears before Y

### Requirement: Create a conversation
The system SHALL create a conversation from a title and respond `201` with the stored conversation. The title SHALL be trimmed, and it SHALL be rejected with `400` if it is missing, not a string, empty after trimming, or longer than 100 characters.

#### Scenario: Valid title
- **WHEN** a client creates a conversation with title `"  Trip plan "`
- **THEN** the system responds `201` with a conversation titled `"Trip plan"`

#### Scenario: Empty title
- **WHEN** a client creates a conversation with title `""`
- **THEN** the system responds `400` and no conversation is created

#### Scenario: Title too long
- **WHEN** a client creates a conversation with a 101-character title
- **THEN** the system responds `400` and no conversation is created

### Requirement: Fetch a conversation with its messages
The system SHALL return a conversation together with its messages in chronological order. It SHALL respond `400` for a malformed id and `404` when no conversation with that id exists.

#### Scenario: Existing conversation
- **WHEN** a client fetches an existing conversation
- **THEN** the system responds `200` with the conversation and its messages, oldest first

#### Scenario: Unknown conversation
- **WHEN** a client fetches a well-formed id that matches no conversation
- **THEN** the system responds `404` with `{ "error": <message> }`

#### Scenario: Malformed id
- **WHEN** a client fetches conversation id `"abc"`
- **THEN** the system responds `400` with `{ "error": <message> }`

### Requirement: Rename a conversation
The system SHALL update a conversation's title, applying the same title rules as creation, and respond with the updated conversation. It SHALL respond `400` for a malformed id or invalid title and `404` for an unknown conversation.

#### Scenario: Valid rename
- **WHEN** a client renames an existing conversation to `"New name"`
- **THEN** the system responds `200` with the conversation titled `"New name"`

#### Scenario: Rename to empty title
- **WHEN** a client renames a conversation to `"   "`
- **THEN** the system responds `400` and the title is unchanged

#### Scenario: Rename unknown conversation
- **WHEN** a client renames a well-formed id that matches no conversation
- **THEN** the system responds `404`

### Requirement: Delete a conversation and its messages
The system SHALL delete a conversation together with all of its messages. It SHALL respond `400` for a malformed id and `404` for an unknown conversation.

#### Scenario: Delete existing conversation
- **GIVEN** a conversation with stored messages
- **WHEN** a client deletes it
- **THEN** the system responds `200`
- **AND** neither the conversation nor any of its messages can be fetched afterwards

#### Scenario: Delete unknown conversation
- **WHEN** a client deletes a well-formed id that matches no conversation
- **THEN** the system responds `404`

### Requirement: Consistent error responses
Every conversation endpoint failure SHALL respond with a JSON body `{ "error": <message> }`, using `400` for invalid input, `404` for a missing conversation and `500` for unexpected server errors.

#### Scenario: Unexpected database failure
- **WHEN** the database is unavailable while a client lists conversations
- **THEN** the system responds `500` with `{ "error": <message> }`

### Requirement: Conversation endpoints work without prior page rendering
Each conversation endpoint SHALL establish its own database access, so a request succeeds even when it is the first request a server instance handles.

#### Scenario: Cold server instance
- **GIVEN** a freshly started server instance that has not rendered any page
- **WHEN** a client lists conversations
- **THEN** the request succeeds with the conversation list
