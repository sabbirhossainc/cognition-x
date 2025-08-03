import Conversation from '@/models/Conversation';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const conversations = await Conversation.find().sort({ updatedAt: -1 });
    return NextResponse.json(conversations);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { title } = await request.json();

  try {
    const newConversation = new Conversation({ title });
    await newConversation.save();
    return NextResponse.json(newConversation, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create conversation' },
      { status: 500 }
    );
  }
}
