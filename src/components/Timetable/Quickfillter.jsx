import { FaCircle, FaCalendarWeek } from "react-icons/fa"
export default function QuickFillter (){
    return(
        <>
        <div className=" ml-25 bg-white shadow-md  rounded-md w-[100%] mt-4">
        <div className=" flex flex-row  justify-between ml-4">
            <div>
            <h1 className="text-xl text-[#082050] font-bold">Quick Fillters</h1>
            </div>
            <div className="flex flex-row gap-2 mt-2 mr-4">
                <FaCircle size={10} className="text-gray-200"/>
                <FaCircle size={10}  className="text-red-200"/>
                <FaCircle size={10}  className="text-green-200"/>
            </div>
        </div>

            <div className="flex flex-row justify-around">
            <button className="rounded-3xl bg-[#0953CB]">
                <p className="text-white px-4 py-1.5">All</p>
            </button>
            <button className="rounded-3xl bg-gray-200">
                <p className="text-[#082050] px-4 py-1.5">Today</p>
            </button>
            <button className="rounded-3xl bg-gray-200">
                <p className="text-[#082050] px-4 py-1.5">This Week</p>
            </button>
            </div>

            <button className="rounded-3xl bg-gray-200 flex flex-row mt-3 items-center px-4 py-1.5 gap-1.5 ml-4 mb-4">
            <FaCalendarWeek size={14} className="text-[#082050]"/>
            <p className="text-[#082050] ">This Month</p>
            </button>
    
        </div>
        </>
    )
}