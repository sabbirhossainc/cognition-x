import "server-only";

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { DB_NAME } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

/** Reads a required environment variable, failing loudly like lib/db.js. */
const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Please define the ${name} environment variable inside .env.local`
    );
  }
  return value;
};

const secret = requireEnv("BETTER_AUTH_SECRET");
const googleClientId = requireEnv("GOOGLE_CLIENT_ID");
const googleClientSecret = requireEnv("GOOGLE_CLIENT_SECRET");

// A driver client of its own (Mongoose's only exists after connectToDB()
// resolves). It connects lazily on first use and is cached on `global` so dev
// hot reloads don't open a new pool each time. lib/db.js has already checked
// MONGODB_URI by the time this runs.
const client = (global.authMongoClient ??= new MongoClient(
  process.env.MONGODB_URI
));

const DAY = 60 * 60 * 24;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || SITE_URL,
  secret,
  // Passing the client enables transactions, so a new user and their Google
  // account are created together. The adapter creates its own indexes.
  database: mongodbAdapter(client.db(DB_NAME), { client }),
  socialProviders: {
    google: {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      // Always show the account picker, so after signing out a different
      // Google account can be chosen.
      prompt: "select_account",
    },
  },
  session: {
    // Rolling: each day of use extends the session to 30 days from then.
    expiresIn: 30 * DAY,
    updateAge: DAY,
    // No cookieCache: it would keep accepting a signed-out session cookie
    // until the cache expired.
  },
  // Writes cookies set by server-side auth calls to the Next.js response.
  plugins: [nextCookies()],
});
