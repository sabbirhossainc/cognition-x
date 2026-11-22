import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db";
import {
  jsonError,
  parseTitle,
  readJson,
  unauthorized,
  MAX_TITLE_LENGTH,
} from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import Conversation from "@/models/Conversation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  try {
    await connectToDB();
    const conversations = await Conversation.find({ userId: user.id }).sort({
      updatedAt: -1,
    });
    return NextResponse.json(conversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return jsonError(500, "Failed to fetch conversations");
  }
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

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
    // The owner comes from the session; any userId in the body is ignored.
    const newConversation = await Conversation.create({
      title,
      userId: user.id,
    });
    return NextResponse.json(newConversation, { status: 201 });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return jsonError(500, "Failed to create conversation");
  }
}
