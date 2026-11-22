"use client";

import GoogleSignInButton from "./GoogleSignInButton";

/**
 * Takes the conversation list's place in the sidebar while signed out. In the
 * collapsed desktop rail only the icon button shows.
 */
const SignInCard = () => (
  <>
    <div className="px-2 pt-3 md:sidebar-collapsed:hidden">
      <div className="rounded-xl border border-border bg-surface p-3">
        <h2 className="text-sm font-medium text-fg">
          Sign in to save your chats
        </h2>
        <p className="mt-1 text-xs leading-5 text-fg-muted">
          Your conversations are kept and private to your Google account.
        </p>
        <GoogleSignInButton className="mt-3 w-full" />
      </div>
    </div>
    <div className="hidden justify-center px-2 pt-1 md:sidebar-collapsed:flex">
      <GoogleSignInButton variant="icon" />
    </div>
  </>
);

export default SignInCard;
