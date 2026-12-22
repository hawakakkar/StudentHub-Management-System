import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  Search,
  Download,
  BarChart3,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  BookOpen,
  Filter,
  CalendarRange,
} from "lucide-react";
import { loadCourses } from "../../components/admin/courses/courseStorage";

const ATTENDANCE_KEY = "edusphere_attendance_records_v1";

const todayISO = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const readAttendance = () => {
  try {
    const value = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `attendance_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const safeDate = (value) => {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const percent = (present, total) =>
  total > 0 ? Math.round((present / total) * 1000) / 10 : 0;

const Panel = ({ children, className = "" }) => (
  <section
    className={`rounded-[18px] border border-[#E5EEF5] bg-white shadow-[0_3px_14px_rgba(45,82,111,0.05)] ${className}`}
  >
    {children}
  </section>
);

const StatCard = ({
  title,
  value,
  detail,
  icon: Icon,
  iconClass,
  valueDetail,
}) => (
  <Panel className="flex min-h-[92px] items-center gap-4 px-5 py-4">
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
    >
      <Icon className="h-6 w-6" />
    </div>
    <div className="min-w-0">
      <p className="text-[12px] font-medium text-[#486382]">{title}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-2">
        <strong className="text-[25px] leading-none text-[#173F70]">
          {value}
        </strong>
        {valueDetail && (
          <span className="text-[11px] font-semibold text-[#38B98E]">
            {valueDetail}
          </span>
        )}
      </div>
      <p className="mt-1 text-[10px] text-[#8295A7]">{detail}</p>
    </div>
  </Panel>
);

const Attendance = () => {
  const [courses, setCourses] = useState(() => loadCourses());
  const [records, setRecords] = useState(() => readAttendance());
  const [studentFilter, setStudentFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [period, setPeriod] = useState("30 Days");
  const [viewed, setViewed] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    date: todayISO(),
    courseId: "",
    present: "",
    total: "",
    status: "High",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    const refresh = () => setCourses(loadCourses());
    window.addEventListener("storage", refresh);
    window.addEventListener("edusphere-data-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("edusphere-data-updated", refresh);
    };
  }, []);

  const filteredRecords = useMemo(() => {
    const now = new Date();
    let from = startDate;
    let to = endDate;
    if (!from && !to && period !== "All Time") {
      const days = period === "7 Days" ? 7 : period === "3 Months" ? 90 : 30;
      const d = new Date(now);
      d.setDate(d.getDate() - days + 1);
      from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      to = todayISO();
    }
    return records
      .filter((record) => {
        const course = courses.find(
          (item) => String(item.id) === String(record.courseId),
        );
        const courseName = course?.title || record.courseTitle || "";
        const studentName = record.studentName || "";
        const matchesStudent =
          studentFilter === "All" ||
          studentName.toLowerCase() === studentFilter.toLowerCase();
        const matchesCourse =
          courseFilter === "All" ||
          String(record.courseId) === String(courseFilter);
        const matchesFrom = !from || record.date >= from;
        const matchesTo = !to || record.date <= to;
        return (
          matchesStudent &&
          matchesCourse &&
          matchesFrom &&
          matchesTo &&
          courseName
        );
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [
    records,
    courses,
    studentFilter,
    courseFilter,
    startDate,
    endDate,
    period,
  ]);

  const students = useMemo(
    () =>
      [
        ...new Set(
          records
            .map((item) => String(item.studentName || "").trim())
            .filter(Boolean),
        ),
      ].sort(),
    [records],
  );

  const todayRecords = records.filter((item) => item.date === todayISO());
  const todayTotal = todayRecords.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0,
  );
  const todayPresent = todayRecords.reduce(
    (sum, item) => sum + Number(item.present || 0),
    0,
  );
  const todayAbsent = Math.max(0, todayTotal - todayPresent);
  const allTotal = filteredRecords.reduce(
    (sum, item) => sum + Number(item.total || 0),
    0,
  );
  const allPresent = filteredRecords.reduce(
    (sum, item) => sum + Number(item.present || 0),
    0,
  );
  const average = percent(allPresent, allTotal);

  const courseBreakdown = useMemo(() => {
    const map = new Map();
    filteredRecords.forEach((record) => {
      const key = String(record.courseId);
      const course = courses.find((item) => String(item.id) === key);
      const name = course?.title || record.courseTitle || "Unknown Course";
      const current = map.get(key) || { name, present: 0, total: 0 };
      current.present += Number(record.present || 0);
      current.total += Number(record.total || 0);
      map.set(key, current);
    });
    return [...map.values()]
      .map((item) => ({ ...item, rate: percent(item.present, item.total) }))
      .sort((a, b) => b.rate - a.rate);
  }, [filteredRecords, courses]);

  const trend = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      const dayRecords = filteredRecords.filter((item) => item.date === key);
      const total = dayRecords.reduce(
        (sum, item) => sum + Number(item.total || 0),
        0,
      );
      const present = dayRecords.reduce(
        (sum, item) => sum + Number(item.present || 0),
        0,
      );
      days.push({
        key,
        label: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        rate: percent(present, total),
      });
    }
    return days;
  }, [filteredRecords]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      date: todayISO(),
      courseId: courses[0] ? String(courses[0].id) : "",
      present: "",
      total: "",
      status: "High",
    });
    setError("");
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditingId(record.id);
    setForm({
      date: record.date,
      courseId: String(record.courseId),
      present: String(record.present),
      total: String(record.total),
      status: record.status || "Good",
    });
    setError("");
    setModalOpen(true);
  };

  const saveRecord = (event) => {
    event.preventDefault();
    const course = courses.find(
      (item) => String(item.id) === String(form.courseId),
    );
    const present = Number(form.present);
    const total = Number(form.total);
    if (!course) return setError("Please select a valid course.");
    if (!form.date || Number.isNaN(Date.parse(`${form.date}T00:00:00`)))
      return setError("Please select a valid date.");
    if (
      !Number.isInteger(present) ||
      !Number.isInteger(total) ||
      total <= 0 ||
      present < 0 ||
      present > total
    ) {
      return setError(
        "Enter valid student counts. Present students cannot exceed total students.",
      );
    }
    const duplicate = records.some(
      (item) =>
        item.id !== editingId &&
        item.date === form.date &&
        String(item.courseId) === String(form.courseId),
    );
    if (duplicate)
      return setError(
        "An attendance record already exists for this course and date. Edit that record instead.",
      );
    const rate = percent(present, total);
    const record = {
      id: editingId || makeId(),
      date: form.date,
      courseId: String(course.id),
      courseTitle: course.title,
      present,
      total,
      rate,
      status: rate >= 95 ? "High" : rate >= 85 ? "Good" : "Low",
      updatedAt: new Date().toISOString(),
    };
    setRecords((old) =>
      editingId
        ? old.map((item) => (item.id === editingId ? record : item))
        : [record, ...old],
    );
    setModalOpen(false);
  };

  const exportCSV = () => {
    const rows = [
      [
        "Date",
        "Course",
        "Students Present",
        "Total Students",
        "Attendance Rate",
        "Status",
      ],
      ...filteredRecords.map((item) => [
        item.date,
        courses.find((course) => String(course.id) === String(item.courseId))
          ?.title ||
          item.courseTitle ||
          "",
        item.present,
        item.total,
        `${percent(Number(item.present), Number(item.total))}%`,
        item.status || "",
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "attendance-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const visibleRecords = showAll
    ? filteredRecords
    : filteredRecords.slice(0, 5);
  const maxRate = Math.max(100, ...trend.map((item) => item.rate));
  const points = trend
    .map(
      (item, index) =>
        `${30 + index * 105},${150 - (item.rate / maxRate) * 125}`,
    )
    .join(" ");

  return (
    <AdminLayout>
      <div className="min-h-full space-y-4  pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 px-1 pt-1">
          <div className="flex items-center gap-4">
            <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-gradient-to-br from-[#72D4F0] to-[#398DD4] text-white shadow-md">
              <CalendarDays className="h-10 w-10" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-[#3995D7]">
                Student Attendance
              </p>
              <h1 className="mt-0.5 text-[27px] font-bold tracking-tight text-[#123F78]">
                Attendance
              </h1>
              <p className="mt-1 text-[13px] text-[#315D8C]">
                Track and manage student attendance
              </p>
            </div>
          </div>
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl bg-[#398FD5] px-5 py-3 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#287DC1]"
          >
            <Download className="h-4 w-4" /> Export Report
          </button>
        </div>

        <Panel className="flex flex-wrap items-center gap-3 p-3">
          <label className="relative min-w-[190px] flex-1">
            <select
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#DCEAF7] bg-white px-4 py-3 pr-9 text-[13px] text-[#17477F] outline-none focus:border-[#62A8E3]"
            >
              <option value="All">All Students</option>
              {students.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17477F]" />
          </label>
          <label className="relative min-w-[190px] flex-1">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#DCEAF7] bg-white px-4 py-3 pr-9 text-[13px] text-[#17477F] outline-none focus:border-[#62A8E3]"
            >
              <option value="All">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={String(course.id)}>
                  {course.title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17477F]" />
          </label>
          <div className="flex min-w-[250px] flex-[1.2] items-center gap-2 rounded-xl border border-[#DCEAF7] bg-white px-3 py-2">
            <CalendarRange className="h-4 w-4 shrink-0 text-[#4B8BC1]" />
            <input
              aria-label="Start date"
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriod("Custom");
              }}
              className="min-w-0 w-full text-[11px] text-[#52718F] outline-none"
            />
            <span className="text-[#A0B4C8]">—</span>
            <input
              aria-label="End date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriod("Custom");
              }}
              className="min-w-0 w-full text-[11px] text-[#52718F] outline-none"
            />
          </div>
          <button
            onClick={() => {
              setViewed(true);
              setStartDate("");
              setEndDate("");
            }}
            className="ml-auto flex items-center justify-center gap-2 rounded-xl bg-[#398FD5] px-5 py-3 text-[12px] font-semibold text-white transition hover:bg-[#287DC1]"
          >
            <BarChart3 className="h-4 w-4" /> View Attendance
          </button>
        </Panel>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Students"
            value={todayTotal.toLocaleString()}
            detail="Across today's attendance records"
            icon={Users}
            iconClass="bg-[#E8F4FF] text-[#4C9CDD]"
          />
          <StatCard
            title="Present Today"
            value={todayPresent.toLocaleString()}
            detail="Students marked present"
            icon={CheckCircle2}
            iconClass="bg-[#E2F8F1] text-[#43C69A]"
            valueDetail={
              todayTotal ? `${percent(todayPresent, todayTotal)}%` : ""
            }
          />
          <StatCard
            title="Absent Today"
            value={todayAbsent.toLocaleString()}
            detail="Students not present"
            icon={CalendarDays}
            iconClass="bg-[#EAF3FF] text-[#5599D5]"
            valueDetail={
              todayTotal ? `${percent(todayAbsent, todayTotal)}%` : ""
            }
          />
          <StatCard
            title="Average Attendance"
            value={`${average}%`}
            detail="For the selected date range"
            icon={Clock3}
            iconClass="bg-[#E8F4FF] text-[#4C9CDD]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[1.55fr_1fr]">
          <Panel className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#123F78]">
                <BarChart3 className="h-5 w-5 text-[#4B9CDD]" /> Attendance
                Overview
              </h2>
              <div className="flex rounded-xl bg-[#F0F6FC] p-1">
                {["7 Days", "30 Days", "3 Months"].map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setPeriod(item);
                      setStartDate("");
                      setEndDate("");
                    }}
                    className={`rounded-lg px-3 py-1.5 text-[10px] font-semibold ${period === item ? "bg-[#D8ECFF] text-[#287DC1]" : "text-[#53718E]"}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative h-[190px] pl-10 pr-2 pt-2">
              <div className="absolute inset-x-10 top-2 bottom-7 flex flex-col justify-between text-[10px] text-[#315D8C]">
                {[100, 75, 50, 25, 0].map((n) => (
                  <div key={n} className="relative border-t border-[#E8F0F7]">
                    <span className="absolute -left-9 -top-2.5">{n}%</span>
                  </div>
                ))}
              </div>
              <svg
                viewBox="0 0 690 165"
                preserveAspectRatio="none"
                className="absolute inset-x-10 top-2 h-[160px] w-[calc(100%-3rem)] overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="attendanceFill"
                    x1="0"
                    x2="0"
                    y1="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#62B4F2" stopOpacity=".30" />
                    <stop offset="100%" stopColor="#62B4F2" stopOpacity=".02" />
                  </linearGradient>
                </defs>
                <polygon
                  points={`30,150 ${points} 660,150`}
                  fill="url(#attendanceFill)"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="#4DA8EA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {trend.map((item, index) => (
                  <circle
                    key={item.key}
                    cx={30 + index * 105}
                    cy={150 - (item.rate / maxRate) * 125}
                    r="4.5"
                    fill="white"
                    stroke="#4DA8EA"
                    strokeWidth="2.5"
                  />
                ))}
              </svg>
              <div className="absolute bottom-0 left-10 right-2 flex justify-between text-[10px] text-[#315D8C]">
                {trend
                  .filter((_, index) => index % 2 === 0 || index === 6)
                  .map((item) => (
                    <span key={item.key}>{item.label}</span>
                  ))}
              </div>
            </div>
          </Panel>

          <Panel className="p-4">
            <h2 className="mb-4 text-[15px] font-bold text-[#123F78]">
              Attendance by Course
            </h2>
            {courseBreakdown.length === 0 ? (
              <div className="flex h-[165px] items-center justify-center text-[12px] text-[#8295A7]">
                No attendance data for this range.
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="relative h-[165px] w-[165px] shrink-0">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: `conic-gradient(${courseBreakdown
                        .slice(0, 5)
                        .map(
                          (item, index) =>
                            `${["#4DA8EA", "#55CDB0", "#F5BD7C", "#A98AE8", "#7CB7D9"][index]} 0 ${item.rate}%, transparent ${item.rate}% 100%`,
                        )
                        .join(", ")})`,
                    }}
                  />
                  <div className="absolute inset-[27px] flex items-center justify-center rounded-full bg-white text-center">
                    <div>
                      <strong className="block text-[22px] text-[#123F78]">
                        {average}%
                      </strong>
                      <span className="text-[10px] text-[#587A9B]">
                        Average
                      </span>
                    </div>
                  </div>
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  {courseBreakdown.slice(0, 5).map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-2 text-[11px]"
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor: [
                            "#4DA8EA",
                            "#55CDB0",
                            "#F5BD7C",
                            "#A98AE8",
                            "#7CB7D9",
                          ][index],
                        }}
                      />
                      <span className="min-w-0 flex-1 truncate text-[#42678D]">
                        {item.name}
                      </span>
                      <strong className="text-[#173F70]">{item.rate}%</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Panel>
        </div>

        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#123F78]">
              <Users className="h-5 w-5 text-[#4B9CDD]" /> Recent Attendance
              Records
            </h2>
            <div className="flex gap-2">
              <button
                onClick={openAdd}
                className="rounded-lg bg-[#398FD5] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#287DC1]"
              >
                + Add Attendance
              </button>
              <button
                onClick={() => setShowAll((v) => !v)}
                className="rounded-lg bg-[#EEF6FD] px-3 py-2 text-[11px] font-semibold text-[#287DC1]"
              >
                {showAll ? "Show Less" : "View All"}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto px-3 pb-3">
            {visibleRecords.length === 0 ? (
              <div className="flex min-h-[150px] flex-col items-center justify-center text-center">
                <CalendarDays className="mb-2 h-8 w-8 text-[#A9C8E2]" />
                <p className="text-[13px] font-semibold text-[#315D8C]">
                  No attendance records yet
                </p>
                <p className="mt-1 text-[11px] text-[#8295A7]">
                  Add an attendance record to start tracking attendance.
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="bg-[#EDF5FC] text-[11px] font-semibold text-[#173F70]">
                    <th className="rounded-l-lg px-4 py-3">Date</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Students Present</th>
                    <th className="px-4 py-3 text-center">Total Students</th>
                    <th className="rounded-r-lg px-4 py-3 text-right">
                      Attendance Rate
                    </th>
                    <th className="px-3 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {visibleRecords.map((record) => {
                    const course = courses.find(
                      (item) => String(item.id) === String(record.courseId),
                    );
                    const rate = percent(
                      Number(record.present),
                      Number(record.total),
                    );
                    const status =
                      rate >= 95 ? "High" : rate >= 85 ? "Good" : "Low";
                    return (
                      <tr
                        key={record.id}
                        className="text-[11px] text-[#315D8C] hover:bg-[#F8FBFE]"
                      >
                        <td className="px-4 py-3">{safeDate(record.date)}</td>
                        <td className="px-4 py-3 font-medium text-[#214F7F]">
                          {course?.title ||
                            record.courseTitle ||
                            "Unknown Course"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-[10px] font-semibold ${status === "High" ? "bg-[#E1F8F0] text-[#35A984]" : status === "Good" ? "bg-[#E5F1FF] text-[#398FD5]" : "bg-[#FFF1E7] text-[#C58A4E]"}`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {record.present}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {record.total}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {rate}%
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-1">
                            <button
                              title="Edit"
                              onClick={() => openEdit(record)}
                              className="rounded-lg p-1.5 text-[#398FD5] hover:bg-[#EAF4FD]"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              title="Delete"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    "Delete this attendance record?",
                                  )
                                )
                                  setRecords((old) =>
                                    old.filter((item) => item.id !== record.id),
                                  );
                              }}
                              className="rounded-lg p-1.5 text-[#C66B6B] hover:bg-[#FFF0F0]"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Panel>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#102F50]/45 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5EEF5] pb-3">
              <div>
                <h3 className="text-[17px] font-bold text-[#173F70]">
                  {editingId ? "Edit Attendance" : "Add Attendance"}
                </h3>
                <p className="mt-1 text-[11px] text-[#8295A7]">
                  Record the attendance for a course and date.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg bg-[#F0F6FC] p-2 text-[#52718F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={saveRecord} className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold text-[#42678D]">
                  Course
                </span>
                <select
                  required
                  value={form.courseId}
                  onChange={(e) =>
                    setForm({ ...form, courseId: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCEAF7] px-3 py-2.5 text-[12px] outline-none focus:border-[#62A8E3]"
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={String(course.id)}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold text-[#42678D]">
                  Date
                </span>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-[#DCEAF7] px-3 py-2.5 text-[12px] outline-none focus:border-[#62A8E3]"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="mb-1.5 block text-[11px] font-semibold text-[#42678D]">
                    Students Present
                  </span>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.present}
                    onChange={(e) =>
                      setForm({ ...form, present: e.target.value })
                    }
                    placeholder="e.g. 42"
                    className="w-full rounded-xl border border-[#DCEAF7] px-3 py-2.5 text-[12px] outline-none focus:border-[#62A8E3]"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-[11px] font-semibold text-[#42678D]">
                    Total Students
                  </span>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.total}
                    onChange={(e) =>
                      setForm({ ...form, total: e.target.value })
                    }
                    placeholder="e.g. 50"
                    className="w-full rounded-xl border border-[#DCEAF7] px-3 py-2.5 text-[12px] outline-none focus:border-[#62A8E3]"
                  />
                </label>
              </div>
              {error && (
                <p className="rounded-lg bg-[#FFF0F0] px-3 py-2 text-[11px] text-[#B65C5C]">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-[#E5EEF5] pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DCEAF7] px-4 py-2.5 text-[11px] font-semibold text-[#52718F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#398FD5] px-5 py-2.5 text-[11px] font-semibold text-white hover:bg-[#287DC1]"
                >
                  {editingId ? "Update Record" : "Save Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Attendance;
