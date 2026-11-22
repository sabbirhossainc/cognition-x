"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Inline title editor. Enter or leaving the field saves, Escape cancels.
 * Saving an unchanged (trimmed) title makes no request. `onSave(title)` must
 * resolve once the request has finished; `onDone()` then ends editing.
 */
const RenameInput = ({ initialTitle, onSave, onDone, className = "" }) => {
  const inputRef = useRef(null);
  const settledRef = useRef(false);
  const [value, setValue] = useState(initialTitle);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const commit = async () => {
    if (settledRef.current) return;
    settledRef.current = true;
    if (value.trim() !== initialTitle.trim()) {
      setSaving(true);
      await onSave(value);
    }
    onDone();
  };

  const cancel = () => {
    // Guards the blur that follows Escape from saving.
    settledRef.current = true;
    onDone();
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      readOnly={saving}
      aria-label="Conversation title"
      onChange={(e) => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
      }}
      className={`min-w-0 rounded-lg border border-accent/60 bg-surface px-2.5 text-sm text-fg outline-none ring-2 ring-accent/20 ${
        saving ? "opacity-60" : ""
      } ${className}`}
    />
  );
};

export default RenameInput;
