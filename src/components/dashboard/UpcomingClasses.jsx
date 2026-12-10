import { FaArrowRight, FaBookOpen, FaChevronRight } from "react-icons/fa";
import { CalendarClock, Laptop, Laptop2 } from "lucide-react";

export default function UpcomingClasses() {
  return (
    <>
      <div className="bg-white w-110 h-60 ml-6 mt-5 flex flex-col rounded-[22px] border border-[#dce5ff] bg-white p-5 shadow-[0_4px_14px_rgba(31,60,120,0.09)] transition duration-300 hover:shadow-lg">
        {/* Learning Procress */}
        <div className="flex flex-row justify-between">
          <div className="flex flex-row ml-3 mt-1 items-center">
            <CalendarClock size={17} className="mt-1" />
            <h1 className="text-[#082050] font-bold text-sm p-1 ml-1">
              Upcoming Classes
            </h1>
          </div>
          <div className="flex flex-row bg-gray-200 rounded-4xl p-1.5 mr-2 h-6 items-center mt-1">
            <p className="text-[#1D4ED8] font-bold text-[10px] mr-1.5">
              View All
            </p>
            <FaArrowRight size={10} className="text-[#1D4ED8]" />
          </div>
        </div>

        <div className="flex items-center mt-3">
          <div className="bg-gray-200 rounded-md h-9 w-12 flex flex-row items-center justify-center ml-3 shrink-0">
            <FaBookOpen size={20} className="text-[#1D4ED8]" />
          </div>
          <div className="ml-3">
            <h1 className="font-bold text-sm">Mathematics</h1>
            <p className="text-[10px]">Today .08:00 AM-10:00 AM</p>
          </div>
          <FaChevronRight size={8} className="ml-auto mr-2" />
        </div>

        {/* Upcoming Classes */}
        <div className="flex items-center ml-3 mt-3">
          <div className="bg-gray-200 rounded-md h-9 w-12 flex flex-row items-center justify-center shrink-0">
            <Laptop2 size={23} className="text-[#1D4ED8]" />
          </div>
          <div className="ml-3">
            <h1 className="font-bold text-sm">Pysics</h1>
            <p className="text-[10px]">Today .10:00 AM-12:00 AM</p>
          </div>
          <FaChevronRight size={8} className="ml-auto mr-2" />
        </div>

        <div className="flex items-center mb-4 mt-3">
          <div className="bg-gray-200 rounded-md h-9 w-12 flex flex-row items-center justify-center ml-3 shrink-0">
            <Laptop size={24} className="text-[#1D4ED8]" />
          </div>
          <div className="ml-3">
            <h1 className="font-bold text-sm">Computer Science</h1>
            <p className="text-[10px]">Today .01:00 AM-03:00 AM</p>
          </div>
          <FaChevronRight size={8} className="ml-auto mr-2" />
        </div>
      </div>
    </>
  );
}
