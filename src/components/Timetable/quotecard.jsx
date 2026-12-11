import { FaArrowRight } from "react-icons/fa"
import backgroundImage from "../../assets/IMG-20261209-WA0015.jpg"
export default function QuoteCard (){
    return(
        <>
      <div className=" w-100 h-56 flex overflow-hidden ml-2 ">
              <div style={{backgroundImage:`url(${backgroundImage})`}} className="items-center  w-full bg-no-repeat h-full object-cover bg-cover rounded-xl bg-center">
        <div className="flex flex-col justify-between">
        <h1 className="text-[#0953CB] text-8xl ml-5">،،</h1>
        <h2 className="text-white text-xl font-bold ml-5">Good Planning</h2>
        <h2 className="text-white text-xl font-bold ml-5">today leads to</h2>
        <h2 className="text-[#0953CB] text-xl font-bold ml-5">Success tommorrow.</h2>
        <button className="bg-[#0953CB] w-12 h-12 p-2 rounded-full items-center justify-center flex ml-5 mt-2">
            <FaArrowRight size={22} className="text-white"/>
        </button>
        </div>
        </div>
        </div>
        </>
    )
}