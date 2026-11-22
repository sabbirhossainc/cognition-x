# Spec Delta

## ADDED Requirements

### Requirement: Conversation endpoints require a session
Every conversation endpoint SHALL respond `401` with `{ "error": <message> }` when the request has no valid session. It SHALL do this before validating the rest of the input, and it SHALL NOT read or change any conversation.

#### Scenario: List while signed out
- **WHEN** a client without a session lists conversations
- **THEN** the system responds `401` with `{ "error": <message> }`

#### Scenario: Create while signed out
- **WHEN** a client without a session creates a conversation with a valid title
- **THEN** the system responds `401` and no conversation is created

#### Scenario: Delete while signed out
- **GIVEN** an existing conversation
- **WHEN** a client without a session deletes it
- **THEN** the system responds `401` and the conversation and its messages still exist

### Requirement: Conversations are private to their owner
A conversation SHALL be owned by the user who created it. Fetching, renaming or deleting a conversation owned by another user SHALL respond `404` with `{ "error": <message> }`, exactly as for an id that matches no conversation, and SHALL NOT read or change it.

#### Scenario: Fetch another user's conversation
- **GIVEN** user A owns conversation X
- **WHEN** user B fetches X
- **THEN** the system responds `404` with the same body it returns for an unknown id

#### Scenario: Rename another user's conversation
- **GIVEN** user A owns conversation X titled "Trip plan"
- **WHEN** user B renames X to "Mine"
- **THEN** the system responds `404` and X is still titled "Trip plan"

#### Scenario: Delete another user's conversation
- **GIVEN** user A owns conversation X with stored messages
- **WHEN** user B deletes X
- **THEN** the system responds `404` and X and its messages still exist

### Requirement: Conversations without an owner are inaccessible
A conversation that has no owner, such as one stored before sign-in existed, SHALL NOT be listed for any user and SHALL respond `404` to every user who fetches, renames, deletes or messages it.

#### Scenario: Legacy conversation
- **GIVEN** a stored conversation with no owner
- **WHEN** any signed-in user lists conversations or opens its page
- **THEN** it is not listed, and its page shows the not-found page

### Requirement: Signed-out visit to a conversation page asks the user to sign in
Opening a conversation page while signed out SHALL show a prompt to sign in with Google in place of the conversation. It SHALL NOT reveal whether the conversation exists or what it is titled. After signing in, the user SHALL return to the same URL.

#### Scenario: Signed-out visitor opens a conversation link
- **GIVEN** a signed-out visitor
- **WHEN** they open `/conversation/<id>`
- **THEN** the page asks them to sign in, and neither the page nor its browser-tab title shows the conversation's title

#### Scenario: Same response for unknown ids
- **GIVEN** a signed-out visitor
- **WHEN** they open `/conversation/<well-formed id that matches no conversation>`
- **THEN** they see the same sign-in prompt as for an existing conversation

## MODIFIED Requirements

### Requirement: List conversations by recent activity
The system SHALL return only the conversations owned by the signed-in user, ordered by last-updated time, most recent first.

#### Scenario: Ordering
- **GIVEN** a signed-in user who owns conversation X, updated after their conversation Y
- **WHEN** they list conversations
- **THEN** X appears before Y

#### Scenario: Other users' conversations are excluded
- **GIVEN** user A owns conversation X and user B owns conversation Y
- **WHEN** user A lists conversations
- **THEN** the list contains X and does not contain Y

#### Scenario: New user
- **GIVEN** a user who has just signed in for the first time
- **WHEN** they list conversations
- **THEN** the system responds `200` with an empty list

### Requirement: Create a conversation
The system SHALL create a conversation owned by the signed-in user from a title, and respond `201` with the stored conversation. The title SHALL be trimmed. The request SHALL be rejected with `400` if the title is missing, not a string, empty after trimming, or longer than 100 characters. Any owner value supplied in the request SHALL be ignored.

#### Scenario: Valid title
- **WHEN** a signed-in user creates a conversation with title `"  Trip plan "`
- **THEN** the system responds `201` with a conversation titled `"Trip plan"`, and it appears in that user's conversation list

#### Scenario: Empty title
- **WHEN** a signed-in user creates a conversation with title `""`
- **THEN** the system responds `400` and no conversation is created

#### Scenario: Title too long
- **WHEN** a signed-in user creates a conversation with a 101-character title
- **THEN** the system responds `400` and no conversation is created

#### Scenario: Client supplies another owner
- **WHEN** user A creates a conversation and the request body names user B as its owner
- **THEN** the conversation is owned by user A and does not appear in user B's list

### Requirement: Fetch a conversation with its messages
The system SHALL return a conversation owned by the signed-in user together with its messages in chronological order. It SHALL respond `400` for a malformed id and `404` when the signed-in user owns no conversation with that id.

#### Scenario: Existing conversation
- **WHEN** a signed-in user fetches a conversation they own
- **THEN** the system responds `200` with the conversation and its messages, oldest first

#### Scenario: Unknown conversation
- **WHEN** a signed-in user fetches a well-formed id that matches no conversation
- **THEN** the system responds `404` with `{ "error": <message> }`

#### Scenario: Malformed id
- **WHEN** a signed-in user fetches conversation id `"abc"`
- **THEN** the system responds `400` with `{ "error": <message> }`

### Requirement: Rename a conversation
The system SHALL update the title of a conversation owned by the signed-in user, apply the same title rules as creation, and respond with the updated conversation. It SHALL respond `400` for a malformed id or an invalid title, and `404` when the signed-in user owns no conversation with that id.

#### Scenario: Valid rename
- **WHEN** a signed-in user renames a conversation they own to `"New name"`
- **THEN** the system responds `200` with the conversation titled `"New name"`

#### Scenario: Rename to empty title
- **WHEN** a signed-in user renames a conversation they own to `"   "`
- **THEN** the system responds `400` and the title is unchanged

#### Scenario: Rename unknown conversation
- **WHEN** a signed-in user renames a well-formed id that matches no conversation
- **THEN** the system responds `404`

### Requirement: Delete a conversation and its messages
The system SHALL delete a conversation owned by the signed-in user together with all of its messages. It SHALL respond `400` for a malformed id and `404` when the signed-in user owns no conversation with that id.

#### Scenario: Delete existing conversation
- **GIVEN** a signed-in user who owns a conversation with stored messages
- **WHEN** they delete it
- **THEN** the system responds `200`
- **AND** neither the conversation nor any of its messages can be fetched afterwards

#### Scenario: Delete unknown conversation
- **WHEN** a signed-in user deletes a well-formed id that matches no conversation
- **THEN** the system responds `404`

### Requirement: Consistent error responses
Every conversation endpoint failure SHALL respond with a JSON body `{ "error": <message> }`. It SHALL use `400` for invalid input, `401` for a missing session, `404` for a conversation that is missing or not owned by the caller, and `500` for unexpected server errors.

#### Scenario: Unexpected database failure
- **WHEN** the database is unavailable while a signed-in user lists conversations
- **THEN** the system responds `500` with `{ "error": <message> }`

#### Scenario: Missing session
- **WHEN** a client without a session renames a conversation
- **THEN** the system responds `401` with `{ "error": <message> }`

### Requirement: Conversation endpoints work without prior page rendering
Each conversation endpoint SHALL establish its own database access, so a request succeeds even when it is the first request a server instance handles.

#### Scenario: Cold server instance
- **GIVEN** a freshly started server instance that has not rendered any page
- **WHEN** a signed-in user lists conversations
- **THEN** the request succeeds with their conversation list

### Requirement: Open a conversation page
For a signed-in user, the conversation page SHALL render the title of a conversation they own. It SHALL show the not-found page for a malformed id, an id that matches no conversation, or a conversation owned by another user. The not-found browser-tab title SHALL NOT include another user's conversation title. Signed-out visits are covered by "Signed-out visit to a conversation page asks the user to sign in".

#### Scenario: Existing conversation
- **GIVEN** a signed-in user who owns a conversation titled "Trip plan"
- **WHEN** they open `/conversation/<its id>`
- **THEN** the page renders with the header title "Trip plan"

#### Scenario: Malformed id
- **WHEN** a signed-in user opens `/conversation/abc`
- **THEN** the not-found page is shown

#### Scenario: Unknown conversation
- **WHEN** a signed-in user opens `/conversation/<well-formed id that matches no conversation>`
- **THEN** the not-found page is shown

#### Scenario: Another user's conversation
- **GIVEN** user A owns a conversation titled "Trip plan"
- **WHEN** user B opens `/conversation/<its id>`
- **THEN** the not-found page is shown, and neither the page nor its browser-tab title shows "Trip plan"
