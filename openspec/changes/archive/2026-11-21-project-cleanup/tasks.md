# Tasks

The project has no test runner. Verification uses `grep`, `git`, `npm run lint`, `npm run build`, and the browser on `npm run dev`.

## 1. Page title

- [x] 1.1 In `app/layout.js`, set `metadata.title` to `"CognitionX"` and leave `description` unchanged. Verify: `grep -n "Assignment" app/layout.js` returns nothing, and on `npm run dev` the browser tab shows "CognitionX" on both the home page and a conversation page.

## 2. README

- [x] 2.1 Rewrite the "Project structure" tree in `README.md` to match the repo: root `cognition-x/`, `(main)/page.js`, add `app/fonts/`, `assets/`, `components/common/ErrorNotice.jsx`, `contexts/`, `data/`, `providers/`, `utils/` and `openspec/`, remove `public/`, mark `.env.local` as created locally and not committed, and fix the alignment under `[conversationId]`. Verify:
  - `grep -n "conginition\|ppage\|public/" README.md` returns nothing;
  - every source file in `git ls-files app components contexts data lib models providers styles utils` appears in the tree (fonts may be shown as the folder only).
- [x] 2.2 In `README.md`, change the requirement to "Node.js version >= 18.17.0" (the `engines` range in `node_modules/next/package.json`) and, in Step 4, keep only `npm run dev` in the code block with the sentence about `http://localhost:3000` as plain text below it. Verify by reading the rendered README (for example, the VS Code Markdown preview): Step 4 shows one command in the code block and the sentence outside it.

## 3. `.gitignore`

- [x] 3.1 Remove the `/rnext-assignment-8-batch-3` line from `.gitignore` and leave every other entry, including `opt-db.js`. Verify:
  - `grep -n "rnext" .gitignore` returns nothing;
  - `git status --short` lists no newly untracked files caused by the change, and `git check-ignore .env.local` still prints `.env.local`.

## 4. Integration check

- [x] 4.1 Run `npm run lint` and `npm run build` and confirm both succeed. Confirm `git diff --stat` touches only `app/layout.js`, `README.md` and `.gitignore` (plus this change's files), and that `lib/db.js` is unchanged.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` once it's implemented and verified. There are no delta specs to sync.
- That completes the findings in EXPLORATION.md. The remaining open question is whether authentication (`add-auth`) is in scope.
