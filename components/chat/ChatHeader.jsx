"use client";

import { ChatContext } from "@/contexts";
import { Edit, MoreHorizontal, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useContext, useState } from "react";

const ChatHeader = ({ conversationId, conversation }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [conversationTitle, setConversationTitle] = useState(
    conversation.title
  );

  const { onDelete, onEdit } = useContext(ChatContext);

  const handleEdit = async () => {
    const result = await onEdit(conversationId, conversationTitle);
    setIsEditingTitle(false);
    // Reopening the editor after a failure starts from the real title.
    if (!result.ok) setConversationTitle(conversation.title);
  };

  const handleCancelEdit = () => {
    setIsEditingTitle(false);
    setConversationTitle(conversation.title);
  };

  const handleDelete = async () => {
    setOpen(false);
    const result = await onDelete(conversationId);
    // Leave only once the conversation is really gone; on failure stay here.
    if (result.ok) router.replace("/");
  };

  return (
    <div className="px-8 py-4 border-b border-gray-200 bg-white sticky top-0 z-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          {isEditingTitle ? (
            <div className="flex items-center">
              <input
                type="text"
                value={conversationTitle}
                onChange={(e) => setConversationTitle(e.target.value)}
                className="border rounded-sm px-2 py-1 mr-2"
              />
              <button
                onClick={handleEdit}
                className="bg-blue-500 text-white px-3 py-1 rounded-sm mr-2"
              >
                Save
              </button>
              <button
                onClick={handleCancelEdit}
                className="bg-gray-500 text-white px-3 py-1 rounded-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <h1 className="text-lg font-semibold text-gray-800 capitalize truncate max-w-[50ch]">
              {conversation.title}
            </h1>
          )}
        </div>
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
          >
            <MoreHorizontal className="w-5 h-5 text-gray-500 group-hover:text-gray-700" />
          </button>

          <div
            className={`absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 ${
              !open && "hidden"
            } z-20`}
          >
            <button
              onClick={() => {
                setOpen(false);
                setIsEditingTitle(true);
              }}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
            >
              <Edit className="w-4 h-4" />
              <span>Rename conversation</span>
            </button>

            <hr className="my-1 opacity-10" />
            <button
              onClick={handleDelete}
              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete conversation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
