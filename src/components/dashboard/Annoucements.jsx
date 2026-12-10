import { FaArrowRight, FaBell } from "react-icons/fa";
import { HiOutlineMegaphone } from "react-icons/hi2";
import { BotMessageSquare } from "lucide-react";
import backgroundImage from "../../assets/IMG-20261207-WA0038.jpg";

export default function Annoucements() {
  return (
    <>
      <div
        style={{ backgroundImage: `url(${backgroundImage})` }}
        className="relative bg-no-repeat w-110 h-45 mt-5 p-4 ml-6 bg-[length:500px_auto] bg-[position:right_-10px_bottom_-10px] overflow-hidden rounded-[22px] ml-2 border border-[#dce5ff] shadow-[0_4px_14px_rgba(31,60,120,0.09)] transition duration-300 hover:shadow-lg"
      >
        <div className="flex flex-row justify-between mt-4">
          <div className="flex flex-row items-center">
            <BotMessageSquare size={20} className="ml-4" />
            <h1 className="text-[#082050] font-bold text-sm ml-1.5">
              Announcements
            </h1>
          </div>

          <div className="flex flex-row items-center">
            <p className="text-blue-600 font-bold text-xs mr-2">View All</p>
            <FaArrowRight size={10} className="text-blue-600 mr-3" />
          </div>
        </div>

        <div className="flex flex-col mt-6">
          <div className="flex flex-row items-center ml-4">
            <div className="rounded-full w-6 h-6 flex justify-center items-center">
              <FaBell size={14} className="text-blue-600" />
            </div>

            <h1 className="text-xs pl-3 font-bold text-[#082050]">
              Midterm Exam Schedule
            </h1>
          </div>

          <p className="text-xs pl-11 text-blue-600">
            The midterm exams will be hold next week.
          </p>

          <p className="text-xs pl-11 text-blue-600">
            Please check the Schedule
          </p>

          <p className="text-xs pl-11 pt-3 text-blue-600">Apr 24, 2025</p>
        </div>
      </div>
    </>
  );
}
