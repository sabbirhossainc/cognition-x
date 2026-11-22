"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

/** Switches between light and dark. CSS picks the icon, so it is right at first paint. */
const ThemeToggle = ({ className = "" }) => {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-accent ${className}`}
    >
      <Moon className="h-4.5 w-4.5 dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-4.5 w-4.5 dark:block" aria-hidden="true" />
    </button>
  );
};

export default ThemeToggle;
