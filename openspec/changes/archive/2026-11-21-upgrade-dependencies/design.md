# Design

## Context

See proposal.md for the reasons and the version table. What shapes the approach:

- There is no test runner. Verification relies on `npm run lint`, `npm run build`, and manual checks on `npm run dev` against a real MongoDB and Gemini key (`.env.local`).
- The local Node is 24.0.0. That meets every new engine floor, the highest being `@google/genai` at >=22.
- Code that the upgrades touch:
  - `params.conversationId` / `params.id` is read synchronously in `app/(main)/conversation/[conversationId]/page.js` and in all three handlers of `app/api/conversations/[id]/route.js`. Next 16 removed sync access.
  - `models/Conversation.js` uses `pre('save', function (next) { …; next(); })`. Mongoose 9 no longer passes `next` to middleware.
  - `findByIdAndUpdate(id, …, { new: true, runValidators: true })` in the PUT handler.
  - `lib/gemini.js` uses `GoogleGenerativeAI → getGenerativeModel → startChat({ history }) → sendMessage → response.text()`.
  - Tailwind v3 directives in `styles/globals.css`; `tailwind.config.js` extends `colors.background/foreground` and `fontFamily.satoshi` (from the `--font-satoshi` variable set by `next/font/local`).
  - Classes that v4 renamed or changed: `shadow`/`shadow-sm`, `rounded`, `outline-none`, `ring`, `flex-shrink-0`, `bg-gradient-to-r`, and bare `border`, whose default color changes from gray-200 to `currentColor`.
  - `lib/data/conversations.js` imports `server-only`, which resolves today only through Next's internals.

## Goals / Non-Goals

**Goals:**
- Every direct dependency on its latest major, with a clean `npm install` (no `--legacy-peer-deps`), `npm run lint` and `npm run build`.
- The UI looks the same before and after, and API responses keep their status codes and shapes.

**Non-Goals:**
- Using new framework features (React Compiler, Cache Components, `use cache`, Server Actions, Turbopack-specific config).
- Fixing pre-existing UI or lint issues the upgrade doesn't surface.

## Decisions

### D1. Upgrade in ordered stages, verifying each one
Order: (1) Next + React + ESLint, since they are coupled through `eslint-config-next` and the `lint` script; (2) Tailwind 4; (3) Gemini SDK; (4) Mongoose 9; (5) small packages (lucide, react-syntax-highlighter, axios, postcss). Each stage ends with a passing lint and build, so a regression points to one stage.
*Alternative*: bump everything in one `npm install` and fix what breaks. Rejected because Tailwind, Next and Mongoose failures would mix together and be hard to separate.

### D2. Use the official codemods first, then review by hand
- Next: `npx @next/codemod@latest upgrade latest`. It covers async `params`, the `next lint` → ESLint CLI migration and the flat config. The diff is reviewed rather than accepted blindly.
- Tailwind: `npx @tailwindcss/upgrade`. It renames classes, converts `globals.css` to `@import "tailwindcss"` plus `@theme`, swaps in `@tailwindcss/postcss`, and folds `tailwind.config.js` into CSS.
*Alternative*: hand edits only. Rejected because they are slower and miss renamed classes more easily.

### D3. Async params: `await params` in both the page and the route handlers
Server components and handlers already run async, so `const { id } = await params;` is the smallest change. Validation (`parseObjectId`) and the 400/404 behavior stay exactly where they are.

### D4. Keep Tailwind's v3 visuals
Where v4 changed a default, keep the v3 look rather than adopt the new one:
- Bare `border` uses: add the v3-compatible base rule that the upgrade tool emits (`border-color: var(--color-gray-200, currentColor)`), instead of adding colors at every call site.
- Buttons: v4 drops `cursor: pointer`. Add the compatibility base rule for `button, [role="button"]`.
- Keep `--color-background`, `--color-foreground` and `--font-satoshi` (as `--font-satoshi: var(--font-satoshi)` under `@theme inline`) so `font-satoshi`, `bg-background` and `text-foreground` still resolve.
*Alternative*: adopt the v4 defaults. Rejected because it changes how the UI looks, which is out of scope.

### D5. Gemini: `@google/genai` with the chats API, same contract
```js
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const chat = ai.chats.create({ model, history: toContents(conversationHistory) });
const res = await chat.sendMessage({ message: content });
return res.text;
```
The history mapping (`{ role, parts: [{ text }] }`) is the same, so the new user turn is still sent exactly once (chat-messaging requirement). The client is created once per module, not per request. If the SDK returns empty `text` (a blocked or empty candidate), throw, so the route returns 502 as it does today instead of storing an empty reply.
*Alternative*: `ai.models.generateContent({ contents: [...history, newTurn] })`. Equivalent, but `chats.create` maps 1:1 to the current code and keeps the diff small.

### D6. Mongoose 9
- `pre('save')`: becomes `function () { this.updatedAt = new Date(); }`.
- `{ new: true }`: switch to `{ returnDocument: "after", runValidators: true }`, which works on both 8 and 9 and avoids the deprecated alias.
- `lib/db.js` connection caching and `bufferCommands: false` stay as they are. After the bump, confirm there are no deprecation warnings on connect.

### D7. ESLint 10 flat config
`eslint.config.mjs` uses `eslint-config-next/core-web-vitals` (a native flat config in v16), plus ignores for `.next/` and `node_modules/`. The script becomes `"lint": "eslint ."`. `eslint-plugin-react-hooks` v7 (pulled in by the config) adds React-Compiler-style rules. Real problems they flag get fixed. False positives get a line-level disable with a reason, not a rule turned off globally.

### D8. Make `server-only` a direct dependency
Add `server-only` to `dependencies` so `lib/data/conversations.js` doesn't depend on how Next resolves it internally, which may change between majors.

## Risks / Trade-offs

- [Turbopack is the default bundler for `next build` in 16] → If the build fails on something specific to the bundler (for example the `react-syntax-highlighter` ESM style import), fix the import first (`.../dist/esm/styles/prism` → `.../styles/prism` if v16 changed the path). Fall back to `next build --webpack` only as a last resort, and record why.
- [Tailwind v4 subtly changes spacing, ring or shadow rendering] → Compare screenshots of the home page, a conversation with a code block, the sidebar, the rename/delete menu and the error notice, before and after the change.
- [New react-hooks lint rules flag the ref/effect patterns in `ChatProvider.js`] → Handled under D7. Behavior changes there need a manual re-test of send, rename and delete.
- [lucide-react 1.x removed or renamed icons] → Only `Edit`, `MoreHorizontal`, `Trash2`, `MessageCircle`, `AlertCircle`, `X`, `ArrowRight`, `Sparkles` and `Zap` are used. The build fails on a missing export, and the fix is to switch to the new name (for example `Edit` → `SquarePen`, `AlertCircle` → `CircleAlert`) and check the icon looks the same.
- [Node 22+ requirement shuts out older environments] → Document it in the README and add `"engines": { "node": ">=22" }` to `package.json`.
- [Rollback] → Every stage is its own commit on the branch. Revert the commits for the failing stage and restore `package-lock.json` from git.
