import Header from "../components/Timetable/header";
import Timetable from "../components/Timetable/timetable"
import Clender from "../components/Timetable/clender";
import GridTimetable from "../components/Timetable/gridtimetable.jsx";
import QuickFillter from "../components/Timetable/Quickfillter";
import QuoteCard from "../components/Timetable/quotecard.jsx";
import UpcomingClasses from "../components/Timetable/upcomingclasses.jsx";
export default function timetable (){
    return(
        <>
        <Header/>
        <div className="flex flex-col gap-6 p-4">
            
        <div className="flex flex-row gap-6">
        <div className="flex flex-col gap-2 pr-20">
        <Clender/>
        <QuickFillter/>
        </div>
        <GridTimetable/>
        </div>
        <div className="flex flex-row gap-6">
        <UpcomingClasses/>
        <QuoteCard/>
        </div>
        </div>
        

        </>
    )
}