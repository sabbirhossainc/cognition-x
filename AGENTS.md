## Commands

- `npm run dev`: dev server at http://localhost:3000 (Node >= 22)
- `npm run build` / `npm start`: production build and serve
- `npm run lint`: ESLint (flat config, `eslint-config-next/core-web-vitals`)
- `node scripts/generate-icons.mjs`: regenerates the favicon, app icons and manifest icons. Rerun after changing brand colors.

There is no test suite. Verify changes with `npm run lint`, `npm run build`, and by running the app.

`.env.local` must define `GEMINI_API_KEY` and `MONGODB_URI`. `GEMINI_MODEL` and `NEXT_PUBLIC_SITE_URL` are optional. `lib/db.js` throws at import when `MONGODB_URI` is missing.

## Stack

Next.js 16 App Router, React 19, plain JavaScript (no TypeScript), Tailwind CSS v4 (CSS-first config in `styles/globals.css`, no tailwind.config), Mongoose 9 on MongoDB Atlas, and `@google/genai` for Gemini. The `@/*` import alias maps to the repo root.

## Architecture

**Data flow.** Client state lives in `providers/ChatProvider.js`, mounted in the root layout. It calls the route handlers under `app/api/` with axios. The route handlers are the only code that talks to Gemini and MongoDB; the client never calls Gemini directly.

- `GET/POST /api/conversations`, `GET/PUT/DELETE /api/conversations/[id]`, `POST /api/messages`.
- Routes validate input with the helpers in `lib/api.js` (`parseObjectId`, `parseTitle`, `parseContent`, `readJson`) and return errors as `{ error }` via `jsonError`. `ChatProvider` shows that `error` string to the user when it is present.
- Input limits live in `lib/limits.js`, which the routes and the UI share. Keep it free of server-only imports.
- Every route handler calls `connectToDB()` itself (`lib/db.js` caches the connection on `global`, and `bufferCommands: false` means a query without a connection fails). The DB name `conginitionx` is spelled that way on purpose because it is the existing database; don't "fix" it.

**Sending a message** (`app/api/messages/route.js`): load the prior history, call `askGemini(history, content)`, and only after that succeeds store the user message and the model reply (reply `createdAt` = user + 1ms, to keep ordering stable). Then bump the conversation's `updatedAt`. The history passed to `askGemini` must not include the new message, or Gemini sees the user turn twice. On the client, a send with no open conversation first creates one (title = the first 30 characters), shows an optimistic pending message, navigates to `/conversation/<id>`, and then refetches.

**Server reads.** Server Components read from `lib/data/conversations.js` (marked `server-only`), not over HTTP. `getConversation` is wrapped in React `cache` so the page and its `generateMetadata` share one read. `toPlain` serializes results to the same JSON shape the API returns. The conversation page is `force-dynamic` so a renamed title is never served from a cached render.

**Layouts.** `app/layout.js` holds site metadata, fonts, `ChatProvider`, and an inline pre-paint script. `app/(main)/layout.js` adds the app shell: `ShellProvider` (mobile drawer state), `Sidebar`, `ErrorNotice` and `InputArea`.

**Theme and sidebar state.** These are `data-theme` / `data-sidebar` attributes on `<html>`. The inline script in `app/layout.js` sets them from localStorage before first paint, and `hooks/htmlAttributeStore.js` (`useSyncExternalStore` + `MutationObserver`) mirrors them into React without a hydration mismatch. Tailwind custom variants `dark:` and `sidebar-collapsed:` key off these attributes. Use the semantic color tokens defined in `globals.css` (`bg-surface`, `text-fg`, `border-border`, `text-accent`, ...) instead of literal colors, so both themes work.

**Brand colors** are duplicated in three places that must stay in sync: `lib/site.js` (`BRAND`), the `--brand-*` variables in `styles/globals.css`, and `scripts/generate-icons.mjs`.

**SEO.** Site metadata comes from `lib/site.js`. `robots.js`, `sitemap.js`, `manifest.js` and `opengraph-image.js` live in `app/`. Conversations are private: they are marked `noindex` and kept out of the sitemap.

**Auth.** There is none yet. `hooks/useCurrentUser.js` always returns a guest and documents the contract that a future auth change must keep.

## OpenSpec

Requirements are tracked with OpenSpec (`openspec/`, schema `spec-driven`). The current specs are in `openspec/specs/<capability>/spec.md` (app-shell, chat-interface, chat-messaging, conversation-management, site-metadata). Changes go through `openspec/changes/<name>/` (proposal, design, delta specs, tasks) and are archived to `openspec/changes/archive/`. Use the `openspec-*` skills for that workflow.
