import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  MAX_CONTENT_LENGTH,
  MAX_GUEST_HISTORY_TURNS,
  MAX_MODEL_TURN_LENGTH,
  MAX_TITLE_LENGTH,
} from "@/lib/limits";

export {
  MAX_CONTENT_LENGTH,
  MAX_GUEST_HISTORY_TURNS,
  MAX_MODEL_TURN_LENGTH,
  MAX_TITLE_LENGTH,
};

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

/** JSON error response in the shape `{ error: message }`. */
export function jsonError(status, message) {
  return NextResponse.json({ error: message }, { status });
}

/** `401` for a request without a valid session. */
export function unauthorized() {
  return jsonError(401, "Sign in to continue");
}

/**
 * Returns the id if it is a 24-char hex ObjectId string, otherwise null.
 * (`mongoose.isValidObjectId` alone also accepts any 12-char string.)
 */
export function parseObjectId(value) {
  if (typeof value !== "string" || !OBJECT_ID_PATTERN.test(value)) return null;
  return mongoose.isValidObjectId(value) ? value : null;
}

/** Returns the trimmed title (1..MAX_TITLE_LENGTH chars), otherwise null. */
export function parseTitle(value) {
  if (typeof value !== "string") return null;
  const title = value.trim();
  if (title.length === 0 || title.length > MAX_TITLE_LENGTH) return null;
  return title;
}

/**
 * Returns the content unchanged when it is not blank and has at most
 * MAX_CONTENT_LENGTH chars (the same count the UI shows); otherwise null.
 * The original text is kept so formatting such as code blocks is preserved.
 */
export function parseContent(value) {
  if (typeof value !== "string") return null;
  if (value.trim().length === 0 || value.length > MAX_CONTENT_LENGTH) return null;
  return value;
}

/**
 * Validates a guest thread's prior turns, as sent by the client.
 *
 * Returns `[{ role, content }]` (only those two fields) when `value` is an
 * array of at most MAX_GUEST_HISTORY_TURNS turns whose roles alternate
 * "user", "model", ... starting with "user", where user turns pass
 * parseContent and model turns are non-blank and at most
 * MAX_MODEL_TURN_LENGTH chars. It must end with a model turn (even length),
 * because the new user message follows it. Otherwise returns null.
 */
export function parseGuestHistory(value) {
  if (
    !Array.isArray(value) ||
    value.length > MAX_GUEST_HISTORY_TURNS ||
    value.length % 2 !== 0
  ) {
    return null;
  }

  const history = [];
  for (const [index, turn] of value.entries()) {
    const role = index % 2 === 0 ? "user" : "model";
    if (!turn || typeof turn !== "object" || turn.role !== role) return null;

    const { content } = turn;
    const valid =
      role === "user"
        ? parseContent(content) !== null
        : typeof content === "string" &&
          content.trim().length > 0 &&
          content.length <= MAX_MODEL_TURN_LENGTH;
    if (!valid) return null;

    history.push({ role, content });
  }
  return history;
}

/** Parses a JSON request body, returning null when it is missing or invalid. */
export async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}
