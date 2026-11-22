"use client";

/**
 * The signed-in user, for display only.
 *
 * Contract (keep it when auth is added):
 *   user:   { name: string, email?: string, image?: string } | null
 *   status: "authenticated" | "unauthenticated" | "loading"
 *
 * There is no authentication yet, so this always reports a guest. The
 * `add-auth` change (Google sign-in) should reimplement this hook, for example
 * on top of its session hook, without changing callers such as UserBadge.
 */
export function useCurrentUser() {
  return { user: null, status: "unauthenticated" };
}
