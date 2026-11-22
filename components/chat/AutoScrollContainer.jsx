"use client";

import { ChatContext } from "@/contexts";
import { useContext, useEffect, useRef } from "react";

/**
 * The scrolling message list. It fades its top or bottom edge while there is
 * more content beyond it (CSS `.fade-edges`, driven by data attributes set
 * here without re-rendering), and scrolls to the newest message when messages
 * are added or a reply is pending.
 */
export default function AutoScrollContainer({ children }) {
  const containerRef = useRef(null);
  const contentRef = useRef(null);
  const prevCountRef = useRef(0);
  const { messages, isLoading } = useContext(ChatContext);

  // Edge fades: recompute on scroll and whenever either box changes size.
  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollTop, scrollHeight, clientHeight } = container;
      container.toggleAttribute("data-fade-top", scrollTop > 1);
      container.toggleAttribute(
        "data-fade-bottom",
        scrollTop + clientHeight < scrollHeight - 1
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    container.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(container);
    observer.observe(content);
    schedule();

    return () => {
      container.removeEventListener("scroll", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // Follow new content. The first batch of a conversation (from zero
  // messages) jumps straight to the end; later additions scroll smoothly.
  const count = messages.length;
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const behavior = prevCountRef.current === 0 ? "auto" : "smooth";
    prevCountRef.current = count;
    if (count === 0 && !isLoading) return;

    requestAnimationFrame(() => {
      container.scrollTo({ top: container.scrollHeight, behavior });
    });
  }, [count, isLoading]);

  return (
    <div
      ref={containerRef}
      // `relative` makes this the containing block for any absolutely
      // positioned descendant, so it scrolls here instead of growing the page.
      className="fade-edges relative min-h-0 flex-1 overflow-y-auto"
    >
      <div
        ref={contentRef}
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6"
      >
        {children}
      </div>
    </div>
  );
}
