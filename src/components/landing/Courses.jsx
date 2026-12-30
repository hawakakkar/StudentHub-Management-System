import React, { useEffect, useState } from "react";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  ENROLLMENT_REQUESTS_KEY,
  DEFAULT_REQUESTS,
  getStoredList,
} from "../../components/admin/courses/courseUsersData";
import {
  BookOpen,
  Clock,
  Users,
  Star,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Eye,
  UserPlus,
  X,
  Calendar,
  CheckCircle,
} from "lucide-react";

export default function Courses() {
  const [courses, setCourses] = useState(() =>
    loadCourses().filter((course) => course.status === "Active"),
  );

  const [showAll, setShowAll] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrollCourse, setEnrollCourse] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const [enrollmentForm, setEnrollmentForm] = useState({
    name: "",
    lastName: "",
    fatherName: "",
    passportNumber: "",
    email: "",
    educationalLevel: "",
    gender: "",
    dateOfBirth: "",
    course: "",
    payment: "",
  });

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

  // Initially show 8 courses
  const visibleCourses = showAll ? courses : courses.slice(0, 8);

  const updateEnrollmentField = (key, value) => {
    setEnrollmentForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const openEnrollForm = (course) => {
    setEnrollCourse(course);
    setSubmitted(false);

    setEnrollmentForm({
      name: "",
      lastName: "",
      fatherName: "",
      passportNumber: "",
      email: "",
      educationalLevel: "",
      gender: "",
      dateOfBirth: "",
      course: course.title,
      payment: "",
    });
  };

  const closeEnrollForm = () => {
    setEnrollCourse(null);
    setSubmitted(false);
  };

  const resetEnrollmentForm = () => {
    setEnrollmentForm({
      name: "",
      lastName: "",
      fatherName: "",
      passportNumber: "",
      email: "",
      educationalLevel: "",
      gender: "",
      dateOfBirth: "",
      course: enrollCourse?.title || "",
      payment: "",
    });
  };

  const handleEnrollmentSubmit = (e) => {
    e.preventDefault();

    if (!enrollCourse) return;

    const now = new Date();

    const selectedCourse = courses.find(
      (course) => course.title === enrollmentForm.course,
    );

    const request = {
      id: Date.now(),

      // Keep name compatible with the existing student request system
      name: `${enrollmentForm.name.trim()} ${enrollmentForm.lastName.trim()}`.trim(),

      firstName: enrollmentForm.name.trim(),
      lastName: enrollmentForm.lastName.trim(),
      fatherName: enrollmentForm.fatherName.trim(),
      passportNumber: enrollmentForm.passportNumber.trim(),
      email: enrollmentForm.email.trim(),
      educationalLevel: enrollmentForm.educationalLevel,
      gender: enrollmentForm.gender,
      dateOfBirth: enrollmentForm.dateOfBirth,

      role: "Student",

      course: enrollmentForm.course,
      courseSubtitle: selectedCourse?.description || "",

      payment: enrollmentForm.payment,

      requestDate: now.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),

      requestTime: now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),

      status: "Pending",
    };

    try {
      const raw = localStorage.getItem(ENROLLMENT_REQUESTS_KEY);

      let existingRequests;

      if (raw === null) {
        existingRequests = getStoredList(
          ENROLLMENT_REQUESTS_KEY,
          DEFAULT_REQUESTS,
        );
      } else {
        const parsed = JSON.parse(raw);
        existingRequests = Array.isArray(parsed) ? parsed : [];
      }

      const updatedRequests = [request, ...existingRequests];

      localStorage.setItem(
        ENROLLMENT_REQUESTS_KEY,
        JSON.stringify(updatedRequests),
      );

      window.dispatchEvent(new Event("enrollmentRequestsUpdated"));

      setSubmitted(true);
    } catch (error) {
      console.error("Failed to save enrollment request:", error);
      alert("Something went wrong. Please try again.");
    }
  };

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

        <path
          d="M-100 180 C250 450 450 50 780 260 S1200 500 1540 150 L1540 390 C1200 700 1050 450 750 450 S250 700 -100 390 Z"
          fill="url(#coursesSilkBlue)"
        />

        <path
          d="M-100 270 C250 530 470 160 790 350 S1200 600 1540 280"
          fill="none"
          stroke="url(#coursesSilkWhite)"
          strokeWidth="90"
          opacity="0.8"
        />

        <path
          d="M-100 295 C250 555 470 185 790 375 S1200 625 1540 305"
          fill="none"
          stroke="url(#coursesSilkGold)"
          strokeWidth="3"
        />

        <path
          d="M-100 750 C250 550 500 950 800 760 S1200 650 1540 850"
          fill="none"
          stroke="url(#coursesSilkBlue)"
          strokeWidth="110"
          opacity="0.25"
        />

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
            {/* Courses Grid - Four Cards Per Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleCourses.map((course) => (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E6EBEE] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-40 overflow-hidden bg-[#EAF0F2]">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="h-10 w-10 text-[#5f839b]" />
                      </div>
                    )}

                    {course.featured && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#A68868] px-2.5 py-1 text-[10px] font-semibold text-white">
                        Featured
                      </span>
                    )}

                    <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-[#2d526f]">
                      {course.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#5f839b]">
                        {course.level}
                      </span>

                      <span className="flex items-center gap-1 text-[11px] font-semibold text-[#A68868]">
                        <Star className="h-3 w-3 fill-current" />
                        {course.rating}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 min-h-11 text-sm font-bold text-[#263F52]">
                      {course.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#71808B]">
                      {course.description}
                    </p>

                    {/* Course Buttons */}
                    <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(course)}
                        className="flex items-center justify-center gap-1 rounded-lg border border-[#5f839b] px-2 py-2 text-[11px] font-semibold text-[#2d526f] transition hover:bg-[#EAF0F2]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>

                      <button
                        type="button"
                        disabled={course.allowEnrollment === false}
                        onClick={() => openEnrollForm(course)}
                        className="flex items-center justify-center gap-1 rounded-lg bg-[#2d526f] px-2 py-2 text-[11px] font-semibold text-white transition hover:bg-[#263F52] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Enroll
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* View All Courses */}
            {courses.length > 8 && (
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

      {/* View Details Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#071739]/60 p-4"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#263F52]">
                Course Details
              </h3>

              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="rounded-lg p-2 hover:bg-[#EAF0F2]"
              >
                <X className="h-5 w-5 text-[#71808B]" />
              </button>
            </div>

            {selectedCourse.thumbnail && (
              <img
                src={selectedCourse.thumbnail}
                alt={selectedCourse.title}
                className="mb-5 h-52 w-full rounded-xl object-cover"
              />
            )}

            <h4 className="text-2xl font-bold text-[#263F52]">
              {selectedCourse.title}
            </h4>

            <p className="mt-3 text-sm leading-7 text-[#71808B]">
              {selectedCourse.description}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["Category", selectedCourse.category],
                ["Instructor", selectedCourse.instructor],
                ["Level", selectedCourse.level],
                ["Duration", selectedCourse.duration],
                [
                  "Course Price",
                  Number(selectedCourse.price) > 0
                    ? `$${selectedCourse.price}`
                    : "Free",
                ],
                [
                  "Students",
                  Number(selectedCourse.studentsCount || 0).toLocaleString(),
                ],
                ["Rating", selectedCourse.rating],
                ["Status", selectedCourse.status],
                ["Featured Course", selectedCourse.featured ? "Yes" : "No"],
                [
                  "Allow Enrollment",
                  selectedCourse.allowEnrollment ? "Yes" : "No",
                ],
                ["Start Date", selectedCourse.startDate || "Not specified"],
                ["End Date", selectedCourse.endDate || "Not specified"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F5F8FA] p-3"
                >
                  <span className="text-xs text-[#71808B]">{label}</span>

                  <span className="text-right text-xs font-semibold text-[#263F52]">
                    {value ?? "Not specified"}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const course = selectedCourse;
                  setSelectedCourse(null);

                  if (course.allowEnrollment !== false) {
                    openEnrollForm(course);
                  }
                }}
                disabled={selectedCourse.allowEnrollment === false}
                className="rounded-xl bg-[#2d526f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#263F52] disabled:opacity-50"
              >
                Enroll Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enrollment Form Modal */}
      {enrollCourse && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#071739]/60 p-4"
          onClick={closeEnrollForm}
        >
          <div
            className="my-auto max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {!submitted ? (
              <>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#A68868]">
                      Course Enrollment
                    </span>

                    <h3 className="mt-1 text-xl font-bold text-[#263F52]">
                      Student Enrollment Form
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={closeEnrollForm}
                    className="rounded-lg p-2 hover:bg-[#EAF0F2]"
                  >
                    <X className="h-5 w-5 text-[#71808B]" />
                  </button>
                </div>

                <div className="mb-5 rounded-xl bg-[#EAF0F2] p-4">
                  <p className="text-xs text-[#71808B]">Selected Course</p>

                  <p className="mt-1 font-bold text-[#263F52]">
                    {enrollCourse.title}
                  </p>
                </div>

                <form onSubmit={handleEnrollmentSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Name *
                    </label>

                    <input
                      type="text"
                      required
                      minLength={2}
                      value={enrollmentForm.name}
                      onChange={(e) =>
                        updateEnrollmentField("name", e.target.value)
                      }
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Last Name *
                    </label>

                    <input
                      type="text"
                      required
                      value={enrollmentForm.lastName}
                      onChange={(e) =>
                        updateEnrollmentField("lastName", e.target.value)
                      }
                      placeholder="Enter your last name"
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  {/* Father's Name */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      F/Name *
                    </label>

                    <input
                      type="text"
                      required
                      value={enrollmentForm.fatherName}
                      onChange={(e) =>
                        updateEnrollmentField("fatherName", e.target.value)
                      }
                      placeholder="Enter your father's name"
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  {/* Passport Number */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Passport Number *
                    </label>

                    <input
                      type="text"
                      required
                      value={enrollmentForm.passportNumber}
                      onChange={(e) =>
                        updateEnrollmentField("passportNumber", e.target.value)
                      }
                      placeholder="Enter your passport number"
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Email *
                    </label>

                    <input
                      type="email"
                      required
                      value={enrollmentForm.email}
                      onChange={(e) =>
                        updateEnrollmentField("email", e.target.value)
                      }
                      placeholder="Enter your email"
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  {/* Educational Level */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Educational Level *
                    </label>

                    <select
                      required
                      value={enrollmentForm.educationalLevel}
                      onChange={(e) =>
                        updateEnrollmentField(
                          "educationalLevel",
                          e.target.value,
                        )
                      }
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="">Select Educational Level</option>
                      <option value="High School">High School</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Bachelor's Degree">
                        Bachelor's Degree
                      </option>
                      <option value="Master's Degree">Master's Degree</option>
                      <option value="PhD">PhD</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#263F52]">
                      Gender *
                    </label>

                    <div className="flex flex-wrap items-center gap-5">
                      {["Male", "Female", "Other"].map((gender) => (
                        <label
                          key={gender}
                          className="flex cursor-pointer items-center gap-2 text-sm text-[#263F52]"
                        >
                          <input
                            type="radio"
                            name="gender"
                            required
                            value={gender}
                            checked={enrollmentForm.gender === gender}
                            onChange={(e) =>
                              updateEnrollmentField("gender", e.target.value)
                            }
                            className="h-4 w-4 accent-[#2d526f]"
                          />

                          {gender}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Student Date of Birth *
                    </label>

                    <input
                      type="date"
                      required
                      value={enrollmentForm.dateOfBirth}
                      onChange={(e) =>
                        updateEnrollmentField("dateOfBirth", e.target.value)
                      }
                      max={new Date().toISOString().split("T")[0]}
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  {/* Course Dropdown */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Course *
                    </label>

                    <select
                      required
                      value={enrollmentForm.course}
                      onChange={(e) =>
                        updateEnrollmentField("course", e.target.value)
                      }
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="">Select Course</option>

                      {courses.map((course) => (
                        <option
                          key={course.id}
                          value={course.title}
                          disabled={course.allowEnrollment === false}
                        >
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#263F52]">
                      Payment Method *
                    </label>

                    <select
                      required
                      value={enrollmentForm.payment}
                      onChange={(e) =>
                        updateEnrollmentField("payment", e.target.value)
                      }
                      className="w-full rounded-xl border border-[#DCE4E9] bg-[#FAFBFC] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="">Select Payment Method</option>
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Online Payment">Online Payment</option>
                    </select>
                  </div>

                  {/* Enroll and Cancel */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263F52]"
                    >
                      <UserPlus className="h-4 w-4" />
                      Enroll
                    </button>

                    <button
                      type="button"
                      onClick={closeEnrollForm}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#5f839b] px-5 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#EAF0F2]"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="py-8 text-center">
                <CheckCircle className="mx-auto h-16 w-16 text-[#3D7A58]" />

                <h3 className="mt-5 text-xl font-bold text-[#263F52]">
                  Request Submitted!
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#71808B]">
                  Your enrollment request for{" "}
                  <strong>{enrollCourse.title}</strong> has been submitted
                  successfully. The administrator will review your request.
                </p>

                <button
                  type="button"
                  onClick={closeEnrollForm}
                  className="mt-6 rounded-xl bg-[#2d526f] px-8 py-3 text-sm font-semibold text-white hover:bg-[#263F52]"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
