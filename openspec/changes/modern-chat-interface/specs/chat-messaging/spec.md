# Spec Delta

## MODIFIED Requirements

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
