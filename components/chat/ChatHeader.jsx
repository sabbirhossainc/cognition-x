import { Edit, Trash2 } from "lucide-react"

 
const ChatHeader = () => {
  return (
     <div className="px-8 py-4 border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <h1 className="text-lg font-semibold text-gray-800">Learning NLP vs LLM</h1>
          </div>
          <div className="relative">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors group" onclick="toggleDropdown()">
              <i data-lucide="more-horizontal" className="w-5 h-5 text-gray-500 group-hover:text-gray-700"></i>
            </button>
     
            <div  
              className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 hidden z-20">
              <button
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2">
                <Edit className="w-4 h-4" />
                <span>Rename conversation</span>
              </button>

              <hr className="my-1 opacity-10"/>
              <button
                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2">
                <Trash2 className="w-4 h-4" />
                <span>Delete conversation</span>
              </button>
            </div>
          </div>
        </div>
      </div>
  )
}

export default ChatHeader