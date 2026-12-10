import backgroundImage from "../../assets/IMG-20261207-WA0037.jpg";
import { Send, BotMessageSquare } from "lucide-react";
import { FaCircle } from "react-icons/fa";

export default function AIAssistant() {
  return (
    <>
      <div
        style={{ backgroundImage: `url(${backgroundImage})` }}
        className="w-110 h-60 ml-6 mt-5 flex flex-col rounded-[22px] border border-[#dce5ff] bg-cover bg-center bg-no-repeat overflow-hidden p-4 shadow-[0_4px_14px_rgba(31,60,120,0.09)] transition duration-300 hover:shadow-lg"
      >
        <div className="flex flex-row justify-between items-center shrink-0">
          <div className="flex flex-row ml-3 items-center">
            <BotMessageSquare size={18} className="text-white" />
            <h1 className="ml-1 font-bold text-xs text-white">AI Assistant</h1>
          </div>

          <div className="flex flex-row bg-gray-100 rounded-2xl mr-2 justify-center gap-1 p-1 h-5 w-14 mt-1 items-center">
            <FaCircle size={6} className="text-green-500" />
            <h1 className="text-[9px]">Online</h1>
          </div>
        </div>

        <div className="flex flex-col items-end justify-center gap-1.5 flex-1 min-h-0 pr-1">
          <p className="text-white bg-blue-900 rounded-xl px-2.5 py-1.5 text-[10px] text-left mr-30 max-w-[58%]">
            Hello Sadaf!
            <br /> How I cna help you?
          </p>

          <p className="text-white bg-blue-700 rounded-xl text-[10px] px-3 py-1 text-left mr-22">
            Check my grades
          </p>

          <p className="text-white bg-blue-700 rounded-xl text-[10px] px-3 py-1 text-left mr-30">
            Study tips
          </p>

          <p className="text-white bg-blue-700 rounded-xl text-[10px] px-3 py-1 text-left mr-25">
            Ask a question
          </p>
        </div>

        <div className="flex flex-row bg-blue-900 rounded-4xl justify-between items-center w-full h-7 px-2 py-1 shrink-0">
          <input
            type="text"
            placeholder="Type your answer..."
            className="text-white text-[10px] ml-2 w-full min-w-0 bg-transparent focus:outline-none focus:border-0"
          />
          <div className="bg-blue-700 w-5 h-5 shrink-0 rounded-full flex items-center justify-center">
            <Send size={11} className="text-white" />
          </div>
        </div>
      </div>
    </>
  );
}
