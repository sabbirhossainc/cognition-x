"use client";

import { ChatContext } from "@/contexts";
import { CircleAlert, X } from "lucide-react";
import { useContext } from "react";

const ErrorNotice = () => {
  const { error, dismissError } = useContext(ChatContext);
  if (!error) return null;

  return (
    <div className="shrink-0 px-4 pt-2">
      <div
        role="alert"
        className="mx-auto flex w-full max-w-3xl items-start gap-3 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
      >
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="flex-1">{error}</p>
        <button
          type="button"
          onClick={dismissError}
          aria-label="Dismiss error"
          className="rounded-sm p-0.5 transition-colors hover:bg-danger/10"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default ErrorNotice;
