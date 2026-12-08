import Header from "../components/Timetable/header";
import Timetable from "../components/Timetable/timetable"
import Clender from "../components/Timetable/clender";
import QuickFillter from "../components/Timetable/Quickfillter";
import QuoteCard from "../components/Timetable/quotecard.jsx";
import UpcomingClasses from "../components/Timetable/upcomingclasses.jsx";
export default function timetable (){
    return(
        <>
        <Header/>
        <Timetable/>
        <Clender/>
        <QuickFillter/>
        <QuoteCard/>
        <UpcomingClasses/>
        

        </>
    )
}