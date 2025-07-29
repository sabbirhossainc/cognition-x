import { MessageCircle } from "lucide-react";
import Conversations from "./Conversations";
import Footer from "./Footer";
import Header from "./Header";
import Link from "next/link";

const Sidebar = () => {
  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col">
      <Header />

      <nav className="flex-1 p-4 space-y-2  overflow-y-auto">
        <div className="space-y-1">
          <Link
            href="/"
            className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-sm">Create Chat</span>
          </Link>
        </div>

        <Conversations />
      </nav>

      <Footer />
    </div>
  );
};

export default Sidebar;
