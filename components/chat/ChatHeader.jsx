"use client";

import { ChatContext } from "@/contexts";
import { useContext, useState } from "react";
import { useDeleteConversation } from "@/hooks/useDeleteConversation";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ConversationMenu from "@/components/common/ConversationMenu";
import RenameInput from "@/components/common/RenameInput";
import SidebarToggle from "@/components/common/SidebarToggle";

const ChatHeader = ({ conversationId, conversation }) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const { onEdit } = useContext(ChatContext);
  const { requestDelete, dialogProps } = useDeleteConversation();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-2 md:px-4">
      <SidebarToggle />
      <div className="flex min-w-0 flex-1 justify-center md:justify-start">
        {isEditingTitle ? (
          <RenameInput
            initialTitle={conversation.title}
            onSave={(title) => onEdit(conversationId, title)}
            onDone={() => setIsEditingTitle(false)}
            className="h-9 w-full max-w-md"
          />
        ) : (
          <h1 className="truncate text-[15px] font-semibold text-fg">
            {conversation.title}
          </h1>
        )}
      </div>
      <ConversationMenu
        onRename={() => setIsEditingTitle(true)}
        onDelete={(opener) =>
          requestDelete({ _id: conversationId, title: conversation.title }, opener)
        }
        buttonClassName="h-9 w-9"
      />
      <ConfirmDialog {...dialogProps} />
    </header>
  );
};

export default ChatHeader;
