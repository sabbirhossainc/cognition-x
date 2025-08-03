import { getConversationById } from "@/app/actions";
import ChatContent from "@/components/chat/ChatContent";
import ChatHeader from "@/components/chat/ChatHeader";

const ChatPage = async ({ params }) => {
  const conversation = await getConversationById(params.conversationId);
  
  return (
    <>
      <ChatHeader
        conversationId={params.conversationId}
        conversation={conversation}
      />
      <ChatContent />
    </>
  );
};

export default ChatPage;
