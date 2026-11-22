import LogoMark from "@/components/common/LogoMark";
import SidebarToggle from "@/components/common/SidebarToggle";
import PromptSuggestions from "@/components/homepage/PromptSuggestions";

export const metadata = {
  alternates: { canonical: "/" },
};

const HomePage = () => {
  return (
    <>
      {/* Mobile only: the way to open the sidebar drawer. */}
      <div className="flex h-14 shrink-0 items-center px-2 md:hidden">
        <SidebarToggle />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col items-center justify-center px-4 py-8">
          <div className="mb-4 flex items-center gap-3">
            <LogoMark size={44} />
            <h1 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
              Hi, I&apos;m CognitionX.
            </h1>
          </div>
          <p className="mb-8 max-w-md text-center text-fg-muted">
            How can I help you today?
          </p>

          <PromptSuggestions />
        </div>
      </div>
    </>
  );
};

export default HomePage;
