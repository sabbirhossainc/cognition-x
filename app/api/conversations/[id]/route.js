import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db";
import {
  jsonError,
  parseObjectId,
  parseTitle,
  readJson,
  MAX_TITLE_LENGTH,
} from "@/lib/api";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";

const INVALID_ID = "Invalid conversation id";
const NOT_FOUND = "Conversation not found";

export async function GET(request, { params }) {
  const id = parseObjectId(params.id);
  if (!id) return jsonError(400, INVALID_ID);

  try {
    await connectToDB();
    const conversation = await Conversation.findById(id);
    if (!conversation) return jsonError(404, NOT_FOUND);

    const messages = await Message.find({ conversationId: id }).sort({
      createdAt: 1,
    });
    return NextResponse.json({ conversation, messages });
  } catch (error) {
    console.error("Error fetching conversation:", error);
    return jsonError(500, "Failed to fetch conversation");
  }
}

export async function PUT(request, { params }) {
  const id = parseObjectId(params.id);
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
    const updatedConversation = await Conversation.findByIdAndUpdate(
      id,
      { title },
      { new: true, runValidators: true }
    );
    if (!updatedConversation) return jsonError(404, NOT_FOUND);

    return NextResponse.json(updatedConversation);
  } catch (error) {
    console.error("Error updating conversation:", error);
    return jsonError(500, "Failed to update conversation");
  }
}

export async function DELETE(request, { params }) {
  const id = parseObjectId(params.id);
  if (!id) return jsonError(400, INVALID_ID);

  try {
    await connectToDB();
    const deleted = await Conversation.findByIdAndDelete(id);
    if (!deleted) return jsonError(404, NOT_FOUND);

    await Message.deleteMany({ conversationId: id });
    return NextResponse.json({ message: "Conversation deleted successfully" });
  } catch (error) {
    console.error("Error deleting conversation:", error);
    return jsonError(500, "Failed to delete conversation");
  }
}
