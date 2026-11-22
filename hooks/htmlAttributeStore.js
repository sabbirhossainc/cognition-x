"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * React state backed by a data-* attribute on <html>, persisted in
 * localStorage. The inline script in app/layout.js sets the attribute before
 * first paint, so CSS is already correct; React hydrates with
 * `serverValue` and then re-renders with the real attribute, which avoids a
 * hydration mismatch. Storage failures are ignored: the attribute still
 * changes for the current visit.
 */
export function useHtmlAttribute(attribute, storageKey, serverValue) {
  const subscribe = useCallback(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: [attribute],
      });
      return () => observer.disconnect();
    },
    [attribute]
  );

  const value = useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute(attribute) ?? serverValue,
    () => serverValue
  );

  const setValue = useCallback(
    (next, { removeWhen } = {}) => {
      const root = document.documentElement;
      if (next === removeWhen) root.removeAttribute(attribute);
      else root.setAttribute(attribute, next);
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // Storage blocked or full: keep the change for this visit only.
      }
    },
    [attribute, storageKey]
  );

  return [value, setValue];
}
