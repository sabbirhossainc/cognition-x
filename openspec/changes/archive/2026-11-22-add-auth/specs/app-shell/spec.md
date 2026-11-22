# Spec Delta

## ADDED Requirements

### Requirement: Signed-out sidebar offers sign-in instead of history
While signed out, the sidebar SHALL show a prompt to sign in to save chats, with a "Sign in with Google" button, in place of the conversation list. The app SHALL NOT request the conversation list while signed out, so no load error is shown for it.

#### Scenario: Signed-out sidebar
- **WHEN** a signed-out user opens the app
- **THEN** the sidebar shows "Sign in with Google" and no "Recent" list
- **AND** no conversation list request is made and no load error is shown

#### Scenario: Collapsed rail
- **GIVEN** a signed-out user with the desktop sidebar collapsed
- **WHEN** they look at the rail
- **THEN** it shows a sign-in icon button whose accessible name is "Sign in with Google"

### Requirement: Signed-in sidebar offers sign-out
While signed in, the sidebar footer SHALL offer a "Sign out" action from the user badge. It SHALL be reachable by keyboard and SHALL keep the accessible name "Sign out" in the collapsed rail and in the mobile drawer.

#### Scenario: Sign out from the footer
- **GIVEN** a signed-in user
- **WHEN** they open the menu on their user badge
- **THEN** it offers "Sign out", and choosing it signs them out

#### Scenario: Keyboard access
- **GIVEN** a signed-in user with the desktop sidebar collapsed
- **WHEN** they tab to their avatar and press Enter
- **THEN** "Sign out" can be reached and activated with the keyboard

## MODIFIED Requirements

### Requirement: Current user is shown in the sidebar
The sidebar footer SHALL show the current user's avatar and name. With no signed-in user, it SHALL show a generic user icon and the label "Guest". With a signed-in user, it SHALL show their profile image and display name. If the image is missing or fails to load, it SHALL show their initials. When the sidebar is collapsed, it SHALL show only the avatar, with the name as its accessible label.

#### Scenario: Not signed in
- **GIVEN** a signed-out user
- **WHEN** they open the app
- **THEN** the sidebar footer shows a generic user icon labelled "Guest"

#### Scenario: Signed-in user with a photo
- **GIVEN** a signed-in user named "Ada Lovelace" with a profile image
- **WHEN** the sidebar renders
- **THEN** the footer shows that image and "Ada Lovelace"

#### Scenario: Photo fails to load
- **GIVEN** a signed-in user named "Ada Lovelace" whose image URL fails to load
- **WHEN** the sidebar renders
- **THEN** the footer shows the initials "AL" in place of the image
