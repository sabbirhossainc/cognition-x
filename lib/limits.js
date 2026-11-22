// Input limits shared by the API routes and the UI. Keep this file free of
// server-only imports so Client Components can use it.
export const MAX_CONTENT_LENGTH = 1000;
export const MAX_TITLE_LENGTH = 100;
// The prompt bar shows its character counter only from this length on.
export const COUNTER_THRESHOLD = 900;
// Guest chats are not stored: the client sends the thread's prior turns with
// each message. These bound that history (see parseGuestHistory in lib/api.js
// and utils/guestHistory.js).
export const MAX_GUEST_HISTORY_TURNS = 40;
export const MAX_MODEL_TURN_LENGTH = 20000;
