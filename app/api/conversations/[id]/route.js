import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db";
import {
  jsonError,
  parseObjectId,
  parseTitle,
  readJson,
  unauthorized,
  MAX_TITLE_LENGTH,
} from "@/lib/api";
import { getConversationWithMessages } from "@/lib/data/conversations";
import { getCurrentUser } from "@/lib/session";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";

const INVALID_ID = "Invalid conversation id";
// Also the answer for another user's conversation, so ownership never leaks.
const NOT_FOUND = "Conversation not found";

export async function GET(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const { id } = await params;
  if (!parseObjectId(id)) return jsonError(400, INVALID_ID);

  try {
    const result = await getConversationWithMessages(id, user.id);
    if (!result) return jsonError(404, NOT_FOUND);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching conversation:", error);
    return jsonError(500, "Failed to fetch conversation");
  }
}

export async function PUT(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const id = parseObjectId((await params).id);
  if (!id) return jsonError(400, INVALID_ID);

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
    const updatedConversation = await Conversation.findOneAndUpdate(
      { _id: id, userId: user.id },
      { title },
      { returnDocument: "after", runValidators: true }
    );
    if (!updatedConversation) return jsonError(404, NOT_FOUND);

    return NextResponse.json(updatedConversation);
  } catch (error) {
    console.error("Error updating conversation:", error);
    return jsonError(500, "Failed to update conversation");
  }
}

export async function DELETE(request, { params }) {
  const user = await getCurrentUser();
  if (!user) return unauthorized();

  const id = parseObjectId((await params).id);
  if (!id) return jsonError(400, INVALID_ID);

  try {
    await connectToDB();
    // Messages are only deleted once the conversation is known to be the
    // caller's.
    const deleted = await Conversation.findOneAndDelete({
      _id: id,
      userId: user.id,
    });
    if (!deleted) return jsonError(404, NOT_FOUND);

    await Message.deleteMany({ conversationId: id });
    return NextResponse.json({ message: "Conversation deleted successfully" });
  } catch (error) {
    console.error("Error deleting conversation:", error);
    return jsonError(500, "Failed to delete conversation");
  }
}
