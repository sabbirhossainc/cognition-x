# Tasks

## 1. Dependencies and Google OAuth client

- [x] 1.1 Add `better-auth@^1.7` and `mongodb@^7` to `dependencies` and run `npm install`. Verify `npm ls mongodb` shows a single deduplicated 7.x driver shared with Mongoose.
- [x] 1.2 Create a Google Cloud OAuth (Web) client with the redirect URI `http://localhost:3000/api/auth/callback/google`, and add `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env.local` (not committed). Verify `git status` doesn't list `.env.local`.

## 2. Server auth (design 1, 2)

- [x] 2.1 In `lib/db.js`, export the database name as a constant (keep the spelling `conginitionx`) and use it in `connectToDB`. Verify `npm run dev` still loads an existing conversation.
- [x] 2.2 Add `lib/auth.js`: a `MongoClient` cached on `global`, `betterAuth` with `mongodbAdapter`, Google (`prompt: "select_account"`), `baseURL` from `BETTER_AUTH_URL` or `SITE_URL`, a 30-day rolling session, no cookie cache, `nextCookies()`, and import-time errors naming any missing variable. Verify that removing `GOOGLE_CLIENT_ID` from `.env.local` makes `npm run dev` fail with an error naming it, then restore it.
- [x] 2.3 Add `app/api/auth/[...all]/route.js` with `toNextJsHandler(auth)`. Verify `curl -s localhost:3000/api/auth/get-session` returns `null` with status 200.
- [x] 2.4 Add `lib/session.js` (`server-only`, React `cache`) with `getCurrentUser()` returning `{ id, name, email, image } | null`, and add `unauthorized()` to `lib/api.js`. Verify `npm run lint` passes.
- [x] 2.5 Document the new environment variables (required/optional, how to generate the secret, the Google redirect URI per environment, preview-deployment caveat) in README Step 3 and in AGENTS.md "Commands". Verify that following README Step 3 as written lets a fresh `.env.local` start the dev server.

## 3. Per-user conversations on the server (design 3)

- [x] 3.1 Add `userId: { type: String, required: true }` and the `{ userId: 1, updatedAt: -1 }` index to `models/Conversation.js`. Verify the index appears in Atlas (or with `db.conversations.getIndexes()`) after the dev server starts.
- [x] 3.2 Change `getConversation` and `getConversationWithMessages` in `lib/data/conversations.js` to take `(id, userId)` and filter by both. Verify `npm run lint` passes and every caller is updated (`grep -rn getConversation app lib`).
- [x] 3.3 Update `GET/POST /api/conversations`: session check first (`401`), list filtered by `userId`, create with `userId` from the session (ignore any body value). Verify with curl: no cookie gives `401 { error }`; with a signed-in cookie, `POST` with `{"title":"x","userId":"other"}` stores the session user's id.
- [x] 3.4 Update `GET/PUT/DELETE /api/conversations/[id]`: session check first, then owner-scoped `findOne`/`findOneAndUpdate`/`findOneAndDelete`, and delete messages only after the owned conversation is found. Verify with two Google accounts that B's GET, PUT and DELETE on A's conversation each return `404` with the unknown-id body, and that A's data is unchanged.
- [x] 3.5 Update `POST /api/messages`: session check first, `Conversation.exists({ _id, userId })` before loading history or calling Gemini, and an owner-scoped `updatedAt` bump. Verify that B sending to A's conversation gets `404`, that A's message count is unchanged, and that the server log shows no Gemini call.
- [x] 3.6 Update the AGENTS.md "Architecture" section: ownership is enforced in query filters, routes start with `getCurrentUser()`/`unauthorized()`, and the data layer takes `userId`. Verify the section names `lib/session.js` and no longer says there is no auth.

## 4. Guest send endpoint (design 4)

- [x] 4.1 Add `MAX_GUEST_HISTORY_TURNS = 40` and `MAX_MODEL_TURN_LENGTH = 20000` to `lib/limits.js`, and `parseGuestHistory` to `lib/api.js` (array of at most 40 turns, roles `user`/`model` alternating from `user`, user turns through `parseContent`, model turns non-empty and at most 20,000 characters). Verify `npm run lint` passes.
- [x] 4.2 Add `app/api/chat/route.js`: validate history and content (`400`), call `askGemini`, respond `200 { role: "model", content }`, `502` on provider failure, and store nothing. Verify with curl that a valid request returns a reply and creates no conversation or message documents, and that 41 turns, a `system` role, `user,user`, a 20,001-character model turn, and `"   "` content each return `400` without a Gemini call in the log.

## 5. Session in the UI, sign-in and sign-out (design 6, 9)

- [x] 5.1 Add `lib/auth-client.js` (`createAuthClient` from `better-auth/react`) and `providers/AuthProvider.js`. Pass the user's display fields from `getCurrentUser()` in `app/layout.js` and wrap `ChatProvider` with the provider. Reimplement `hooks/useCurrentUser.js` on that context, keeping the documented contract, and update its comment. Verify that a hard reload while signed in shows the user's name on the first frame and no hydration warning in the console.
- [x] 5.2 Add `GoogleSignInButton` (Google "G" mark, "Sign in with Google", `signIn.social` with the current path as `callbackURL` and `errorCallbackURL`). Verify that signing in from `/` returns to `/` signed in, with the Google name and avatar in the sidebar.
- [x] 5.3 In `AuthProvider`, report a returned `?error=` as "Sign-in didn't complete. Please try again." through the error notice and strip the param with `router.replace`. Verify that cancelling on Google's consent screen comes back signed out, shows the error, and leaves a clean URL.
- [x] 5.4 Add `SignInCard` and use it in `Sidebar` in place of the conversation `nav` while signed out, with an icon-only button labelled "Sign in with Google" in the collapsed rail. Verify the signed-out sidebar shows no "Recent" list, the collapsed rail shows the labelled icon, and the Network tab shows no `/api/conversations` request.
- [x] 5.5 Add `UserMenu`: a native `popover` like `ConversationMenu`, with `UserBadge` inside a `<button>` labelled with the user's name and a single "Sign out" item that calls `signOut()` and then `window.location.assign("/")`, showing an error on failure. Verify keyboard-only sign-out in the expanded sidebar, the collapsed rail and the mobile drawer. Then replay a request with the pre-sign-out cookie and confirm `/api/conversations` returns `401`.
- [x] 5.6 Check that a foreign `callbackURL` is rejected: call `POST /api/auth/sign-in/social` with `callbackURL: "https://evil.example/"` and confirm it is refused with no redirect to that origin. Check that the production session cookie is `HttpOnly; Secure; SameSite=Lax` (for example with `npm run build && npm start` behind HTTPS, or on the deployed preview).

## 6. Guest chat in the client (design 5, 7)

- [x] 6.1 Add `utils/guestHistory.js` with `selectGuestHistory(thread)` (the most recent turns within the limits, starting with `user`). Verify with a quick `node -e` check that a 50-turn thread yields at most 40 turns starting with `user`, and that an oversized model turn cuts the window after it.
- [x] 6.2 In `ChatProvider`: skip `fetchConversations`/`fetchMessages` while signed out, add `guestThread` and the guest `onSend` path to `/api/chat` with the pending message and draft restore, add `guestEpochRef`, and add `startNewChat()`. Expose guest messages and `isLoading` on the home route. Verify that a signed-out send shows the message and the Thinking indicator, stays on `/`, and appends the reply. Verify that forcing a `502` (for example an invalid `GEMINI_MODEL`) restores the text, shows the error and keeps the earlier turns.
- [x] 6.3 Move the home page body into a client `HomeContent` (greeting and suggestions when empty, `AutoScrollContainer` + `ChatContent` when the guest thread has messages), and add `GuestNotice` with a sign-in button above the input while signed out. Verify the notice shows when signed out and not when signed in, and that a prompt suggestion starts a guest thread.
- [x] 6.4 Wire the sidebar "New chat" link to `startNewChat()`. Verify that "New chat" during a pending guest reply returns to the suggestions and the late reply never appears, and that reload and sign-in both discard the guest thread without creating a conversation.
- [x] 6.5 Verify the signed-in path is unchanged: from `/`, a send creates a conversation, navigates to `/conversation/<id>`, shows the pending message, and the new conversation is first in the list.

## 7. Conversation page while signed out or not owned (design 8)

- [x] 7.1 Add `SignInPrompt` and update `app/(main)/conversation/[conversationId]/page.js` and its `generateMetadata`: no user gives the prompt (title "Sign in", `noindex`, no lookup); a user gives `getConversation(id, user.id)` or `notFound()`. Verify that signed out, an existing id, an unknown id and `abc` all show the same prompt, and the tab title never shows the conversation title. Verify that user B opening A's conversation gets the `404` not-found page, and that neither the page nor its tab title shows A's title. (On `notFound()` Next 16 uses the site's default title, not the page's "Conversation not found"; this predates the change.)
- [x] 7.2 Hide `InputArea` when signed out on a conversation route. Verify that signing in from the prompt on `/conversation/<id>` returns to that URL and shows the conversation with the input visible.

## 8. Data migration scripts (design 10, 11)

- [x] 8.1 Add `scripts/create-auth-indexes.mjs` (idempotent `createIndex` calls for `user`, `session` and `account`; loads `.env.local` with `process.loadEnvFile`). First check whether Better Auth's adapter already creates them; if it does, skip this script and remove design step 4. Verify that running it twice succeeds and the indexes are listed.
- [x] 8.2 Add `scripts/delete-ownerless-conversations.mjs`: a dry run by default that prints the counts of ownerless conversations and their messages; with `--yes` it deletes the messages first, then the conversations. Verify on the dev database that the dry run deletes nothing, that `--yes` removes exactly the reported documents, and that owned conversations are untouched.
- [x] 8.3 Document the delete script and the deploy order (deploy, snapshot, dry run, `--yes`; the adapter creates the auth indexes itself) in README and in AGENTS.md "Commands". Verify the documented commands run as written.

## 9. Copy and documentation touch-ups

- [x] 9.1 Update `SITE_DESCRIPTION` in `lib/site.js` so it no longer promises that every conversation is saved (for example "sign in with Google to save your conversations"), and update the README feature list (Google sign-in, per-user history, guest chat not saved, the sidebar badge no longer always "Guest", the `/api/chat` spend note). Update the project structure tree with the new files. Verify the home page meta description and the README match.

## 10. Integration checks

- [x] 10.1 Run `npm run lint` and `npm run build` with the auth variables set, and confirm both pass.
- [x] 10.2 Walk through every scenario in the four delta specs on `npm run build && npm start` with two Google accounts and a signed-out window. Confirm each one, and check that the console shows no hydration warnings on any page.
- [x] 10.3 Run `openspec validate add-auth --strict` and confirm it passes.

## Workflow follow-up

- Run the migration steps from design.md on the production database after deploying.
- Archive the change with the `openspec-archive-change` workflow once it's implemented and reviewed.
