import backgroundImage from "../../assets/IMG-20261207-WA0037.jpg";
import {Send, BotMessageSquare} from "lucide-react";
import { FaCircle } from "react-icons/fa";
export default function AIAssistant(){
    return(
        <>
        <div className=" w-100 h-51 flex overflow-hidden ml-6">
        <div style={{backgroundImage:`url(${backgroundImage})`}} className="items-center  w-full bg-no-repeat h-full boject-cover bg-cover rounded-xl bg-center">
            <div className="flex flex-row justify-between">
            <div className="flex flex-row ml-3 mt-1">
            <BotMessageSquare size={25} className="text-white"/>
            <h1 className="ml-1 font-bold text-white">AI Assistant</h1>
            </div>
            
                <div className="flex flex-row bg-gray-100 rounded-2xl mr-2 justify-between p-1 h-6 mt-1 items-center">
                <FaCircle size={8} className="text-green-500 mt-0.5"/>
                <h1 className="ml-2">Online</h1>
                </div>
           
            </div>
             <div className="flex flex-col gap-2  items-center">
                <p className="text-white bg-blue-900 rounded-xl">
                    Hello Sadaf! 
                    <br /> How I cna help you?
                </p>
                <p className="text-white bg-blue-700 rounded-xl">Check my grades</p>
                <p className="text-white bg-blue-700 rounded-xl">Study tips</p>
                <p className="text-white bg-blue-700 rounded-xl">Ask a question</p>
                <div className=" flex flex-row bg-blue-900 rounded-4xl justify-between mb-0.5">
                    <input type="text" placeholder="Type your answer..."  className="text-white ml-3 focus:outline-none focus:border-0 "/>
                    <div className="bg-blue-700 w-6 h-6 rounded-full mr-1 ">
                        <Send size={16} className ="text-white mt-1 ml-1"/>
                    </div>
                    </div>
             </div>
             
                    
                 
        </div>
        
        </div>
        </>
    )
}