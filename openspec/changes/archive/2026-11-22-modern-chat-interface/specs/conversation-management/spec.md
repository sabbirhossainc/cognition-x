# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
