"use client";

import { usePathname } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAuthActions } from "@/hooks/useAuthActions";

/** Above the prompt bar on the home page while signed out: guest chats aren't saved. */
const GuestNotice = () => {
  const { user } = useCurrentUser();
  const pathname = usePathname();
  const { signInWithGoogle, pending } = useAuthActions();
  if (user || pathname !== "/") return null;

  return (
    <div className="shrink-0 px-4 pt-2">
      <p className="mx-auto w-full max-w-3xl text-center text-xs text-fg-muted">
        Chats aren&apos;t saved while you&apos;re signed out.{" "}
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={pending}
          className="font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
        >
          Sign in with Google
        </button>{" "}
        to start saving them.
      </p>
    </div>
  );
};

export default GuestNotice;
