# Tasks

The project has no test runner, and adding one is out of scope. Verification therefore uses `npm run lint`, `npm run build`, `curl`, and the UI on `npm run dev` (http://localhost:3000).

## 1. Data-access module

- [x] 1.1 Create `lib/data/conversations.js` with `import "server-only"` and the two functions `getConversation(id)` and `getConversationWithMessages(id)`. Each one validates with `parseObjectId`, calls `connectToDB()`, queries with `.lean()`, and returns JSON-shaped plain objects or `null` (design D1, D3). Add a short JSDoc to each, and add `lib/data/conversations.js` under `lib/` in the README project structure. Verify:
  - `npm run lint` passes;
  - the README tree lists the file;
  - importing the module from a `"use client"` file makes `npm run build` fail with the server-only error (revert that test import afterwards).

## 2. API route on the shared module

- [x] 2.1 Change `GET` in `app/api/conversations/[id]/route.js` so it keeps its `parseObjectId` check and `400`, then calls `getConversationWithMessages`, and maps `null` to `404` (design D2). Leave `PUT` and `DELETE` alone, and remove imports they don't use. Verify with curl that the responses match the existing spec:
  - `GET /api/conversations/abc` returns `400`;
  - an unused 24-character hex id returns `404`;
  - an existing id returns `200` with `{ conversation, messages }`, messages oldest first, and the same fields as before (`_id`, `title`, `createdAt`, `updatedAt`, `__v`). Compare against a response saved before the change.

## 3. Conversation page and rename refresh

- [x] 3.1 In `app/(main)/conversation/[conversationId]/page.js`, replace the `getConversationById` import and call with `getConversation` from `lib/data/conversations.js`, keep `notFound()` for `null`, and add `export const dynamic = "force-dynamic"` (design D4). Verify on `npm run dev`:
  - an existing conversation renders its title;
  - `/conversation/abc` and `/conversation/<unused-hex-id>` show the 404 page;
  - the dev server log shows no `GET /api/conversations/<id>` request when the page is loaded directly (before the client has hydrated, check the first request lines);
  - `curl -H "Host: example.invalid" http://localhost:3000/conversation/<id>` returns `200` HTML that contains the title.
- [x] 3.2 In `providers/ChatProvider.js`, replace `await getConversationById(id)` in `handleEditConversation` with `router.refresh()` after the successful `PUT`, keep `fetchConversations()`, and remove the `@/app/actions` import (design D5). Verify in the UI: rename a conversation from its header. The header and the sidebar show the new title without a reload, and a full reload still shows it.
- [x] 3.3 Delete `app/actions/index.js` (design D6). Verify that `grep -rn "app/actions\|getConversationById\|revalidatePath" app components providers lib` returns nothing.

## 4. Integration check

- [x] 4.1 Run `npm run lint` and `npm run build`. Confirm both succeed, and that the build output lists `/conversation/[conversationId]` as dynamic (`ƒ`).
- [x] 4.2 Restart the dev server and open an existing conversation page as the very first request (cold instance). It renders its title. Then, in the UI, start a new chat from a prompt suggestion, send a follow-up, rename the conversation, and delete it. Each step should behave as before, with no errors in the browser or server console.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` once it's implemented and verified. That merges the new page requirements into `openspec/specs/conversation-management`.
- The next change in the findings order is `chat-ux-polish`.
