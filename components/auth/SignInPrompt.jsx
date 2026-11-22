import { LockKeyhole } from "lucide-react";
import SidebarToggle from "@/components/common/SidebarToggle";
import GoogleSignInButton from "./GoogleSignInButton";

/**
 * Shown in place of a conversation while signed out. It says nothing about
 * whether the conversation exists, and signing in returns to the same URL.
 */
const SignInPrompt = () => (
  <>
    {/* Mobile only: the way to open the sidebar drawer. */}
    <div className="flex h-14 shrink-0 items-center px-2 md:hidden">
      <SidebarToggle />
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-4 py-8 text-center">
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-surface-muted text-fg-muted">
          <LockKeyhole className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold tracking-tight text-fg">
          Sign in to view this conversation
        </h1>
        <p className="mb-6 mt-2 text-sm text-fg-muted">
          Conversations are private to the Google account that created them.
        </p>
        <GoogleSignInButton />
      </div>
    </div>
  </>
);

export default SignInPrompt;
