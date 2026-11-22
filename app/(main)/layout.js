import { Suspense } from "react";
import GuestNotice from "@/components/auth/GuestNotice";
import SignInErrorReporter from "@/components/auth/SignInErrorReporter";
import ErrorNotice from "@/components/common/ErrorNotice";
import InputArea from "@/components/common/InputArea";
import Sidebar from "@/components/common/Sidebar";
import ShellProvider from "@/providers/ShellProvider";

export default async function Layout({ children }) {
  return (
    <ShellProvider>
      {/* relative + overflow-hidden: nothing inside can make the page itself
          scroll; only the message list and the sidebar list scroll. */}
      <div className="relative flex h-dvh overflow-hidden bg-surface text-fg">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col">
          {children}
          <ErrorNotice />
          <GuestNotice />
          <InputArea />
        </main>
      </div>
      {/* Reads the query string, so it needs its own Suspense boundary. */}
      <Suspense fallback={null}>
        <SignInErrorReporter />
      </Suspense>
    </ShellProvider>
  );
}
