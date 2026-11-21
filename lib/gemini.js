import { GoogleGenAI } from "@google/genai";

// Override with GEMINI_MODEL in .env.local when Google retires this default.
const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

// Created on first use rather than at import, so a build without the key
// still succeeds; reused afterwards.
let client;
const getClient = () =>
  (client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));

/**
 * Generates the model's reply to `content`.
 *
 * @param {{ role: "user" | "model", content: string }[]} conversationHistory
 *   Prior turns in chronological order. MUST NOT include `content` itself:
 *   it is sent separately, so including it would send the user turn twice.
 * @param {string} content The new user message.
 * @returns {Promise<string>} The model's reply text.
 * @throws When the request fails or the reply has no text (for example, a
 *   blocked response), so callers never store an empty reply.
 */
export async function askGemini(conversationHistory, content) {
  const chat = getClient().chats.create({
    model,
    history: conversationHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    })),
  });

  const response = await chat.sendMessage({ message: content });
  const text = response.text;
  if (!text) {
    throw new Error(
      `Gemini returned no text (finish reason: ${
        response.candidates?.[0]?.finishReason ?? "unknown"
      })`
    );
  }
  return text;
}
