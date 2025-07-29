import { Zap } from "lucide-react";
import { prompts } from "@/data/prompts";

const PromptSuggestions = () => {
  return (
    <div className="space-y-3 w-full max-w-2xl">
      {prompts.map((prompt, index) => (
        <button
          className="w-full flex items-center space-x-3 p-4 border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer text-left"
          key={index}
        >
          <Zap className="w-5 h-5 text-yellow-500 flex-shrink-0" />
          <span className="text-gray-700">{prompt}</span>
        </button>
      ))}
    </div>
  );
};

export default PromptSuggestions;
