import { FaArrowRight, FaCalendar } from "react-icons/fa";

export default function RecentActivities() {
  return (
    <>
      <div className="bg-white w-110 h-45  mt-5 flex flex-col rounded-[22px] border border-[#dce5ff] bg-white p-5 shadow-[0_4px_14px_rgba(31,60,120,0.09)] transition duration-300 hover:shadow-lg">
        <div className="flex flex-row justify-between bg-white rounded-2xl shadow-2xl h-10 pt-3">
          <div className="flex flex-row ml-4">
            <FaCalendar size={12} className="mt-1" />
            <h1 className="text-[#082050] font-bold text-sm ml-1">
              Recent Activities
            </h1>
          </div>
          <div className="flex flex-row">
            <p className="text-blue-600 font-bold text-xs mr-2">View All</p>
            <FaArrowRight size={10} className="text-blue-600 mt-1 mr-3" />
          </div>
        </div>

        <div className="text-[#082050] flex flex-row ml-3 justify-between mt-6 mr-2 mb-2">
          <p className="text-[11px]">
            Your completed:{" "}
            <span className="font-bold text-[11px]">Calculus Quiz</span>
          </p>
          <p className="text-[9px]">2 hours ago</p>
        </div>

        <div className="text-[#082050] flex flex-row ml-3 justify-between mr-2 mb-2">
          <p className="text-[11px]">
            Assignment Submitted:{" "}
            <span className="font-bold text-[11px]">Physics Lab Report</span>
          </p>
          <p className="text-[9px]">1 day ago</p>
        </div>

        <div className="text-[#082050] flex flex-row ml-3 justify-between mr-2 mb-2">
          <p className="text-[11px]">
            New annoucement:{" "}
            <span className="font-bold text-[11px]">Exam Schedule</span>
          </p>
          <p className="text-[9px]">2 days ago</p>
        </div>
      </div>
    </>
  );
}
