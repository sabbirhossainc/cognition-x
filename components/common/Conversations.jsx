"use client";

import Link from "next/link";
import { ChatContext, ShellContext } from "@/contexts";
import { useContext, useState } from "react";
import { useParams } from "next/navigation";
import { useDeleteConversation } from "@/hooks/useDeleteConversation";
import ConfirmDialog from "./ConfirmDialog";
import ConversationMenu from "./ConversationMenu";
import RenameInput from "./RenameInput";

const Conversations = () => {
  const { conversations } = useContext(ChatContext);
  const { requestDelete, dialogProps } = useDeleteConversation();

  return (
    <>
      <h2 className="px-3 pb-1 pt-3 text-xs font-medium text-fg-muted">
        Recent
      </h2>
      <ul className="space-y-0.5">
        {conversations.map((conversation) => (
          <Conversation
            key={conversation._id}
            conversation={conversation}
            onRequestDelete={requestDelete}
          />
        ))}
      </ul>
      <ConfirmDialog {...dialogProps} />
    </>
  );
};

export default Conversations;

const Conversation = ({ conversation, onRequestDelete }) => {
  const { conversationId } = useParams();
  const { onEdit } = useContext(ChatContext);
  const { closeMobile } = useContext(ShellContext);
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = conversationId === conversation._id;

  if (editing) {
    return (
      <li className="px-0.5 py-0.5">
        <RenameInput
          initialTitle={conversation.title}
          onSave={(title) => onEdit(conversation._id, title)}
          onDone={() => setEditing(false)}
          className="h-8 w-full"
        />
      </li>
    );
  }

  return (
    <li className="group relative">
      <Link
        href={`/conversation/${conversation._id}`}
        onClick={closeMobile}
        aria-current={isActive ? "page" : undefined}
        className={`flex h-9 items-center rounded-lg pl-3 pr-9 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
          isActive
            ? "bg-surface-muted font-medium text-fg"
            : "text-fg/85 hover:bg-surface-muted hover:text-fg"
        }`}
      >
        <span className="truncate">{conversation.title}</span>
      </Link>
      <ConversationMenu
        onRename={() => setEditing(true)}
        onDelete={(opener) => onRequestDelete(conversation, opener)}
        onOpenChange={setMenuOpen}
        buttonClassName={`absolute right-1 top-1/2 -translate-y-1/2 ${
          isActive || menuOpen
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        }`}
      />
    </li>
  );
};
