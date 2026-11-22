# Design

## Context

See proposal.md for the motivation. Here is the current state that shapes the approach:

- `Conversation` has no owner field. Every route under `app/api/` reads and writes globally. `lib/data/conversations.js` reads by id only.
- `ChatProvider` (client, mounted in the root layout) fetches the conversation list on mount and the open conversation's messages on route change. A send from home creates a conversation, navigates to it, and then posts the message.
- `hooks/useCurrentUser.js` always returns a guest. Its contract (`user: { name, email?, image? } | null`, `status`) is what `Sidebar`/`UserBadge` consume. `UserBadge` already handles Google avatar URLs (plain `<img>`, `no-referrer`, initials fallback).
- `lib/db.js` caches a Mongoose connection on `global`, using database `conginitionx` and `bufferCommands: false`. Mongoose 9.12 bundles the `mongodb` 7.8 driver.
- Better Auth 1.7 exports `better-auth/adapters/mongodb` (takes a driver `Db`), `better-auth/next-js` (`toNextJsHandler`, `nextCookies`) and `better-auth/react` (`createAuthClient`). Its `mongodb` peer range is `^6 || ^7`.
- `next.config.mjs` is empty: `cacheComponents` is off, so reading request headers simply makes a route dynamic.

## Goals / Non-Goals

**Goals:**
- One server-side source of the current user, used the same way by route handlers and Server Components.
- Ownership enforced in every query, not checked afterwards, so a missing check can't leak data.
- The stored-conversation path keeps its existing invariant: history comes from the database, never from the client.
- No guest-to-signed-in flash, and no hydration mismatch.

**Non-Goals:**
- A `proxy.js` (formerly middleware) auth gate. Checks live in the routes and pages that own the data, and the proxy would only duplicate them.
- Client-side session polling or cross-tab sign-out sync. Another tab notices on its next request (`401`) or reload.
- Making guest threads survive a reload (no `sessionStorage`). The spec says they live only in memory in the current tab.

## Decisions

### 1. Better Auth with the MongoDB adapter and a dedicated driver client

`lib/auth.js` creates the server instance:

- `database: mongodbAdapter(db)`, where `db` is `client.db("conginitionx")` from a `MongoClient` cached on `global`, the same way `lib/db.js` caches Mongoose. The driver connects lazily on first use, so the instance can be built at import. The database name moves into an exported constant in `lib/db.js`, so the spelling `conginitionx` exists in one place.
- `socialProviders.google` with `clientId`/`clientSecret` and `prompt: "select_account"`, so after signing out a user can pick a different Google account, as the "Different account" scenario requires.
- `baseURL: process.env.BETTER_AUTH_URL || SITE_URL`, plus `secret: process.env.BETTER_AUTH_SECRET`. `trustedOrigins` is left at its default (the `baseURL` origin only). That is what rejects foreign `callbackURL`s.
- `session: { expiresIn: 30 days, updateAge: 1 day }`, which is rolling and satisfies "at least 7 days of inactivity".
- `plugins: [nextCookies()]`, so cookies set during server-side auth calls are written to the response.
- No `session.cookieCache`. The cache would let a signed-out cookie keep validating until the cache expired, which breaks "Old session is no longer accepted". The cost is one session lookup per authenticated request.

Missing `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` throws at import with a message naming the variable. This matches how `lib/db.js` treats `MONGODB_URI` and the convention AGENTS.md documents.

`app/api/auth/[...all]/route.js` exports `toNextJsHandler(auth)`. `lib/auth-client.js` exports `createAuthClient()` from `better-auth/react`. No `baseURL` is needed because it is same-origin.

*Alternatives:* **Auth.js v5**: still beta and in maintenance; the user chose Better Auth. **Reusing Mongoose's driver client** (`mongoose.connection.getClient()`): it only exists after `connectToDB()` resolves, but the adapter needs a `Db` when `lib/auth.js` is imported. A second small connection pool is simpler than wiring `connection.setClient()` and changing `lib/db.js`'s connect flow. The `mongodb` dependency is pinned to `^7` so npm deduplicates it with Mongoose's copy.

### 2. `lib/session.js`: one current-user helper for routes and pages

```js
// server-only
export const getCurrentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session ? { id, name, email, image } : null;
});
```

The helper is wrapped in React `cache`, so the root layout, a page and its `generateMetadata` share one lookup per render. In route handlers `cache` is a pass-through, which is fine. `lib/api.js` gains `unauthorized()` (`jsonError(401, "Sign in to continue")`), so every route starts with:

```js
const user = await getCurrentUser();
if (!user) return unauthorized();
```

The session check comes before body parsing, as the spec requires ("before validating the rest of the input").

### 3. Ownership is a `userId` string on `Conversation`, enforced in the query filter

- `models/Conversation.js` adds `userId: { type: String, required: true }` and a compound index `{ userId: 1, updatedAt: -1 }`, which serves the sorted list. The value is Better Auth's `user.id` string. Storing a string avoids coupling to how the adapter represents ids.
- Every read or write includes the owner in its filter: `find({ userId })`, `findOne({ _id, userId })`, `findOneAndUpdate({ _id, userId }, …)`, `findOneAndDelete({ _id, userId })`. A miss gives `null`, which gives `404`, so "not yours" and "doesn't exist" behave the same.
- `Message` gets no owner field. Messages are reached only through a conversation. The messages route and the delete route check `Conversation.exists({ _id, userId })` before they read, write or delete messages.
- `POST /api/conversations` sets `userId` from the session and never from the body.
- `lib/data/conversations.js` takes the owner explicitly: `getConversation(id, userId)` and `getConversationWithMessages(id, userId)`. That keeps the data layer free of request context and keeps the React `cache` key correct. Both arguments are primitive strings.
- Legacy documents have no `userId`, so no filter ever matches them. They become inaccessible the moment the code ships, before the delete script runs.

*Alternative:* A post-fetch ownership check (`if (doc.userId !== user.id)`) is easy to forget on one route and still loads the other user's data. Filtering in the query rules out both problems.

### 4. Guest chat is a separate stateless endpoint, `POST /api/chat`

- Body: `{ history: [{ role, content }], content }`. Response: `200` with `{ role: "model", content }`. No session is required, and nothing is stored.
- Validation is `parseGuestHistory` in `lib/api.js`, using new constants in `lib/limits.js`: `MAX_GUEST_HISTORY_TURNS = 40` and `MAX_MODEL_TURN_LENGTH = 20000`. User turns reuse `parseContent`. Roles must alternate, starting with `user` and ending with `model` (the new message is the next user turn). Any violation gives `400` before Gemini is called. Provider failure gives `502`, as in `/api/messages`.
- The route calls the existing `askGemini(history, content)`, which already accepts plain `{ role, content }` objects.

*Alternative:* Overloading `POST /api/messages` (no `conversationId` means guest). That would put client-supplied history and DB-loaded history in one handler, and a bug there could feed client history into a stored conversation. A separate route keeps the stored path untouched apart from the auth checks.

### 5. Client-side history window for guests

`utils/guestHistory.js` exports `selectGuestHistory(thread)`. It walks the thread backwards and collects turns while the count stays at or below `MAX_GUEST_HISTORY_TURNS` and each turn is within its length limit. It stops at the first turn that doesn't fit, then drops a leading `model` turn so the window starts with `user`. The thread only ever holds completed exchanges (a failed send removes its pending message), so alternation holds. The server still validates everything; the client just avoids sending what would be rejected.

### 6. Session state reaches the UI from the server render

`app/layout.js` calls `getCurrentUser()` and passes the display fields (`name`, `email`, `image`, not `id`) to a new `providers/AuthProvider.js` (client context), which wraps `ChatProvider`. `useCurrentUser()` is reimplemented to read that context and return `{ user, status: user ? "authenticated" : "unauthenticated" }`. Its contract is unchanged; `"loading"` is never produced, because the server always knows.

Sign-in and sign-out both end in a full page load, so the server-provided value is always current and all client state (conversation list, messages, guest thread) resets with no extra code:

- **Sign in**: `authClient.signIn.social({ provider: "google", callbackURL: <current path>, errorCallbackURL: <current path> })` redirects to Google and back. On failure, Better Auth appends `?error=<code>` to the error URL. `AuthProvider` reads `error` with `useSearchParams` and reports "Sign-in didn't complete. Please try again." through `ChatProvider`'s error notice. It then removes the param with `router.replace`.
- **Sign out**: `await authClient.signOut()`, then `window.location.assign("/")`. If the request fails, an error is shown and nothing else changes.

*Alternative:* `authClient.useSession()` starts in a loading state and fetches `/api/auth/get-session` after hydration. That shows "Guest" for a moment to signed-in users, which breaks "Signed-in state is correct on first paint". The cost of the server read is in the risks below.

### 7. `ChatProvider` gains a guest mode

The provider reads `useCurrentUser()`:

- **Signed in**: behavior is unchanged.
- **Signed out**: it does not call `fetchConversations` or `fetchMessages`. `conversations` stays `[]`. `onSend` takes the guest path. It sets a pending message with `conversationId: "guest"`, posts `/api/chat` with `selectGuestHistory(guestThread)`, and on success appends the user turn and the reply (local `_id`s, client `createdAt`) to `guestThread`. On failure it uses the existing restore-draft/error path.
- A `guestEpochRef` increments whenever the guest thread is discarded. A reply whose epoch is stale is dropped, which covers "New chat while a reply is pending".
- The context gains `startNewChat()`. For guests it clears the thread and bumps the epoch. The sidebar's "New chat" link calls it on click, which is needed because the guest is already on `/` and the link alone would do nothing.
- `messages`/`isLoading` for the home route come from `guestThread` plus the pending message when signed out.

The home page (`app/(main)/page.js`) stays a Server Component. Its body moves into a client `HomeContent`, which renders the existing greeting and `PromptSuggestions` when the guest thread is empty, and `AutoScrollContainer` + `ChatContent` otherwise. A `GuestNotice` ("Chats aren't saved while you're signed out." plus a sign-in button) shows above the input on the home page while signed out.

### 8. Conversation page while signed out

`page.js` and `generateMetadata` call `getCurrentUser()`:

- **No user**: the page renders `SignInPrompt` (same-path `callbackURL`), and the metadata title is "Sign in" with `noindex`. The id is not looked up at all, so existence and title can't leak, and malformed, unknown and existing ids all look the same.
- **User**: `getConversation(id, user.id)`. A `null` result calls `notFound()`. Next 16 then renders the not-found page with the site's default title (the page's "Conversation not found" metadata doesn't apply), which never includes the conversation's title.

`InputArea` renders nothing when signed out on a conversation route, because the page is a sign-in prompt there.

### 9. Sidebar controls

- **Signed out**: the `nav` with `Conversations` is replaced by `SignInCard` ("Sign in to save your chats" and a `GoogleSignInButton`). In the collapsed rail it shows just an icon button with `aria-label="Sign in with Google"`. The button follows Google's sign-in branding: the multicolor "G" mark as an inline SVG and the text "Sign in with Google".
- **Signed in**: `UserBadge` becomes the trigger of a `UserMenu`, a native `popover` positioned like `ConversationMenu`. The menu has one item, "Sign out" (lucide `LogOut`). The trigger is a `<button>` with the user's name as its accessible label, so the collapsed rail and keyboard requirements hold.

### 10. Deleting ownerless data: `scripts/delete-ownerless-conversations.mjs`

A standalone Node script, run as `node scripts/delete-ownerless-conversations.mjs [--yes]`. It loads `.env.local` with `process.loadEnvFile` (Node ≥ 22) and uses the `mongodb` driver directly, so it doesn't depend on the `@/` alias or the Mongoose models. It finds conversations where `userId` is missing or null, and prints how many there are and how many messages they hold. Only with `--yes` does it delete those messages (`conversationId: { $in: ids }`) and then the conversations. The default is a dry run. Messages go first, so an interrupted run leaves conversations that can be found again rather than orphaned messages.

### 11. Auth collection indexes

Better Auth 1.7's MongoDB adapter creates its own indexes on startup (verified on the dev database): unique `user.email` and `session.token`, plus `session.userId`, `account.userId` and `verification.identifier`. So no index script is needed. It does not add a unique `account.{providerId, accountId}`; that would only guard against a duplicate account from two simultaneous first sign-ins, and can be added by hand later if wanted.

## Risks / Trade-offs

- **[Unauthenticated Gemini spend via `/api/chat`]** → Request size is capped (40 turns, 20k chars per model turn, 1000 per user turn). Per-IP rate limiting is out of scope because in-memory limits don't hold across serverless instances. It is noted in the README as a follow-up, for example an edge or KV-backed limiter.
- **[Every page becomes dynamic]**: reading cookies in the root layout opts the home page out of static rendering. The home page is light, and the layout already awaits the database. `robots`, `sitemap`, `manifest` and `opengraph-image` don't use the layout and stay static.
- **[One extra DB read per authenticated request]**: there is no cookie cache (Decision 1). Session lookups hit the indexed `session.token`. That is acceptable at this scale and can be revisited with a short cache if sign-out semantics are relaxed.
- **[Two MongoDB connection pools]**: Mongoose's and the auth driver's. Both are cached on `global`, so dev HMR doesn't multiply them. Atlas connection limits are far above two pools per instance.
- **[Preview deployments]**: Better Auth trusts only `baseURL`'s origin, and Google only allows registered redirect URIs. Sign-in therefore works on preview URLs only if `BETTER_AUTH_URL` and the Google redirect URI are set for that preview. This is documented in the README. Production on Vercel works through `SITE_URL`.
- **[Builds need the auth env vars]**: throwing at import (Decision 1) means `next build` needs the three new variables, just as it already needs `MONGODB_URI`. This is documented in AGENTS.md and the README.
- **[Guest thread discarded on sign-in]**: the user might expect the thread to carry over. The guest notice and spec make the behavior explicit. Moving the thread into the account is a possible follow-up.
- **[Stale tabs after sign-out elsewhere]**: another tab keeps its rendered state until its next request returns `401`, which `ChatProvider` shows as the server's `{ error }` message ("Sign in to continue").

## Migration Plan

1. Create a Google Cloud OAuth client (Web). Add authorized redirect URIs `http://localhost:3000/api/auth/callback/google` and `<production origin>/api/auth/callback/google`.
2. Set `BETTER_AUTH_SECRET` (for example `openssl rand -base64 32`), `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` locally and in the deployment. Set `BETTER_AUTH_URL` only where `SITE_URL` isn't the public origin.
3. Deploy. From this moment ownerless conversations are invisible to everyone.
4. Run `node scripts/delete-ownerless-conversations.mjs` (dry run), review the counts, then run it again with `--yes`. This runs after the deploy, so the old code can't create new ownerless conversations in between.

**Rollback**: redeploy the previous version. Owned conversations keep working (the old code ignores `userId`), but they become globally visible again, and the auth collections sit unused. Data deleted in step 4 can't be recovered without an Atlas backup, so take a snapshot before step 4 if the data matters.
