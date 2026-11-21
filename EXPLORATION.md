# CognitionX: Codebase Exploration

_Explored 2026-11-21. These are notes only: nothing has been implemented yet._

## Architecture

```
  Browser (client)                         Server (Next.js 14, App Router)
 +-----------------------------+          +----------------------------------+
 | ChatProvider (context)      |  axios   | /api/conversations      GET/POST |
 |  - conversations[]          | -------> | /api/conversations/[id] GET/PUT/ |
 |  - messages[]               |          |                         DELETE   |
 |  - onSend/onEdit/onDelete   |          | /api/messages           POST     |
 +-------------+---------------+          +----------------+-----------------+
               |                                           |
               | server action                             v
               v                                   +---------------+
 +-----------------------------+   self-fetch     |  lib/gemini   |--> Gemini 2.0 flash
 | getConversationById         | ---(HTTP)-->     +---------------+
 | (app/actions) used by page  |   /api/...       +---------------+
 +-----------------------------+                  |  Mongoose     |--> MongoDB Atlas
                                                  |  connectToDB  |
   connectToDB() runs only in RootLayout <--------+---------------+
```

Data model:

- `Conversation`: `title`, `createdAt`, `updatedAt` (`models/Conversation.js`)
- `Message`: `conversationId`, `content`, `role` (`user` | `model`), `createdAt` (`models/Message.js`)

## Findings (most urgent first)

### 1. Live credentials are committed to the repo

- The `.gitignore` rule for `.env*.local` is commented out, so `.env.local` is tracked and committed.
- `README.md` (Installation, Step 3) contains the same real Gemini key and MongoDB connection string.
- The README points to a public GitHub clone URL, so treat both as leaked.

**What to do:** rotate the Gemini key and the MongoDB password. Then stop tracking `.env.local`, restore the ignore rule, and put placeholders in the README. Deleting the values from the files doesn't remove them from git history, which is why rotating comes first.

### 2. The DB connection only happens in the root layout

- `app/layout.js` awaits `connectToDB()`. None of the API routes under `app/api/**` call it.
- `lib/db.js` uses `bufferCommands: false`, so a query made before a connection exists fails instead of waiting.
- An API request served by a process that hasn't rendered a page yet (a cold start, a serverless instance, a direct API call) can therefore fail.

**What to do:** call `connectToDB()` in each route handler, or in a shared wrapper. The global cache in `lib/db.js` already keeps that cheap.

### 3. The user's message is probably sent to Gemini twice

In `app/api/messages/route.js`:

1. The user message is saved.
2. The history is loaded with `Message.find`, so it now includes that message.
3. `askGemini(history, content)` starts a chat with that history and sends `content` again (`lib/gemini.js`).

Gemini therefore sees two user turns in a row. **What to do:** load the history before saving the new message, or leave the last message out of it.

### 4. A server action calls the app's own API over HTTP

- `app/actions/index.js` (`getConversationById`) builds a URL from the request headers and fetches `/api/conversations/:id`.
- That adds a network hop on every conversation page render and depends on the `host` and `x-forwarded-proto` headers.
- It also calls `revalidatePath` during render, which Next.js doesn't support well.

**What to do:** query Mongoose directly from server code (a shared data-access module), and keep `revalidatePath` for mutations only.

### 5. The client is trusted too much

- `role` comes from the request body (`/api/messages`), so a client can save messages as `"model"`. The server should always set it to `"user"`.
- `conversationId` and `id` aren't checked to be valid ObjectIds, so a bad id turns into a 500 instead of a 400 or 404.
- The 1000-character limit is only a counter in `InputArea.jsx`; nothing enforces it.
- Empty or missing `title` and `content` aren't validated.
- There's no authentication or ownership, so anyone can list, rename or delete every conversation.

### 6. UX gaps

- The user's message doesn't appear until the AI reply arrives. `ChatProvider` waits for `/api/messages` and then refetches, with no optimistic update.
- Deleting the conversation you're viewing leaves you on its dead URL.
- Renaming refreshes the title by calling the server action (`getConversationById`) instead of `router.refresh()`.
- Errors are only logged to the console; the user sees nothing when a send fails.

### 7. Smaller issues

- The README's project structure has typos and stale entries (`ppage.js`, `conginition-x`).
- `metadata.title` still says "CognitionX | Assignment 8".
- `.gitignore` contains a leftover entry, `/rnext-assignment-8-batch-3`.

## Candidate OpenSpec changes

```
  [1] rotate-leaked-secrets      <-- ops task, mostly outside the code
        |
  [2] harden-message-api         DB connect per route, fix the doubled
        |                        user turn, validate role/id/length
  [3] direct-data-access         drop the self-fetch server action
        |
  [4] chat-ux-polish             optimistic send, redirect after delete,
                                 error feedback
  [5] add-auth (?)               only if multi-user is in scope
```

## Open questions

- **Is auth in scope?** The answer sets the scope of [2] and [5]. For a single-user demo, leave auth out and keep [2] small. If other people will use the app, auth comes right after rotating the secrets.
- **Where will it be deployed?** On a serverless host such as Vercel, [2] (the per-route DB connection) becomes urgent.
- **Should replies stream?** Gemini supports streaming, and it would change the shape of `/api/messages` and of the UX work in [4].
