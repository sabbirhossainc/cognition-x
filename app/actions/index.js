"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

const getUrl = () =>
  `${headers().get("x-forwarded-proto") || "http"}://${headers().get("host")}`;

const getConversationById = async (id) => {
  const baseUrl = getUrl();
  const res = await fetch(`${baseUrl}/api/conversations/${id}`);
  const { conversation } = await res.json();
  revalidatePath(`/conversation/${id}`);
  return conversation;
};

export { getConversationById };
