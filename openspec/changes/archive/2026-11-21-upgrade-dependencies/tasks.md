# Tasks

The project has no test runner. Verification uses `npm install`, `npm run lint`, `npm run build`, `grep`, and manual checks in the browser on `npm run dev` with a working `.env.local`. Commit each group separately (design D1).

## 0. Baseline

- [x] 0.1 On the current versions, run `npm run build` and `npm run dev`, then take reference screenshots of: the home page, a conversation with a fenced code block, the sidebar list, the rename/delete menu, and the error notice (send with the network offline). Save them in the scratchpad. Verify: build succeeds and all five screenshots exist.

## 1. Next 16, React 19, ESLint 10

- [x] 1.1 Run `npx @next/codemod@latest upgrade latest`, then pin `next` and `eslint-config-next` to 16.4.x, `react` and `react-dom` to ^19.3, and `eslint` to ^10. Verify: `npm install` finishes without `ERESOLVE` and without `--legacy-peer-deps`, and `npm ls next react react-dom eslint` shows the target versions.
- [x] 1.2 In `app/(main)/conversation/[conversationId]/page.js` and in the GET/PUT/DELETE handlers of `app/api/conversations/[id]/route.js`, read the id with `const { … } = await params` (D3). Verify: `grep -n "params\.\(id\|conversationId\)" app` returns nothing; on `npm run dev`, `GET /api/conversations/not-an-id` returns 400, a valid but unknown id returns 404, and opening an existing conversation page renders its title.
- [x] 1.3 Replace `.eslintrc.json` with `eslint.config.mjs` based on `eslint-config-next/core-web-vitals`, ignoring `.next/**` and `node_modules/**`, and set `"lint": "eslint ."` (D7). Verify: `.eslintrc.json` is gone and `npm run lint` runs ESLint 10 (`npx eslint --version` prints v10).
- [x] 1.4 Fix the issues lint reports, including the new react-hooks rules in `providers/ChatProvider.js`. Use a line-level disable with a reason only for false positives. Verify: `npm run lint` exits 0; if `ChatProvider.js` changed, on `npm run dev` send a message in a new chat and in an existing one, rename a conversation and delete one, and check that each works.
- [x] 1.5 Add `server-only` to `dependencies` (D8). Verify: `npm ls server-only` lists it as a direct dependency, and `npm run build` succeeds with no hydration or React 19 warnings in the dev console while you use the home page and a conversation page.

## 2. Tailwind 4

- [x] 2.1 Run `npx @tailwindcss/upgrade` on a clean working tree, then confirm the following: `styles/globals.css` uses `@import "tailwindcss"`; `postcss.config.mjs` uses `@tailwindcss/postcss`; `tailwind.config.js` is removed and `background`, `foreground` and `font-satoshi` are defined in `@theme`; the v3-compatible base rules for border color and button cursor are present (D4). Verify: `grep -rn "@tailwind" styles` returns nothing, `ls tailwind.config.js` fails, and `npm ls tailwindcss @tailwindcss/postcss` shows 4.3.x.
- [x] 2.2 Review the class renames across `components/` and `app/` (`shadow*`, `rounded`, `outline-none`, `ring`, `flex-shrink-0`, `bg-gradient-to-r`). Verify: `grep -rnE "\bflex-shrink-|\boutline-none\b|bg-gradient-to-" components app` returns nothing.
- [x] 2.3 On `npm run dev`, retake the five screenshots from 0.1 and compare them with the baseline. Verify: the Satoshi font, borders, shadows, focus rings, rounded corners and the AI avatar gradient match, and buttons show a pointer cursor.

## 3. Gemini SDK

- [x] 3.1 Uninstall `@google/generative-ai`, install `@google/genai@^3`, and rewrite `lib/gemini.js` per D5: client created once per module, `ai.chats.create({ model, history })`, `sendMessage({ message: content })`, return `res.text`, throw on empty text. Keep the default model and `GEMINI_MODEL` override. Verify: `grep -rn "generative-ai" --include=*.js --include=package.json .` (excluding `node_modules`) returns nothing, and `npm run build` succeeds.
- [x] 3.2 Run the chat-messaging regression checks on `npm run dev`. Verify:
  - the first message in a new conversation gets a 201 reply;
  - a follow-up that refers to the earlier turn ("what did I just ask?") gets a reply that uses that context;
  - setting `GEMINI_API_KEY` to an invalid value makes the send return 502 and the UI show its error notice, with no message stored (reloading the conversation shows no new turns).

## 4. Mongoose 9

- [x] 4.1 Upgrade `mongoose` to ^9. In `models/Conversation.js`, change the `pre('save')` hook so it no longer takes `next`, and in the PUT handler replace `{ new: true }` with `{ returnDocument: "after" }` (D6). Verify: `grep -rn "next()" models` and `grep -rn "new: true" app lib` return nothing, and the dev server log shows a successful MongoDB connection with no Mongoose deprecation warnings.
- [x] 4.2 Run the conversation-management checks on `npm run dev`. Verify: create, list (newest activity first), rename (the response contains the new title, and the sidebar and header update), and delete (its messages are deleted too, so `GET /api/conversations/<id>` returns 404).

## 5. Remaining packages

- [x] 5.1 Upgrade `lucide-react` to ^1, `react-syntax-highlighter` to ^16, `axios` to the latest 1.x and `postcss` to the latest 8.5.x. Rename any icons that 1.x removed and fix the `oneDark` style import path if v16 moved it. Verify: `npm outdated` lists no direct dependency, `npm run build` succeeds, and on `npm run dev` every icon renders and a fenced code block in an AI reply is highlighted with the One Dark theme.

## 6. Docs and integration

- [x] 6.1 Add `"engines": { "node": ">=22" }` to `package.json`. In `README.md`, set the requirement to "Node.js version >= 22", show `eslint.config.mjs` in place of `.eslintrc.json` in the project tree, and drop `tailwind.config.js` from it if listed. Verify: `grep -n "18.17\|eslintrc\|tailwind.config" README.md` returns nothing.
- [x] 6.2 Final integration check: delete `node_modules` and `.next`, run `npm ci`, `npm run lint` and `npm run build` (all succeed), then `npm start` and repeat one send, rename and delete. Verify: `git diff main --stat` touches only the files listed under Impact in proposal.md, plus this change's files.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` once it is implemented and verified. There are no delta specs to sync (`skip_specs: true`).
