"use client";

import { ChatContext } from "@/contexts";
import { useContext, useEffect, useRef } from "react";

export default function AutoScrollContainer({ children }) {
  const containerRef = useRef(null);
  const { messages, isLoading } = useContext(ChatContext);

  useEffect(() => {
    if (containerRef.current) {
      const { scrollHeight, clientHeight } = containerRef.current;
      const nearBottom = clientHeight + scrollHeight;

      requestAnimationFrame(() => {
        containerRef.current.scrollTo({
          top: nearBottom,
          behavior: "smooth",
        });
      });
    }
  }, [children, messages.length, isLoading]);

  return (
    <div
      ref={containerRef}
      className="flex-1 flex flex-col p-8 overflow-y-auto space-y-6 max-h-[calc(100vh-120px)]"
    >
      {children}
    </div>
  );
}
