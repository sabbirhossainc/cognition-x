# Design

## Context

All chat state lives in one client context, `providers/ChatProvider.js`, mounted in the root layout. The relevant parts as they are today:

- `handleSendMessage` sets one global `isLoading` flag, creates the conversation first when on the home page (`POST /api/conversations`, then `router.push`), awaits `POST /api/messages`, then refetches the whole conversation with `fetchMessages(convId)`. Nothing is shown until that refetch returns.
- A `useEffect` on `conversationId` also calls `fetchMessages` whenever the route changes. In the new-chat flow, `router.push` triggers that effect while the message is still being sent, so two fetches for the same conversation race. Whichever resolves last wins `setMessages`, whether or not the user is still on that conversation.
- `InputArea` clears its local `message` state as soon as it calls `onSend` and never learns the outcome.
- `ChatHeader.handleDelete` calls `onDelete(id)` without awaiting it and immediately calls `router.replace("/")`. `handleEdit` also doesn't await `onEdit`. The header shows `conversation.title` from the server component, so after `router.refresh()` it already reflects a successful rename.
- Every catch block only calls `console.error`. The server returns `{ error: <message> }` for every failure (see the existing specs).
- There is no toast or notification library and no test runner.

## Goals / Non-Goals

**Goals:**
- Keep all new state in `ChatProvider` so components stay presentational and the existing context shape only grows.
- Make each async action report its outcome to its caller, so components can react (restore text, close the editor, navigate).

**Non-Goals:**
- Splitting `ChatProvider` into several contexts or moving to a data-fetching library (SWR, React Query).
- Showing per-message failed state with retry; the failed text goes back to the input instead (see D3).
- Changing anything on the server.

## Decisions

### D1. Optimistic message kept beside `messages`

On send, store `{ _id: "pending-<n>", conversationId, role: "user", content, createdAt: now, pending: true }` in its own `pendingMessage` state before any request (`conversationId` is `"new"` until a new chat's conversation is created). The context exposes `messages` as the stored messages plus `pendingMessage` when it belongs to the open conversation. On success, the stored messages are replaced by the refetch, which contains the stored user message and the reply, and `pendingMessage` is cleared, so nothing is duplicated. On failure, `pendingMessage` is cleared. If only the refetch fails, the confirmed user message and the reply returned by `POST /api/messages` are appended locally.

*Changed during implementation:* the plan was to append the entry to `messages` and have the route effect skip its fetch for the pending conversation. That shows the wrong messages when the user leaves the pending conversation and comes back before the reply. Holding the entry separately lets the route effect always fetch.

`ChatContent` renders a pending entry like any user message, slightly faded, so the user can tell it hasn't been confirmed yet.

*Alternative considered:* append the server's reply to local state instead of refetching. `POST /api/messages` only returns the AI message, not the stored user message, so the client would keep a message with a fake id and time. Refetching costs one request and keeps the list identical to what a reload shows.

### D2. Track which conversation the pending send belongs to

Replace the global `isLoading` boolean with values derived from `pendingMessage.conversationId` (D1):

- `isSending = pendingMessage !== null`, used to disable Send and the prompt suggestions in every view (requirement "Only one send is pending at a time"). A ref (`isSendingRef`) also guards `onSend` itself, since state can be stale inside a burst of events.
- `isLoading` exposed to `ChatContent` and `AutoScrollContainer` becomes "the pending message belongs to the open conversation", so the "Thinking..." indicator only shows there.

Keep the current route id in a ref (`currentIdRef`, updated by the route effect, which also clears `messages` so the previous conversation never shows while the next one loads). `fetchMessages` applies its result only if its conversation is still open and no newer fetch has started (a sequence counter). That fixes the race between the route effect's fetch and the send's refetch in the new-chat flow, and the "reply lands in the wrong conversation" case. A new chat only navigates if the user is still on the home page when the conversation is created.

*Alternative considered:* an `AbortController` per fetch. That stops stale requests but not the send's own late result, which still needs the id check, so the id check alone is simpler.

### D3. Actions return a result instead of throwing

`onSend`, `onEdit` and `onDelete` return a promise of `{ ok: true }` or `{ ok: false, error }`. Internally they catch, build the message, report it (D4), and return.

- Failed sends restore their text through the context rather than through the result, because a prompt suggestion has no input of its own: `ChatProvider` sets `restoredDraft` (the failed text) and `InputArea` picks it up in an effect, then calls `clearRestoredDraft()`. `InputArea` only applies it when its input is empty, so it never overwrites something new the user typed while waiting. `InputArea` still clears its text as soon as it sends.
- `ChatHeader` awaits `onDelete` and calls `router.replace("/")` only when the result is ok. It awaits `onEdit` and closes the editor either way. On failure it resets its local `conversationTitle` to `conversation.title`, so reopening the editor starts from the real title.

Restoring the text to the input was chosen over a failed message with a Retry button: it covers the same need (nothing typed is lost) with no new message state, and the user can edit before resending.

### D4. One error notice in the context

Add `error` (a string or `null`), `showError(message)` and `dismissError()` to the context. A new client component, `components/common/ErrorNotice.jsx`, renders it as a dismissible banner above `InputArea` in `app/(main)/layout.js`, so it's visible on both the home page and conversation pages. It uses `role="alert"`. A new error replaces the previous one. An error is cleared when the user dismisses it or when they start a new send, rename or delete, so a stale error doesn't sit next to a successful action. It is deliberately not cleared on navigation: in the new-chat flow an instant send failure can land before the navigation to the new conversation completes, and clearing on route change would hide it.

Error text comes from a helper `getErrorMessage(error, fallback)`: it returns `error.response.data.error` when it is a string, and otherwise `fallback` (for example "Couldn't send your message. Check your connection and try again.").

*Alternative considered:* a toast library such as `react-hot-toast`. One banner covers this app's needs, and the proposal rules out new dependencies.

### D5. Delete and rename state updates

- Delete: on success, remove the conversation from `conversations` locally (no refetch needed) and clear `messages` if it was the open one. The redirect happens in `ChatHeader` (D3) with `router.replace`, so the dead URL isn't left in history.
- Rename: unchanged on success (`router.refresh()` plus `fetchConversations()`). On failure, nothing in state changes, so the header and list keep the old title.

### D6. Length limit in the UI

Import `MAX_CONTENT_LENGTH` into `InputArea` from a client-safe module. `lib/api.js` imports `mongoose` and `next/server`, so the constants move to a new `lib/limits.js` that `lib/api.js` re-exports. That keeps one source of truth for the server and the UI. `canSend = message.trim() && message.length <= MAX_CONTENT_LENGTH && !isSending` guards both the button and the Enter key. The counter turns red past the limit.

The textarea doesn't get a `maxLength` attribute: it would silently truncate pasted text, which is worse than showing that it's too long.

## Risks / Trade-offs

- [The new-chat send fails after the conversation was created] → The user lands on an empty conversation page with their text back in the input and an error. Sending again works because the conversation exists. Cleaning up the empty conversation is out of scope; it already happens today.
- [A failed prompt-suggestion send puts text into an input the user never typed in] → That is intended: it's the only way to keep the text, and the user can resend or clear it.
- [The id check (D2) drops a late result for a conversation the user returns to] → When they reopen it, the route effect fetches fresh messages, so they still see the stored exchange.
- [Manual verification only] → There is no test runner. Each task lists the UI and network steps to check; failures can be simulated with the browser's DevTools (offline mode, request blocking) or by temporarily setting an invalid `GEMINI_API_KEY` to get a `502`.
