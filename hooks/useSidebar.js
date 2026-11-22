"use client";

import { useCallback } from "react";
import { useHtmlAttribute } from "./htmlAttributeStore";

/**
 * Desktop sidebar collapse (md and up), remembered across visits. The mobile
 * drawer is separate state in ShellProvider and is never persisted.
 */
export function useSidebar() {
  const [state, setAttribute] = useHtmlAttribute(
    "data-sidebar",
    "sidebar",
    "expanded"
  );
  const collapsed = state === "collapsed";

  const toggle = useCallback(
    () =>
      setAttribute(collapsed ? "expanded" : "collapsed", {
        removeWhen: "expanded",
      }),
    [collapsed, setAttribute]
  );

  return { collapsed, toggle };
}
