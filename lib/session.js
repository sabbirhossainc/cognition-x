import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * The signed-in user for the current request, or null.
 *
 * The one server-side answer to "who is calling", used by route handlers and
 * Server Components alike. Memoized per render (React `cache`), so the root
 * layout, a page and its generateMetadata share one session lookup. In route
 * handlers `cache` is a pass-through.
 *
 * @returns {Promise<{ id: string, name: string, email: string, image: string | null } | null>}
 */
export const getCurrentUser = cache(async function getCurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const { id, name, email, image } = session.user;
  return { id, name, email, image: image ?? null };
});
