import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH } from "@/lib/limits";

export { MAX_CONTENT_LENGTH, MAX_TITLE_LENGTH };

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

/** JSON error response in the shape `{ error: message }`. */
export function jsonError(status, message) {
  return NextResponse.json({ error: message }, { status });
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

/** Parses a JSON request body, returning null when it is missing or invalid. */
export async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}
