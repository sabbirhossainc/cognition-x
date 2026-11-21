"use client";

import { ChatContext } from "@/contexts";
import { AlertCircle, X } from "lucide-react";
import { useContext } from "react";

const ErrorNotice = () => {
  const { error, dismissError } = useContext(ChatContext);
  if (!error) return null;

  return (
    <div className="px-6 pt-4">
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <p className="flex-1">{error}</p>
        <button
          type="button"
          onClick={dismissError}
          aria-label="Dismiss error"
          className="p-0.5 rounded hover:bg-red-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ErrorNotice;
