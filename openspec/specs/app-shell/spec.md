# app-shell Specification

## Purpose

Defines the frame around the chat: a collapsible conversation sidebar that also works on small screens, the light/dark theme, and where the current user is shown.

## Requirements

### Requirement: Sidebar can be collapsed and expanded on wide screens
On viewports at least 768px wide, the sidebar SHALL have a toggle button that switches it between expanded (logo, New chat, recent conversations, user) and collapsed (a narrow rail with the toggle, a New chat button and the user avatar). Only the main chat area SHALL grow when the sidebar collapses.

#### Scenario: Collapse
- **GIVEN** a wide viewport with the sidebar expanded
- **WHEN** the user presses the sidebar toggle
- **THEN** the sidebar shrinks to a rail without the conversation list, and the chat area widens to fill the space

#### Scenario: New chat from the rail
- **GIVEN** the sidebar is collapsed
- **WHEN** the user presses the rail's New chat button
- **THEN** the home page opens and the sidebar stays collapsed

#### Scenario: Toggle is accessible
- **WHEN** a keyboard user focuses the sidebar toggle
- **THEN** it has an accessible name ("Collapse sidebar" or "Expand sidebar"), exposes `aria-expanded`, and activates with Enter or Space

### Requirement: Sidebar collapse state is remembered
The app SHALL remember the user's collapsed or expanded choice in the browser and restore it on later visits. If the stored value is missing or unreadable, the sidebar SHALL start expanded.

#### Scenario: Reload keeps the choice
- **GIVEN** the user collapsed the sidebar
- **WHEN** they reload the page
- **THEN** the sidebar is collapsed

#### Scenario: Storage unavailable
- **GIVEN** the browser blocks site storage
- **WHEN** the app loads
- **THEN** the sidebar is expanded and the toggle still works for the current visit

### Requirement: Sidebar is an overlay drawer on small screens
On viewports narrower than 768px, the sidebar SHALL be hidden by default and opened from a toggle button in the chat header area. When open, it SHALL show the full sidebar over the content with a backdrop. Tapping the backdrop, pressing Escape, choosing a conversation, or starting a new chat SHALL close it.

#### Scenario: Open and choose a conversation
- **GIVEN** a narrow viewport
- **WHEN** the user taps the sidebar toggle and then a conversation in the list
- **THEN** that conversation opens and the drawer closes

#### Scenario: Dismiss with the backdrop
- **GIVEN** the drawer is open
- **WHEN** the user taps the backdrop or presses Escape
- **THEN** the drawer closes and the current page is unchanged

### Requirement: Light and dark themes
The app SHALL offer a light and a dark theme, switched by a theme toggle in the sidebar that is also reachable when the sidebar is collapsed. Every surface SHALL follow the active theme, including the sidebar, messages, code blocks, menus, dialogs, error notices, the prompt bar and scrollbars.

#### Scenario: Switch to dark
- **GIVEN** the light theme is active
- **WHEN** the user presses the theme toggle
- **THEN** the whole interface switches to dark colors immediately, without a reload
- **AND** text stays readable, with at least 4.5:1 contrast for body text

#### Scenario: Toggle label
- **WHEN** the dark theme is active
- **THEN** the toggle's accessible name is "Switch to light theme"

### Requirement: Theme choice is remembered and follows the OS by default
On a first visit with no stored choice, the theme SHALL match the operating system's color-scheme preference. Once the user picks a theme, the app SHALL store it and use it on later visits, regardless of the OS preference.

#### Scenario: First visit on a dark OS
- **GIVEN** no stored theme and an OS preference for dark
- **WHEN** the user opens the app
- **THEN** the dark theme is active

#### Scenario: Stored choice wins
- **GIVEN** the user chose light, and the OS prefers dark
- **WHEN** they reload the page
- **THEN** the light theme is active

### Requirement: No wrong-theme flash on load
The correct theme SHALL be in effect at the first paint of every page load, so the page never shows the other theme first. Applying the theme SHALL NOT cause hydration warnings in the browser console.

#### Scenario: Hard reload in dark
- **GIVEN** the stored theme is dark
- **WHEN** the user hard-reloads a conversation page
- **THEN** no light frame is shown before the dark interface, and the console shows no hydration mismatch warning

### Requirement: Current user is shown in the sidebar
The sidebar footer SHALL show the current user's avatar and name. With no signed-in user, it SHALL show a generic user icon and the label "Guest". With a signed-in user, it SHALL show their profile image and display name. If the image is missing or fails to load, it SHALL show their initials. When the sidebar is collapsed, it SHALL show only the avatar, with the name as its accessible label.

#### Scenario: Not signed in
- **GIVEN** no authentication is configured
- **WHEN** the user opens the app
- **THEN** the sidebar footer shows a generic user icon labelled "Guest"

#### Scenario: Signed-in user with a photo
- **GIVEN** a signed-in user named "Ada Lovelace" with a profile image
- **WHEN** the sidebar renders
- **THEN** the footer shows that image and "Ada Lovelace"

#### Scenario: Photo fails to load
- **GIVEN** a signed-in user named "Ada Lovelace" whose image URL fails to load
- **WHEN** the sidebar renders
- **THEN** the footer shows the initials "AL" in place of the image
