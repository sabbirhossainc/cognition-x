"use client";

import axios from "axios";
import { ChatContext } from "@/contexts";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const ChatProvider = ({ children }) => {
  const router = useRouter();
  const { conversationId } = useParams();
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [isNewConversation, setIsNewConversation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (conversationId) {
      setIsNewConversation(false);
      fetchMessages(conversationId);
    } else {
      setMessages([]);
      setIsNewConversation(true);
    }
  }, [conversationId]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get("/api/conversations");
      setConversations(response.data);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const response = await axios.get(`/api/conversations/${conversationId}`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async (content) => {
    setIsLoading(true);
    try {
      let convId = conversationId;

      if (!convId && isNewConversation) {
        const title = content.length > 30 ? content.substring(0, 30) : content;
        const response = await axios.post("/api/conversations", { title });
        convId = response.data._id;
        setConversations([response.data, ...conversations]);
        setIsNewConversation(false);
        router.push(`/conversation/${convId}`);
      }

      if (convId) {
        await axios.post("/api/messages", {
          conversationId: convId,
          content,
          role: "user",
        });

        await fetchMessages(convId);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditConversation = async (id, newTitle) => {
    if (!newTitle && !id) return;

    try {
      await axios.put(`/api/conversations/${id}`, {
        title: newTitle,
      });

      // Re-render the server components so the page header shows the new title.
      router.refresh();

      fetchConversations();
    } catch (error) {
      console.error("Error updating title:", error);
    }
  };

  const handleDeleteConversation = async (id) => {
    try {
      await axios.delete(`/api/conversations/${id}`);
      setMessages([]);
      fetchConversations();
    } catch (error) {
      console.error("Error deleting conversation:", error);
    }
  };

  const value = {
    messages,
    isLoading,
    conversations,
    onSend: (arg) => handleSendMessage(arg),
    onEdit: (...arg) => handleEditConversation(...arg),
    onDelete: (arg) => handleDeleteConversation(arg),
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export default ChatProvider;

// const handleMessage = async (text,newConvId) => {
//   // Send the message to the server
//   const data = await sendMessage({
//     conversationId: newConvId ?? selectedConversation.id,
//     userInput: text,
//   });
//   console.log("🚀 ~ handleSendMessage ~ data:", data)

//   setMessages([...messages, ...data.messages]);
// };
