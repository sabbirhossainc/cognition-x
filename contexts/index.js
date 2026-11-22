import { createContext } from "react";

const ChatContext = createContext();

/** App frame UI state (mobile drawer); see providers/ShellProvider.js. */
const ShellContext = createContext({
  mobileOpen: false,
  openMobile: () => {},
  closeMobile: () => {},
});

export { ChatContext, ShellContext };
