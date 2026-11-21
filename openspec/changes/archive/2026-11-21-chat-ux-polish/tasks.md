# Tasks

The project has no test runner, and adding one is out of scope. Verification uses `npm run lint`, `npm run build`, and the UI on `npm run dev` (http://localhost:3000). To simulate failures, use Chrome DevTools: Network → Offline for "no response", or right-click a request → Block request URL. For a `502`, temporarily set an invalid `GEMINI_API_KEY` in `.env.local` and restart the dev server.

## 1. Shared limits and error plumbing

- [x] 1.1 Create `lib/limits.js` exporting `MAX_CONTENT_LENGTH` and `MAX_TITLE_LENGTH`, and make `lib/api.js` re-export them instead of defining them (design D6). Add the file to the README project structure. Verify: `npm run lint` passes, `grep -rn "MAX_CONTENT_LENGTH = \|MAX_TITLE_LENGTH = " lib` shows only `lib/limits.js`, and `POST /api/messages` with 1001 characters still returns `400` (curl).
- [x] 1.2 In `providers/ChatProvider.js`, add `error`, `showError`, `dismissError` and a `getErrorMessage(error, fallback)` helper that prefers a string `error.response.data.error` (design D4). Create `components/common/ErrorNotice.jsx` (client component, `role="alert"`, dismiss button) and render it above `InputArea` in `app/(main)/layout.js`. Use `showError` in `fetchConversations` and `fetchMessages` catch blocks. Verify in the UI: with `/api/conversations` blocked, a reload shows "couldn't load conversations" and dismissing hides it; with `/api/conversations/<id>` blocked, opening a conversation shows "couldn't load messages".

## 2. Send flow

- [x] 2.1 In `ChatProvider`, replace `isLoading` state with `pendingConversationId`, add `currentIdRef`, and guard every async `setMessages` with the id check; the route effect skips the fetch when it lands on the conversation the pending send targets (design D2). Expose `isSending` and the derived per-conversation `isLoading`. Verify: send in conversation A, switch to B before the reply. B shows only its own messages and no "Thinking...", and A shows the exchange when reopened.
- [x] 2.2 In `handleSendMessage`, clear `error`, append the optimistic pending message before any request (including before creating a new conversation), replace with the refetched list on success, and on failure remove it, set `restoredDraft`, and call `showError` with the server message or a generic send error. Return `{ ok, error }` (design D1, D3). Verify: a follow-up shows immediately with "Thinking..." and appears exactly once after the reply; a new chat from the home page shows the message on the new conversation page before the reply; with an invalid Gemini key, the message disappears, the input holds the text, and "Failed to generate a response" is shown.
- [x] 2.3 In `ChatContent.jsx`, render `pending` user messages faded (for example `opacity-60`). Verify visually that a just-sent message is faded until the reply arrives, then shows normally.
- [x] 2.4 In `InputArea.jsx`, import `MAX_CONTENT_LENGTH` from `lib/limits.js`, compute `canSend` (non-blank, within the limit, not `isSending`) and use it for both the button and Enter; highlight the counter past the limit; apply `restoredDraft` when the input is empty, then clear it (design D3, D6). In `PromptSuggestions.jsx`, disable the buttons while `isSending`. Verify:
  - pasting 1001 characters shows a red `1001/1000` and neither Send nor Enter sends, while 1000 characters sends;
  - while a reply is pending, pressing Send or Enter does nothing and the new text stays, and the suggestions are disabled;
  - with the network offline, sending restores the text and shows a generic send error; a failed suggestion puts the suggestion text into the input.

## 3. Rename and delete

- [x] 3.1 Make `handleEditConversation` and `handleDeleteConversation` return `{ ok, error }` and call `showError` on failure. On a successful delete, remove the conversation from `conversations` locally and clear `messages` if it was open (design D3, D5). Verify with `npm run lint`, then via 3.2.
- [x] 3.2 In `ChatHeader.jsx`, await `onDelete` and call `router.replace("/")` only when ok; await `onEdit`, close the editor, and on failure reset `conversationTitle` to `conversation.title` (design D3). Verify in the UI:
  - a successful delete lands on the home page, the conversation is gone from the sidebar, and Back doesn't return to its URL;
  - with `DELETE /api/conversations/*` blocked, the user stays on the page with its messages, the sidebar entry stays, and a delete error is shown;
  - renaming to 101 characters shows the server's title error and the header and sidebar keep the old title, and reopening the editor shows the old title;
  - a successful rename still updates the header and sidebar without a reload.

## 4. Integration check

- [x] 4.1 Run `npm run lint` and `npm run build` and confirm both succeed.
- [x] 4.2 On a restarted dev server, run through: start a new chat from a suggestion, send a follow-up, switch conversations mid-reply, rename, trigger one failed send and dismiss its error, then delete. Each step matches the specs in `specs/chat-messaging` and `specs/conversation-management`, and the browser console shows no React warnings (for example duplicate keys).

## Workflow follow-up

- Archive the change with `/openspec-archive-change` once it's implemented and verified. That merges the new requirements into `openspec/specs/chat-messaging` and `openspec/specs/conversation-management`.
- Remaining items from EXPLORATION.md: finding 7 (README typos, `metadata.title`, the leftover `.gitignore` entry) and the open question on auth (`add-auth`).
