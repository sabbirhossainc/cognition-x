import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db";
import { askGemini } from "@/lib/gemini";
import {
  jsonError,
  parseContent,
  parseObjectId,
  readJson,
  unauthorized,
  MAX_CONTENT_LENGTH,
} from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  // Any client-supplied `role` is ignored: submitted messages are always "user".
  const body = await readJson(request);

  const conversationId = parseObjectId(body?.conversationId);
  if (!conversationId) return jsonError(400, "Invalid conversation id");

  const content = parseContent(body?.content);
  if (!content) {
    return jsonError(
      400,
      `Message must be non-empty and at most ${MAX_CONTENT_LENGTH} characters`
    );
  }

  try {
    await connectToDB();

    // Owner-scoped: another user's conversation is "not found" too, and
    // Gemini is never called for it.
    if (!(await Conversation.exists({ _id: conversationId, userId: user.id }))) {
      return jsonError(404, "Conversation not found");
    }

    // Prior turns only: the new message is sent to Gemini separately.
    const history = await Message.find({ conversationId }).sort({
      createdAt: 1,
    });

    let text;
    try {
      text = await askGemini(history, content);
    } catch (error) {
      console.error("Gemini request failed:", error);
      return jsonError(502, "Failed to generate a response");
    }

    // Persist both turns only after a successful generation.
    const userMessage = await Message.create({
      conversationId,
      content,
      role: "user",
    });
    const aiMessage = await Message.create({
      conversationId,
      content: text,
      role: "model",
      // Strictly after the user message so chronological order is stable.
      createdAt: new Date(userMessage.createdAt.getTime() + 1),
    });

    await Conversation.updateOne(
      { _id: conversationId, userId: user.id },
      { updatedAt: new Date() }
    );

    return NextResponse.json(aiMessage, { status: 201 });
  } catch (error) {
    console.error("Error processing message:", error);
    return jsonError(500, "Failed to process message");
  }
}
