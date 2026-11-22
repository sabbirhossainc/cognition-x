import SidebarToggle from "@/components/common/SidebarToggle";
import HomeContent from "@/components/homepage/HomeContent";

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
      <HomeContent />
    </>
  );
};

export default HomePage;
