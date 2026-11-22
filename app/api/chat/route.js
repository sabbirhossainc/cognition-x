import { NextResponse } from "next/server";
import { askGemini } from "@/lib/gemini";
import {
  jsonError,
  parseContent,
  parseGuestHistory,
  readJson,
  MAX_CONTENT_LENGTH,
  MAX_GUEST_HISTORY_TURNS,
  MAX_MODEL_TURN_LENGTH,
} from "@/lib/api";

/**
 * Guest send: no session, nothing stored. The client sends the guest thread's
 * prior turns with the new message. Stored conversations never use this
 * route; their history always comes from the database (POST /api/messages).
 */
export async function POST(request) {
  const body = await readJson(request);

  const history = parseGuestHistory(body?.history);
  if (!history) {
    return jsonError(
      400,
      `Invalid history: up to ${MAX_GUEST_HISTORY_TURNS} turns alternating user and model, starting with user and ending with model; user turns up to ${MAX_CONTENT_LENGTH} and model turns up to ${MAX_MODEL_TURN_LENGTH} characters`
    );
  }

  const content = parseContent(body?.content);
  if (!content) {
    return jsonError(
      400,
      `Message must be non-empty and at most ${MAX_CONTENT_LENGTH} characters`
    );
  }

  try {
    const text = await askGemini(history, content);
    return NextResponse.json({ role: "model", content: text });
  } catch (error) {
    console.error("Gemini request failed:", error);
    return jsonError(502, "Failed to generate a response");
  }
}
