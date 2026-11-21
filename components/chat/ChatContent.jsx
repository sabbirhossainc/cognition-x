"use client";

import { ChatContext } from "@/contexts";
import { formatTime } from "@/utils";
import { useContext } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

const ChatContent = () => {
  const { messages, isLoading } = useContext(ChatContext);

  return (
    <>
      {messages?.map((msg) => (
        <div
          key={msg._id}
          className={`p-2 rounded max-w-6xl ${
            msg.role === "user" ? "self-end" : "self-start"
          }`}
        >
          {msg.role === "user" && (
            <HumanMessage
              text={msg.content}
              createdAt={msg.createdAt}
              pending={msg.pending}
            />
          )}
          {msg.role === "model" && (
            <AiResponse text={msg.content} createdAt={msg.createdAt} />
          )}
        </div>
      ))}
      {isLoading && (
        <div className="flex items-start space-x-3 mb-4">
          <AiAvatar />
          <div className="w-auto">
            <div className="bg-white border border-gray-200 text-gray-800 rounded-2xl px-4 py-3 max-w-3xl">
              <p className="animate-pulse">Thinking...</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatContent;

const HumanMessage = ({ text, createdAt, pending = false }) => {
  const time = formatTime(createdAt);

  // A pending message is shown faded until the server has stored it.
  return (
    <div
      className={`flex items-start space-x-3 transition-opacity ${
        pending ? "opacity-60" : ""
      }`}
    >
      <div className="flex-1">
        <div className="bg-gray-100 rounded-2xl px-4 py-3 max-w-3xl">
          <p className="text-gray-800">{text}</p>
        </div>
        <span className="text-right text-xs text-gray-500 mt-1 block">
          {time}
        </span>
      </div>
      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
        H
      </div>
    </div>
  );
};

const AiResponse = ({ text, createdAt }) => {
  const time = formatTime(createdAt);

  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || "");
      return !inline && match ? (
        <SyntaxHighlighter
          style={oneDark}
          language={match[1]}
          PreTag="div"
          {...props}
        >
          {String(children).replace(/\n$/, "")}
        </SyntaxHighlighter>
      ) : (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
  };

  return (
    <div className="flex items-start space-x-3">
      <AiAvatar />
      <div className="flex-1">
        <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 max-w-3xl">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
            {text}
          </ReactMarkdown>
        </div>
        <span className="text-xs text-gray-500 mt-1 block">{time}</span>
      </div>
    </div>
  );
};

const AiAvatar = () => {
  return (
    <div className="w-8 h-8 bg-linear-to-r/srgb from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
      AI
    </div>
  );
};
