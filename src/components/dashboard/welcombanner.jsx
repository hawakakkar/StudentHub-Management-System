import { FaArrowRight } from "react-icons/fa";
import backgroundImage from "../../assets/IMG-20261204-WA0002.jpg";

export default function Welcombanner() {
  return (
    <>
      <div
        style={{ backgroundImage: `url(${backgroundImage})` }}
        className="bg-no-repeat h-50 w-full  flex flex-col overflow-hidden rounded-2xl justify-center px-8 bg-[size:100%_100%] shadow-md"
      >
        <h1 className="text-white text-1xl font-bold mt-2">Welcome back,</h1>
        <h1 className="text-white text-3xl font-bold mt-2">Sadaf Rahimi👋</h1>
        <p className="text-white textxs pb-2 mt-2">
          Keep going! You're deing great this semestar
        </p>
        <button className=" bg-white rounded-4xl w-45 h-10 flex flex-row justify-center items-center p-2 mt-3 ">
          <p className="font-bold">View My Courses</p>
          <FaArrowRight size={20} className="text-[#082050 ] pl-2" />
        </button>
      </div>
    </>
  );
}
