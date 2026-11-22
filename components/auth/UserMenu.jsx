"use client";

import { LogOut } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useAuthActions } from "@/hooks/useAuthActions";
import UserBadge from "@/components/common/UserBadge";

const MENU_WIDTH = 224; // w-56
const GAP = 4;
const EDGE = 8;

/**
 * The signed-in user's badge as a button that opens an account menu with
 * "Sign out". Like ConversationMenu, the menu is a native `popover` (top layer;
 * outside click and Escape close it), opened above the button because the
 * badge sits at the bottom of the sidebar.
 */
const UserMenu = ({ user }) => {
  const menuId = useId();
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const { signOut, pending } = useAuthActions();
  const name = user.name?.trim() || "Account";

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const place = () => {
      const rect = buttonRef.current.getBoundingClientRect();
      const left = Math.max(
        EDGE,
        Math.min(rect.left, window.innerWidth - MENU_WIDTH - EDGE)
      );
      menu.style.left = `${left}px`;
      menu.style.bottom = `${window.innerHeight - rect.top + GAP}px`;
    };

    const hide = () => menu.hidePopover();
    const onBeforeToggle = (e) => {
      if (e.newState === "open") place();
    };
    const onToggle = (e) => {
      const isOpen = e.newState === "open";
      setOpen(isOpen);
      if (isOpen) {
        menu.querySelector("button")?.focus();
        window.addEventListener("resize", hide);
      } else {
        window.removeEventListener("resize", hide);
      }
    };

    menu.addEventListener("beforetoggle", onBeforeToggle);
    menu.addEventListener("toggle", onToggle);
    return () => {
      menu.removeEventListener("beforetoggle", onBeforeToggle);
      menu.removeEventListener("toggle", onToggle);
      window.removeEventListener("resize", hide);
    };
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={menuId}
        aria-label={name}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        className={`flex min-w-0 flex-1 rounded-lg text-left transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent md:sidebar-collapsed:flex-none ${
          open ? "bg-surface-muted" : ""
        }`}
      >
        <UserBadge user={user} />
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="fixed inset-auto m-0 w-56 rounded-xl border border-border bg-surface-raised p-1 text-fg shadow-lg"
      >
        <div className="px-2.5 pb-1.5 pt-2">
          <p className="truncate text-sm font-medium">{name}</p>
          {user.email && (
            <p className="truncate text-xs text-fg-muted">{user.email}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            menuRef.current?.hidePopover();
            signOut();
          }}
          disabled={pending}
          className="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </>
  );
};

export default UserMenu;
