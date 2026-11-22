"use client";

import { useContext } from "react";
import { ChatContext } from "@/contexts";
import AutoScrollContainer from "@/components/chat/AutoScrollContainer";
import ChatContent from "@/components/chat/ChatContent";
import LogoMark from "@/components/common/LogoMark";
import PromptSuggestions from "./PromptSuggestions";

/**
 * The home page body: the greeting and prompt suggestions, or, once a guest
 * has sent something, the guest thread in their place. (A signed-in send
 * opens the new conversation's page instead, so this stays the greeting.)
 */
const HomeContent = () => {
  const { messages } = useContext(ChatContext);

  if (messages.length > 0) {
    return (
      <AutoScrollContainer>
        <ChatContent />
      </AutoScrollContainer>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 py-8">
        <div className="mb-4 flex items-center gap-3">
          <LogoMark size={44} />
          <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
            Hi, I&apos;m CognitionX.
          </h1>
        </div>
        <p className="mb-8 max-w-md text-center text-fg-muted">
          How can I help you today?
        </p>

        <PromptSuggestions />
      </div>
    </div>
  );
};

export default HomeContent;
