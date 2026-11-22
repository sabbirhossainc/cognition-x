"use client";

import { ChatContext } from "@/contexts";
import { COUNTER_THRESHOLD, MAX_CONTENT_LENGTH } from "@/lib/limits";
import { ArrowUp } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";

// Signed out, a conversation route shows a sign-in prompt, so there is
// nothing to send to there.
const InputArea = () => {
  const { user } = useCurrentUser();
  const { conversationId } = useParams();
  if (!user && conversationId) return null;
  return <Composer />;
};

const Composer = () => {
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
  const showCounter = message.length >= COUNTER_THRESHOLD;

  // Grow with the content; past max-h-52 the textarea scrolls instead.
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [message]);

  const handleSendMessage = () => {
    if (!canSend) return;
    onSend(message);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="shrink-0 px-4 pb-2 pt-2">
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex items-end gap-2 rounded-3xl border border-border bg-surface-raised py-2 pl-4 pr-2 shadow-sm transition-colors focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/20">
          <textarea
            ref={textareaRef}
            rows={1}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message CognitionX"
            aria-label="Message"
            className="max-h-52 min-h-9 flex-1 resize-none overflow-y-auto bg-transparent py-1.5 text-[15px] leading-6 text-fg outline-none placeholder:text-fg-muted"
          />
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fg text-surface transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:opacity-30"
          >
            <ArrowUp className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex min-h-5 items-center gap-2 px-3 pt-1 text-xs text-fg-muted">
          <p className="min-w-0 flex-1 truncate text-center">
            CognitionX can make mistakes. Check important info.
          </p>
          {showCounter && (
            <span
              className={`shrink-0 ${isTooLong ? "font-semibold text-danger" : ""}`}
              aria-live="polite"
            >
              {message.length}/{MAX_CONTENT_LENGTH}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default InputArea;
