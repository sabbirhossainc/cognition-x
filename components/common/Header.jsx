"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useContext } from "react";
import { ShellContext } from "@/contexts";
import { useSidebar } from "@/hooks/useSidebar";
import LogoMark from "./LogoMark";

const iconButton =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-accent";

/** Sidebar header: logo and name, the desktop collapse toggle, and the mobile close button. */
const Header = () => {
  const { collapsed, toggle } = useSidebar();
  const { closeMobile } = useContext(ShellContext);
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <div className="flex h-14 shrink-0 items-center gap-2 px-3 md:sidebar-collapsed:justify-center md:sidebar-collapsed:px-0">
      <Link
        href="/"
        onClick={closeMobile}
        className="flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-accent md:sidebar-collapsed:hidden"
      >
        <LogoMark size={28} />
        <span className="truncate text-[15px] font-semibold tracking-tight text-fg">
          CognitionX
        </span>
      </Link>
      <div className="flex-1 md:sidebar-collapsed:hidden" />

      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        title={label}
        aria-expanded={!collapsed}
        aria-controls="app-sidebar"
        className={`${iconButton} max-md:hidden`}
      >
        <PanelLeftClose
          className="h-4.5 w-4.5 md:sidebar-collapsed:hidden"
          aria-hidden="true"
        />
        <PanelLeftOpen
          className="hidden h-4.5 w-4.5 md:sidebar-collapsed:block"
          aria-hidden="true"
        />
      </button>

      <button
        type="button"
        onClick={closeMobile}
        aria-label="Close sidebar"
        className={`${iconButton} md:hidden`}
      >
        <X className="h-4.5 w-4.5" aria-hidden="true" />
      </button>
    </div>
  );
};

export default Header;
