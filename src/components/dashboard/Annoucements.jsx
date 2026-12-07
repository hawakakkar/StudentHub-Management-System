import { FaArrowRight, FaBell } from "react-icons/fa";
import { HiOutlineMegaphone } from "react-icons/hi2";
import {BotMessageSquare} from "lucide-react";
export default function Annoucements() {
    return (
        <>
            <div className=" w-100 h-34 shadow-md  rounded-md justify-between ml-4 mt-4">
                <div className="flex flex-row justify-between bg-white shadow-md rounded-md">
                    <div className="flex flex-row ">
                    <BotMessageSquare size={22 } className="ml-4 mt-0.5"/>
                    <h1 className="text-[#082050] font-bold ml-1.5">Announcements</h1>
                    </div>
                    <div className="flex flex-row ">
                 
           <p className="text-blue-600 font-bold mr-2">View All</p>
           <FaArrowRight size={12} className="text-blue-600 mt-1.5 mr-3"/>
           </div>
                
                </div>
                <div className="flex flex-row mt-3">
                    <div className="flex flex-col">
                        <div className="flex flex-row ml-4 ">
                            <div className="bg-gray-200 rounded-full w-6 h-6 flex justify-center items-center">
                            <FaBell size={15} className="items-center justify-cente text-blue-600"/> 
                            </div>
                            <h1 className="text-xs pl-4 text-[#082050]">Midterm Exam Schedule</h1>
                        </div>
                        <p className="text-xs pl-12 text-blue-600">The midterm exams will be hold next week.</p>
                        <p className="text-xs pl-12 text-blue-600">Please check the Schedule</p>
                        <p className="text-xs pl-12 pt-3 text-blue-600">Apr 24, 2025</p>
                    </div>
                    <HiOutlineMegaphone size={60} className="text-blue-600"/>
                </div>
            </div>
        </>
    )
}