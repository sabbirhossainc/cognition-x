"use client";

import { useContext, useEffect, useState } from "react";
import { ChatContext } from "@/contexts";
import { authClient } from "@/lib/auth-client";

export const SIGN_IN_FAILED = "Sign-in didn't complete. Please try again.";
const SIGN_OUT_FAILED = "Couldn't sign out. Please try again.";

/**
 * Google sign-in and sign-out for buttons. `pending` is true from the click
 * until the page navigates away (or the attempt fails), so a button can be
 * disabled meanwhile. Failures show in the app's error notice.
 */
export function useAuthActions() {
  const { showError } = useContext(ChatContext);
  const [pending, setPending] = useState(false);

  // Coming back with the browser's Back button may restore this page from the
  // back/forward cache with the button still disabled.
  useEffect(() => {
    const onPageShow = (e) => {
      if (e.persisted) setPending(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const signInWithGoogle = async () => {
    if (pending) return;
    setPending(true);
    // Return to this page either way; a failure comes back with ?error=...,
    // which SignInErrorReporter turns into a message.
    const here = window.location.pathname;
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: here,
        errorCallbackURL: here,
      });
      if (error) throw error;
      // On success the client is already redirecting the browser to Google.
    } catch (err) {
      console.error("Error starting Google sign-in:", err);
      showError(SIGN_IN_FAILED);
      setPending(false);
    }
  };

  const signOut = async () => {
    if (pending) return;
    setPending(true);
    try {
      const { error } = await authClient.signOut();
      if (error) throw error;
      // A full load on purpose (not router.push): it resets all client state
      // and re-renders the server layout signed out.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch (err) {
      console.error("Error signing out:", err);
      showError(SIGN_OUT_FAILED);
      setPending(false);
    }
  };

  return { signInWithGoogle, signOut, pending };
}
