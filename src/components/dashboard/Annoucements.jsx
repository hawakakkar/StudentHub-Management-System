import { FaArrowRight, FaBell } from "react-icons/fa";
import { HiOutlineMegaphone } from "react-icons/hi2";
import {BotMessageSquare} from "lucide-react";
import backgroundImage from "../../assets/IMG-20261207-WA0038.jpg"
export default function Annoucements() {
    return (
        <>
      
            <div  style={{backgroundImage:`url(${backgroundImage})`}} 
            className=" bg-no-repeat w-100 bg-[length:500px_auto] bg-[position:right_-10px_bottom_-10px] rounded-xl ml-2">
                <div className="flex flex-row justify-between  mt-4">
                    <div className="flex flex-row">
                    <BotMessageSquare size={22 } className="ml-4 mt-0.5"/>
                    <h1 className="text-[#082050] font-bold ml-1.5">Announcements</h1>
                    </div>
                    <div className="flex flex-row">
                 
           <p className="text-blue-600 font-bold mr-2">View All</p>
           <FaArrowRight size={12} className="text-blue-600 mt-1.5 mr-3"/>
           </div>
                
                </div>
                <div>
                    <div className="flex flex-col mt-6">
                        <div className="flex flex-row ml-4 ">
                            <div className=" rounded-full w-6 h-6 flex justify-center items-center">
                            <FaBell size={15} className="items-center justify-cente text-blue-600" /> 
                            </div>
                            <h1 className="text-xs pl-4 text-[#082050]">Midterm Exam Schedule</h1>
                        </div>
                        <p className="text-xs pl-12 text-blue-600">The midterm exams will be hold next week.</p>
                        <p className="text-xs pl-12 text-blue-600">Please check the Schedule</p>
                        <p className="text-xs pl-12 pt-3 text-blue-600">Apr 24, 2025</p>
                    </div>
                    
                </div>
            </div>
        </>
    )
}