import { FaCalculator, FaCalendarWeek, FaCircle, FaClock, FaReact } from "react-icons/fa";
import { Clock, Calculator,FlaskConical, Monitor,BookOpen, List, Laptop } from "lucide-react";
export default function GridTimetable (){
    return(
        <div className="bg-gray-50 w-[90%] rounded-md ">
        <div className="flex flex-row justify-between w-full">
            <div className="flex flex-row gap-6 w-[15%]">
            <div className="text-white bg-[#0953CB] rounded-4xl flex flex-row gap-2 py-1 px-3 justify-center items-center">
                <FaCalendarWeek size={19} className="text-white mt-0.5"/>
                <p>Weekly</p>
            </div>

            <div className=" bg-white h-10 rounded-4xl flex flex-row gap-2 shadow-md text-[#0953CB] py-1 px-3 justify-center items-center">
                <Clock size={19} className="text-[#0953CB] mt-0.5"/>
                <p>Daily</p>
            </div>

            <div className=" bg-white h-10 rounded-4xl flex flex-row gap-2 text-[#0953CB] shadow-md py-1 px-3 justify-center items-center">
                <List size={19} className="text-[#0953CB] mt-0.5"/>
                <p >List</p>
            </div>

            </div>

            <div className="flex flex-row gap-6 ">

                <div className="flex flex-row gap-0.5">
                    <FaCircle size={14} className="text-blue-600 mt-1.5"/>
                    <p>Mathematics</p>
                </div>

                <div className="flex flex-row gap-0.5">
                    <FaCircle size={14} className="text-purple-600 mt-1.5"/>
                    <p>Pysics</p>
                </div>

                <div className="flex flex-row gap-0.5">
                    <FaCircle size={14} className="text-gray-500 mt-1.5"/>
                    <p>Computer Scince</p>
                </div>

                <div className="flex flex-row gap-0.5">
                    <FaCircle size={14} className="text-orange-400 mt-1.5"/>
                    <p>English</p>
                </div>
            </div>
        </div>
        {/* Line 1 */}
        <div className="flex flex-row gap-0.5 justify-around">
            <div className="flex flex-row gap-1 justify-center items-center bg-white shadow-md w-[12%] rounded-xl p-2 ml-2 mt-3 ">
            <FaClock size={14} className="text-[#082050]"/>
            <div className="font-bold text-[#082050]">Time</div>
            </div>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Mon</h1>
            <p className="text-[#082050] text-[12px]">Apr 21</p>
            </span>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Tue</h1>
            <p className="text-[#082050] text-[12px]">Apr 22</p>
            </span>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Wed</h1>
            <p className="text-[#082050] text-[12px]">Apr 23</p>
            </span>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Thu</h1>
            <p className="text-[#082050] text-[12px]">Apr 24</p>
            </span>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Fri</h1>
            <p className="text-[#082050] text-[12px]">Apr 25</p>
            </span>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Sat</h1>
            <p className="text-[#082050] text-[12px]">Apr 26</p>
            </span>

            <span className="flex flex-col items-center bg-white shadow-md w-[12%] rounded-xl mt-3">
            <h1 className="font-bold text-[#082050]">Sun</h1>
            <p className="text-[#082050] text-[12px]">Apr 27</p>
            </span>
        </div>

        {/* Line 2 */}
        <div className=" flex flex-row justify-around ">

        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-3 py-2">
            <h1 className="text-[#082050]">08:00</h1>
            <h1 className="text-[#082050]">-09:30</h1>
        </span>

        <span className="flex flex-row items-center bg-blue-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-blue-300 h-8 w-8 rounded-full items-center justify-center flex mr-1">
                <Calculator size={23} className="text-blue-500 "/>
            </div>
            <div className="flex flex-col justify-between">
            <h1 className="text-[#082050] font-bold text-[11px]">Mathematics</h1>
            <p className="text-[9px]">Room 101</p>
            </div>
        </span>
       
        <span className="flex flex-row items-center bg-blue-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-blue-300 h-8 w-8 rounded-full items-center justify-center flex mr-1">
                <Calculator size={23} className="text-blue-500 "/>
            </div>
            <div className="flex flex-col justify-between">
            <h1 className="text-[#082050] font-bold text-[11px]">Mathematics</h1>
            <p className="text-[9px]">Room 101</p>
            </div>
        </span>
        
        <span className="flex flex-row items-center bg-blue-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-blue-300 h-8 w-8 rounded-full items-center justify-center flex mr-1">
                <Calculator size={23} className="text-blue-500 "/>
            </div>
            <div className="flex flex-col justify-between">
            <h1 className="text-[#082050] font-bold text-[11px]">Mathematics</h1>
            <p className="text-[9px]">Room 101</p>
            </div>
        </span>
        
        <span className="flex flex-row items-center bg-blue-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-blue-300 h-8 w-8 rounded-full items-center justify-center flex mr-1">
                <Calculator size={23} className="text-blue-500 "/>
            </div>
            <div className="flex flex-col justify-between">
            <h1 className="text-[#082050] font-bold text-[11px]">Mathematics</h1>
            <p className="text-[9px]">Room 101</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-center">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-center">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-center">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        </div>
        {/* Line 3 */}
        <div className=" flex flex-row justify-around ">
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050]">10:00</h1>
            <h1 className="text-[#082050]">-11:30</h1>
        </span>
        <span className="flex flex-row items-center bg-purple-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-between">
            <div className="bg-purple-300 rounded-full w-7 h-7 justify-center items-center">
            <FaReact size={28} className="text-purple-500 mr-1"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold text-[15px]">Physics</h1>
            <p className="text-[9px]">Room 204</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-green-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
           <div className="bg-green-300 rounded-full w-7 h-7 justify-center items-center flex">
           <FlaskConical size={24} className="text-green-600"/>
           </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold text-[15px]">Chemistry</h1>
            <p className="text-[9px]">Room 203</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-purple-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-between">
            <div className="bg-purple-300 rounded-full w-7 h-7 justify-center items-center">
            <FaReact size={28} className="text-purple-500 mr-1"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold text-[15px]">Physics</h1>
            <p className="text-[9px]">Room 204</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-gray-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-gray-200 h-8 w-8 rounded-full">
                <Laptop size={10} className="bg-gray-200 rounded-full w-8 h-8 justify-center items-center"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-gray-800 text-[12px] font-bold">Computer Scince</h1>
            <p className="text-[9px]">Room 301</p>
            </div>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
            </div>
        {/* Line 4 */}
            <div className=" flex flex-row justify-around ">
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050]">12:00</h1>
            <h1 className="text-[#082050]">-13:30</h1>
        </span>
        <span className="flex flex-row items-center bg-gray-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-gray-200 h-8 w-8 rounded-full">
                <Laptop size={10} className="bg-gray-200 rounded-full w-8 h-8 justify-center items-center"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-gray-800 text-[12px] font-bold">Computer Scince</h1>
            <p className="text-[9px]">Room 301</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-gray-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-gray-200 h-8 w-8 rounded-full">
                <Laptop size={10} className="bg-gray-200 rounded-full w-8 h-8 justify-center items-center"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-gray-800 text-[12px] font-bold">Computer Scince</h1>
            <p className="text-[9px]">Room 301</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-orange-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-between">
            <div className="bg-orange-200 h-8 w-8 rounded-full justify-center items-center flex">
                <BookOpen size={22} className="text-orange-500"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold">English</h1>
            <p className="text-[10px]">Room 105</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-gray-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <div className="bg-gray-200 h-8 w-8 rounded-full">
                <Laptop size={10} className="bg-gray-200 rounded-full w-8 h-8 justify-center items-center"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-gray-800 text-[12px] font-bold">Computer Scince</h1>
            <p className="text-[9px]">Room 301</p>
            </div>
        </span>
        <span className="flex flex-row items-center bg-orange-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-between">
            <div className="bg-orange-200 h-8 w-8 rounded-full justify-center items-center flex">
                <BookOpen size={22} className="text-orange-500"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold">English</h1>
            <p className="text-[10px]">Room 105</p>
            </div>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
            </div>
            {/* Line 5 */}
            <div className=" flex flex-row justify-around ">
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050]">14:00</h1>
            <h1 className="text-[#082050]">-15:30</h1>
        </span>
        <span className="flex flex-row items-center bg-orange-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-between">
            <div className="bg-orange-200 h-8 w-8 rounded-full justify-center items-center flex">
                <BookOpen size={22} className="text-orange-500"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold">English</h1>
            <p className="text-[10px]">Room 105</p>
            </div>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center bg-orange-100 shadow-md w-[12%] rounded-xl mt-1 px-2 py-2 justify-between">
            <div className="bg-orange-200 h-8 w-8 rounded-full justify-center items-center flex">
                <BookOpen size={22} className="text-orange-500"/>
            </div>
            <div className="flex flex-col">
            <h1 className="text-[#082050] font-bold">English</h1>
            <p className="text-[10px]">Room 105</p>
            </div>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
       
        
            </div>
        {/* Line  */}
            <div className=" flex flex-row justify-around ">
        <span className="flex flex-row items-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-3 py-2">
            <h1 className="text-[#082050]">16:00</h1>
            <h1 className="text-[#082050]">-17:30</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
        <span className="flex flex-row items-center justify-center bg-white shadow-md w-[12%] rounded-xl mt-1 px-2 py-2">
            <h1 className="text-[#082050] text-xl">-</h1>
        </span>
            </div>
        </div>
    )
}