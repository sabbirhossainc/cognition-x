import { notFound } from "next/navigation";
import { getConversation } from "@/lib/data/conversations";
import AutoScrollContainer from "@/components/chat/AutoScrollContainer";
import ChatContent from "@/components/chat/ChatContent";
import ChatHeader from "@/components/chat/ChatHeader";

// Always render per request so a renamed title is never served from a cached render.
export const dynamic = "force-dynamic";

// Conversations are private: titled for the browser tab, never indexed.
export async function generateMetadata({ params }) {
  const { conversationId } = await params;
  const conversation = await getConversation(conversationId);

  return {
    title: conversation?.title ?? "Conversation not found",
    robots: { index: false, follow: false },
  };
}

const ChatPage = async ({ params }) => {
  const { conversationId } = await params;
  const conversation = await getConversation(conversationId);
  if (!conversation) notFound();

  return (
    <>
      <ChatHeader
        conversationId={conversationId}
        conversation={conversation}
      />
      <AutoScrollContainer>
        <ChatContent />
      </AutoScrollContainer>
    </>
  );
};

export default ChatPage;
