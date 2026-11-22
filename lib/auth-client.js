import { createAuthClient } from "better-auth/react";

// Browser client for Better Auth's endpoints under /api/auth (same origin, so
// no baseURL is needed). Used for Google sign-in and sign-out only; the
// session itself is read on the server (lib/session.js).
export const authClient = createAuthClient();
