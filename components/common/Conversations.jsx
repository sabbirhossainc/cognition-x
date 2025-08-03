"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { ChatContext } from "@/contexts";
import { useContext } from "react";
import { useParams } from "next/navigation";

const Conversations = () => {
  const { conversations } = useContext(ChatContext);

  return (
    <>
      <div className="space-y-1">
        <Link
          href="/"
          className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm">Create Chat</span>
        </Link>
      </div>
      <div className="pt-4">
        <span className="text-gray-500 text-xs uppercase font-semibold">
          Conversations
        </span>
        <div className="space-y-1  mt-3">
          {conversations.map((conversation) => (
            <Conversation key={conversation._id} conversation={conversation} />
          ))}
        </div>
      </div>
    </>
  );
};

export default Conversations;

const Conversation = ({ conversation }) => {
  const { conversationId } = useParams();

  return (
    <Link
      href={`/conversation/${conversation._id}`}
      className={`flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer ${
        conversationId === conversation._id && "bg-gray-800"
      }`}
    >
      <span className="text-sm text-zinc-300 truncate max-w-[30ch]">
        {conversation.title}
      </span>
    </Link>
  );
};
