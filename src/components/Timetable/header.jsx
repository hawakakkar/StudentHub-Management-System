import { FaSearch, FaSun, FaBell, FaChevronDown, FaUserCircle,  FaCalendarWeek, FaChevronRight, FaChevronLeft } from "react-icons/fa";
import backgroundImage from "../../assets/IMG-20261209-WA0013.jpg"
export default function Header() {
    return (
        <>
            <div className="flex flex-row justify-between mt-1">
                <div className="flex items-center bg-gray-100 px-4 w-90 rounded-4xl ml-25 ">
                    <FaSearch className="text-gray-500" />
                    <input type="text" placeholder="Search anythings..." className="bg-transparent outline-0 px-3 w-full" />
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-gray-200 rounded-4xl w-10 h-10 flex justify-center items-center">
                        <FaSun size={25} />
                    </div>
                    <div className="bg-gray-200 rounded-4xl w-10 h-10 flex justify-center items-center">
                        <FaBell size={25} />
                    </div>
                    <div className="bg-gray-200 rounded-4xl w-[150px] h-11 flex items-center pl-2 justify-between pr-2">
                        <FaUserCircle size={30} />
                        <FaChevronDown size={13} />
                    </div>

                </div>
            </div>
                    {/* First */}
                    <div className=" w-full h-51 flex overflow-hidden pl-25 mt-2 pr-4">
                            <div style={{backgroundImage:`url(${backgroundImage})`}} className="items-center  w-full bg-no-repeat h-full boject-cover bg-cover rounded-xl bg-center">
                                <div className="flex flex-row justify-between mt-4 ml-5">
                        
                    <div className="bg-blue-200 rounded-full flex flex-row  gap-2 text-[#0953CB] p-1">
                    <FaCalendarWeek size={18} className="text-[#082050] "/>
                    <h1>My Timetable</h1>
                    </div>
                    <div className="flex flex-row bg-white rounded-full mt-2 gap-2 mr-4 p-1">
                    <FaCalendarWeek size={18} className="text-[#082050] mt-1"/>
                    <h4 className="text-[#082050]">Apr 2025</h4>
                    <FaChevronLeft size={15} className="ml-3 mt-1"/>
                    <FaChevronRight size={15} className="mt-1 ml-2"/>
                    </div>
                    </div>
                    <h1 className="text-4xl font-bold text-[#082050]  ml-5">Timetable</h1>
                    <h4 className="text-[#082050]  ml-5 pb-4 pt-2 text-[16px]">Plan your week, manage your classes and <br/> stay organized</h4>
                    </div>
                    </div>
        </>
    )
}