# Proposal

## Why

The chat API is unreliable and too trusting. Route handlers only work if the root layout has already opened the MongoDB connection in the same process. Every user message is sent to Gemini twice. A failed Gemini call leaves an orphaned user message that corrupts the history for later turns. And the server accepts whatever `role`, ids and content the client sends. These problems will surface as soon as the app runs on a serverless host or gets an unexpected request, so they need fixing before the data-access and UX work builds on these routes.

## What Changes

- Every API route handler ensures the database connection itself, instead of relying on `RootLayout` having called `connectToDB()`.
- Sending a message builds the Gemini history from **prior** messages only, so the new user turn reaches Gemini exactly once.
- The user message and the AI reply are persisted only after Gemini responds successfully. A failed generation stores nothing and returns an error.
- The server always assigns `role: "user"` to submitted messages. A client-supplied `role` is ignored.
- Message content is validated: it must be a non-empty string after trimming and at most 1000 characters (matching the UI counter).
- Conversation ids are validated as ObjectIds. Malformed ids return `400`, and unknown conversations return `404` instead of `500` or an empty success.
- Conversation titles are validated on create and rename (non-empty after trimming, with a bounded length).
- Error responses keep the existing `{ "error": "<message>" }` shape, using `400` for invalid input, `404` for a missing conversation and `502` when the AI provider fails.
- **BREAKING (minor)**: `GET /api/conversations/:id` for an unknown id now returns `404` instead of `200` with `conversation: null`. Requests with invalid bodies that used to succeed or `500` now return `400`.

Out of scope:
- Authentication and per-user ownership (planned as the final `add-auth` change).
- Replacing the self-fetching server action (`direct-data-access`).
- Client-side error display and optimistic sending (`chat-ux-polish`).

## Capabilities

### New Capabilities
- `chat-messaging`: sending a user message within a conversation, generating the AI reply from the conversation history, and persisting both turns.
- `conversation-management`: creating, listing, fetching, renaming and deleting conversations, including input validation and not-found behaviour.

### Modified Capabilities
<!-- None: the project has no existing specs yet. -->

## Impact

- **Code**: `app/api/messages/route.js`, `app/api/conversations/route.js`, `app/api/conversations/[id]/route.js`, `lib/gemini.js` (history handling) and `lib/db.js` (connection reuse). There will likely be a small new shared validation helper (see design).
- **APIs**: the status codes and validation rules above. The success response bodies are unchanged.
- **Clients**: `providers/ChatProvider.js` keeps working unchanged. It never relies on the removed behaviours, and it already treats non-2xx responses as errors (they are logged only until `chat-ux-polish`).
- **Dependencies**: none added. Validation uses Mongoose's `isValidObjectId` and plain checks.
