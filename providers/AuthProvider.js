"use client";

import { AuthContext } from "@/contexts";

/**
 * Provides the signed-in user that the root layout read on the server, so the
 * first paint is already right (no "Guest" flash, no hydration mismatch).
 *
 * The value only changes with a full page load: sign-in returns from Google
 * by redirect, and sign-out reloads the home page. That also resets all
 * client state (conversation list, messages, guest thread) for free.
 *
 * @param {{ user: { name: string, email?: string, image?: string } | null }} props
 */
const AuthProvider = ({ user, children }) => (
  <AuthContext.Provider value={user}>{children}</AuthContext.Provider>
);

export default AuthProvider;
