import { FaArrowRight, FaBookOpen, FaChevronRight} from "react-icons/fa";
import {CalendarClock, Laptop, Laptop2} from "lucide-react"
export default function UpcomingClasses(){
    return(
        <>
        <div className=" bg-white w-102 ml-6 h-51 shadow-md rounded-xl flex flex-col justify-between ">
            {/* Learning Procress */}
           <div className="flex flex-row justify-between">
           <div className="flex flex-row ml-4 mt-1">
           <CalendarClock className="mt-1"/>
           <h1 className="text-[#082050] font-bold p-1 ml-1">Upcoming Classes</h1>
           </div>
            <div className="flex flex-row bg-gray-200 rounded-4xl p-2 mr-3 h-6 items-center mt-1">
            <p className="text-[#1D4ED8] font-bold mr-2">View All</p>
            <FaArrowRight size={12} className="text-[#1D4ED8] "/>
            </div>
           </div>

        <div className="flex items-center">
        <div className="bg-gray-200 rounded-md h-10 w-16 flex flex-row items-center justify-center ml-4">
            <FaBookOpen size={25} className="text-[#1D4ED8]"/>
           </div>
            <div className="ml-4">
            <h1 className="font-bold">Mathematics</h1>
            <p className="text-xs">Today .08:00 AM-10:00 AM</p>
            </div>
            <FaChevronRight size={8} className="ml-12"/>
        </div>

            {/* Upcoming Classes */}
           <div className="flex items-center ml-4">
           <div className="bg-gray-200 rounded-md h-10 w-16 flex flex-row items-center justify-center">
            <Laptop2 size={29} className="text-[#1D4ED8]"/>
           </div>
            <div className="ml-4">
            <h1 className="font-bold">Pysics</h1>
            <p className="text-xs">Today .10:00 AM-12:00 AM</p>
            </div>
            <FaChevronRight size={8} className="ml-12 "/>
           </div>

           <div className="flex items-center mb-4">
           <div className="bg-gray-200 rounded-md h-10 w-16 flex flex-row items-center justify-center ml-4">
            <Laptop size={32} className="text-[#1D4ED8]"/>          
           </div>
            <div className="ml-4">
            <h1 className="font-bold">Computer Science</h1>
            <p className="text-xs">Today .01:00 AM-03:00 AM</p>
            </div>
            <FaChevronRight size={8} className="ml-12 "/>
           </div>
        </div>
        </>
    )
}