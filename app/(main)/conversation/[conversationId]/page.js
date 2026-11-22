import { notFound } from "next/navigation";
import { getConversation } from "@/lib/data/conversations";
import { getCurrentUser } from "@/lib/session";
import SignInPrompt from "@/components/auth/SignInPrompt";
import AutoScrollContainer from "@/components/chat/AutoScrollContainer";
import ChatContent from "@/components/chat/ChatContent";
import ChatHeader from "@/components/chat/ChatHeader";

// Always render per request so a renamed title is never served from a cached render.
export const dynamic = "force-dynamic";

// Conversations are private: titled for the browser tab, never indexed.
// Signed out, nothing is looked up, so the title can't leak and every id
// (existing, unknown or malformed) gets the same response.
export async function generateMetadata({ params }) {
  const robots = { index: false, follow: false };
  const user = await getCurrentUser();
  if (!user) return { title: "Sign in", robots };

  const { conversationId } = await params;
  const conversation = await getConversation(conversationId, user.id);
  return {
    title: conversation?.title ?? "Conversation not found",
    robots,
  };
}

const ChatPage = async ({ params }) => {
  const user = await getCurrentUser();
  if (!user) return <SignInPrompt />;

  const { conversationId } = await params;
  // Another user's conversation is "not found" too.
  const conversation = await getConversation(conversationId, user.id);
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
