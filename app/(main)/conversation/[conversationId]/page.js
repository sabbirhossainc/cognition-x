import { notFound } from "next/navigation";
import { getConversationById } from "@/app/actions";
import AutoScrollContainer from "@/components/chat/AutoScrollContainer";
import ChatContent from "@/components/chat/ChatContent";
import ChatHeader from "@/components/chat/ChatHeader";

const ChatPage = async ({ params }) => {
  const conversation = await getConversationById(params.conversationId);
  if (!conversation) notFound();

  return (
    <>
      <ChatHeader
        conversationId={params.conversationId}
        conversation={conversation}
      />
      <AutoScrollContainer>
        <ChatContent />
      </AutoScrollContainer>
    </>
  );
};

export default ChatPage;
