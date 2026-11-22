"use client";

import { useContext } from "react";
import { AuthContext } from "@/contexts";

/**
 * The signed-in user, for display only.
 *
 * Contract:
 *   user:   { name: string, email?: string, image?: string } | null
 *   status: "authenticated" | "unauthenticated" | "loading"
 *
 * Backed by the session the root layout reads on the server (see
 * providers/AuthProvider.js), so it is correct on first paint and never
 * reports "loading". Server code must use getCurrentUser() from
 * lib/session.js instead; this value is not proof of identity.
 */
export function useCurrentUser() {
  const user = useContext(AuthContext);
  return { user, status: user ? "authenticated" : "unauthenticated" };
}
