import Conversations from "./Conversations";
import Footer from "./Footer";
import Header from "./Header";

const Sidebar = () => {
  return (
    <div className="w-64 h-dvh bg-gray-900 text-white flex flex-col">
      <Header />
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        <Conversations />
      </nav>
      <Footer />
    </div>
  );
};

export default Sidebar;
