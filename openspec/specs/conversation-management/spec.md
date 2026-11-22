# conversation-management Specification

## Purpose

Lets users create, list, open, rename and delete chat conversations, with predictable responses for invalid input and for conversations that do not exist.

## Requirements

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
When a user deletes the conversation they are viewing, whether from its header or from its entry in the conversation list, the app SHALL ask for confirmation first. After the user confirms, the app SHALL navigate to the home page only once the delete succeeds, and the conversation SHALL be gone from the conversation list. If the delete fails, the user SHALL stay on the conversation, which remains in the list, and an error SHALL be shown.

#### Scenario: Successful delete
- **GIVEN** a user viewing a conversation titled "Trip plan"
- **WHEN** they choose "Delete" (from the header or the list), confirm, and the server responds `200`
- **THEN** the app shows the home page and "Trip plan" is no longer in the conversation list
- **AND** the deleted conversation's URL is replaced in the browser history, not added after it

#### Scenario: Failed delete
- **GIVEN** a user viewing a conversation titled "Trip plan"
- **WHEN** they choose "Delete", confirm, and the request fails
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

### Requirement: Conversation list entries have rename and delete actions
Each entry in the conversation list SHALL have an actions button with the accessible name "Conversation options" that opens a menu with "Rename" and "Delete". The button SHALL show on hover and keyboard focus, and always for the open conversation and on touch screens. Opening the menu SHALL NOT navigate to the conversation. Clicking outside the menu or pressing Escape SHALL close it.

#### Scenario: Open the menu without navigating
- **GIVEN** a user on conversation A
- **WHEN** they open the options menu of conversation B in the list
- **THEN** the menu shows "Rename" and "Delete", and the user is still on conversation A

#### Scenario: Dismiss the menu
- **GIVEN** an open options menu
- **WHEN** the user presses Escape or clicks elsewhere
- **THEN** the menu closes and nothing changes

### Requirement: Rename a conversation from the list
Choosing "Rename" SHALL turn the list entry into a text field prefilled with the current title and focused. Enter or moving focus away SHALL save. Escape SHALL cancel and keep the old title. Saving an unchanged title SHALL make no request. A successful rename SHALL update the list and, if that conversation is open, its page header, without a reload. A failed rename SHALL follow "Failed rename is reported and changes nothing".

#### Scenario: Rename another conversation
- **GIVEN** a user viewing conversation A, and conversation B titled "Old"
- **WHEN** they rename B from the list to "New" and press Enter
- **THEN** B's entry shows "New", the user is still on A, and reloading still shows "New"

#### Scenario: Rename the open conversation from the list
- **GIVEN** a user viewing a conversation titled "Old"
- **WHEN** they rename it from the list to "New"
- **THEN** both the list entry and the page header show "New" without a reload

#### Scenario: Cancel with Escape
- **WHEN** a user edits a title in the list and presses Escape
- **THEN** the entry shows the original title and no request is made

#### Scenario: Server rejects the title
- **WHEN** a user saves a 101-character title from the list and the server responds `400` with `{ "error": <message> }`
- **THEN** that message is shown and the entry keeps the previous title

### Requirement: Deleting asks for confirmation
Choosing "Delete" from a list entry or from the open conversation's header SHALL open an in-app confirmation dialog that names the conversation, with "Cancel" and "Delete" buttons. No request SHALL be made unless the user confirms. Cancel, Escape and clicking the backdrop SHALL close the dialog without deleting. While the dialog is open, focus SHALL stay inside it, and on close focus SHALL return to the control that opened it.

#### Scenario: Cancel deletion
- **WHEN** a user chooses "Delete" for "Trip plan" and then "Cancel"
- **THEN** no delete request is made and "Trip plan" stays in the list

#### Scenario: Dialog content
- **WHEN** a user chooses "Delete" for "Trip plan"
- **THEN** a dialog asks to confirm deleting "Trip plan", and no browser-native confirm prompt is used

### Requirement: Deleting another conversation keeps the user in place
When a user confirms deleting a conversation from the list that is not the one they are viewing, the app SHALL remove it from the list on success and leave the user on their current page with its messages unchanged. On failure, it SHALL stay in the list and an error SHALL be shown.

#### Scenario: Delete from the list while on another conversation
- **GIVEN** a user viewing conversation A
- **WHEN** they delete conversation B from the list, confirm, and the server responds `200`
- **THEN** B is gone from the list and the user is still on A with its messages

#### Scenario: Delete from the list while on the home page
- **GIVEN** a user on the home page
- **WHEN** they delete a conversation from the list and confirm
- **THEN** it is gone from the list and the home page stays open

#### Scenario: Failed delete from the list
- **WHEN** a user confirms deleting conversation B from the list and the request fails
- **THEN** B stays in the list and a delete error is shown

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
