import "server-only";

import { cache } from "react";
import { connectToDB } from "@/lib/db";
import { parseObjectId } from "@/lib/api";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";

/**
 * Converts lean Mongoose results into plain JSON-shaped objects: ObjectIds
 * become strings and Dates become ISO strings. The output can be passed to
 * Client Components and matches what the API routes serialize.
 */
const toPlain = (value) => JSON.parse(JSON.stringify(value));

/**
 * Reads one conversation by id. Memoized per request (React `cache`), so the
 * page and its generateMetadata share one database read.
 *
 * @param {string} id
 * @returns {Promise<object | null>} The conversation, or null when the id is
 *   malformed or matches no conversation.
 */
export const getConversation = cache(async function getConversation(id) {
  const conversationId = parseObjectId(id);
  if (!conversationId) return null;

  await connectToDB();
  const conversation = await Conversation.findById(conversationId).lean();
  return conversation ? toPlain(conversation) : null;
});

/**
 * Reads one conversation and its messages, oldest first.
 *
 * @param {string} id
 * @returns {Promise<{ conversation: object, messages: object[] } | null>}
 *   Null when the id is malformed or matches no conversation.
 */
export async function getConversationWithMessages(id) {
  const conversationId = parseObjectId(id);
  if (!conversationId) return null;

  await connectToDB();
  const conversation = await Conversation.findById(conversationId).lean();
  if (!conversation) return null;

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: 1 })
    .lean();
  return toPlain({ conversation, messages });
}
