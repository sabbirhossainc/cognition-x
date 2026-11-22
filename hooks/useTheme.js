"use client";

import { useCallback } from "react";
import { useHtmlAttribute } from "./htmlAttributeStore";

/** The active theme ("light" | "dark") and a setter that remembers the choice. */
export function useTheme() {
  const [theme, setAttribute] = useHtmlAttribute("data-theme", "theme", "light");
  const setTheme = useCallback((next) => setAttribute(next), [setAttribute]);
  const toggleTheme = useCallback(
    () => setAttribute(theme === "dark" ? "light" : "dark"),
    [theme, setAttribute]
  );

  return { theme: theme === "dark" ? "dark" : "light", setTheme, toggleTheme };
}
