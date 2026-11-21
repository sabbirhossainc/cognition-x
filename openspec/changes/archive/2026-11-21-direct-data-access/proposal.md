# Proposal

## Why

The conversation page gets its data through a server action (`getConversationById` in `app/actions/index.js`) that makes an HTTP request back to the app's own `/api/conversations/:id`. That adds a network hop to every page render, builds the URL from the `host` and `x-forwarded-proto` request headers (which break behind proxies or with a missing or spoofed `host`), and calls `revalidatePath` during render. The client also calls the same action after a rename, only to refresh the header title. `harden-message-api` is done, so this is next in the findings order (EXPLORATION.md, finding 4).

## What Changes

- Add a shared server-only data-access module that reads conversations (and their messages) straight from Mongoose. It connects to the database itself and validates the id.
- The conversation page (`app/(main)/conversation/[conversationId]/page.js`) reads through that module instead of the server action. Malformed and unknown ids still show the 404 page.
- `GET /api/conversations/[id]` uses the same module, so the page and the API share one query and one set of rules. Its responses (`200`/`400`/`404`/`500` and body shape) don't change.
- After a successful rename, `ChatProvider` calls `router.refresh()` instead of calling the server action, so the header shows the new title.
- Remove `app/actions/index.js` (`getConversationById`, the `getUrl` header helper and the render-time `revalidatePath`). No server actions remain.

Out of scope: the other UX gaps from finding 6 (optimistic send, redirect after deleting the conversation you're viewing, error feedback), moving the write paths out of API routes, and authentication.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `conversation-management`: adds requirements for the conversation page. It renders from the stored conversation without depending on request host headers or on the app calling itself, it shows the 404 page for malformed or unknown ids, and a rename shows up in the open page without a manual reload. The existing API requirements stay as they are.

## Impact

- **New:** `lib/data/conversations.js` (server-only data-access functions).
- **Changed:** `app/(main)/conversation/[conversationId]/page.js`, `app/api/conversations/[id]/route.js` (`GET` delegates to the module), `providers/ChatProvider.js` (rename refresh).
- **Removed:** `app/actions/index.js`.
- **APIs:** no change to request or response contracts.
- **Dependencies:** none added. `server-only` ships with Next.js 14, so it can be imported without installing anything.
