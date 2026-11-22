"use client";

import { useContext, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChatContext } from "@/contexts";
import { SIGN_IN_FAILED } from "@/hooks/useAuthActions";

/**
 * A failed or cancelled Google sign-in returns to the page it started from
 * with `?error=<code>` (and maybe `error_description`). Shows that as an
 * error notice and removes the params from the URL. Renders nothing.
 */
const SignInErrorReporter = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { showError } = useContext(ChatContext);

  useEffect(() => {
    if (!searchParams.has("error")) return;

    showError(SIGN_IN_FAILED);
    const rest = new URLSearchParams(searchParams);
    rest.delete("error");
    rest.delete("error_description");
    const query = rest.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [searchParams, pathname, router, showError]);

  return null;
};

export default SignInErrorReporter;
