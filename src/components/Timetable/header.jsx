import { FaSearch } from "react-icons/fa"
export default function Header (){
    return(
        <>
        <div className="rounded-full bg-white">
        <FaSearch size={12}/>
        <input type="text" placeholder="Search anything..." className="rounded-full bg-gray-200 p-2"/>
        </div>
        </>
    )
}