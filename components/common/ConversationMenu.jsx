"use client";

import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

const MENU_WIDTH = 176; // w-44
const MENU_HEIGHT = 88; // two items + padding
const GAP = 4;
const EDGE = 8;

/**
 * "⋯" button with a Rename / Delete menu. The menu is a native `popover`
 * (top layer, so the sidebar's scroll area can't clip it; outside click and
 * Escape close it), positioned next to its button and flipped above it near
 * the bottom of the viewport. The button must not sit inside a link.
 */
const ConversationMenu = ({ onRename, onDelete, buttonClassName = "", onOpenChange }) => {
  const menuId = useId();
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    const place = () => {
      const rect = buttonRef.current.getBoundingClientRect();
      const left = Math.max(
        EDGE,
        Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - EDGE)
      );
      const below = rect.bottom + GAP;
      const top =
        below + MENU_HEIGHT > window.innerHeight - EDGE
          ? Math.max(EDGE, rect.top - GAP - MENU_HEIGHT)
          : below;
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    };

    const hide = () => menu.hidePopover();
    const onBeforeToggle = (e) => {
      if (e.newState === "open") place();
    };
    const onToggle = (e) => {
      const isOpen = e.newState === "open";
      setOpen(isOpen);
      onOpenChange?.(isOpen);
      if (isOpen) {
        menu.querySelector("button")?.focus();
        // The menu is fixed in place, so close it rather than let it drift.
        window.addEventListener("resize", hide);
        window.addEventListener("scroll", hide, true);
      } else {
        window.removeEventListener("resize", hide);
        window.removeEventListener("scroll", hide, true);
      }
    };

    menu.addEventListener("beforetoggle", onBeforeToggle);
    menu.addEventListener("toggle", onToggle);
    return () => {
      menu.removeEventListener("beforetoggle", onBeforeToggle);
      menu.removeEventListener("toggle", onToggle);
      window.removeEventListener("resize", hide);
      window.removeEventListener("scroll", hide, true);
    };
  }, [onOpenChange]);

  const handleRename = () => {
    menuRef.current?.hidePopover();
    onRename(buttonRef.current);
  };

  const handleDelete = () => {
    menuRef.current?.hidePopover();
    onDelete(buttonRef.current);
  };

  const item =
    "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent";

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        popoverTarget={menuId}
        aria-label="Conversation options"
        aria-expanded={open}
        aria-controls={menuId}
        title="Conversation options"
        className={`flex h-7 w-7 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-accent ${
          open ? "bg-surface-muted text-fg opacity-100" : ""
        } ${buttonClassName}`}
      >
        <Ellipsis className="h-4 w-4" aria-hidden="true" />
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="fixed inset-auto m-0 w-44 rounded-xl border border-border bg-surface-raised p-1 text-fg shadow-lg"
      >
        <button type="button" onClick={handleRename} className={`${item} hover:bg-surface-muted`}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Rename
        </button>
        <button
          type="button"
          onClick={handleDelete}
          className={`${item} text-danger hover:bg-danger-soft`}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </button>
      </div>
    </>
  );
};

export default ConversationMenu;
