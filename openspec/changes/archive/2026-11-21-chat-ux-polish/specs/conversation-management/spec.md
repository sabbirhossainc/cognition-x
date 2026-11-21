# Spec Delta

## ADDED Requirements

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
