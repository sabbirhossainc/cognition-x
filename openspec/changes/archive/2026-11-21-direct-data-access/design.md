# Design

## Context

See proposal.md (Why). The relevant current state:

- `app/(main)/conversation/[conversationId]/page.js` is a Server Component. It calls `getConversationById` and calls `notFound()` when that returns nothing. It passes `conversation` to `ChatHeader`, a Client Component that only reads `conversation.title`.
- Messages don't come from the page. `ChatProvider` fetches them on the client with `GET /api/conversations/:id`, and that stays as it is.
- `GET /api/conversations/[id]` already validates the id (`parseObjectId`, `400`), connects (`connectToDB`), returns `404` for an unknown id, and responds with `{ conversation, messages }` sorted oldest first.
- The server action's `headers()` call is what currently makes the page render dynamically. Once it's removed, nothing else on the page marks it dynamic.

## Goals / Non-Goals

**Goals:**
- Use one server-side read path for "conversation by id" in both the page and the API route.
- Make the page render without depending on request headers, without a self-request, and without calling `revalidatePath` during render.

**Non-Goals:**
- Moving the client's reads or writes from API routes to server actions or RSC data flow.
- Adding caching (`unstable_cache` and similar). Every page render queries MongoDB directly.

## Decisions

### D1. A server-only module at `lib/data/conversations.js`

It exports:

- `getConversation(id)`: returns a plain conversation object, or `null` when the id is malformed or matches nothing.
- `getConversationWithMessages(id)`: returns `{ conversation, messages }` (messages oldest first), or `null` under the same conditions.

Both validate with `parseObjectId` from `lib/api.js` and call `connectToDB()` themselves, so a caller can't forget either step. The module starts with `import "server-only"` so a client import fails at build time. Next 14 aliases `server-only` internally, so nothing needs to be installed.

*Alternatives:* keep the action but swap the fetch for a query. That's rejected because a `"use server"` file exposes its exports as client-callable endpoints, and a read helper doesn't need to be one. Querying Mongoose inline in the page is also rejected, because it would duplicate the API route's logic.

### D2. The API route keeps its 400/404 split

The module returns `null` for both malformed and unknown ids. `GET /api/conversations/[id]` keeps its existing `parseObjectId` check and `400` before it calls `getConversationWithMessages`, then maps `null` to `404`. Response codes and bodies stay exactly as the existing `conversation-management` spec describes. `PUT` and `DELETE` don't change.

### D3. Return plain, JSON-shaped objects

Queries use `.lean()`, and the results go through `JSON.parse(JSON.stringify(...))`, so `_id` and `conversationId` become strings and dates become ISO strings. That gives two things:

- The objects can be passed from a Server Component to `ChatHeader`. Raw `ObjectId` and `Date` values from Mongoose aren't plain props.
- The API's JSON output stays the same as today's serialized Mongoose documents: the same fields, including `__v`.

*Alternative:* map each field by hand. That's rejected because it's more code and easier to drift from the current API shape.

### D4. Force dynamic rendering on the conversation page

Add `export const dynamic = "force-dynamic"` to the page. Without `headers()` and `fetch`, Next.js 14 could otherwise render `/conversation/[id]` once per id and serve that cached render. A renamed title would then stay stale after a reload, which breaks the spec scenario "reloading the page still shows New". This is also why no `revalidatePath` is needed: there's no server-rendered cache to invalidate.

### D5. Refresh the page after a rename with `router.refresh()`

In `ChatProvider.handleEditConversation`, after the `PUT` succeeds, call `router.refresh()` in place of `await getConversationById(id)`, then refetch the conversation list as it does now. `router.refresh()` re-renders the current route's Server Components and clears the client router cache. `ChatHeader` shows the `conversation.title` prop when it isn't editing, so the new title shows up. `router` is already available in `ChatProvider`.

### D6. Delete `app/actions/index.js`

Nothing else uses it once D1 and D5 are in place. Removing the file removes the `getUrl` header helper and the render-time `revalidatePath` along with it.

## Risks / Trade-offs

- [The JSON round-trip costs a little per call] → The payloads are one conversation and its messages, so the cost is negligible.
- [`force-dynamic` gives up any static caching of the page] → The page showed live data before this change, so behaviour doesn't change.
- [`router.refresh()` on a page other than the conversation page] → Renaming is only available from `ChatHeader`, which only renders on the conversation page. A refresh anywhere else would be harmless anyway.
- [The root layout still calls `connectToDB()`] → That's redundant but harmless, because the connection is cached. It's left alone to keep this change narrow.

## Migration Plan

This is a code-only change, with no data migration and no change to any API contract. To roll back, revert the commit.
