"use client";

import { Zap } from "lucide-react";
import { suggestionPrompts } from "@/data/prompts";
import { ChatContext } from "@/contexts";
import { useContext } from "react";

const PromptSuggestions = () => {
  const { onSend } = useContext(ChatContext);

  return (
    <div className="space-y-3 w-full max-w-2xl">
      {suggestionPrompts.map((prompt, index) => (
        <button
          key={index}
          onClick={() => onSend(prompt)}
          className="w-full flex items-center space-x-3 p-4 border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer text-left"
        >
          <Zap className="w-5 h-5 text-yellow-500 flex-shrink-0" />
          <span className="text-gray-700">{prompt}</span>
        </button>
      ))}
    </div>
  );
};

export default PromptSuggestions;
