"use client";

import { Check, Copy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const RESET_MS = 2000;

const LABELS = {
  idle: null, // uses the `label` prop
  copied: "Copied",
  failed: "Copy failed",
};

/**
 * Copies `text` to the clipboard and shows "Copied" or "Copy failed" for two
 * seconds. Failures stay local to the button: no error notice is raised.
 * With `showLabel`, the state is also written next to the icon.
 */
const CopyButton = ({ text, label = "Copy", showLabel = false, className = "" }) => {
  const [state, setState] = useState("idle");
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const settle = (next) => {
    clearTimeout(timerRef.current);
    setState(next);
    timerRef.current = setTimeout(() => setState("idle"), RESET_MS);
  };

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      settle("copied");
    } catch {
      settle("failed");
    }
  };

  const current = LABELS[state] ?? label;
  const Icon = state === "copied" ? Check : state === "failed" ? X : Copy;

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={current}
      title={current}
      // `relative` contains the sr-only status below; without it that
      // absolutely positioned span escapes to the page and stretches it.
      className={`relative inline-flex h-7 items-center gap-1.5 rounded-md px-1.5 text-xs text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-accent ${
        state === "failed" ? "text-danger hover:text-danger" : ""
      } ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {showLabel && <span aria-hidden="true">{current}</span>}
      <span className="sr-only" aria-live="polite">
        {state === "idle" ? "" : current}
      </span>
    </button>
  );
};

export default CopyButton;
