import { GoogleGenerativeAI } from "@google/generative-ai";

// Override with GEMINI_MODEL in .env.local when Google retires this default.
const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

/**
 * Generates the model's reply to `content`.
 *
 * @param {{ role: "user" | "model", content: string }[]} conversationHistory
 *   Prior turns in chronological order. MUST NOT include `content` itself:
 *   it is sent separately, so including it would send the user turn twice.
 * @param {string} content The new user message.
 * @returns {Promise<string>} The model's reply text.
 */
export async function askGemini(conversationHistory, content) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const genModel = genAI.getGenerativeModel({ model });

  const chat = genModel.startChat({
    history: conversationHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    })),
  });

  const result = await chat.sendMessage(content);
  return result.response.text();
}
