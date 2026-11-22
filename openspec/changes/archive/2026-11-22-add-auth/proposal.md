# Proposal

## Why

Right now every visitor shares one global list of conversations: anyone who opens the app can read, rename and delete anyone else's chats, and every conversation URL works for everyone. Google sign-in gives each person a private, saved history. Signed-out visitors can still try the assistant without an account, but nothing they write is stored.

## What Changes

- Add Google sign-in and sign-out with Better Auth. Users, sessions and linked accounts are stored in the existing MongoDB database. The auth endpoints are served under `/api/auth/*`.
- The sidebar footer shows a "Sign in with Google" button when signed out, and a sign-out action next to the user's avatar and name when signed in. `useCurrentUser` is reimplemented on the real session and keeps its documented contract.
- **BREAKING** Every conversation belongs to the user who created it. Listing returns only the caller's conversations. Fetching, renaming, deleting and messaging another user's conversation responds `404`, as if it did not exist.
- **BREAKING** The conversation endpoints and `POST /api/messages` respond `401` with `{ error }` when there is no session.
- **BREAKING** Existing conversations have no owner. A one-off script deletes them and their messages; it previews what it would delete and only deletes when explicitly confirmed. Until it runs, those conversations are invisible to everyone.
- Signed-out visitors can chat as guests: the thread stays on the home page, its history lives only in the browser tab, and a new stateless endpoint (`POST /api/chat`) sends the client-held history and the new message to Gemini without storing anything. Guest threads are lost on reload or sign-in, and the UI says so.
- Opening a conversation URL while signed out shows a sign-in prompt that brings the user back to that URL after signing in. A signed-in user opening someone else's conversation sees the not-found page.
- New required environment variables: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. `BETTER_AUTH_URL` is optional and defaults to the site URL.

Out of scope: other sign-in providers, email/password, account deletion, sharing conversations, moving a guest thread into the account on sign-in, and rate limiting beyond request-size limits (see the design's risks).

## Capabilities

### New Capabilities
- `user-auth`: Google sign-in and sign-out, the session that identifies the current user to the server and the UI, and the sign-in and sign-out controls.

### Modified Capabilities
- `conversation-management`: conversations are owned by a user. The list, fetch, rename, delete and page requirements become per-user, a missing session gets `401`, another user's conversation gets `404`, and a signed-out visit to a conversation page shows a sign-in prompt.
- `chat-messaging`: sending to a stored conversation requires a session and ownership. New requirements cover guest chat: a stateless send with client-held history, validated history limits, an in-tab thread on the home page, and the notice that guest chats are not saved.
- `app-shell`: the sidebar user badge reflects the real session, and the footer gains the sign-in and sign-out controls and the "sign in to save your chats" prompt in place of the conversation list.

## Impact

- **Dependencies**: adds `better-auth` and `mongodb` (pinned to the same major version Mongoose bundles, so the driver is deduplicated).
- **New code**: `lib/auth.js` (server config), `lib/auth-client.js` (browser client), `lib/session.js` (server-only current-user helper), `app/api/auth/[...all]/route.js`, `app/api/chat/route.js`, sign-in and sign-out UI components, and `scripts/delete-ownerless-conversations.mjs`.
- **Changed code**: `models/Conversation.js` (adds an indexed `userId`), all routes under `app/api/conversations` and `app/api/messages`, `lib/data/conversations.js` (adds owner scoping), `lib/api.js` (adds a `401` helper), `lib/limits.js` (adds guest history limits), `providers/ChatProvider.js` (adds a guest mode and skips fetches while signed out), `hooks/useCurrentUser.js`, `app/layout.js` (reads the session on the server), the home and conversation pages, `Sidebar`, and `UserBadge`.
- **Rendering**: the root layout reads the session from request cookies, so every page renders dynamically. The home page was previously static.
- **Data**: new `user`, `session`, `account` and `verification` collections in the `conginitionx` database. Ownerless conversations are deleted by the script.
- **Operations**: a Google Cloud OAuth client with the redirect URI `<site>/api/auth/callback/google` for each environment. README and AGENTS.md need the new environment variables and setup steps.
- **Cost exposure**: guest chat lets unauthenticated visitors trigger Gemini calls.
