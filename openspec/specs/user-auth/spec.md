# user-auth Specification

## Purpose

Lets a person sign in to CognitionX with their Google account and sign out again, and gives the server and the interface one trusted answer to "who is the current user", so that conversations can be private to the person who created them.

## Requirements

### Requirement: Sign in with Google
A signed-out user SHALL be able to start Google sign-in from the app. After the user approves on Google's consent screen, the app SHALL return them signed in to the page where they started sign-in.

#### Scenario: Sign in from the home page
- **GIVEN** a signed-out user on the home page
- **WHEN** they choose "Sign in with Google" and approve on Google's consent screen
- **THEN** they are back on the home page, signed in, and the sidebar shows their Google name and profile image

#### Scenario: Sign in from a conversation link
- **GIVEN** a signed-out user who opened `/conversation/<id>` of a conversation they own
- **WHEN** they sign in from the prompt on that page
- **THEN** they return to `/conversation/<id>` and see that conversation

### Requirement: The same Google account is the same user
Signing in again with a Google account that signed in before SHALL resolve to the same user, so their saved conversations are still theirs. Different Google accounts SHALL be different users.

#### Scenario: Sign in again later
- **GIVEN** a user who created conversation "Trip plan", then signed out
- **WHEN** they sign in again with the same Google account
- **THEN** "Trip plan" is in their conversation list

#### Scenario: Different account
- **GIVEN** user A owns conversation "Trip plan"
- **WHEN** a different Google account signs in on the same browser
- **THEN** "Trip plan" is not in that user's conversation list

### Requirement: Failed or cancelled sign-in leaves the user signed out
If the user cancels on Google's consent screen or sign-in fails, the app SHALL return them signed out, show an error saying sign-in did not complete, and remain usable as a guest.

#### Scenario: User cancels consent
- **GIVEN** a signed-out user who started Google sign-in
- **WHEN** they cancel on Google's consent screen
- **THEN** they are back in the app, still signed out, and an error says sign-in did not complete

### Requirement: Sign-in only returns to the app's own pages
After sign-in, the app SHALL only redirect to a page on its own origin. A return address pointing to another origin SHALL be rejected and SHALL NOT be followed.

#### Scenario: Foreign return address
- **WHEN** sign-in is started with a return address of `https://evil.example/`
- **THEN** sign-in is rejected, and the user is never redirected to `https://evil.example/`

### Requirement: Session persists across reloads
A signed-in user SHALL stay signed in across page reloads and browser restarts until they sign out or the session expires. A session SHALL stay valid for at least 7 days of inactivity.

#### Scenario: Reload
- **GIVEN** a signed-in user
- **WHEN** they reload the page
- **THEN** they are still signed in and see their conversation list

### Requirement: Signed-in state is correct on first paint
The first rendered frame of any page SHALL already reflect whether the user is signed in. A signed-in user SHALL NOT briefly see the guest state, and a signed-out user SHALL NOT briefly see a signed-in state.

#### Scenario: Hard reload while signed in
- **GIVEN** a signed-in user named "Ada Lovelace"
- **WHEN** they hard-reload the home page
- **THEN** the first frame shows "Ada Lovelace" in the sidebar, never "Guest", and the console shows no hydration mismatch warning

### Requirement: Sign out
A signed-in user SHALL be able to sign out from the sidebar. Signing out SHALL end the session on the server, take the user to the home page in the guest state, and remove their conversations and messages from the view.

#### Scenario: Sign out from a conversation
- **GIVEN** a signed-in user viewing one of their conversations
- **WHEN** they choose "Sign out"
- **THEN** they are on the home page, the sidebar shows "Guest" and a "Sign in with Google" button, and none of their conversations are listed

#### Scenario: Old session is no longer accepted
- **GIVEN** a user who has signed out
- **WHEN** a request is made with the cookies the browser held before signing out
- **THEN** the server treats it as signed out

#### Scenario: Sign-out request fails
- **WHEN** a user chooses "Sign out" and the request fails
- **THEN** they stay signed in on the current page and an error says sign-out failed

### Requirement: Session credentials are not readable by page scripts
The session SHALL be carried in a cookie that page scripts cannot read. In production the cookie SHALL be sent only over HTTPS. It SHALL NOT be sent on cross-site subrequests.

#### Scenario: Session cookie attributes
- **WHEN** a user signs in on the production site
- **THEN** the session cookie is set with `HttpOnly`, `Secure` and `SameSite=Lax`
