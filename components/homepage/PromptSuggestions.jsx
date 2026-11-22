"use client";

import { Zap } from "lucide-react";
import { suggestionPrompts } from "@/data/prompts";
import { ChatContext } from "@/contexts";
import { useContext } from "react";

const PromptSuggestions = () => {
  const { onSend, isSending } = useContext(ChatContext);

  return (
    <div className="grid w-full gap-2 sm:grid-cols-3">
      {suggestionPrompts.map((prompt, index) => (
        <button
          key={index}
          onClick={() => onSend(prompt)}
          disabled={isSending}
          className="flex items-start gap-2.5 rounded-2xl border border-border bg-surface p-3.5 text-left text-sm text-fg transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-surface"
        >
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{prompt}</span>
        </button>
      ))}
    </div>
  );
};

export default PromptSuggestions;
