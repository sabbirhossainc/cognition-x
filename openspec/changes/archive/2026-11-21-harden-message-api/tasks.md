# Tasks

The project has no test runner, and adding one is out of scope for this change. Verification therefore uses `npm run lint`, `npm run build` and `curl` requests against `npm run dev` (http://localhost:3000). Restart the dev server before each "cold" check.

## 1. Shared API helpers

- [x] 1.1 Create `lib/api.js` with `jsonError`, `parseObjectId`, `parseTitle`, `parseContent`, `MAX_CONTENT_LENGTH` (1000) and `MAX_TITLE_LENGTH` (100), as in design D4 and D5. Verify by running each parser in `node` against valid values, empty values, whitespace-only values, values at the limit, values one over the limit, 12-character non-hex strings and 24-character hex ids, and checking each returns the value or `null` as expected. Also verify `npm run lint` passes.
- [x] 1.2 Add JSDoc to `askGemini` in `lib/gemini.js` stating that `history` must exclude `content` (design D3). Verify the comment exists and the signature is unchanged.
- [x] 1.3 Make the Gemini model configurable in `lib/gemini.js` with `process.env.GEMINI_MODEL`, defaulting to `gemini-3.1-flash-lite` (design D3a), and add the optional variable to the README env section. Verify that one send through `POST /api/messages` returns `201` with a model reply, and that `npm run lint` passes.

## 2. Conversation endpoints

- [x] 2.1 In `app/api/conversations/route.js`, call `connectToDB()` in `GET` and `POST`, validate and trim `title` with `parseTitle`, and return `jsonError` responses. Verify with curl: after a fresh dev-server restart, `GET /api/conversations` returns `200` before any page is opened; `POST` with `{"title":"  Trip plan "}` returns `201` with title `"Trip plan"`; `POST` with `{"title":""}` and with a 101-character title return `400`.
- [x] 2.2 In `app/api/conversations/[id]/route.js`, call `connectToDB()` in `GET`, `PUT` and `DELETE`, validate `id` with `parseObjectId` (returning `400`), map missing documents to `404` (design D6), and validate the `PUT` title with `parseTitle`. Only delete messages when the conversation existed. Verify with curl:
  - `GET /api/conversations/abc` returns `400`.
  - `GET` of an unused 24-character hex id returns `404`.
  - `PUT` with `{"title":"   "}` returns `400`, and the title is unchanged on re-fetch.
  - `PUT` with a valid title returns `200` with the new title.
  - `DELETE` of an unknown id returns `404`.
  - `DELETE` of an existing conversation returns `200`, and a following `GET` returns `404`.
- [x] 2.3 In `app/(main)/conversation/[conversationId]/page.js`, call `notFound()` when `getConversationById` returns no conversation. Verify that visiting `/conversation/abc` and `/conversation/<unused-hex-id>` shows the Next.js 404 page instead of crashing.

## 3. Message endpoint

- [x] 3.1 Rewrite `POST /api/messages` in `app/api/messages/route.js` in the design D2 order: validate `content` and `conversationId`, connect, `Conversation.exists`, load prior messages, call `askGemini(prior, content)`, then save the user message (`role` hard-coded to `"user"`, per D7) and then the reply with a strictly later `createdAt`, then update `updatedAt`. Verify:
  - sending "Hello" to a new conversation returns `201` with a `model` reply;
  - `GET` of the conversation shows exactly two messages, user then model;
  - a follow-up send shows four messages in the correct order;
  - a temporary `console.log` of the history length passed to Gemini shows 0 and then 2 (remove the log afterwards).
- [x] 3.2 Add the error mapping from design D5 to the message route. Verify with curl:
  - content `"   "` returns `400`;
  - content of 1001 characters returns `400`, and exactly 1000 characters returns `201`;
  - `conversationId` `"abc"` returns `400`;
  - an unused hex id returns `404`;
  - none of these change the stored message count.
- [x] 3.3 Verify the AI-failure path: temporarily set `GEMINI_API_KEY` to an invalid value in `.env.local`, restart, and send a valid message. The response is `502` with `{ "error": ... }`, the response body doesn't include the provider's error text, and the conversation's message count is unchanged. Restore the real key afterwards.
- [x] 3.4 Verify that the role is server-assigned: send `{"conversationId":"<id>","content":"hi","role":"model"}`, then confirm the stored submitted message has role `user`.

## 4. Integration check

- [x] 4.1 Run `npm run lint` and `npm run build`, and confirm both succeed with no new warnings in the changed files.
- [x] 4.2 Manually test the UI on `npm run dev`: start a new chat from a prompt suggestion, send a follow-up, rename the conversation, then delete it. Confirm each step behaves as before, with no errors in the browser or server console.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` once it is implemented and verified, which creates `openspec/specs/chat-messaging` and `openspec/specs/conversation-management`.
- Continue with the next change in the findings order: `direct-data-access`.
