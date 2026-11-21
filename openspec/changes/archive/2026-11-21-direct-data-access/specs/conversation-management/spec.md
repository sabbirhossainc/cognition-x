## ADDED Requirements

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
