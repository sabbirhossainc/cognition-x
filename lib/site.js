// Site-wide constants for metadata, robots, sitemap, manifest and share images.

export const SITE_NAME = "CognitionX";
export const SITE_TITLE = "CognitionX — AI chat assistant";
export const SITE_DESCRIPTION =
  "Chat with an AI assistant powered by Google Gemini. Get answers, drafts, code and analysis, and sign in with Google to save your conversations and pick them up again.";

/**
 * The public origin, used to build absolute URLs (canonical links, Open
 * Graph, sitemap). Set NEXT_PUBLIC_SITE_URL in production; on Vercel the
 * production domain is used automatically.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

// Brand colors, kept in sync with --brand-* in styles/globals.css.
export const BRAND = {
  primary: "#0b8f63",
  secondary: "#6366f1",
  primaryDark: "#2fd3a0",
  secondaryDark: "#818cf8",
  background: "#ffffff",
  backgroundDark: "#0f0f10",
};
