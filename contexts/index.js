import { createContext } from "react";

const ChatContext = createContext();

/** App frame UI state (mobile drawer); see providers/ShellProvider.js. */
const ShellContext = createContext({
  mobileOpen: false,
  openMobile: () => {},
  closeMobile: () => {},
});

/**
 * The signed-in user's display fields ({ name, email, image }) or null, read
 * on the server per request; see providers/AuthProvider.js.
 */
const AuthContext = createContext(null);

export { AuthContext, ChatContext, ShellContext };
