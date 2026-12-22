import React, { useEffect, useState } from "react";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  BookOpen,
  Clock,
  Users,
  Star,
  GraduationCap,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
export default function Courses() {
  const [courses, setCourses] = useState(() =>
    loadCourses().filter((course) => course.status === "Active"),
  );
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    const updateCourses = () => {
      setCourses(loadCourses().filter((course) => course.status === "Active"));
    };
    window.addEventListener("storage", updateCourses);
    window.addEventListener("coursesUpdated", updateCourses);
    return () => {
      window.removeEventListener("storage", updateCourses);
      window.removeEventListener("coursesUpdated", updateCourses);
    };
  }, []);
  const visibleCourses = showAll ? courses : courses.slice(0, 6);
  return (
    <section
      id="courses"
      className="relative isolate overflow-hidden bg-gradient-to-t from-[#c4d8e7]/60 via-[#f5f1e9] to-white px-5 py-20 md:px-10"
    >
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[20%] h-[500px] w-[500px] rounded-full bg-[#5f839b]/10 blur-[120px]" />
        <div className="absolute right-[-10%] top-[30%] h-[450px] w-[450px] rounded-full bg-[#A68868]/10 blur-[120px]" />
      </div>
      {/* Silk waves background */}
      <svg
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
        viewBox="0 0 1440 1100"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Blue silk gradient */}
          <linearGradient
            id="coursesSilkBlue"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#c4d8e7" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#5f839b" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#263F52" stopOpacity="0.9" />
          </linearGradient>
          {/* Golden silk gradient */}
          <linearGradient
            id="coursesSilkGold"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#A68868" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#A68868" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#A68868" stopOpacity="0.08" />
          </linearGradient>
          {/* White silk gradient */}
          <linearGradient
            id="coursesSilkWhite"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.05" />
            <stop offset="100%" stopColor="white" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        {/* Main blue wave */}
        <path
          d="M-100 180 C250 450 450 50 780 260 S1200 500 1540 150 L1540 390 C1200 700 1050 450 750 450 S250 700 -100 390 Z"
          fill="url(#coursesSilkBlue)"
        />
        {/* White silk wave */}
        <path
          d="M-100 270 C250 530 470 160 790 350 S1200 600 1540 280"
          fill="none"
          stroke="url(#coursesSilkWhite)"
          strokeWidth="90"
          opacity="0.8"
        />
        {/* Golden ribbon */}
        <path
          d="M-100 295 C250 555 470 185 790 375 S1200 625 1540 305"
          fill="none"
          stroke="url(#coursesSilkGold)"
          strokeWidth="3"
        />
        {/* Lower blue wave */}
        <path
          d="M-100 750 C250 550 500 950 800 760 S1200 650 1540 850"
          fill="none"
          stroke="url(#coursesSilkBlue)"
          strokeWidth="110"
          opacity="0.25"
        />
        {/* Fine wave contours */}
        <path
          d="M-100 780 C250 580 500 980 800 790 S1200 680 1540 880"
          fill="none"
          stroke="#5f839b"
          strokeWidth="1.5"
          opacity="0.2"
        />
        <path
          d="M-100 810 C250 610 500 1010 800 820 S1200 710 1540 910"
          fill="none"
          stroke="#A68868"
          strokeWidth="1"
          opacity="0.25"
        />
      </svg>
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <span className="text-sm font-semibold uppercase tracking-[3px] text-[#A68868]">
            Our Learning Programs
          </span>
          <h2 className="mt-3 font-serif text-3xl font-bold text-[#263F52] md:text-4xl">
            Explore Our Courses
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#71808B]">
            Discover courses designed to help you develop your skills and
            achieve your learning goals.
          </p>
        </div>
        {courses.length === 0 ? (
          <div className="rounded-2xl border border-[#E4E9EC] bg-white px-6 py-16 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[#5f839b]" />
            <h3 className="mt-4 text-lg font-bold text-[#263F52]">
              No Courses Available
            </h3>
            <p className="mt-2 text-sm text-[#71808B]">
              Our courses will be available here soon.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleCourses.map((course) => (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6EBEE] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-52 overflow-hidden bg-[#EAF0F2]">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="h-12 w-12 text-[#5f839b]" />
                      </div>
                    )}
                    {course.featured && (
                      <span className="absolute left-4 top-4 rounded-full bg-[#A68868] px-3 py-1 text-xs font-semibold text-white">
                        Featured
                      </span>
                    )}
                    <span className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#2d526f]">
                      {course.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#5f839b]">
                        {course.level}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-[#A68868]">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {course.rating}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#263F52]">
                      {course.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-[#71808B]">
                      {course.description}
                    </p>
                    <div className="mt-5 space-y-3 border-t border-[#EDF0F2] pt-4 text-xs text-[#71808B]">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-[#5f839b]" />
                          Instructor
                        </span>
                        <span className="font-semibold text-[#263F52]">
                          {course.instructor}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-[#5f839b]" />
                          Duration
                        </span>
                        <span className="font-semibold text-[#263F52]">
                          {course.duration}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-[#5f839b]" />
                          Students
                        </span>
                        <span className="font-semibold text-[#263F52]">
                          {Number(course.studentsCount || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#EDF0F2] pt-4">
                      <div>
                        <span className="text-xs text-[#8998A2]">
                          Course Price
                        </span>
                        <p className="text-xl font-bold text-[#2d526f]">
                          {Number(course.price) > 0
                            ? `$${course.price}`
                            : "Free"}
                        </p>
                      </div>
                      <span className="rounded-xl bg-[#EAF0F2] px-4 py-2 text-xs font-semibold text-[#2d526f]">
                        View Course
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {courses.length > 6 && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl bg-[#2d526f] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#263F52]"
                >
                  {showAll ? (
                    <>
                      Show Less
                      <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      View All Courses
                      <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
