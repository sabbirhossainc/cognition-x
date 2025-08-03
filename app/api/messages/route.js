import { connectToDB } from "@/lib/db";
import { NextResponse } from "next/server";
import { askGemini } from "@/lib/gemini";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";

export async function POST(request) {
  await connectToDB();
  const { conversationId, content, role } = await request.json();

  try {
    const userMessage = new Message({
      conversationId,
      content,
      role,
    });
    await userMessage.save();

    // Get conversation history
    const conversationHistory = await Message.find({ conversationId }).sort({
      createdAt: 1,
    });

    // Generate response from Gemini
    const text = await askGemini(conversationHistory, content);

    const aiMessage = new Message({
      conversationId,
      content: text,
      role: "model",
    });
    await aiMessage.save();

    await Conversation.findByIdAndUpdate(conversationId, {
      updatedAt: new Date(),
    });

    return NextResponse.json(aiMessage, { status: 201 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}
