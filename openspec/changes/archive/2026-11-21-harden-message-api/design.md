# Design

## Context

See proposal.md (Why) for the motivation. The current state that shapes the approach:

- `lib/db.js` already caches the Mongoose connection on `global.mongoose`, so calling `connectToDB()` repeatedly is cheap. However, only `app/layout.js` calls it, and `bufferCommands: false` makes queries fail rather than wait for a connection.
- `app/api/messages/route.js` saves the user message, loads the full history (which now includes that message) and then calls `askGemini(history, content)`. `lib/gemini.js` passes that history to `startChat` and sends `content` again.
- The three route files share no validation and each wraps everything in a catch-all `500`.
- Next.js 14 App Router route handlers run on the Node.js runtime here (Mongoose needs it).

## Goals / Non-Goals

**Goals:**
- One small, shared way for route handlers to connect, validate and return errors, so the three files stay consistent.
- Behaviour exactly as described in `specs/chat-messaging` and `specs/conversation-management`.

**Non-Goals:**
- Removing `connectToDB()` from `RootLayout`. It is harmless, and `direct-data-access` will revisit how server components read data.
- Transactions or retries around the Gemini call.
- Introducing a validation library or changing the Mongoose schemas beyond what the rules need.

## Decisions

### D1. Each handler calls `connectToDB()` first
Every exported handler (`GET`, `POST`, `PUT`, `DELETE`) awaits `connectToDB()` before touching a model.
- *Why*: it is explicit, works in every runtime and server instance, and the existing global cache makes it free after the first call.
- *Alternatives*: a `withDb(handler)` wrapper (fine, but it hides control flow for very little saving with only five handlers), or Next.js `instrumentation.js` (runs once per server, but isn't guaranteed per serverless instance before the first request and is experimental in 14.2).

### D2. Load the prior history, call Gemini, then persist both turns
The order in `POST /api/messages` becomes:
1. validate the input
2. connect
3. check the conversation exists
4. load the prior messages
5. `askGemini(prior, content)`
6. save the user message and then the AI reply
7. update `Conversation.updatedAt`

- *Why*: it fixes the doubled turn (finding #3) and the orphaned message on failure in a single reorder, with no cleanup logic.
- *Ordering detail*: the user message must get the earlier `createdAt`. Save it first, then the reply. If the default timestamps could ever collide in the same millisecond, set the reply's `createdAt` to the user message's time plus 1 ms, so the chronological sort stays stable.
- *Alternative*: save the user message first and delete it on failure. Rejected because it needs extra cleanup and leaves a window where other readers see an orphaned message.
- *Trade-off*: if the process crashes between step 5 and step 6, the reply is lost and the user resends. That is acceptable for a chat app.

### D3. `askGemini` signature is unchanged; the caller passes prior turns only
`lib/gemini.js` keeps `askGemini(history, content)`. The contract becomes "history excludes `content`", documented in a JSDoc comment. No internal change is needed beyond that.

### D3a. Configurable Gemini model, defaulting to `gemini-3.1-flash-lite`
This was found during implementation: Google retired `gemini-2.0-flash` (`404`), and the 2.5 models are closed to new users. `lib/gemini.js` reads the model from `process.env.GEMINI_MODEL`, falling back to `gemini-3.1-flash-lite`.
- *Why this default*: in probes on 2026-11-21 it answered in 1–4 s. `gemini-3.5-flash` worked but took 33–74 s. `gemini-3.8-flash` and `gemini-flash-latest` returned `503` (high demand).
- *Why the env override*: the next retirement then needs a `.env.local` edit rather than a code change.
- *Alternative*: hard-code the new name. That's simpler, but it repeats the same failure at the next retirement.

### D4. Small shared helper module: `lib/api.js`
It holds:
- `jsonError(status, message)` → `NextResponse.json({ error: message }, { status })`
- `parseObjectId(value)` → returns the id or `null`, using `mongoose.isValidObjectId`, plus a check that it is a 24-character hex string, because `isValidObjectId` also accepts any 12-character string
- `parseTitle(value)` → returns the trimmed title (1 to 100 characters) or `null`
- `parseContent(value)` → returns the content (1 to 1000 characters after trimming) or `null`. The stored content keeps the original text and is not trimmed, to preserve formatting such as code blocks.
- `MAX_CONTENT_LENGTH = 1000` and `MAX_TITLE_LENGTH = 100`, exported so `chat-ux-polish` can import them into `InputArea`

- *Why*: plain functions with no new dependency, easy to test.
- *Alternative*: zod. It is a good fit later, but a new dependency isn't worth it for four fields.

### D5. Error mapping
- Invalid input → `400`
- Missing conversation → `404`
- Gemini threw → `502`
- Anything else → `500`

The Gemini call gets its own `try/catch` so its failures are distinguishable from database failures. Error messages are generic strings. The raw provider error is `console.error`'d and never returned, to avoid leaking provider details.

### D6. Not-found detection
- GET: `findById` returning `null` → `404`.
- PUT: `findByIdAndUpdate(..., { new: true, runValidators: true })` returning `null` → `404`.
- DELETE: `findByIdAndDelete` returning `null` → `404` (the message cleanup only runs when the conversation existed).
- Messages POST: `Conversation.exists({ _id })` before calling Gemini.

### D7. Ignore the client's `role`
`POST /api/messages` destructures only `conversationId` and `content`, and hard-codes `role: "user"`. `ChatProvider` still sends `role`, which is harmless. Removing it from the client is left to `chat-ux-polish`.

## Risks / Trade-offs

- [`GET /api/conversations/:id` returns 404 for an unknown id, and `ChatHeader` reads `conversation.title` with no null check] → the conversation page already crashes today for unknown or malformed ids, and the 404 doesn't change that. As a minimal guard, `app/(main)/conversation/[conversationId]/page.js` calls Next's `notFound()` when no conversation comes back. `direct-data-access` will later replace the self-fetch entirely.
- [Content over 1000 characters is now rejected while the UI only shows a counter] → the user's send fails silently (error logged only) until `chat-ux-polish` adds feedback and input limiting. This is accepted, because that change is next in line.
- [Two concurrent sends to the same conversation can interleave their history reads] → the second request's context may miss the first exchange. This is rare from a single-user UI that disables nothing during sends, and accepted for now.
- [Gemini latency holds the request open with nothing persisted yet] → unchanged from today. Streaming is a separate, future decision.

## Migration Plan

- There are no data migrations: the schemas and stored documents are unchanged.
- Deploy as a normal release. Rolling back means reverting the commit, since the API remains backwards compatible for the existing client.
