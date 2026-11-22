# Conversational Chat Application with Google Gemini API

This project implements a **Conversational Chat Application** similar to **ChatGPT** or **Google Gemini**, where users can interact with an AI model through messages. The application uses **Next.js** for frontend development and backend API communication. The AI responses are fetched using the **Google Gemini API**, and all messages are stored in a **MongoDB Atlas** database.

## Features

- **Frontend**:

  - Google sign-in: each person's conversations are private to their account, and the sidebar lists only their own.
  - Guest chat without an account: signed-out visitors can chat on the home page, but nothing is saved (the thread is lost on reload, "New chat" or sign-in), and a notice says so.

  - User interface for starting a new conversation and sending/receiving messages.
  - UI elements designed with **TailwindCSS** for an enhanced user experience.
  - Suggestion-based prompt input for starting a conversation.
  - Dynamic loading of previous conversations on the sidebar.
  - The user can select previous conversations and continue messaging with the AI.
  - Rename and delete conversations from the recent-chats list (⋯ menu) or the chat header, with a confirmation before deleting.
  - A collapsible sidebar on desktop (remembered across visits) and a slide-out drawer on phones.
  - Light and dark themes: the first visit follows the OS setting and the choice is remembered, with no flash of the wrong theme on load.
  - AI replies rendered as Markdown (headings, lists, tables, syntax-highlighted code), with copy buttons on every message and code block.
  - A compact prompt bar that grows with the text; the character counter appears near the 1000-character limit.
  - A sidebar user badge with the Google name and photo (or initials), and a menu to sign out; "Guest" and a "Sign in with Google" button while signed out.
  - SEO and sharing: page titles and descriptions, Open Graph/Twitter cards with a generated share image, `robots.txt`, `sitemap.xml`, a web app manifest, and the two-circle logo as the favicon. Conversations are private, so they are marked `noindex` and kept out of the sitemap.
  - Dynamic routes for each conversation for easy sharing (e.g., `/conversation/<CONVERSATION_ID>`).

- **Backend**:
  - MongoDB Atlas for storing users, sessions, conversations and messages.
  - Better Auth for Google sign-in. Every conversation and message endpoint requires a session and only touches the caller's own conversations; another user's conversation responds `404`.
  - A stateless guest endpoint (`POST /api/chat`) that stores nothing. It is not rate limited beyond request-size caps, so anonymous visitors can spend Gemini quota; add a rate limiter (for example an edge or KV-backed one) before opening it widely.
  - Google Gemini API integration to handle AI responses for user inputs.
  - Backend route handlers ensure no direct calls to the Gemini API from the client-side.
  - Secure API key management using **.env** files for the backend.

## Requirements

- **Node.js** version >= 22
- A current browser: the UI uses the native `<dialog>` element and the `popover` attribute (Chrome/Edge 114+, Firefox 125+, Safari 17+).

## Installation

### Step 1: Clone the repository

```bash
git clone https://github.com/sabbirhossainc/cognition-x.git
cd cognition-x
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Setup environment variables

- Create a .env.local file in the root directory of the project.

Add the following variables:

```bash
GEMINI_API_KEY='your-gemini-api-key'
MONGODB_URI='mongodb+srv://<user>:<password>@<cluster-host>/?retryWrites=true&w=majority'
# Google sign-in (Better Auth). Generate the secret with: openssl rand -base64 32
BETTER_AUTH_SECRET='a-random-secret-of-at-least-32-characters'
GOOGLE_CLIENT_ID='your-google-oauth-client-id'
GOOGLE_CLIENT_SECRET='your-google-oauth-client-secret'
# Optional: public origin for auth redirects (defaults to the site URL below)
# BETTER_AUTH_URL='https://your-domain.com'
# Optional: Gemini model to use (default: gemini-3.1-flash-lite)
# GEMINI_MODEL='gemini-3.1-flash-lite'
# Optional: public URL of the deployed site, used for canonical links, the
# sitemap and share-image URLs (defaults to http://localhost:3000; on Vercel
# the production domain is used automatically)
# NEXT_PUBLIC_SITE_URL='https://your-domain.com'
```

All of these except the optional ones are required: the app (and `npm run build`) fails at startup with a message naming any that are missing.

#### Google OAuth client

1. In the [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type **Web application**.
2. Add an **Authorized redirect URI** for every origin the app runs on, in the form `<origin>/api/auth/callback/google`:
   - local development: `http://localhost:3000/api/auth/callback/google`
   - production: `https://your-domain.com/api/auth/callback/google`
3. Copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

Sign-in only accepts redirects back to the auth origin (`BETTER_AUTH_URL`, or else the site URL). Preview deployments on their own URLs therefore need `BETTER_AUTH_URL` set to that URL and its redirect URI registered with Google, or sign-in won't work there.

### Step 4: Run the application locally

To run the application in development mode:

```bash
npm run dev
```

This will start the development server at http://localhost:3000.

### Step 5: Access the application

- Once the server is running, open your browser and navigate to:

```bash
http://localhost:3000
```

### Upgrading an existing database (Google sign-in)

Conversations now belong to the Google account that created them. Conversations stored before sign-in existed have no owner: they are hidden from everyone as soon as the new version runs. To remove them and their messages:

1. Deploy the version with Google sign-in (so the old version can't create new ownerless conversations afterwards).
2. Take an Atlas snapshot if you might want that data back; deleting can't be undone.
3. Run a dry run, which only prints how many conversations and messages would be deleted:

   ```bash
   node scripts/delete-ownerless-conversations.mjs
   ```

4. Delete them:

   ```bash
   node scripts/delete-ownerless-conversations.mjs --yes
   ```

The script reads `MONGODB_URI` from `.env.local` (an environment variable of the same name takes precedence). Better Auth creates the indexes for its own collections (`user`, `session`, `account`, `verification`) automatically.

### Project structure

```bash
cognition-x/
├── app/
│   ├── (main)/
│   │   ├── conversation/
│   │   │   └── [conversationId]/
│   │   │       └── page.js
│   │   ├── layout.js
│   │   └── page.js
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...all]/
│   │   │       └── route.js  # Better Auth (Google sign-in, session, sign-out)
│   │   ├── chat/
│   │   │   └── route.js      # guest send, stores nothing
│   │   ├── conversations/
│   │   │   ├── [id]/
│   │   │   │   └── route.js
│   │   │   └── route.js
│   │   └── messages/
│   │       └── route.js
│   ├── fonts/            # Satoshi font files
│   ├── apple-icon.png    # generated by scripts/generate-icons.mjs
│   ├── favicon.ico       # generated by scripts/generate-icons.mjs
│   ├── icon.svg          # generated by scripts/generate-icons.mjs
│   ├── layout.js         # site-wide metadata and viewport
│   ├── manifest.js
│   ├── opengraph-image.js
│   ├── robots.js
│   └── sitemap.js
├── assets/
│   └── logo.svg
├── components/
│   ├── auth/
│   │   ├── GoogleSignInButton.jsx
│   │   ├── GuestNotice.jsx
│   │   ├── SignInCard.jsx
│   │   ├── SignInErrorReporter.jsx
│   │   ├── SignInPrompt.jsx
│   │   └── UserMenu.jsx
│   ├── chat/
│   │   ├── AutoScrollContainer.jsx
│   │   ├── ChatContent.jsx
│   │   ├── ChatHeader.jsx
│   │   ├── CodeBlock.jsx
│   │   └── Markdown.jsx
│   ├── common/
│   │   ├── ConfirmDialog.jsx
│   │   ├── ConversationMenu.jsx
│   │   ├── Conversations.jsx
│   │   ├── CopyButton.jsx
│   │   ├── ErrorNotice.jsx
│   │   ├── Header.jsx
│   │   ├── InlineScript.jsx
│   │   ├── InputArea.jsx
│   │   ├── LogoMark.jsx
│   │   ├── RenameInput.jsx
│   │   ├── Sidebar.jsx
│   │   ├── SidebarToggle.jsx
│   │   ├── ThemeToggle.jsx
│   │   └── UserBadge.jsx
│   └── homepage/
│       ├── HomeContent.jsx
│       └── PromptSuggestions.jsx
├── contexts/
│   └── index.js
├── data/
│   └── prompts.js
├── hooks/
│   ├── htmlAttributeStore.js
│   ├── useAuthActions.js
│   ├── useCurrentUser.js # the signed-in user, from the server-read session
│   ├── useDeleteConversation.js
│   ├── useSidebar.js
│   └── useTheme.js
├── lib/
│   ├── data/
│   │   └── conversations.js
│   ├── api.js
│   ├── auth.js           # Better Auth server instance
│   ├── auth-client.js    # Better Auth browser client
│   ├── db.js
│   ├── gemini.js
│   ├── limits.js
│   ├── session.js        # getCurrentUser() for routes and pages
│   └── site.js           # site name, description, URL and brand colors
├── models/
│   ├── Conversation.js
│   └── Message.js
├── openspec/             # specs and change history (OpenSpec)
├── providers/
│   ├── AuthProvider.js
│   ├── ChatProvider.js
│   └── ShellProvider.js
├── public/
│   ├── icon-192.png      # manifest icons, generated by scripts/generate-icons.mjs
│   └── icon-512.png
├── scripts/
│   ├── delete-ownerless-conversations.mjs # one-off cleanup after enabling sign-in
│   └── generate-icons.mjs # rerun after changing the brand colors
├── styles/
│   └── globals.css
├── utils/
│   ├── guestHistory.js
│   └── index.js
├── .env.local            # created by you in Step 3; not committed
├── .gitignore
├── AGENTS.md             # agent notes, written by `next dev`
├── eslint.config.mjs
├── jsconfig.json
├── next.config.mjs
├── package.json
├── postcss.config.mjs
└── README.md
```
