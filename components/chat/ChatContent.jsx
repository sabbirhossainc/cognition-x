"use client";

import { ChatContext } from "@/contexts";
import { formatTime } from "@/utils";
import { useContext } from "react";
import CopyButton from "@/components/common/CopyButton";
import LogoMark from "@/components/common/LogoMark";
import Markdown from "./Markdown";

const ChatContent = () => {
  const { messages, isLoading } = useContext(ChatContext);
  const lastReplyId = messages?.findLast((msg) => msg.role === "model")?._id;

  return (
    <>
      {messages?.map((msg) =>
        msg.role === "user" ? (
          <HumanMessage key={msg._id} message={msg} />
        ) : (
          <AiResponse
            key={msg._id}
            message={msg}
            alwaysShowActions={msg._id === lastReplyId}
          />
        )
      )}
      {isLoading && <ThinkingIndicator />}
    </>
  );
};

export default ChatContent;

/**
 * Copy button and time under a stored message. Shown on hover or focus, and
 * always on touch screens (no hover) or when `always` is set.
 */
const MessageActions = ({ text, createdAt, align = "start", always = false }) => (
  <div
    className={`mt-1 flex items-center gap-1 transition-opacity ${
      align === "end" ? "justify-end" : "justify-start"
    } ${
      always
        ? "opacity-100"
        : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"
    }`}
  >
    <CopyButton text={text} label="Copy message" />
    <span className="px-1 text-xs text-fg-muted">{formatTime(createdAt)}</span>
  </div>
);

const HumanMessage = ({ message }) => {
  const { content, createdAt, pending = false } = message;

  // A pending message is shown faded, without actions, until the server has stored it.
  return (
    <div className="group flex flex-col items-end">
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-3xl bg-surface-muted px-4 py-2.5 text-[15px] leading-7 text-fg transition-opacity ${
          pending ? "opacity-60" : ""
        }`}
      >
        {content}
      </div>
      {!pending && <MessageActions text={content} createdAt={createdAt} align="end" />}
    </div>
  );
};

const AiResponse = ({ message, alwaysShowActions }) => {
  const { content, createdAt } = message;

  return (
    <div className="group flex items-start gap-3">
      <LogoMark size={28} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="prose prose-neutral max-w-none text-[15px] leading-7 text-fg dark:prose-invert prose-headings:mb-3 prose-headings:mt-6 prose-headings:font-semibold prose-p:my-3 prose-a:text-accent prose-blockquote:font-normal prose-blockquote:text-fg-muted prose-code:before:content-none prose-code:after:content-none prose-li:my-1 prose-hr:my-6 [&_.contains-task-list]:list-none [&_.contains-task-list]:pl-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          <Markdown>{content}</Markdown>
        </div>
        <MessageActions text={content} createdAt={createdAt} always={alwaysShowActions} />
      </div>
    </div>
  );
};

const ThinkingIndicator = () => (
  <div className="flex items-center gap-3" role="status">
    <LogoMark size={28} />
    <span className="flex items-center gap-1.5 text-sm text-fg-muted">
      Thinking
      <span className="flex gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fg-muted [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fg-muted [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fg-muted" />
      </span>
    </span>
  </div>
);
