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

### Requirement: Open a conversation page
The conversation page SHALL render the stored conversation's title for a valid, existing conversation id. It SHALL show the not-found page for a malformed id or for an id that matches no conversation.

#### Scenario: Existing conversation
- **GIVEN** a conversation titled "Trip plan"
- **WHEN** a user opens `/conversation/<its id>`
- **THEN** the page renders with the header title "Trip plan"

#### Scenario: Malformed id
- **WHEN** a user opens `/conversation/abc`
- **THEN** the not-found page is shown

#### Scenario: Unknown conversation
- **WHEN** a user opens `/conversation/<well-formed id that matches no conversation>`
- **THEN** the not-found page is shown

### Requirement: Conversation page reads data directly on the server
The conversation page SHALL get its data on the server without making an HTTP request to the application's own API. Its result SHALL NOT depend on the request's `host` or `x-forwarded-proto` headers, and it SHALL work even when it is the first request a server instance handles.

#### Scenario: Unexpected host header
- **GIVEN** an existing conversation
- **WHEN** its page is requested with a `host` header that doesn't resolve to the application (for example, behind a proxy)
- **THEN** the page renders with the conversation's title

#### Scenario: Cold server instance
- **GIVEN** a freshly started server instance that has not handled any request
- **WHEN** a user opens an existing conversation's page
- **THEN** the page renders with the conversation's title

#### Scenario: No self-request
- **WHEN** a user opens an existing conversation's page
- **THEN** the server doesn't receive a `GET /api/conversations/<id>` request as part of rendering that page

### Requirement: Rename is reflected in the open conversation page
After a conversation is renamed successfully from its page, the page header and the conversation list SHALL show the new title without a manual reload.

#### Scenario: Rename from the header
- **GIVEN** a user viewing a conversation titled "Old"
- **WHEN** they rename it to "New" and save
- **THEN** the header shows "New" and the conversation list shows "New", without a page reload
- **AND** reloading the page still shows "New"

### Requirement: Deleting the open conversation returns home only on success
When a user deletes the conversation they are viewing, the app SHALL navigate to the home page only after the delete succeeds, and the conversation SHALL be gone from the conversation list. If the delete fails, the user SHALL stay on the conversation, which remains in the list, and an error SHALL be shown.

#### Scenario: Successful delete
- **GIVEN** a user viewing a conversation titled "Trip plan"
- **WHEN** they choose "Delete conversation" and the server responds `200`
- **THEN** the app shows the home page and "Trip plan" is no longer in the conversation list
- **AND** the deleted conversation's URL is replaced in the browser history, not added after it

#### Scenario: Failed delete
- **GIVEN** a user viewing a conversation titled "Trip plan"
- **WHEN** they choose "Delete conversation" and the request fails
- **THEN** the user stays on the "Trip plan" page with its messages, "Trip plan" stays in the list, and a delete error is shown

### Requirement: Failed rename is reported and changes nothing
If renaming a conversation fails, the app SHALL show an error, using the server's `{ "error": <message> }` when there is one, and the page header and the conversation list SHALL keep showing the previous title.

#### Scenario: Server rejects the title
- **GIVEN** a user viewing a conversation titled "Old"
- **WHEN** they rename it to a 101-character title and the server responds `400` with `{ "error": <message> }`
- **THEN** that error message is shown, and the header and the list still show "Old"

#### Scenario: Request fails without a response
- **WHEN** a user saves a rename and the request fails without a response
- **THEN** a generic rename error is shown and the title shown is unchanged

### Requirement: Failure to load conversations is reported
If the conversation list or the open conversation's messages can't be loaded, the app SHALL show an error instead of silently showing an empty list or an empty conversation.

#### Scenario: Conversation list fails to load
- **WHEN** the app loads and the conversation list request fails
- **THEN** an error saying the conversations couldn't be loaded is shown

#### Scenario: Messages fail to load
- **GIVEN** an existing conversation
- **WHEN** a user opens it and the request for its messages fails
- **THEN** an error saying the messages couldn't be loaded is shown
