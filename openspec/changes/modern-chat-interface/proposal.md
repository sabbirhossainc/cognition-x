# Proposal

## Why

The chat UI still looks like an early prototype: a fixed dark sidebar that disappears entirely on mobile, light theme only, both sides of the conversation in bordered bubbles with letter avatars, a tall input with a separate Send row, and rename/delete only for the conversation that is open. Users expect the layout of current AI chat apps such as DeepSeek. That means a sidebar they can collapse, light and dark themes, a compact prompt bar, AI answers shown as plain, well-formatted Markdown, and quick actions on messages and recent chats. Doing this now also gives the upcoming Google sign-in (`add-auth`) a place to show the signed-in user.

## What Changes

- **Collapsible sidebar with a toggle.** On desktop the sidebar switches between full width and a narrow icon rail, and the choice is remembered. On small screens the sidebar, which is currently hidden with no way to open it, becomes an overlay drawer opened from a toggle button.
- **Light/dark mode.** A theme toggle switches between light and dark. The first visit follows the OS setting, the choice is remembered, and the page never flashes the wrong theme on load. Every surface, including code blocks and scrollbars, follows the theme.
- **New message layout.** Only the user's messages sit in a filled bubble, right-aligned. AI replies have no bubble or border. They are full-width Markdown: headings, lists, tables, blockquotes, links, inline code, and syntax-highlighted code blocks. The "H" and "AI" letter avatars go away, and AI replies get a small app logo instead.
- **Copy buttons.** Each message has a copy button that copies its raw text (Markdown source for AI replies) and shows a short "Copied" confirmation. Each code block has its own copy button.
- **Compact prompt bar.** A single rounded bar replaces the input, the Sparkles icon and the separate Send row. It holds an auto-growing textarea (capped height) and an icon send button. The character counter appears only near or over the limit.
- **Rename/delete from the recent-chats list.** Each sidebar entry gets a "⋯" menu with Rename (inline edit) and Delete, which asks for confirmation in an in-app dialog. Deleting the open conversation returns home. Deleting another one leaves the user where they are. The header's own Delete also uses the confirmation dialog.
- **Scroll edge masking.** The message list fades out at its top and bottom edges while there is more content beyond that edge, so text no longer cuts off hard under the header or the prompt bar.
- **User identity slot.** The sidebar footer shows a user avatar and name. Until auth exists it shows a generic user icon and "Guest". When a signed-in user is available, it shows their profile photo and name, with initials if the photo is missing or fails to load.

## Capabilities

### New Capabilities
- `app-shell`: the frame around the chat. Covers the collapsible sidebar and mobile drawer, the light/dark theme, and the sidebar's user identity display.
- `chat-interface`: how the conversation is presented and composed. Covers message layout and Markdown rendering, copy actions, scroll edge masking, and the compact prompt bar.

### Modified Capabilities
- `conversation-management`: rename and delete become available from each entry in the conversation list, not only from the open conversation's header. Delete asks for confirmation first, and deleting a conversation that is not open keeps the user on their current page.
- `chat-messaging`: "Message length is limited before sending" changes so that the character counter is shown only near or over the limit, instead of all the time.

## Impact

- **Code:** `app/layout.js` (theme bootstrap script, `suppressHydrationWarning`), `app/(main)/layout.js`, `styles/globals.css` (dark variant, theme tokens, mask utilities, scrollbars), `components/common/*` (Sidebar, Header, Conversations, InputArea, ErrorNotice), `components/chat/*` (ChatContent, ChatHeader, AutoScrollContainer), `components/homepage/*`, and `providers/ChatProvider.js` (updates the list's title locally after a rename). New pieces: a small shell provider for the mobile drawer; hooks for the theme, the sidebar and the current user; and components for the theme toggle, sidebar toggle, conversation item menu, confirm dialog, copy button, Markdown renderer and user badge.
- **APIs:** none. The rename and delete endpoints already exist and stay as they are.
- **Dependencies:** adds `@tailwindcss/typography` (dev) for Markdown prose styling. No auth library is added.
- **Out of scope:** implementing Google sign-in, streaming replies, regenerate/edit-message actions, conversation search, and moving the prompt bar to the center of the home page.
