"use client";

import { ChatContext } from "@/contexts";
import { MAX_CONTENT_LENGTH } from "@/lib/limits";
import { ArrowRight, Sparkles } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";

const InputArea = () => {
  const textareaRef = useRef(null);

  const { onSend, isSending, restoredDraft } = useContext(ChatContext);
  const [message, setMessage] = useState("");

  // A failed send puts its text back, unless the user has typed something new.
  // Each failure is a new object, so every one is applied exactly once.
  const [appliedDraft, setAppliedDraft] = useState(null);
  if (restoredDraft !== appliedDraft) {
    setAppliedDraft(restoredDraft);
    if (restoredDraft) {
      setMessage((current) => (current === "" ? restoredDraft.content : current));
    }
  }

  const isTooLong = message.length > MAX_CONTENT_LENGTH;
  const canSend = message.trim().length > 0 && !isTooLong && !isSending;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSendMessage = () => {
    if (!canSend) return;
    onSend(message);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="p-6 border-t border-gray-200">
      <div className="relative">
        <textarea
          ref={textareaRef}
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me Anything"
          className="w-full p-4 pr-10 border border-gray-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
        </div>
      </div>
      <div className="flex items-end justify-end mt-1">
        <div className="flex items-center space-x-4">
          <span
            className={`text-sm ${
              isTooLong ? "text-red-600 font-semibold" : "text-gray-500"
            }`}
          >
            {message.length}/{MAX_CONTENT_LENGTH}
          </span>
          <button
            onClick={handleSendMessage}
            disabled={!canSend}
            className="bg-black hover:bg-gray-800 disabled:bg-gray-500 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors cursor-pointer"
          >
            <span className="text-sm">Send</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputArea;
