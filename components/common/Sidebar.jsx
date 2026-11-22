"use client";

import Link from "next/link";
import { SquarePen } from "lucide-react";
import { useContext } from "react";
import { ChatContext, ShellContext } from "@/contexts";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import SignInCard from "@/components/auth/SignInCard";
import UserMenu from "@/components/auth/UserMenu";
import Conversations from "./Conversations";
import Header from "./Header";
import ThemeToggle from "./ThemeToggle";
import UserBadge from "./UserBadge";

/**
 * Desktop (md+): a static column that collapses to an icon rail (see
 * useSidebar; the width comes from the data-sidebar attribute via CSS).
 * Mobile: an off-canvas drawer opened from SidebarToggle, over a backdrop.
 */
const Sidebar = () => {
  const { mobileOpen, closeMobile } = useContext(ShellContext);
  const { startNewChat } = useContext(ChatContext);
  const { user } = useCurrentUser();

  return (
    <>
      <div
        aria-hidden="true"
        onClick={closeMobile}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity md:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        id="app-sidebar"
        aria-label="Sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface-raised transition-[transform,visibility] duration-200 md:static md:z-auto md:w-64 md:translate-x-0 md:visible md:transition-[width] md:sidebar-collapsed:w-14 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full max-md:invisible"
        }`}
      >
        <Header />

        <div className="px-2 pb-2">
          <Link
            href="/"
            onClick={() => {
              // Signed out, this also clears the guest thread; the link alone
              // does nothing when already on the home page.
              startNewChat();
              closeMobile();
            }}
            aria-label="New chat"
            title="New chat"
            className="flex h-9 items-center gap-2.5 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-fg transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent md:sidebar-collapsed:w-10 md:sidebar-collapsed:justify-center md:sidebar-collapsed:px-0"
          >
            <SquarePen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="md:sidebar-collapsed:hidden">New chat</span>
          </Link>
        </div>

        {user ? (
          <>
            <nav
              aria-label="Recent conversations"
              className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 md:sidebar-collapsed:hidden"
            >
              <Conversations />
            </nav>
            {/* Keeps the footer at the bottom while the list is hidden in the rail. */}
            <div className="hidden flex-1 md:sidebar-collapsed:block" />
          </>
        ) : (
          // Signed out there is no history: offer sign-in in its place.
          <div className="min-h-0 flex-1 overflow-y-auto pb-2">
            <SignInCard />
          </div>
        )}

        <div className="flex items-center gap-1 border-t border-border p-2 md:sidebar-collapsed:flex-col-reverse md:sidebar-collapsed:gap-2">
          {user ? <UserMenu user={user} /> : <UserBadge user={null} />}
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
