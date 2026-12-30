import React, { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../layouts/AdminLayout";
import {
  FaUsers,
  FaChalkboardTeacher,
  FaBookOpen,
  FaWallet,
  FaChartLine,
  FaChartBar,
  FaGraduationCap,
  FaBolt,
  FaPlus,
  FaUserPlus,
  FaCalendarAlt,
  FaClock,
  FaClipboardList,
  FaRobot,
  FaArrowUp,
  FaArrowRight,
  FaSearch,
  FaTimes,
  FaCog,
  FaEye,
} from "react-icons/fa";

const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  courses: "smartEducationCourses",
  payments: "smartEducationPayments",
  activities: "smartEducationActivities",
  events: "smartEducationEvents",
};

const readStorage = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;

    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("LocalStorage error:", error);
    return false;
  }
};

const formatNumber = (number) =>
  new Intl.NumberFormat("en-US").format(Number(number) || 0);

const getMonthName = (date) =>
  new Date(date).toLocaleString("en-US", { month: "short" });

const getCourseName = (course, index) =>
  course.title || course.name || course.courseName || `Course ${index + 1}`;

const getEnrollmentCount = (course) =>
  Math.max(
    0,
    Number(
      course.studentsCount ??
        course.enrolledStudents ??
        course.enrollmentCount ??
        0,
    ),
  );
function MiniTrend({ color = "#729DB2", variant = 0 }) {
  const paths = [
    "M2 36 C12 34 14 25 24 27 S39 35 48 23 S62 17 72 20 S88 7 108 3",
    "M2 34 C13 29 17 32 27 24 S42 29 51 19 S65 24 76 14 S95 12 108 3",
    "M2 37 C13 32 19 28 29 30 S42 19 53 21 S69 13 79 17 S96 6 108 3",
    "M2 35 C13 31 17 20 28 25 S42 30 53 19 S66 22 78 13 S96 9 108 3",
  ];

  const path = paths[variant % paths.length];
  const gradientId = `mini-trend-${variant}`;

  return (
    <svg
      viewBox="0 0 110 45"
      className="mini-trend h-[43px] w-[105px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d={`${path} L108 44 L2 44 Z`}
        fill={`url(#${gradientId})`}
        className="mini-area"
      />

      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="100"
        className="mini-line"
      />

      <circle cx="108" cy="3" r="2.8" fill={color} className="mini-dot" />

      <circle
        cx="108"
        cy="3"
        r="5"
        fill={color}
        opacity="0.25"
        className="mini-pulse"
      />
    </svg>
  );
}
function StatCard({
  title,
  value,
  change,
  icon: Icon,
  color,
  trendColor = "#729DB2",
  variant = 0,
}) {
  return (
    <div className="stat-card group flex min-h-[96px] min-w-0 items-center gap-2.5 overflow-hidden rounded-[17px] border border-[#E9E9E5] bg-white px-3 py-3 shadow-[0_3px_13px_rgba(7,23,57,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_8px_22px_rgba(7,23,57,0.09)] sm:gap-3 sm:px-3.5">
      {/* Icon */}
      <div
        className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full ${color}`}
      >
        <Icon className="text-[21px]" />
      </div>

      {/* Information */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-medium text-[#71808B] sm:text-[11px]">
          {title}
        </p>

        <h3 className="mt-1 truncate text-[20px] font-bold leading-tight text-[#071739] sm:text-[22px]">
          {formatNumber(value)}
        </h3>

        <p className="mt-1 flex items-center gap-1 truncate text-[9px] font-semibold text-[#5C9479]">
          <span>↑</span>
          {change}
        </p>
      </div>

      {/* Animated Mini Chart */}
      <div className="hidden shrink-0 md:block">
        <MiniTrend color={trendColor} variant={variant} />
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, action, onAction }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Icon className="text-lg text-[#345A70]" />
        <h3 className="text-[14px] font-bold text-[#071739]">{title}</h3>
      </div>

      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-2 text-[11px] font-semibold text-[#486382] transition hover:text-[#A68868]"
        >
          {action}
          <FaArrowRight />
        </button>
      )}
    </div>
  );
}

function Modal({ title, icon: Icon, onClose, children, wide = false }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071739]/45 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`max-h-[90vh] w-full ${wide ? "max-w-3xl" : "max-w-xl"} overflow-hidden rounded-2xl bg-white shadow-2xl`}
      >
        <div className="flex items-center justify-between border-b border-[#E9E9E5] px-5 py-4">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="text-lg text-[#345A70]" />}
            <h2 className="text-[16px] font-bold text-[#071739]">{title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F3F4] text-[#486382] transition hover:bg-[#DCE8EC]"
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </div>

        <div className="max-h-[calc(90vh-65px)] overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ message, icon: Icon = FaClipboardList }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF0F2] text-[#486382]">
        <Icon className="text-xl" />
      </div>
      <p className="text-[12px] text-[#899198]">{message}</p>
    </div>
  );
}

function AcademicChart({ onDetails }) {
  return (
    <div className="rounded-2xl border border-[#E9E9E5] bg-white p-4 shadow-sm">
      <SectionTitle
        icon={FaChartBar}
        title="Academic Performance"
        action="View Details"
        onAction={onDetails}
      />

      <div className="mb-3 flex justify-end gap-4 text-[10px] text-[#71808B]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#345A70]" />
          Pass Rate
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A9C7D4]" />
          Average Score
        </span>
      </div>

      <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl bg-[#FAFBFA] px-3 py-5 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF0F2] text-[#345A70]">
          <FaChartLine className="text-xl" />
        </div>
        <h4 className="text-[13px] font-bold text-[#071739]">
          Academic data is not available yet
        </h4>
        <p className="mt-2 max-w-xs text-[10px] leading-5 text-[#899198]">
          Once the Grades and Exams module is connected, real pass rates and
          average scores will appear here.
        </p>
        <button
          type="button"
          onClick={onDetails}
          className="mt-4 flex items-center gap-2 rounded-full bg-[#5f839b] px-4 py-2 text-[10px] font-semibold text-white transition hover:bg-[#263F52]"
        >
          View Academic Status <FaArrowRight />
        </button>
      </div>
    </div>
  );
}

function EnrollmentChart({ courses, onDetails }) {
  const colors = ["#345A70", "#A9C7D4", "#DCC3A5", "#DCE8EC"];

  const categories = courses
    .filter((course) => course.status !== "inactive")
    .map((course, index) => ({
      name: getCourseName(course, index),
      count: getEnrollmentCount(course),
      color: colors[index % colors.length],
    }))
    .slice(0, 4);

  const total = categories.reduce((sum, item) => sum + item.count, 0);
  let currentOffset = 0;

  const segments = categories.map((item) => {
    const percentage = total ? (item.count / total) * 100 : 0;

    const segment = {
      ...item,
      percentage,
      offset: currentOffset,
    };

    currentOffset += percentage;
    return segment;
  });

  return (
    <div className="rounded-2xl border border-[#E9E9E5] bg-white p-4 shadow-sm">
      <SectionTitle
        icon={FaGraduationCap}
        title="Course Enrollment"
        action="View Details"
        onAction={onDetails}
      />

      {categories.length === 0 ? (
        <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
          <FaBookOpen className="mb-3 text-3xl text-[#A9C7D4]" />
          <p className="text-[12px] font-semibold text-[#071739]">
            No courses available
          </p>
          <p className="mt-1 text-[10px] text-[#899198]">
            Add a course to view enrollment statistics.
          </p>
          <button
            type="button"
            onClick={onDetails}
            className="mt-3 text-[10px] font-bold text-[#486382] hover:text-[#A68868]"
          >
            View course details →
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-5 py-2">
          <div className="relative h-[155px] w-[155px] shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r="45"
                fill="none"
                stroke="#EDF0F0"
                strokeWidth="16"
              />

              {total > 0 &&
                segments.map((segment, index) => (
                  <circle
                    key={index}
                    cx="60"
                    cy="60"
                    r="45"
                    fill="none"
                    stroke={segment.color}
                    strokeWidth="16"
                    strokeDasharray={`${segment.percentage * 2.827} 282.7`}
                    strokeDashoffset={`${-segment.offset * 2.827}`}
                    className="transition-all duration-700"
                  />
                ))}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-[22px] text-[#071739]">
                {formatNumber(total)}
              </strong>
              <span className="text-[9px] text-[#71808B]">Enrollments</span>
            </div>
          </div>

          <div className="flex min-w-[120px] flex-1 flex-col gap-3">
            {segments.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2 text-[10px] text-[#526575]">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <strong className="text-[10px] text-[#071739]">
                  {Math.round(item.percentage)}%
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onDetails}
        className="mt-3 w-full rounded-lg bg-[#5f839b] py-2 text-[10px] font-bold text-[#fff] transition hover:bg-[#2d526f]"
      >
        View All Courses
      </button>
    </div>
  );
}

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [events, setEvents] = useState([]);

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
  });

  const [studentForm, setStudentForm] = useState({
    fullName: "",
    email: "",
  });

  const [eventForm, setEventForm] = useState({
    title: "",
    date: "",
    time: "",
  });

  const [formError, setFormError] = useState("");

  const refreshData = () => {
    setStudents(readStorage(STORAGE_KEYS.students));
    setTeachers(readStorage(STORAGE_KEYS.teachers));
    setCourses(readStorage(STORAGE_KEYS.courses));
    setPayments(readStorage(STORAGE_KEYS.payments));
    setActivities(readStorage(STORAGE_KEYS.activities));
    setEvents(readStorage(STORAGE_KEYS.events));
  };

  useEffect(() => {
    refreshData();

    const handleStorage = () => refreshData();
    window.addEventListener("storage", handleStorage);

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const pendingPayments = useMemo(
    () =>
      payments.filter((payment) =>
        ["pending", "unpaid", "waiting"].includes(
          String(payment.status || "").toLowerCase(),
        ),
      ),
    [payments],
  );

  const activeCourses = useMemo(
    () => courses.filter((course) => course.status !== "inactive"),
    [courses],
  );

  const totalEnrollments = useMemo(
    () =>
      activeCourses.reduce(
        (sum, course) => sum + getEnrollmentCount(course),
        0,
      ),
    [activeCourses],
  );

  const filteredActivities = useMemo(
    () =>
      activities.filter((activity) =>
        String(activity.title || activity.description || "")
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [activities, search],
  );

  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .filter((event) => {
        const date = new Date(event.date);
        return !Number.isNaN(date.getTime()) && date >= today;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 4);
  }, [events]);

  const closeModal = () => {
    setModal("");
    setFormError("");
    setSelectedCourse(null);
  };

  const addActivity = (title) => {
    const updated = [
      {
        id: Date.now(),
        title,
        createdAt: new Date().toISOString(),
      },
      ...readStorage(STORAGE_KEYS.activities),
    ].slice(0, 50);

    if (saveStorage(STORAGE_KEYS.activities, updated)) {
      setActivities(updated);
    }
  };

  const handleAddCourse = (event) => {
    event.preventDefault();
    setFormError("");

    const title = courseForm.title.trim();

    if (!title) {
      setFormError("Please enter a course name.");
      return;
    }

    const updated = [
      ...readStorage(STORAGE_KEYS.courses),
      {
        id: Date.now(),
        title,
        description: courseForm.description.trim(),
        studentsCount: 0,
        status: "active",
        createdAt: new Date().toISOString(),
      },
    ];

    if (!saveStorage(STORAGE_KEYS.courses, updated)) {
      setFormError("Unable to save the course.");
      return;
    }

    setCourses(updated);
    addActivity(`New course created: ${title}`);
    setCourseForm({ title: "", description: "" });
    closeModal();
  };

  const handleAddStudent = (event) => {
    event.preventDefault();
    setFormError("");

    const fullName = studentForm.fullName.trim();
    const email = studentForm.email.trim().toLowerCase();

    if (!fullName || !email) {
      setFormError("Please fill in all fields.");
      return;
    }

    const existing = readStorage(STORAGE_KEYS.students).some(
      (student) => String(student.email || "").toLowerCase() === email,
    );

    if (existing) {
      setFormError("This email is already registered.");
      return;
    }

    const updated = [
      ...readStorage(STORAGE_KEYS.students),
      {
        id: Date.now(),
        fullName,
        email,
        role: "student",
        createdAt: new Date().toISOString(),
      },
    ];

    if (!saveStorage(STORAGE_KEYS.students, updated)) {
      setFormError("Unable to register the student.");
      return;
    }

    setStudents(updated);
    addActivity(`New student registered: ${fullName}`);
    setStudentForm({ fullName: "", email: "" });
    closeModal();
  };

  const handleAddEvent = (event) => {
    event.preventDefault();
    setFormError("");

    const { title, date, time } = eventForm;

    if (!title.trim() || !date) {
      setFormError("Please enter an event name and date.");
      return;
    }

    const parsedDate = new Date(`${date}T${time || "00:00"}`);

    if (Number.isNaN(parsedDate.getTime())) {
      setFormError("Please enter a valid date and time.");
      return;
    }

    const updated = [
      ...readStorage(STORAGE_KEYS.events),
      {
        id: Date.now(),
        title: title.trim(),
        date,
        time,
      },
    ].sort((a, b) => new Date(a.date) - new Date(b.date));

    if (!saveStorage(STORAGE_KEYS.events, updated)) {
      setFormError("Unable to save the event.");
      return;
    }

    setEvents(updated);
    addActivity(`New event created: ${title.trim()}`);
    setEventForm({ title: "", date: "", time: "" });
    closeModal();
  };

  const handleDeleteCourse = (courseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this course?",
    );
    if (!confirmed) return;

    const updated = readStorage(STORAGE_KEYS.courses).filter(
      (course) => String(course.id) !== String(courseId),
    );

    if (saveStorage(STORAGE_KEYS.courses, updated)) {
      setCourses(updated);
      addActivity("A course was deleted.");
      setSelectedCourse(null);
    }
  };

  const handleDeleteEvent = (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?",
    );
    if (!confirmed) return;

    const updated = readStorage(STORAGE_KEYS.events).filter(
      (event) => String(event.id) !== String(eventId),
    );

    if (saveStorage(STORAGE_KEYS.events, updated)) {
      setEvents(updated);
      addActivity("An event was deleted.");
    }
  };

  const today = new Date();

  const modalTitle = {
    courses: "Course Enrollment Details",
    courseForm: "Add New Course",
    studentForm: "Register New Student",
    eventForm: "Add New Event",
    activities: "All Recent Activities",
    calendar: "Upcoming Events Calendar",
    reports: "Platform Reports",
    insights: "AI Platform Insights",
    academic: "Academic Performance",
    settings: "Dashboard Settings",
  };

  return (
    <AdminDashboardLayout>
      <div className="min-h-screen p-4 font-sans sm:p-5 lg:p-6">
        {/* Page Heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-[25px] font-bold text-[#071739] sm:text-[29px]">
              Good morning, Administrator!
            </h1>
            <p className="mt-1 text-[12px] text-[#486382] sm:text-[13px]">
              Here's what's happening with your EduSphere platform today.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#E9E9E5] bg-white px-3 py-2 text-[11px] font-semibold text-[#526575] shadow-sm">
            <FaCalendarAlt className="text-[#345A70]" />
            {today.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={students.length}
            change="Live"
            icon={FaUsers}
            color="bg-[#c4d8e7] text-[#2d526f]"
            trendColor="#729DB2"
            variant={0}
          />

          <StatCard
            title="Total Teachers"
            value={teachers.length}
            change="Live"
            icon={FaChalkboardTeacher}
            color="bg-[#c4d8e7] text-[#2d526f]"
            trendColor="#729DB2"
            variant={1}
          />

          <StatCard
            title="Active Courses"
            value={activeCourses.length}
            change="Live"
            icon={FaBookOpen}
            color="bg-[#E8F1EC] text-[#5C9479]"
            trendColor="#A9C7D4"
            variant={2}
          />

          <StatCard
            title="Pending Payments"
            value={pendingPayments.length}
            change="Live"
            icon={FaWallet}
            color="bg-[#F1E8DD] text-[#A68868]"
            trendColor="#DCC3A5"
            variant={3}
          />
        </div>

        {/* Main Charts */}
        <div className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="xl:col-span-6">
            <AcademicChart onDetails={() => setModal("academic")} />
          </div>

          <div className="xl:col-span-3">
            <EnrollmentChart
              courses={courses}
              onDetails={() => setModal("courses")}
            />
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-3">
            <SectionTitle icon={FaBolt} title="Quick Actions" />

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setModal("courseForm")}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#5f839b] text-[11px] font-bold text-white transition hover:bg-[#2d526f]"
              >
                <FaPlus /> Add New Course
              </button>

              <button
                type="button"
                onClick={() => setModal("studentForm")}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#EAF0F2] text-[11px] font-semibold text-[#2d526f] transition hover:bg-[#DCE8EC]"
              >
                <FaUserPlus /> Register Student
              </button>

              <button
                type="button"
                onClick={() => setModal("reports")}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#EAF0F2] text-[11px] font-semibold text-[#2d526f] transition hover:bg-[#DCE8EC]"
              >
                <FaChartBar /> View Reports
              </button>

              <button
                type="button"
                onClick={() => setModal("settings")}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#EAF0F2] text-[11px] font-semibold text-[#2d526f] transition hover:bg-[#DCE8EC]"
              >
                <FaCog /> System Settings
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Panels */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Recent Activities */}
          <div className=" rounded-2xl border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-4">
            <SectionTitle
              icon={FaClock}
              title="Recent Activities"
              action="View All"
              onAction={() => setModal("activities")}
            />

            <div className="mb-4 relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-[#899198]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search activities..."
                className="h-8 w-full rounded-lg border border-[#E9E9E5] pl-8 pr-3 text-[10px] outline-none focus:border-[#2d526f]"
              />
            </div>

            <div className="flex flex-col gap-3">
              {filteredActivities.slice(0, 5).map((activity, index) => (
                <div
                  key={activity.id || index}
                  className="flex items-start gap-2.5"
                >
                  <div className="activity-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#c4d8e7] text-[#2d526f]">
                    <FaClipboardList className="text-[11px]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-[#5f839b]">
                      {activity.title || activity.description}
                    </p>
                    <span className="text-[9px] text-[#9AA1A5]">
                      {activity.createdAt
                        ? new Date(activity.createdAt).toLocaleString()
                        : ""}
                    </span>
                  </div>
                </div>
              ))}

              {filteredActivities.length === 0 && (
                <p className="py-6 text-center text-[11px] text-[#5f839b]">
                  No activities recorded yet.
                </p>
              )}
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="rounded-2xl border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-4">
            <SectionTitle
              icon={FaCalendarAlt}
              title="Upcoming Events"
              action="View Calendar"
              onAction={() => setModal("calendar")}
            />

            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setModal("eventForm")}
                className="flex items-center gap-1 text-[8px] font-semibold text-[#5f839b] hover:text-[#2d526f]"
              >
                <FaPlus className="text-[8px] text-[#5f839b] hover:text-[#2d526f]" />
                Add Event
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center gap-3">
                  <div className="event-icon flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[#c4d8e7] text-[#263F52]">
                    <strong className="text-[15px] leading-4">
                      {new Date(event.date).getDate()}
                    </strong>
                    <span className="text-[9px]">
                      {getMonthName(event.date)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-[#071739]">
                      {event.title}
                    </p>
                    <p className="text-[10px] text-[#5f839b]">
                      {event.time || "Time not specified"}
                    </p>
                  </div>
                </div>
              ))}

              {upcomingEvents.length === 0 && (
                <p className="py-6 text-center text-[11px] text-[#5f839b]">
                  No upcoming events. Add your first event.
                </p>
              )}
            </div>
          </div>

          {/* AI Insights */}
          <div className="ai-insights-card  relative overflow-hidden rounded-2xl border border-[#E1E9EA] bg-gradient-to-br from-[#F0F5F6] to-[#E4EDF0] p-4 text-[#263F52] shadow-sm transition-colors duration-300 dark:border-[#394d5d] dark:from-[#1e2d39] dark:to-[#263744] dark:text-[#e7edf2] xl:col-span-4">
            <div className="mb-4 flex items-center gap-2">
              <FaRobot className="text-xl text-[#2d526f]" />
              <h3 className="text-[14px] font-bold text-[#2d526f]">
                AI Insights
              </h3>
              <span className="ml-auto rounded-full bg-[#A68868] px-2 py-1 text-[9px] font-bold text-white">
                Beta
              </span>
            </div>

            <p className="text-[12px] leading-6 text-[#405568]">
              Your platform currently has{" "}
              <strong>{formatNumber(students.length)}</strong> registered
              students, <strong>{formatNumber(teachers.length)}</strong>{" "}
              teachers and <strong>{formatNumber(activeCourses.length)}</strong>{" "}
              active courses, with{" "}
              <strong>{formatNumber(totalEnrollments)}</strong> recorded
              enrollments.
            </p>

            <button
              type="button"
              onClick={() => setModal("insights")}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#5f839b] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#2d526f]"
            >
              View Details <FaArrowRight className="text-[10px] mt-1" />
            </button>

            <div className="pointer-events-none absolute -bottom-10 -right-8 h-32 w-32 rounded-full bg-white/50 blur-2xl" />
          </div>
        </div>

        {/* Modal: Course Enrollment */}
        {modal === "courses" && (
          <Modal
            title={modalTitle.courses}
            icon={FaGraduationCap}
            onClose={closeModal}
            wide
          >
            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#EAF0F2] p-4">
                <p className="text-[10px] text-[#71808B]">Active Courses</p>
                <strong className="mt-1 block text-2xl text-[#071739]">
                  {activeCourses.length}
                </strong>
              </div>
              <div className="rounded-xl bg-[#F3ECE3] p-4">
                <p className="text-[10px] text-[#71808B]">Total Enrollments</p>
                <strong className="mt-1 block text-2xl text-[#071739]">
                  {formatNumber(totalEnrollments)}
                </strong>
              </div>
              <div className="col-span-2 rounded-xl bg-[#F5F6F4] p-4 sm:col-span-1">
                <p className="text-[10px] text-[#71808B]">Students</p>
                <strong className="mt-1 block text-2xl text-[#071739]">
                  {formatNumber(students.length)}
                </strong>
              </div>
            </div>

            {courses.length === 0 ? (
              <EmptyState
                message="No courses have been created yet. Add your first course."
                icon={FaBookOpen}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[450px] text-left">
                  <thead>
                    <tr className="border-b border-[#E9E9E5] text-[10px] text-[#71808B]">
                      <th className="px-3 py-3">Course</th>
                      <th className="px-3 py-3">Enrollments</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course, index) => (
                      <tr
                        key={course.id || index}
                        className="border-b border-[#F0F1EF] text-[11px]"
                      >
                        <td className="px-3 py-3 font-semibold text-[#263F52]">
                          {getCourseName(course, index)}
                        </td>
                        <td className="px-3 py-3 text-[#526575]">
                          {formatNumber(getEnrollmentCount(course))}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2 py-1 text-[9px] font-bold ${
                              course.status === "inactive"
                                ? "bg-red-50 text-red-600"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {course.status === "inactive"
                              ? "Inactive"
                              : "Active"}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedCourse(course)}
                            className="text-[#486382] hover:text-[#A68868]"
                          >
                            <FaEye />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {selectedCourse && (
              <div className="mt-5 rounded-xl border border-[#DCE8EC] bg-[#F8FAFA] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[13px] font-bold text-[#263F52]">
                    {getCourseName(selectedCourse, 0)}
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(selectedCourse.id)}
                    className="text-[10px] font-semibold text-red-500 hover:text-red-700"
                  >
                    Delete Course
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-[#526575]">
                  {selectedCourse.description ||
                    "No course description available."}
                </p>
                <div className="mt-3 text-[11px] text-[#486382]">
                  Recorded enrollments:{" "}
                  <strong>
                    {formatNumber(getEnrollmentCount(selectedCourse))}
                  </strong>
                </div>
              </div>
            )}
          </Modal>
        )}

        {/* Modal: Add Course */}
        {modal === "courseForm" && (
          <Modal
            title={modalTitle.courseForm}
            icon={FaBookOpen}
            onClose={closeModal}
          >
            <form onSubmit={handleAddCourse} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Course Name
                </label>
                <input
                  value={courseForm.title}
                  onChange={(event) =>
                    setCourseForm({ ...courseForm, title: event.target.value })
                  }
                  placeholder="Enter course name"
                  className="w-full rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={courseForm.description}
                  onChange={(event) =>
                    setCourseForm({
                      ...courseForm,
                      description: event.target.value,
                    })
                  }
                  placeholder="Course description (optional)"
                  className="w-full resize-none rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              {formError && (
                <p className="text-[11px] text-red-600">{formError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#345A70] py-3 text-[12px] font-bold text-white hover:bg-[#263F52]"
              >
                Save Course
              </button>
            </form>
          </Modal>
        )}

        {/* Modal: Register Student */}
        {modal === "studentForm" && (
          <Modal
            title={modalTitle.studentForm}
            icon={FaUserPlus}
            onClose={closeModal}
          >
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Full Name
                </label>
                <input
                  value={studentForm.fullName}
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      fullName: event.target.value,
                    })
                  }
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={studentForm.email}
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      email: event.target.value,
                    })
                  }
                  placeholder="student@example.com"
                  className="w-full rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              {formError && (
                <p className="text-[11px] text-red-600">{formError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#5f839b] py-3 text-[12px] font-bold text-white hover:bg-[#263F52]"
              >
                Register Student
              </button>
            </form>
          </Modal>
        )}

        {/* Modal: Add Event */}
        {modal === "eventForm" && (
          <Modal
            title={modalTitle.eventForm}
            icon={FaCalendarAlt}
            onClose={closeModal}
          >
            <form onSubmit={handleAddEvent} className="space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Event Name
                </label>
                <input
                  value={eventForm.title}
                  onChange={(event) =>
                    setEventForm({ ...eventForm, title: event.target.value })
                  }
                  placeholder="Enter event name"
                  className="w-full rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Date
                </label>
                <input
                  type="date"
                  value={eventForm.date}
                  onChange={(event) =>
                    setEventForm({ ...eventForm, date: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#526575]">
                  Time
                </label>
                <input
                  type="time"
                  value={eventForm.time}
                  onChange={(event) =>
                    setEventForm({ ...eventForm, time: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#E3E8E9] px-3 py-3 text-[12px] outline-none focus:border-[#486382]"
                />
              </div>
              {formError && (
                <p className="text-[11px] text-red-600">{formError}</p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#345A70] py-3 text-[12px] font-bold text-white hover:bg-[#263F52]"
              >
                Save Event
              </button>
            </form>
          </Modal>
        )}

        {/* Modal: Activities */}
        {modal === "activities" && (
          <Modal
            title={modalTitle.activities}
            icon={FaClock}
            onClose={closeModal}
          >
            {activities.length === 0 ? (
              <EmptyState message="No activities have been recorded yet." />
            ) : (
              <div className="space-y-3">
                {activities.map((activity, index) => (
                  <div
                    key={activity.id || index}
                    className="flex gap-3 rounded-xl bg-[#F7F9F9] p-3"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCE8EC] text-[#345A70]">
                      <FaClipboardList />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#071739]">
                        {activity.title || activity.description}
                      </p>
                      <p className="mt-1 text-[9px] text-[#899198]">
                        {activity.createdAt
                          ? new Date(activity.createdAt).toLocaleString()
                          : "Date unavailable"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Modal>
        )}

        {/* Modal: Calendar */}
        {modal === "calendar" && (
          <Modal
            title={modalTitle.calendar}
            icon={FaCalendarAlt}
            onClose={closeModal}
          >
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setModal("eventForm")}
                className="rounded-lg bg-[#345A70] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#263F52]"
              >
                + Add Event
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <EmptyState
                message="There are no upcoming events."
                icon={FaCalendarAlt}
              />
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event, index) => (
                  <div
                    key={event.id || index}
                    className="flex items-center gap-3 rounded-xl border border-[#E9E9E5] p-3"
                  >
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-[#EAF0F2] text-[#345A70]">
                      <strong>{new Date(event.date).getDate()}</strong>
                      <span className="text-[9px]">
                        {getMonthName(event.date)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-bold text-[#071739]">
                        {event.title}
                      </p>
                      <p className="text-[10px] text-[#71808B]">
                        {new Date(event.date).toLocaleDateString()} ·{" "}
                        {event.time || "Time not specified"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteEvent(event.id)}
                      className="text-[10px] font-semibold text-red-500 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Modal>
        )}

        {/* Modal: Reports */}
        {modal === "reports" && (
          <Modal
            title={modalTitle.reports}
            icon={FaChartBar}
            onClose={closeModal}
          >
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Total Students", students.length, FaUsers],
                ["Total Teachers", teachers.length, FaChalkboardTeacher],
                ["Active Courses", activeCourses.length, FaBookOpen],
                ["Pending Payments", pendingPayments.length, FaWallet],
                ["Enrollments", totalEnrollments, FaGraduationCap],
                ["Upcoming Events", upcomingEvents.length, FaCalendarAlt],
              ].map(([label, value, Icon]) => (
                <div key={label} className="rounded-xl bg-[#F2F6F6] p-4">
                  <Icon className="text-lg text-[#486382]" />
                  <p className="mt-3 text-[10px] text-[#71808B]">{label}</p>
                  <strong className="text-xl text-[#071739]">
                    {formatNumber(value)}
                  </strong>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[10px] leading-5 text-[#899198]">
              These figures are calculated from the records currently saved in
              your browser's LocalStorage.
            </p>
          </Modal>
        )}

        {/* Modal: AI Insights */}
        {modal === "insights" && (
          <Modal
            title={modalTitle.insights}
            icon={FaRobot}
            onClose={closeModal}
          >
            <div className="space-y-3">
              <div className="rounded-xl bg-[#F0F5F6] p-4">
                <p className="text-[11px] font-bold text-[#071739]">
                  Platform Overview
                </p>
                <p className="mt-2 text-[11px] leading-6 text-[#526575]">
                  EduSphere currently has {formatNumber(students.length)}{" "}
                  students, {formatNumber(teachers.length)} teachers and{" "}
                  {formatNumber(activeCourses.length)} active courses.
                </p>
              </div>

              <div className="rounded-xl bg-[#F7F5F0] p-4">
                <p className="text-[11px] font-bold text-[#071739]">
                  Enrollment Overview
                </p>
                <p className="mt-2 text-[11px] leading-6 text-[#526575]">
                  {formatNumber(totalEnrollments)} enrollments are recorded in
                  course records. This value depends on the enrollment counts
                  saved with each course.
                </p>
              </div>

              <div className="rounded-xl bg-[#FDF4F2] p-4">
                <p className="text-[11px] font-bold text-[#071739]">
                  Pending Payments
                </p>
                <p className="mt-2 text-[11px] leading-6 text-[#526575]">
                  There are {formatNumber(pendingPayments.length)} payments
                  marked as pending, unpaid or waiting.
                </p>
              </div>

              <p className="text-[10px] text-[#899198]">
                These are rule-based summaries of your saved data, not
                AI-generated predictions.
              </p>
            </div>
          </Modal>
        )}

        {/* Modal: Academic Performance */}
        {modal === "academic" && (
          <Modal
            title={modalTitle.academic}
            icon={FaChartLine}
            onClose={closeModal}
          >
            <EmptyState
              message="The Grades and Exams module has not been connected yet. Once it is ready, real pass rates and average scores will appear here."
              icon={FaGraduationCap}
            />
          </Modal>
        )}

        {/* Modal: Settings */}
        {modal === "settings" && (
          <Modal title={modalTitle.settings} icon={FaCog} onClose={closeModal}>
            <div className="space-y-3">
              <div className="rounded-xl bg-[#F2F6F6] p-4">
                <p className="text-[11px] font-bold text-[#071739]">
                  Local Data Storage
                </p>
                <p className="mt-2 text-[10px] leading-5 text-[#71808B]">
                  Your dashboard currently saves its records in this browser's
                  LocalStorage.
                </p>
              </div>

              <div className="rounded-xl bg-[#F2F6F6] p-4">
                <p className="text-[11px] font-bold text-[#071739]">
                  Stored Records
                </p>
                <p className="mt-2 text-[10px] leading-5 text-[#71808B]">
                  Students: {students.length} · Teachers: {teachers.length} ·
                  Courses: {courses.length} · Events: {events.length}
                </p>
              </div>

              <button
                type="button"
                onClick={refreshData}
                className="w-full rounded-xl bg-[#5f839b] py-3 text-[11px] font-bold text-white hover:bg-[#263F52]"
              >
                Refresh Dashboard Data
              </button>
            </div>
          </Modal>
        )}
      </div>
    </AdminDashboardLayout>
  );
}
