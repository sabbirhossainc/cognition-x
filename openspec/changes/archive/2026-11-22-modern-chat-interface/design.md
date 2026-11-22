# Design

## Context

See proposal.md (Why) for motivation, and `specs/app-shell`, `specs/chat-interface`, `specs/conversation-management` and `specs/chat-messaging` for the required behavior. Relevant facts about the current code:

- **Layout.** `app/(main)/layout.js` renders `Sidebar` (`hidden md:block`, fixed `w-64`, `bg-gray-900`), then `{children}`, `ErrorNotice` and `InputArea` in a column. The page bodies fake their height with `max-h-[calc(100vh-120px)]` and `max-h-[calc(100vh-160px)]`, not flexbox.
- **Colors.** All colors are literal Tailwind classes (`bg-white`, `text-gray-800`, …). `styles/globals.css` pins a short list of v3 gray/red/etc. shades in `@theme`. There is no dark variant, and the scrollbar colors are hard-coded.
- **Markdown.** `ChatContent.jsx` renders AI text with `react-markdown@10` + `remark-gfm` and highlights code with `react-syntax-highlighter` (`oneDark` only). Its `code` override checks an `inline` prop that react-markdown 10 no longer passes, so the inline/block decision rests on `language-*` alone. Untagged fenced blocks currently render as bare `<code>`. Raw HTML in replies is not rendered, because there is no `rehype-raw`.
- **Rename/delete.** `ChatProvider` already exposes `onEdit(id, title)` (PUT, then `router.refresh()` and a list refetch) and `onDelete(id)` (DELETE, then remove from the list), both returning `{ ok, error }`. Only `ChatHeader` calls them, and it deletes with no confirmation.
- **Auth.** There is none. `EXPLORATION.md` tracks it as a future `add-auth` change.
- **Constraints.** Next 16.4 (App Router), React 19.3 and Tailwind 4.3 (CSS-first config). The project has no test runner, so verification is `npm run lint`, `npm run build` and manual checks on `npm run dev`. The Next guide `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md` is the reference for the theme and persisted-state technique below.

## Goals / Non-Goals

**Goals:**
- Theme and sidebar state are correct at first paint, with no hydration warnings.
- Colors come from one set of semantic tokens, so supporting both themes doesn't mean writing a `dark:` override on every element.
- Rename and delete keep one code path in `ChatProvider`, whether started from the header or from the list.
- The user display reads from a single hook that `add-auth` can replace without touching the UI.

**Non-Goals:**
- A "system" theme option that keeps following later OS changes. The OS preference is used only until the user picks a theme.
- Server-side persistence of the theme or sidebar state, such as a cookie read in a layout. That would make every route dynamic.
- Restyling the not-found page beyond inheriting the theme tokens.

## Decisions

### D1. Theme: `data-theme` on `<html>`, set by an inline head script

`app/layout.js` renders `<html lang="en" suppressHydrationWarning>` and a `<head>` containing a small inline script. The script reads `localStorage.theme` (`"light"` or `"dark"`), falls back to `matchMedia('(prefers-color-scheme: dark)')`, and sets `data-theme` on `<html>`, all inside `try/catch`. The script runs before first paint, which meets the no-flash requirement, and `suppressHydrationWarning` on `<html>` accepts the attribute the server didn't render. This is the guide's recommended pattern. The script is rendered through a small client `InlineScript` component that emits `type="text/plain"` on the client, as the guide describes. A bare `<script>` in the layout made React log "Encountered a script tag while rendering React component" in development.

The React side is a `useTheme()` hook built on `useSyncExternalStore`. Its subscribe function watches a `MutationObserver` on the `data-theme` attribute. Its server snapshot returns `"light"` and its client snapshot reads the attribute. `setTheme(t)` sets the attribute and writes `localStorage` in `try/catch`. React hydrates with the server snapshot and then re-renders with the real one, so no hydration error is raised. The toggle draws both icons and CSS shows the correct one (`dark:` variant), so the icon is right at first paint. Only its `aria-label` changes after hydration.

In `globals.css`, add `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` and set `color-scheme` per theme so native controls and scrollbars follow.

*Alternatives:* `next-themes` would add a dependency for about 30 lines of code. A cookie read in the root layout makes every page dynamic (see the guide). Tailwind's default `prefers-color-scheme` dark variant can't be overridden by the user.

### D2. Semantic color tokens instead of per-element `dark:` classes

Define CSS variables under `[data-theme=light]` and `[data-theme=dark]`, and map them in `@theme` to utilities: `--color-surface` (page), `--color-surface-raised` (sidebar, menus, dialogs, prompt bar), `--color-surface-muted` (user bubble, hover), `--color-fg`, `--color-fg-muted`, `--color-border`, `--color-accent`, and `--color-danger` plus its soft background. Components use `bg-surface`, `text-fg-muted`, `border-border` and so on. The dark palette uses near-black neutrals (around `#0f0f10` for the page and `#1a1a1c` for raised surfaces) with body text at 4.5:1 or better. Scrollbar thumb and track also come from the tokens.

The literal v3 shades pinned in `@theme` stay only as long as something still uses them. Remove each one once the restyle has replaced its last use.

*Alternative:* adding `dark:` to every class. That doubles the class lists and it's easy to miss a surface.

### D3. Sidebar collapse: `data-sidebar` on `<html>` + CSS, the same way as the theme

The same head script also reads `localStorage.sidebar` and sets `data-sidebar="collapsed"` when it's stored, so a collapsed sidebar is collapsed at first paint. Width and the visibility of its parts are pure CSS through `@custom-variant sidebar-collapsed (&:where([data-sidebar=collapsed] *));`. Expanded is `w-64`. Collapsed is about `w-14` (a rail with the toggle, New chat, the theme toggle and the avatar) and hides labels and the list. A `useSidebar()` hook built like D1 supplies `collapsed`, `toggle()`, `aria-expanded` and the label. The width animates with `transition-[width]`.

The desktop collapse (persisted, ≥ md) and the mobile drawer (not persisted, < md) are separate states:
- **Mobile.** The drawer's `mobileOpen` state lives in a small `ShellProvider` client context. At `< md` the sidebar renders `fixed inset-y-0 left-0 z-40` with translate-x on or off screen and a backdrop button. Escape closes the drawer, and so does a pathname change. The pathname change is detected with the reset-during-render pattern that `ChatProvider` already uses (`if (prevPath !== pathname) …`). Because the collapsed variant applies only at `md:`, the drawer always shows the full sidebar.
- **Toggle placement.** On desktop the toggle is inside the sidebar, in both the expanded header and the rail. On mobile a `SidebarToggle` sits at the left of `ChatHeader` and of a slim home-page top bar (`md:hidden`).

*Alternative:* one shared state for both, which means a phone would inherit a desktop "collapsed" choice and end up with an unusable rail.

### D4. Layout uses flexbox, not `calc()` heights

`(main)/layout.js` becomes `h-dvh flex`: the sidebar, then a `main` column (`flex-1 min-w-0 flex flex-col`). Inside the column are the page content (`flex-1 min-h-0`), `ErrorNotice` and `InputArea`. `AutoScrollContainer` becomes the `flex-1 min-h-0 overflow-y-auto` element, and its inner content is centered at `max-w-3xl mx-auto w-full px-4`. The `calc(100vh-…)` hacks are removed. The scrollbar stays at the column edge while the text column is centered. `InputArea` and `ErrorNotice` use the same `max-w-3xl` column.

### D5. Message rendering

- **User message.** Right-aligned in a `bg-surface-muted rounded-3xl px-4 py-2.5 max-w-[85%] whitespace-pre-wrap break-words` bubble, as plain text, with no avatar. The pending fade (`opacity-60`) stays.
- **AI reply.** A row with the logo mark (`LogoMark`: an inline SVG of two intersecting circles filled with the `--brand-primary` and `--brand-secondary` theme tokens, 28px) and an unboxed `div` styled `prose prose-neutral dark:prose-invert max-w-none`. Spacing is tuned for chat: tighter `prose-p` and `prose-headings` margins, `prose-pre:p-0 prose-pre:bg-transparent` so the code block component owns its chrome. This uses `@tailwindcss/typography` loaded with `@plugin "@tailwindcss/typography";`.
- **Markdown component (`components/chat/Markdown.jsx`).** It decides block versus inline code by overriding `pre`, not by an `inline` prop. A `pre` always wraps a block, so its child `code` element gives the language (or `"text"`) and the raw string. The block renders `CodeBlock`: a header bar with the language label and a `CopyButton`, then `SyntaxHighlighter` with `oneLight` or `oneDark` chosen by `useTheme()`, `customStyle={{ margin: 0, background: 'transparent' }}` and `overflow-x-auto`. Inline `code` gets token-based pill styling. The `a` override adds `target="_blank" rel="noopener noreferrer"`. Do not add `rehype-raw`, because the spec forbids rendering raw HTML.
- **Message actions row.** Under each stored message: the `CopyButton`, and the time in `text-fg-muted text-xs`. On desktop it shows on hover or focus-within, and it's always visible on touch screens and for the last AI reply. It's not shown for pending messages.

*Alternatives:* hand-written element styles in the `components` map, which means many overrides and losing typography's table and list defaults. Prism with a single dark theme in both modes, which looks out of place in light mode.

### D6. `CopyButton` and clipboard

`components/common/CopyButton.jsx` takes `text` and an optional `label`. It calls `navigator.clipboard.writeText(text)` and moves through the states `idle → copied | failed`, returning to `idle` after 2s. The timer is cleared on unmount and on repeat clicks. The button shows a lucide `Copy`, `Check` or `X` icon with a matching `aria-label`, and an `aria-live="polite"` visually hidden status. If `navigator.clipboard` is missing, the button goes straight to `failed`. No fallback through `execCommand`: the app runs on localhost or https, where the Clipboard API is available.

### D7. Scroll edge masking with `mask-image`

`AutoScrollContainer` sets `data-fade-top` and `data-fade-bottom` on its scroll element. A rAF-throttled `scroll` listener and a `ResizeObserver` on the content compute `scrollTop > 1` and `scrollTop + clientHeight < scrollHeight - 1`. CSS in `globals.css` applies

`mask-image: linear-gradient(to bottom, transparent 0, #000 var(--fade-top), #000 calc(100% - var(--fade-bottom)), transparent 100%)`,

where each `--fade-*` is `24px` when its attribute is present and `0px` otherwise. A mask fades to whatever is behind it, so it matches both themes without knowing the background color. It also keeps clicks and text selection working, which overlay gradients block.

The existing auto-scroll effect is kept, with one fix: it scrolls to `scrollHeight`, not `clientHeight + scrollHeight`. It also runs on the first messages load of a conversation (`behavior: "auto"`) and on later changes (`"smooth"`).

*Alternatives:* absolutely-positioned gradient overlays, which need the exact background color and block pointer events unless carefully managed. A pure-CSS `animation-timeline: scroll()` mask, which is not yet reliable in every browser, and a short list has no scroll range to drive it.

### D8. Compact prompt bar

`InputArea` becomes one `rounded-3xl border bg-surface-raised shadow-sm` container with a `flex items-end` row: a borderless `textarea` (`rows=1`, `resize-none`, auto-height up to `max-h-52` with `overflow-y-auto` past it) and a round icon button (`ArrowUp`, `aria-label="Send message"`, `disabled={!canSend}`). The counter sits under the bar, right-aligned, rendered only when `message.length >= COUNTER_THRESHOLD`, a new `900` constant in `lib/limits.js`. The existing `canSend`, `restoredDraft` and Enter logic is unchanged. A focus ring goes on the container (`focus-within:`). The Sparkles icon is removed.

### D9. Rename and delete from the list, sharing one flow

- **`ChatProvider`.** Its `onEdit` and `onDelete` stay the single API. Make the post-rename update local as well: replace the title in `conversations` immediately on success, in addition to `router.refresh()`, which still updates the header of an open conversation.
- **`useDeleteConversation()` hook.** It owns the confirm dialog state, `requestDelete(conversation)`, and the confirm handler. The handler calls `onDelete`, and on `ok` it calls `router.replace("/")` only if the deleted id is the open conversation. Both `ChatHeader` and the list item use it, so the "returns home only on success" rule lives in one place.
- **`ConfirmDialog`.** Built on the native `<dialog>` element with `showModal()`, which gives a focus trap, Escape and focus restore. A click on the dialog's own box (the backdrop area) closes it. The Delete button shows a busy state while the request runs.
- **List item menu.** A "⋯" button opens a menu rendered with the HTML `popover` attribute (`popover="auto"`). That gives the outside-click and Escape dismissal the spec asks for, and the top layer keeps the menu from being clipped by the sidebar's `overflow-y-auto`. The menu is positioned from the button's `getBoundingClientRect()` on open, flipping above the button near the viewport bottom. The button is a sibling of the entry's `Link`, absolutely positioned over its right edge, not a child of it. That lets the native `popovertarget` handle toggling and light dismiss, and a click can never navigate. The menu (`ConversationMenu`) and the inline editor (`RenameInput`) are shared by the list and the header.
- **Inline rename.** The entry swaps its `Link` for an `input` (autofocus, select all). Enter or blur saves. A trimmed title equal to the current one makes no request. Escape cancels, and a guard keeps the blur that follows Escape from saving.

### D10. User identity slot

`hooks/useCurrentUser.js` returns `{ user: null, status: "unauthenticated" }` for now. Its documented contract is `user = { name, email?, image? } | null`, and `add-auth` will reimplement it, for example over `useSession()`. `components/common/UserBadge.jsx` renders the user's `image` as a plain `<img>`, with `referrerPolicy="no-referrer"` because Google avatar URLs need it. On `onError` (also checked as `complete && naturalWidth === 0` when the element attaches, because an image that fails before hydration never fires React's `onError`) or a missing image it falls back to initials (the first letters of the first and last words of `name`). It shows a lucide `UserRound` icon and "Guest" when `user` is null. In the collapsed rail it shows only the avatar, with `aria-label`/`title` set to the name. No sign-in button is added yet.

*Alternative:* `next/image`, which would need `remotePatterns` for Google's host now, before auth exists.

### D11. Brand mark as an inline SVG on theme tokens

`components/common/LogoMark.jsx` draws two circles in a 32-unit box: radius 8.5, centers at x=12 and x=20. They're filled with `var(--brand-primary)` and `var(--brand-secondary)`, the secondary at 85% opacity so the overlap blends. `globals.css` defines `--brand-primary` and `--brand-secondary` per theme: green `#0b8f63` and indigo `#6366f1` in light, `#2fd3a0` and `#818cf8` in dark. It also exposes them as `brand-primary` and `brand-secondary` utilities. The primary is the same as the accent, so the mark matches links and focus rings.

*Alternative:* the existing robot logo (`assets/logo.svg`). Its wordmark is white, so it disappears on a light surface, and as an image file it can't follow the theme tokens.

### D12. Icons generated by a dependency-free script

`scripts/generate-icons.mjs` holds the brand colors and the mark's geometry. It writes:
- `app/icon.svg`, with a `prefers-color-scheme: dark` style that switches to the dark shades;
- `app/favicon.ico`, PNG-encoded 16, 32 and 48px images, which all current browsers accept;
- `app/apple-icon.png`, 180px on white, because iOS fills transparency with black;
- `public/icon-192.png` and `public/icon-512.png`, for the manifest.

It rasterizes the circles itself with 4×4 supersampling and writes PNG chunks with `zlib`. Rerun it after changing the brand colors, and keep `lib/site.js` and `globals.css` in sync.

*Alternatives:* `sharp` or another image library, which is a dependency for five static files. `ImageResponse` icon routes, which can't produce `favicon.ico`.

### D13. Metadata and SEO through Next's metadata API

- **Shared values.** `lib/site.js` holds the site name, title, description, brand colors, and `SITE_URL`. `SITE_URL` comes from `NEXT_PUBLIC_SITE_URL`, then `https://$VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000`.
- **Root layout.** `app/layout.js` exports `metadata` with `metadataBase`, a title template (`%s · CognitionX`) and its default, the description, keywords, Open Graph and Twitter cards, and robots `index, follow`. It also exports a `viewport` with `themeColor` per color scheme and `colorScheme: "light dark"`. The deprecated `themeColor` metadata field is not used.
- **Home page.** It adds the canonical `/`.
- **Conversation page.** Its `generateMetadata` sets the title and robots `noindex, nofollow`. `getConversation` is wrapped in React `cache` so the metadata and the page share one database read per request.
- **File conventions.** `app/robots.js`, `app/sitemap.js`, `app/manifest.js` and `app/opengraph-image.js`. The share image is an `ImageResponse` using the Satoshi `.woff` fonts, with the mark at the same proportions as `LogoMark`. Twitter uses the same image.

## Risks / Trade-offs

- **The inline script runs before React and could throw.** → Everything is in `try/catch`, and the defaults (light, expanded) need no script.
- **`popover` and `<dialog>` support.** Both are supported in current Chrome, Edge, Firefox and Safari. Older browsers would show the menu inline, unstyled. → Acceptable for this app. Note it in the README's browser support line.
- **`aria-label` of the theme and sidebar toggles is briefly the server default before hydration.** → The visuals are correct through CSS. Only the screen-reader label updates a moment later.
- **Prism `oneLight`/`oneDark` inline styles ignore tokens.** → Their background is overridden to transparent and the `CodeBlock` wrapper supplies the token background, so only the token colors come from Prism.
- **The typography plugin can fight chat-specific spacing.** → Keep the overrides limited to `prose-*` modifiers on the one wrapper, and check long replies with tables and nested lists in both themes.
- **Removing the v3 compatibility shades can shift colors in places this change didn't touch.** → Remove a shade only when grep shows no remaining use.
- **The browser theme color follows the OS preference, not the in-app theme toggle.** The `<meta name="theme-color">` tags are rendered before the stored choice is known. → Acceptable: it only tints browser chrome on some platforms.
- **Absolute URLs point to localhost if the site URL isn't configured.** → `NEXT_PUBLIC_SITE_URL` is documented in the README's environment setup. Vercel deployments pick up their production domain automatically.

## Migration Plan

This is UI only, with no data or API migration. Rollback is a revert. Existing users start with the OS theme and an expanded sidebar, because no stored keys exist yet.

## Open Questions

- The exact dark palette values and the accent hue can be tuned during implementation within the contrast constraint. They don't affect the specs or the tasks.
