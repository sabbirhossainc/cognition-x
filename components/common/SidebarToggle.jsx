"use client";

import { Menu } from "lucide-react";
import { useContext } from "react";
import { ShellContext } from "@/contexts";

/** Opens the sidebar drawer on small screens; hidden from md up. */
const SidebarToggle = ({ className = "" }) => {
  const { mobileOpen, openMobile } = useContext(ShellContext);

  return (
    <button
      type="button"
      onClick={openMobile}
      aria-label="Open sidebar"
      aria-expanded={mobileOpen}
      aria-controls="app-sidebar"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-accent md:hidden ${className}`}
    >
      <Menu className="h-5 w-5" aria-hidden="true" />
    </button>
  );
};

export default SidebarToggle;
