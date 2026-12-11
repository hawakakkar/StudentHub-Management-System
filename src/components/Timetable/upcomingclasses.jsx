import { FaBolt, FaLaptopCode, FaAtom, FaArrowRight, FaCalculator, FaReact } from "react-icons/fa"
import { FaClapperboard } from "react-icons/fa6"
export default function Upcomingclasses (){
    return(
        <>
        <div className="bg-white shadow-md rounded-md items-center gap-3 p-4 ml-25">

              <div className=" flex gap-3 items-center ">
              <div className=" bg-[#0953CB] rounded-full w-8 h-8 items-center justify-center flex">
                <FaBolt size={19} className="text-white"/>
                </div>

            <div className="flex flex-col ">
                <h1 className="text-[#082050] font-bold text-xl">Upcoming Classes</h1>
                <p className="text-sm text-[#082050]">Your next classes this week</p>
            </div>

              <div className="flex flex-row p-2 h-6 items-center mt-1 ml-120 border-[#082050] border-1 rounded-xl">
            <p className="text-[#1D4ED8] font-bold">View All</p>
            <FaArrowRight size={12} className="text-[#1D4ED8] ml-1"/>
            </div>
          

              </div>
            
            <div className="flex flex-row gap-3">
            {/* Mathematics */}
            <div className="bg-white shadow-md items-center flex p-4 rounded-xl w-[32%]">
            <div className=" bg-purple-400 rounded-full w-14 h-14 items-center justify-center flex mr-5">
                <FaCalculator size={28} className="text-purple-800"/>
                </div>

            <div className="flex flex-col">
                <h1 className="text-[#082050] font-bold text-[17px]">Mathematics</h1>
                <div className="flex flex-row gap-4">
                <p className="text-sm text-[#082050]">Mon, Apr21.0:00-09:30</p>
                <FaArrowRight size={14} className="text-[#082050] ml-5"/>
                </div>
                <p className="text-xs">Room 101</p>
            </div>
            </div>

            {/* Physics */}
            <div className="bg-white shadow-md items-center flex p-4 rounded-xl w-[32%]">
            <div className=" bg-gray-300 rounded-full w-14 h-14 items-center justify-center flex mr-5">
                <FaReact size={36} className="text-[#0953CB]"/>
                </div>

            <div className="flex flex-col">
                <h1 className="text-[#082050] font-bold text-[17px]">Physics</h1>
                <div className="flex flex-row gap-4">
                <p className="text-sm text-[#082050]">Mon, Apr21.10:00-11:30</p>
                <FaArrowRight size={14} className="text-[#082050] ml-5"/>
                </div>
                <p className="text-xs">Room 204</p>
            </div>
            </div>

            {/* computer Scince */}
            <div className="bg-white shadow-md items-center flex p-4 rounded-xl w-[32%]">
            <div className=" bg-gray-300 rounded-full w-14 h-14 items-center justify-center flex mr-5">
                <FaReact size={36} className="text-[#0953CB]"/>
                </div>

            <div className="flex flex-col">
                <h1 className="text-[#082050] font-bold text-[17px]">Computer Science</h1>
                <div className="flex flex-row gap-4">
                <p className="text-sm text-[#082050]">Mon, Apr21.12:00-13:30</p>
                <FaArrowRight size={14} className="text-[#082050] ml-5"/>
                </div>
                <p className="text-xs">Room 301</p>
            </div>
            </div>
            </div>
        </div>
        </>
    )
}