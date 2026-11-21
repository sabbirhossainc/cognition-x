import ErrorNotice from "@/components/common/ErrorNotice";
import InputArea from "@/components/common/InputArea";
import Sidebar from "@/components/common/Sidebar";

export default async function Layout({ children }) {
  return (
    <div className="flex h-screen mx-auto bg-white max-h-screen">
      <div className="hidden md:block duration-500 transition-transform">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col bg-white">
        {children}
        <ErrorNotice />
        <InputArea />
      </div>
    </div>
  );
}
