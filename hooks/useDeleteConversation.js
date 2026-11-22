"use client";

import { ChatContext } from "@/contexts";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useContext, useRef, useState } from "react";

/**
 * Confirm-then-delete for a conversation, shared by the page header and the
 * conversation list. After the user confirms and the delete succeeds, the app
 * goes home only if the deleted conversation is the one open; otherwise the
 * user stays where they are. Failures are reported by ChatProvider.
 *
 * Render `<ConfirmDialog {...dialogProps} />` and call
 * `requestDelete(conversation, openerElement)`.
 */
export function useDeleteConversation() {
  const router = useRouter();
  const { conversationId } = useParams();
  const { onDelete } = useContext(ChatContext);

  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const openerRef = useRef(null);

  const close = useCallback(() => {
    setTarget(null);
    // Return focus to the control that opened the dialog, if it still exists.
    const opener = openerRef.current;
    openerRef.current = null;
    requestAnimationFrame(() => {
      if (opener?.isConnected) opener.focus();
    });
  }, []);

  const requestDelete = useCallback((conversation, opener = null) => {
    openerRef.current = opener ?? document.activeElement;
    setTarget({ id: conversation._id, title: conversation.title });
  }, []);

  const confirm = async () => {
    if (!target || busy) return;
    const { id } = target;
    const wasOpen = conversationId === id;

    setBusy(true);
    const result = await onDelete(id);
    setBusy(false);
    close();

    // Leave only once the conversation is really gone; on failure stay here.
    if (result.ok && wasOpen) router.replace("/");
  };

  const dialogProps = {
    open: target !== null,
    title: "Delete conversation?",
    description: target
      ? `“${target.title}” and all of its messages will be permanently deleted.`
      : "",
    confirmLabel: "Delete",
    busy,
    onConfirm: confirm,
    onCancel: close,
  };

  return { requestDelete, dialogProps };
}
