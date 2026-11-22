# Conversational Chat Application with Google Gemini API

This project implements a **Conversational Chat Application** similar to **ChatGPT** or **Google Gemini**, where users can interact with an AI model through messages. The application uses **Next.js** for frontend development and backend API communication. The AI responses are fetched using the **Google Gemini API**, and all messages are stored in a **MongoDB Atlas** database.

## Features

- **Frontend**:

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
  - A sidebar user badge that shows "Guest" until sign-in is added.
  - Dynamic routes for each conversation for easy sharing (e.g., `/conversation/<CONVERSATION_ID>`).

- **Backend**:
  - MongoDB Atlas for storing conversations and messages.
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
# Optional: Gemini model to use (default: gemini-3.1-flash-lite)
# GEMINI_MODEL='gemini-3.1-flash-lite'
```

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
│   │   ├── conversations/
│   │   │   ├── [id]/
│   │   │   │   └── route.js
│   │   │   └── route.js
│   │   └── messages/
│   │       └── route.js
│   ├── fonts/            # Satoshi font files
│   ├── favicon.ico
│   └── layout.js
├── assets/
│   └── logo.svg
├── components/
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
│       └── PromptSuggestions.jsx
├── contexts/
│   └── index.js
├── data/
│   └── prompts.js
├── hooks/
│   ├── htmlAttributeStore.js
│   ├── useCurrentUser.js # replace when auth is added
│   ├── useDeleteConversation.js
│   ├── useSidebar.js
│   └── useTheme.js
├── lib/
│   ├── data/
│   │   └── conversations.js
│   ├── api.js
│   ├── db.js
│   ├── gemini.js
│   └── limits.js
├── models/
│   ├── Conversation.js
│   └── Message.js
├── openspec/             # specs and change history (OpenSpec)
├── providers/
│   ├── ChatProvider.js
│   └── ShellProvider.js
├── styles/
│   └── globals.css
├── utils/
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
