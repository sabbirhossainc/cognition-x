# Proposal

## Why

A few leftovers from the project's start as a course assignment make the repo look unfinished and mislead anyone setting it up: the browser tab says "Assignment 8", the README's project structure has typos and no longer matches the code, and `.gitignore` ignores a folder that doesn't exist. `chat-ux-polish` is done, so this is the last item in the findings order (EXPLORATION.md, finding 7).

## What Changes

- **Page title.** `metadata.title` in `app/layout.js` changes from "CognitionX | Assignment 8" to "CognitionX". The description stays as it is.
- **README project structure.** Rewrite the tree so it matches the repo:
  - fix the typos: the root folder is `cognition-x/` (not `conginition-x/`) and the home page is `page.js` (not `ppage.js`);
  - add what's missing: `app/fonts/`, `assets/`, `components/common/ErrorNotice.jsx`, `contexts/`, `data/`, `providers/`, `utils/` and `openspec/`;
  - remove `public/`, which doesn't exist;
  - mark `.env.local` as a file you create locally (it's no longer committed);
  - fix the misaligned branch under `[conversationId]`.
- **README setup steps.** Change the Node requirement from ">= 16.0.0" to ">= 18.17.0", which Next.js 14 needs. In Step 4, move the sentence about the dev server out of the shell code block.
- **`.gitignore`.** Remove the leftover `/rnext-assignment-8-batch-3` entry.

Out of scope:

- **The database name.** `lib/db.js` sets `dbName = "conginitionx"`. It looks like the same typo, but it's the name of the live database. Renaming it would point the app at a new, empty database. It stays as it is.
- **The `opt-db.js` ignore rule.** `.gitignore` also ignores `opt-db.js`, which isn't in the repo either. It may be a local scratch file, and ignoring a missing file is harmless, so it stays.
- **Dead code.** `normalizeMongoArray` and `normalizeMongoObject` in `utils/index.js` are unused. Removing them is a separate cleanup.
- Other README wording, and authentication.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This changes documentation, repository configuration and the page title only, and no spec covers them, so the change sets `skip_specs: true`.

## Impact

- **Changed:** `app/layout.js` (title only), `README.md`, `.gitignore`.
- **APIs, data, dependencies:** none.
