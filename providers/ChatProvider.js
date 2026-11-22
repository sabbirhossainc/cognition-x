"use client";

import axios from "axios";
import { ChatContext } from "@/contexts";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { selectGuestHistory } from "@/utils/guestHistory";

// Pending-send target while the conversation for a new chat is being created.
const NEW_CONVERSATION = "new";
// Pending-send target of a guest thread; each discarded thread gets a new id.
const guestTarget = (id) => `guest:${id}`;

const SEND_FAILED =
  "Couldn't send your message. Check your connection and try again.";
const LOAD_CONVERSATIONS_FAILED = "Couldn't load your conversations.";
const LOAD_MESSAGES_FAILED = "Couldn't load the messages for this conversation.";
const RENAME_FAILED = "Couldn't rename the conversation. Please try again.";
const DELETE_FAILED = "Couldn't delete the conversation. Please try again.";

/** The server's `{ error }` message when there is one, otherwise `fallback`. */
const getErrorMessage = (error, fallback) => {
  const message = error?.response?.data?.error;
  return typeof message === "string" && message ? message : fallback;
};

const ChatProvider = ({ children }) => {
  const router = useRouter();
  const { conversationId } = useParams();
  const currentId = conversationId ?? null;
  // Signed out, nothing is fetched or stored: chats happen in the guest
  // thread on the home page (POST /api/chat).
  const isSignedIn = useCurrentUser().user !== null;

  // Stored messages of the open conversation, exactly as the server returns them.
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  // The user's not-yet-stored message: { _id, conversationId, content, ... }.
  const [pendingMessage, setPendingMessage] = useState(null);
  const [error, setError] = useState(null);
  // Text of the last failed send, as { content }. A new object per failure, so
  // the same text failing twice is still restored twice.
  const [restoredDraft, setRestoredDraft] = useState(null);
  // The conversation `messages` belong to. When the route changes, the old
  // conversation's messages are cleared during render, before they can show.
  const [messagesFor, setMessagesFor] = useState(currentId);
  // The guest thread: completed exchanges only, kept in memory in this tab.
  const [guestThread, setGuestThread] = useState([]);
  // Which guest thread is current. "New chat" discards the thread by moving
  // to a new id, so a reply for the old one is dropped when it arrives.
  const [guestId, setGuestId] = useState(0);
  if (messagesFor !== currentId) {
    setMessagesFor(currentId);
    setMessages([]);
  }

  // Read inside async callbacks, where state from the closure may be stale.
  const currentIdRef = useRef(currentId);
  const guestIdRef = useRef(guestId);
  const isSendingRef = useRef(false);
  const fetchSeqRef = useRef(0);
  const pendingSeqRef = useRef(0);

  const showError = useCallback((message) => setError(message), []);
  const dismissError = useCallback(() => setError(null), []);

  const fetchConversations = useCallback(async () => {
    try {
      const response = await axios.get("/api/conversations");
      setConversations(response.data);
    } catch (err) {
      console.error("Error fetching conversations:", err);
      showError(getErrorMessage(err, LOAD_CONVERSATIONS_FAILED));
    }
  }, [showError]);

  /**
   * Loads the stored messages of `id`. The result is applied only if `id` is
   * still the open conversation and no newer fetch has started, so a late
   * response never overwrites the view. Resolves to whether it succeeded.
   */
  const fetchMessages = useCallback(
    async (id, { silent = false } = {}) => {
      const seq = ++fetchSeqRef.current;
      const isLatest = () =>
        seq === fetchSeqRef.current && currentIdRef.current === id;

      try {
        const response = await axios.get(`/api/conversations/${id}`);
        if (isLatest()) setMessages(response.data.messages);
        return true;
      } catch (err) {
        console.error("Error fetching messages:", err);
        if (!silent && isLatest()) {
          showError(getErrorMessage(err, LOAD_MESSAGES_FAILED));
        }
        return false;
      }
    },
    [showError]
  );

  useEffect(() => {
    // State is only set after the request resolves, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isSignedIn) fetchConversations();
  }, [isSignedIn, fetchConversations]);

  useEffect(() => {
    currentIdRef.current = currentId;
    // State is only set after the request resolves, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (currentId && isSignedIn) fetchMessages(currentId);
  }, [currentId, isSignedIn, fetchMessages]);

  /**
   * Guest send: the reply comes from POST /api/chat with the thread's recent
   * turns as context, and nothing is stored. The exchange is appended only if
   * its thread is still the current one.
   */
  const handleGuestSend = async (content) => {
    if (isSendingRef.current) {
      return { ok: false, error: "A message is already being sent" };
    }
    isSendingRef.current = true;
    setError(null);

    const threadId = guestIdRef.current;
    const isCurrentThread = () => guestIdRef.current === threadId;
    const tempId = `pending-${++pendingSeqRef.current}`;
    const optimistic = {
      _id: tempId,
      conversationId: guestTarget(threadId),
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      pending: true,
    };
    setPendingMessage(optimistic);

    try {
      const { data: reply } = await axios.post("/api/chat", {
        history: selectGuestHistory(guestThread),
        content,
      });

      if (isCurrentThread()) {
        setGuestThread((prev) => [
          ...prev,
          { ...optimistic, _id: `guest-${tempId}-user`, pending: false },
          {
            _id: `guest-${tempId}-model`,
            conversationId: optimistic.conversationId,
            role: "model",
            content: reply.content,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
      return { ok: true };
    } catch (err) {
      console.error("Error sending guest message:", err);
      const message = getErrorMessage(err, SEND_FAILED);
      // A failure for a discarded thread has nothing left to restore.
      if (isCurrentThread()) {
        setRestoredDraft({ content });
        showError(message);
      }
      return { ok: false, error: message };
    } finally {
      setPendingMessage((prev) => (prev?._id === tempId ? null : prev));
      isSendingRef.current = false;
    }
  };

  /** "New chat": for guests, discards the guest thread (the link alone does nothing on /). */
  const startNewChat = useCallback(() => {
    if (isSignedIn) return;
    guestIdRef.current += 1;
    setGuestId(guestIdRef.current);
    setGuestThread([]);
  }, [isSignedIn]);

  const handleSendMessage = async (content) => {
    if (!isSignedIn) return handleGuestSend(content);

    if (isSendingRef.current) {
      return { ok: false, error: "A message is already being sent" };
    }
    isSendingRef.current = true;
    setError(null);

    const tempId = `pending-${++pendingSeqRef.current}`;
    let convId = currentIdRef.current;
    const optimistic = {
      _id: tempId,
      conversationId: convId ?? NEW_CONVERSATION,
      role: "user",
      content,
      createdAt: new Date().toISOString(),
      pending: true,
    };
    setPendingMessage(optimistic);

    try {
      if (!convId) {
        const title = content.trim().slice(0, 30);
        const { data: created } = await axios.post("/api/conversations", {
          title,
        });
        convId = created._id;
        setConversations((prev) => [created, ...prev]);
        setPendingMessage((prev) =>
          prev?._id === tempId ? { ...prev, conversationId: convId } : prev
        );
        // Only navigate if the user is still on the home page.
        if (currentIdRef.current === null) {
          router.push(`/conversation/${convId}`);
        }
      }

      const { data: reply } = await axios.post("/api/messages", {
        conversationId: convId,
        content,
      });

      if (currentIdRef.current === convId) {
        const synced = await fetchMessages(convId, { silent: true });
        // The exchange is stored even if the refetch failed: show it anyway.
        if (!synced && currentIdRef.current === convId) {
          setMessages((prev) => [
            ...prev,
            { ...optimistic, conversationId: convId, pending: false },
            reply,
          ]);
        }
      }

      return { ok: true };
    } catch (err) {
      console.error("Error sending message:", err);
      const message = getErrorMessage(err, SEND_FAILED);
      setRestoredDraft({ content });
      showError(message);
      return { ok: false, error: message };
    } finally {
      setPendingMessage((prev) => (prev?._id === tempId ? null : prev));
      isSendingRef.current = false;
    }
  };

  const handleEditConversation = async (id, newTitle) => {
    setError(null);
    try {
      const { data: updated } = await axios.put(`/api/conversations/${id}`, {
        title: newTitle,
      });

      // Show the stored (trimmed) title in the list right away, then re-render
      // the server components so an open conversation's header shows it too.
      setConversations((prev) =>
        prev.map((c) =>
          c._id === id ? { ...c, title: updated?.title ?? newTitle.trim() } : c
        )
      );
      router.refresh();
      fetchConversations();
      return { ok: true };
    } catch (err) {
      console.error("Error updating title:", err);
      const message = getErrorMessage(err, RENAME_FAILED);
      showError(message);
      return { ok: false, error: message };
    }
  };

  const handleDeleteConversation = async (id) => {
    setError(null);
    try {
      await axios.delete(`/api/conversations/${id}`);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (currentIdRef.current === id) setMessages([]);
      return { ok: true };
    } catch (err) {
      console.error("Error deleting conversation:", err);
      const message = getErrorMessage(err, DELETE_FAILED);
      showError(message);
      return { ok: false, error: message };
    }
  };

  // Signed out on the home page, the view is the guest thread.
  const viewingGuest = !isSignedIn && currentId === null;
  const viewMessages = viewingGuest ? guestThread : messages;

  // The pending message belongs to one conversation (or guest thread) and
  // only shows there.
  const isLoading = viewingGuest
    ? pendingMessage?.conversationId === guestTarget(guestId)
    : currentId !== null && pendingMessage?.conversationId === currentId;

  const value = {
    messages: isLoading ? [...viewMessages, pendingMessage] : viewMessages,
    isLoading,
    isSending: pendingMessage !== null,
    conversations,
    error,
    showError,
    dismissError,
    startNewChat,
    restoredDraft,
    onSend: (content) => handleSendMessage(content),
    onEdit: (id, title) => handleEditConversation(id, title),
    onDelete: (id) => handleDeleteConversation(id),
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export default ChatProvider;
