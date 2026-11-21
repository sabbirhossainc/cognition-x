# Proposal

## Why

The chat UI hides what is happening from the user. A sent message stays invisible until the AI reply comes back, and every failure (send, rename, delete, loading a conversation) only goes to the browser console, so a failed send looks like nothing happened and the typed text is gone. `direct-data-access` is done, so this is next in the findings order (EXPLORATION.md, finding 6).

Two items from finding 6 have already moved since the exploration:

- **Rename refresh is done.** `direct-data-access` replaced the server-action call with `router.refresh()`, and the `conversation-management` spec already requires the new title to show without a reload. This change only adds error feedback to rename.
- **Delete already redirects, but too early.** `ChatHeader` calls `router.replace("/")` right after starting the delete, without waiting for it. A failed delete still navigates away, and the user is never told the conversation still exists.

## What Changes

- **Optimistic send.** The user's message appears in the conversation as soon as they send it, followed by the "Thinking..." indicator. The stored messages replace it once the reply arrives. This also covers the first message of a new chat, which creates the conversation and navigates to it.
- **Failed send keeps the text.** If sending fails, the pending message is removed, the text goes back into the input box, and an error explains what went wrong (using the server's `{ error }` message when there is one, such as the `502` for a failed generation).
- **One send at a time.** Send and the prompt suggestions are disabled while a reply is pending, so the same message can't be submitted twice.
- **Replies land in the right conversation.** If the user switches conversations while a reply is pending, the reply doesn't overwrite the conversation they are now viewing.
- **Client-side length limit.** The 1000-character limit the server enforces is shown before sending: past it, the counter is highlighted and Send is disabled.
- **Delete waits for the server.** The app goes back to the home page only after the delete succeeds. If it fails, the user stays on the conversation and sees an error.
- **Visible errors.** Failures of send, rename, delete, and loading the conversation list or a conversation's messages show a dismissible error message in the UI instead of only logging.
- **Rename failure.** A failed rename shows an error and leaves the shown title unchanged.

Out of scope: streaming replies, retrying a failed send in place, a confirmation dialog before delete, toast libraries or other new dependencies, server or API changes, and authentication.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `chat-messaging`: adds client-side requirements for sending: the message is shown immediately, a failed send keeps the text and reports the error, only one send is pending at a time, a pending reply never shows up in a different conversation, and over-length messages can't be sent. The API requirements stay as they are.
- `conversation-management`: adds requirements that deleting the open conversation returns to the home page only on success, that a failed rename or delete is reported and changes nothing on screen, and that failing to load the conversation list or a conversation's messages is reported. The existing API and page requirements, including "Rename is reflected in the open conversation page", stay as they are.

## Impact

- **Changed:** `providers/ChatProvider.js` (optimistic messages, stale-response guard, error state, awaited delete), `components/common/InputArea.jsx` (restore text on failure, disable while pending or over the limit), `components/homepage/PromptSuggestions.jsx` (disabled while pending), `components/chat/ChatHeader.jsx` (await delete and rename results), `components/chat/ChatContent.jsx` (pending message styling).
- **New:** a small error-notice component rendered once in the main layout.
- **APIs:** none changed.
- **Dependencies:** none added.
