# Proposal

## Why

The project is pinned to Next.js 14.2 and React 18 and is now two major versions behind on Next (16.4), one on React (19.3), Tailwind (4.3), ESLint (10), Mongoose (9) and others. The Gemini SDK in use, `@google/generative-ai`, is deprecated in favor of `@google/genai`. Staying behind means no security fixes for the 14.x line, growing upgrade debt, and an AI client that will stop receiving support.

## What Changes

Every direct dependency moves to its current latest release. Behavior seen by users and API clients stays the same.

| Package | From | To |
|---|---|---|
| `next`, `eslint-config-next` | 14.2.30 | 16.4.x |
| `react`, `react-dom` | ^18 (18.3.1) | ^19.3 |
| `tailwindcss` (+ new `@tailwindcss/postcss`) | 3.4.17 | 4.3.x |
| `eslint` | 8.57 | 10.x |
| `mongoose` | 8.17 | 9.x |
| `lucide-react` | 0.533 | 1.x |
| `react-syntax-highlighter` | 15.6 | 16.x |
| `axios` | 1.11 | 1.21.x |
| `postcss` | 8.5.6 | 8.5.x (latest) |
| `@google/generative-ai` → `@google/genai` | 0.24.1 | 3.x |
| `react-markdown`, `remark-gfm` | already latest | unchanged |

- **BREAKING (dev tooling)**: `next lint` no longer exists in Next 16. The `lint` script becomes `eslint .`, and `.eslintrc.json` is replaced with a flat `eslint.config.mjs`.
- **BREAKING (runtime)**: Node.js 22 or newer is required (`@google/genai` needs >=22; Next 16, ESLint 10 and Mongoose 9 need >=20.19). The README requirement is updated.
- Route handlers and the conversation page read `params` asynchronously, as Next 15+ requires.
- Tailwind moves to the v4 CSS-first setup (`@import "tailwindcss"`, theme in CSS, `@tailwindcss/postcss` plugin). Class names that v4 renamed are updated so the UI looks the same.
- `lib/gemini.js` is rewritten on `@google/genai`. It keeps the same `askGemini(history, content)` contract, model default and `GEMINI_MODEL` override.
- Mongoose 9 changes are absorbed: the `pre('save')` hook stops using `next()`, and any removed query options are replaced.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a dependency and tooling upgrade. The `chat-messaging` and `conversation-management` requirements, including the exact-once user turn sent to the AI provider, are unchanged and become regression checks. The change sets `skip_specs: true`.

## Impact

- **Manifests**: `package.json`, `package-lock.json`.
- **Config**: `next.config.mjs`, `postcss.config.mjs`, `tailwind.config.js` (removed, folded into CSS), `.eslintrc.json` → `eslint.config.mjs`, `jsconfig.json` (left alone unless the upgrade requires it).
- **Code**: `app/(main)/conversation/[conversationId]/page.js`, `app/api/conversations/[id]/route.js`, `lib/gemini.js`, `models/Conversation.js`, `styles/globals.css`, Tailwind class names across `components/` and `app/`, and the state handling in `providers/ChatProvider.js` and `components/common/InputArea.jsx` that the new react-hooks lint rules flag.
- **Generated**: `AGENTS.md`, written by `next dev` in Next 16 and committed so the working tree stays clean.
- **Docs**: `README.md` (Node version, lint command, project tree).
- **Out of scope**: new features, a test suite, TypeScript, switching from axios to fetch, and pre-existing quirks the upgrade doesn't touch (for example the undefined `font-instrument` class, or the `inline` code prop that react-markdown 10 no longer passes). They can be separate changes.
