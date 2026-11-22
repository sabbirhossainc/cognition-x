"use client";

import { ShellContext } from "@/contexts";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

/** UI state for the app frame: whether the mobile sidebar drawer is open. */
const ShellProvider = ({ children }) => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Navigating (choosing a conversation, New chat) closes the drawer.
  const [drawerPath, setDrawerPath] = useState(pathname);
  if (drawerPath !== pathname) {
    setDrawerPath(pathname);
    setMobileOpen(false);
  }

  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const value = useMemo(
    () => ({ mobileOpen, openMobile, closeMobile }),
    [mobileOpen, openMobile, closeMobile]
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
};

export default ShellProvider;
