import { FaBookOpen, FaArrowRight, FaReact } from "react-icons/fa";
import { Laptop, Presentation, LibraryBig } from "lucide-react";

export default function Library() {
  return (
    <>
      <div className="bg-white w-110 h-45 ml-5 mt-5 flex flex-col  rounded-[22px] border border-[#dce5ff] bg-white p-5 shadow-[0_4px_14px_rgba(31,60,120,0.09)] transition duration-300 hover:shadow-lg">
        <div className="flex flex-row justify-between mb-2">
          <div className="flex flex-row">
            <LibraryBig size={16} className="ml-4 mr-1 mt-1" />
            <h1 className="text-[#082050] font-bold text-sm">Library</h1>
          </div>
          <div className="flex flex-row">
            <p className="text-blue-600 font-bold text-xs mr-2">View All</p>
            <FaArrowRight size={10} className="text-blue-600 mt-1 mr-3" />
          </div>
        </div>

        <div className="flex flex-row justify-around pb-2 mt-5">
          <div className="flex flex-col bg-gray-100 w-[68px] h-[82px] rounded-2xl justify-center items-center">
            <FaBookOpen size={20} className="text-blue-600" />
            <h1 className="font-bold text-[#082050] text-[11px]">Calculus</h1>
            <p className="text-[10px] text-[#082050]">PDF</p>
          </div>

          <div className="flex flex-col bg-gray-100 w-[68px] h-[82px] rounded-2xl justify-center items-center">
            <FaReact size={20} className="text-blue-600" />
            <h1 className="font-bold text-[#082050] text-[11px]">Physic</h1>
            <p className="text-[10px] text-[#082050]">PDF</p>
          </div>

          <div className="flex flex-col bg-gray-100 w-[68px] h-[82px] rounded-2xl justify-center items-center">
            <Laptop size={20} className="text-blue-600" />
            <h1 className="font-bold text-[#082050] text-[11px]">Computer</h1>
            <p className="text-[10px] text-[#082050]">Scince PDF</p>
          </div>

          <div className="flex flex-col bg-gray-100 w-[68px] h-[82px] rounded-2xl justify-center items-center">
            <Presentation size={20} className="text-blue-600" />
            <h1 className="font-bold text-[#082050] text-[11px]">
              Mathematics
            </h1>
            <p className="text-[10px] text-[#082050]">Slides</p>
          </div>
        </div>
      </div>
    </>
  );
}
