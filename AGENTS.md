## Commands

- `npm run dev`: dev server at http://localhost:3000 (Node >= 22)
- `npm run build` / `npm start`: production build and serve
- `npm run lint`: ESLint (flat config, `eslint-config-next/core-web-vitals`)
- `node scripts/generate-icons.mjs`: regenerates the favicon, app icons and manifest icons. Rerun after changing brand colors.
- `node scripts/delete-ownerless-conversations.mjs [--yes]`: deletes conversations stored before sign-in existed (no `userId`) and their messages. A dry run that only prints counts unless `--yes` is given. Run it once after deploying the sign-in change.

There is no test suite. Verify changes with `npm run lint`, `npm run build`, and by running the app.

`.env.local` must define `GEMINI_API_KEY`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. `GEMINI_MODEL`, `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` (auth origin, defaults to the site URL) are optional. `lib/db.js` throws at import when `MONGODB_URI` is missing, and `lib/auth.js` does the same for the three auth variables, so `npm run build` needs them too. The Google OAuth client needs the redirect URI `<origin>/api/auth/callback/google` for each origin (see README Step 3).

## Stack

Next.js 16 App Router, React 19, plain JavaScript (no TypeScript), Tailwind CSS v4 (CSS-first config in `styles/globals.css`, no tailwind.config), Mongoose 9 on MongoDB Atlas, and `@google/genai` for Gemini. The `@/*` import alias maps to the repo root.

## Architecture

**Data flow.** Client state lives in `providers/ChatProvider.js`, mounted in the root layout. It calls the route handlers under `app/api/` with axios. The route handlers are the only code that talks to Gemini and MongoDB; the client never calls Gemini directly.

- `GET/POST /api/conversations`, `GET/PUT/DELETE /api/conversations/[id]`, `POST /api/messages` (signed in only), `POST /api/chat` (guests, stores nothing), and Better Auth's `/api/auth/*`.
- Routes validate input with the helpers in `lib/api.js` (`parseObjectId`, `parseTitle`, `parseContent`, `parseGuestHistory`, `readJson`) and return errors as `{ error }` via `jsonError`. `ChatProvider` shows that `error` string to the user when it is present.
- Input limits live in `lib/limits.js`, which the routes and the UI share. Keep it free of server-only imports.
- Every route handler calls `connectToDB()` itself (`lib/db.js` caches the connection on `global`, and `bufferCommands: false` means a query without a connection fails). The DB name `conginitionx` is spelled that way on purpose because it is the existing database; don't "fix" it.

**Sending a message** (`app/api/messages/route.js`): load the prior history, call `askGemini(history, content)`, and only after that succeeds store the user message and the model reply (reply `createdAt` = user + 1ms, to keep ordering stable). Then bump the conversation's `updatedAt`. The history passed to `askGemini` must not include the new message, or Gemini sees the user turn twice. On the client, a send with no open conversation first creates one (title = the first 30 characters), shows an optimistic pending message, navigates to `/conversation/<id>`, and then refetches.

**Guest chat** (`app/api/chat/route.js`): signed out, the thread lives only in `ChatProvider` state on the home page. Each send posts the recent turns (`utils/guestHistory.js` picks those that fit the limits in `lib/limits.js`) and the new message, and gets the reply back; nothing is stored, and "New chat", reload or sign-in discard the thread. Stored conversations never take history from the client.

**Server reads.** Server Components read from `lib/data/conversations.js` (marked `server-only`), not over HTTP. Its functions take the owner explicitly (`getConversation(id, userId)`). `getConversation` is wrapped in React `cache` so the page and its `generateMetadata` share one read. `toPlain` serializes results to the same JSON shape the API returns. The conversation page is `force-dynamic` so a renamed title is never served from a cached render.

**Layouts.** `app/layout.js` holds site metadata, fonts, the session read, `AuthProvider` > `ChatProvider`, and an inline pre-paint script. Reading the session makes every page dynamic. `app/(main)/layout.js` adds the app shell: `ShellProvider` (mobile drawer state), `Sidebar`, `ErrorNotice`, `GuestNotice`, `InputArea` and `SignInErrorReporter`.

**Theme and sidebar state.** These are `data-theme` / `data-sidebar` attributes on `<html>`. The inline script in `app/layout.js` sets them from localStorage before first paint, and `hooks/htmlAttributeStore.js` (`useSyncExternalStore` + `MutationObserver`) mirrors them into React without a hydration mismatch. Tailwind custom variants `dark:` and `sidebar-collapsed:` key off these attributes. Use the semantic color tokens defined in `globals.css` (`bg-surface`, `text-fg`, `border-border`, `text-accent`, ...) instead of literal colors, so both themes work.

**Brand colors** are duplicated in three places that must stay in sync: `lib/site.js` (`BRAND`), the `--brand-*` variables in `styles/globals.css`, and `scripts/generate-icons.mjs`.

**SEO.** Site metadata comes from `lib/site.js`. `robots.js`, `sitemap.js`, `manifest.js` and `opengraph-image.js` live in `app/`. Conversations are private: they are marked `noindex` and kept out of the sitemap.

**Auth.** Google sign-in with Better Auth. `lib/auth.js` is the server instance (MongoDB adapter on its own driver client cached on `global`; the adapter creates its own indexes on the `user`, `session`, `account` and `verification` collections). `app/api/auth/[...all]/route.js` serves its endpoints, and `lib/auth-client.js` is the browser client, used only to start sign-in and to sign out.

- `getCurrentUser()` in `lib/session.js` (`server-only`, React `cache`) is the only server-side source of the current user. Every conversation and message route starts with `const user = await getCurrentUser(); if (!user) return unauthorized();`, before validating input.
- Ownership is enforced in the query filter, never checked afterwards: every conversation read or write includes `userId: user.id` (`findOne`, `findOneAndUpdate`, `findOneAndDelete`, `exists`), so another user's conversation and an unknown id both give `404`. `Conversation.userId` is Better Auth's user id as a string and is always set from the session. Messages have no owner field; reach them only through an owned conversation.
- The root layout passes the user's display fields to `providers/AuthProvider.js`; `hooks/useCurrentUser.js` reads that context, so the UI is right on first paint. Sign-in (redirect to Google and back) and sign-out (`window.location.assign("/")`) both end in a full page load, which is what resets client state. Don't switch to `authClient.useSession()`: it starts out loading and would flash "Guest".
- There is no `session.cookieCache` on purpose: it would keep accepting a signed-out session cookie until the cache expired.
- In dev, `mongoose.models.X ?? mongoose.model(...)` keeps the old schema across hot reloads, so restart `npm run dev` after changing a model.

## OpenSpec

Requirements are tracked with OpenSpec (`openspec/`, schema `spec-driven`). The current specs are in `openspec/specs/<capability>/spec.md` (app-shell, chat-interface, chat-messaging, conversation-management, site-metadata). Changes go through `openspec/changes/<name>/` (proposal, design, delta specs, tasks) and are archived to `openspec/changes/archive/`. Use the `openspec-*` skills for that workflow.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
