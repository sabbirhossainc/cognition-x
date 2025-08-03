import { GoogleGenerativeAI } from "@google/generative-ai";

const model = "gemini-2.0-flash";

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
