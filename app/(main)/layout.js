import InputArea from "@/components/common/InputArea";
import Sidebar from "@/components/common/Sidebar";

export default async function Layout({ children }) {
  return (
    <div className="flex h-screen mx-auto bg-white max-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col bg-white">
        {children}
        <InputArea />
      </div>
    </div>
  );
}
