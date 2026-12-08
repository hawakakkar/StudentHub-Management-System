import { FaSearch, FaSun, FaBell, FaChevronDown, FaUserCircle } from "react-icons/fa"
import backgroundImage from "../../assets/IMG-20261204-WA0002.jpg"
export default function Header() {
    return (
        <>
            <div className="flex flex-row justify-between mt-1 ">
                <div className="flex items-center bg-gray-100 px-4 w-90 rounded-4xl ml-40">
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
        </>
    )
}