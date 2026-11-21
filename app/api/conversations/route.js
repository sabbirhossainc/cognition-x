import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db";
import { jsonError, parseTitle, readJson, MAX_TITLE_LENGTH } from "@/lib/api";
import Conversation from "@/models/Conversation";

export async function GET() {
  try {
    await connectToDB();
    const conversations = await Conversation.find().sort({ updatedAt: -1 });
    return NextResponse.json(conversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return jsonError(500, "Failed to fetch conversations");
  }
}

export async function POST(request) {
  const body = await readJson(request);
  const title = parseTitle(body?.title);
  if (!title) {
    return jsonError(
      400,
      `Title must be 1-${MAX_TITLE_LENGTH} characters after trimming`
    );
  }

  try {
    await connectToDB();
    const newConversation = await Conversation.create({ title });
    return NextResponse.json(newConversation, { status: 201 });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return jsonError(500, "Failed to create conversation");
  }
}
