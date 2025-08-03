import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/db";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";

export async function GET(request, { params }) {
  await connectToDB();
  const { id } = params;

  try {
    const conversation = await Conversation.findById(id);
    const messages = await Message.find({ conversationId: id }).sort({
      createdAt: 1,
    });
    return NextResponse.json({ conversation, messages });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch conversation" },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  await connectToDB();
  const { id } = params;
  const { title } = await request.json();

  try {
    const updatedConversation = await Conversation.findByIdAndUpdate(
      id,
      { title },
      { new: true }
    );
    return NextResponse.json(updatedConversation);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update conversation" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  await connectToDB();
  const { id } = params;

  try {
    await Conversation.findByIdAndDelete(id);
    await Message.deleteMany({ conversationId: id });
    return NextResponse.json({ message: "Conversation deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete conversation" },
      { status: 500 }
    );
  }
}
