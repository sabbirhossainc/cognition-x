# Conversational Chat Application with Google Gemini API

This project implements a **Conversational Chat Application** similar to **ChatGPT** or **Google Gemini**, where users can interact with an AI model through messages. The application uses **Next.js** for frontend development and backend API communication. The AI responses are fetched using the **Google Gemini API**, and all messages are stored in a **MongoDB Atlas** database.

## Features

- **Frontend**:

  - User interface for starting a new conversation and sending/receiving messages.
  - UI elements designed with **TailwindCSS** for an enhanced user experience.
  - Suggestion-based prompt input for starting a conversation.
  - Dynamic loading of previous conversations on the sidebar.
  - The user can select previous conversations and continue messaging with the AI.
  - Edit and Delete functionality for conversations.
  - Dynamic routes for each conversation for easy sharing (e.g., `/conversation/<CONVERSATION_ID>`).

- **Backend**:
  - MongoDB Atlas for storing conversations and messages.
  - Google Gemini API integration to handle AI responses for user inputs.
  - Backend route handlers ensure no direct calls to the Gemini API from the client-side.
  - Secure API key management using **.env** files for the backend.

## Requirements

- **Node.js** version >= 22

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
│   │   └── ChatHeader.jsx
│   ├── common/
│   │   ├── Conversations.jsx
│   │   ├── ErrorNotice.jsx
│   │   ├── Header.jsx
│   │   ├── InputArea.jsx
│   │   └── Sidebar.jsx
│   └── homepage/
│       ├── Avatar.jsx
│       └── PromptSuggestions.jsx
├── contexts/
│   └── index.js
├── data/
│   └── prompts.js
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
│   └── ChatProvider.js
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
