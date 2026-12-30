import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  BarChart3,
  CalendarDays,
  Download,
  FileBarChart,
  FileText,
  Search,
  Users,
  BookOpen,
  CheckCircle2,
  TrendingUp,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import { loadCourses } from "../../components/admin/courses/courseStorage";

const PROGRESS_KEY = "edusphere_course_progress_v1";
const REPORTS_KEY = "edusphere_progress_reports_v1";

const readJSON = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const normalizeRecord = (record, courses) => {
  const courseIds = Array.isArray(record.courseIds)
    ? record.courseIds.map(String)
    : record.courseId != null
      ? [String(record.courseId)]
      : [];

  const uniqueCourseIds = [...new Set(courseIds)].filter((id) =>
    courses.some((course) => String(course.id) === id),
  );

  const completedCourses = Math.max(
    0,
    Math.min(
      uniqueCourseIds.length,
      Number.isFinite(Number(record.completedCourses))
        ? Number(record.completedCourses)
        : Number(record.progress) >= 100
          ? uniqueCourseIds.length
          : 0,
    ),
  );

  const progress = uniqueCourseIds.length
    ? Math.round((completedCourses / uniqueCourseIds.length) * 100)
    : Math.max(0, Math.min(100, Number(record.progress) || 0));

  return {
    ...record,
    id:
      record.id ||
      `${record.studentId || record.studentName || "student"}_${uniqueCourseIds.join("_")}`,
    studentName: String(record.studentName || "Unknown Student").trim(),
    studentId: String(record.studentId || "").trim(),
    courseIds: uniqueCourseIds,
    completedCourses,
    progress,
    lastActivity:
      record.lastActivity || record.updatedAt || record.createdAt || "",
    status:
      uniqueCourseIds.length && completedCourses === uniqueCourseIds.length
        ? "Completed"
        : completedCourses > 0 || progress > 0
          ? "In Progress"
          : "Not Started",
  };
};

const getRangeStart = (range) => {
  const now = new Date();
  if (range === "All Time") return null;
  const months =
    range === "Last 30 Days" ? 1 : range === "Last 3 Months" ? 3 : 6;
  const start = new Date(now);
  if (range === "Last 30 Days") start.setDate(start.getDate() - 30);
  else start.setMonth(start.getMonth() - months);
  start.setHours(0, 0, 0, 0);
  return start;
};

const formatDate = (value) => {
  const date = toDate(value);
  return date
    ? date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
};

const ProgressBar = ({ value }) => (
  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8F0F5]">
    <div
      className="h-full rounded-full bg-[#5f9ed1] transition-all"
      style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
    />
  </div>
);

const EmptyReportIllustration = () => (
  <svg
    viewBox="0 0 420 245"
    className="mx-auto h-52 w-full max-w-[390px]"
    role="img"
    aria-label="Report illustration"
  >
    <defs>
      <linearGradient id="reportBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#DDF0FF" />
        <stop offset="100%" stopColor="#8FC8F5" />
      </linearGradient>
      <filter id="reportShadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow
          dx="0"
          dy="8"
          stdDeviation="8"
          floodColor="#78B8EA"
          floodOpacity=".2"
        />
      </filter>
    </defs>
    <g fill="#EAF5FE">
      <path d="M35 80c0-12 10-22 22-22 5-17 30-20 39-4 15-2 26 9 26 22 0 10-8 18-19 18H54c-11 0-19-6-19-14Z" />
      <path d="M294 58c0-11 9-20 20-20 5-15 27-18 35-4 13-2 23 8 23 19 0 9-7 16-17 16h-44c-10 0-17-5-17-11Z" />
    </g>
    <g fill="#B8E0FC" opacity=".75">
      <path d="M58 191c-10-27-5-52 7-67 16 16 24 37 18 63 9-28 25-43 42-49 1 25-12 48-38 62Z" />
      <path d="M348 190c10-27 5-52-7-67-16 16-24 37-18 63-9-28-25-43-42-49-1 25 12 48 38 62Z" />
    </g>
    <g filter="url(#reportShadow)">
      <path
        d="M132 30h132l27 27v137a13 13 0 0 1-13 13H132a13 13 0 0 1-13-13V43a13 13 0 0 1 13-13Z"
        fill="#fff"
        stroke="#C7E3FC"
        strokeWidth="4"
      />
      <path
        d="M264 30v23a7 7 0 0 0 7 7h20"
        fill="#E8F5FF"
        stroke="#C7E3FC"
        strokeWidth="3"
      />
      <rect x="148" y="60" width="86" height="9" rx="4.5" fill="#C8E2FA" />
      <rect x="148" y="83" width="121" height="9" rx="4.5" fill="#D8EBFC" />
      <rect x="148" y="106" width="80" height="9" rx="4.5" fill="#D8EBFC" />
      <rect x="151" y="151" width="17" height="34" rx="5" fill="#73B9F0" />
      <rect x="180" y="128" width="17" height="57" rx="5" fill="#5FA9E8" />
      <rect x="209" y="139" width="17" height="46" rx="5" fill="#8CC8F4" />
      <circle
        cx="262"
        cy="147"
        r="36"
        fill="#fff"
        stroke="#6EADE6"
        strokeWidth="11"
      />
      <path
        d="m287 173 35 39"
        stroke="#225B91"
        strokeWidth="17"
        strokeLinecap="round"
      />
      <path
        d="M247 125c8-9 19-12 29-9"
        stroke="#D9EEFF"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  </svg>
);

const ProgressReports = () => {
  const [courses, setCourses] = useState(() => loadCourses());
  const [rawRecords, setRawRecords] = useState(() => readJSON(PROGRESS_KEY));
  const [studentFilter, setStudentFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [dateRange, setDateRange] = useState("Last 6 Months");
  const [generated, setGenerated] = useState(false);
  const [reportRows, setReportRows] = useState([]);
  const [generatedAt, setGeneratedAt] = useState("");
  const [savedReports, setSavedReports] = useState(() => readJSON(REPORTS_KEY));

  useEffect(() => {
    const refresh = () => {
      setCourses(loadCourses());
      setRawRecords(readJSON(PROGRESS_KEY));
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("edusphere-data-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("edusphere-data-updated", refresh);
    };
  }, []);

  const records = useMemo(
    () =>
      rawRecords
        .map((record) => normalizeRecord(record, courses))
        .filter((record) => record.studentName && record.courseIds.length > 0),
    [rawRecords, courses],
  );

  const students = useMemo(() => {
    const map = new Map();
    records.forEach((record) => {
      const key = record.studentId || record.studentName.toLowerCase();
      if (!map.has(key))
        map.set(key, { key, name: record.studentName, id: record.studentId });
    });
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [records]);

  const generateReport = () => {
    const rangeStart = getRangeStart(dateRange);
    const grouped = new Map();

    records.forEach((record) => {
      const activityDate = toDate(record.lastActivity);
      if (rangeStart && (!activityDate || activityDate < rangeStart)) return;
      const studentKey = record.studentId || record.studentName.toLowerCase();
      if (studentFilter !== "All" && studentKey !== studentFilter) return;

      const selectedIds = record.courseIds.filter(
        (id) => courseFilter === "All" || id === String(courseFilter),
      );
      if (!selectedIds.length) return;

      if (!grouped.has(studentKey)) {
        grouped.set(studentKey, {
          key: studentKey,
          studentName: record.studentName,
          studentId: record.studentId,
          courseIds: new Set(),
          completedCourses: 0,
          lastActivity: record.lastActivity,
        });
      }
      const row = grouped.get(studentKey);
      selectedIds.forEach((id) => row.courseIds.add(id));
      row.completedCourses += Math.min(
        record.completedCourses,
        selectedIds.length,
      );
      if (toDate(record.lastActivity) > toDate(row.lastActivity)) {
        row.lastActivity = record.lastActivity;
      }
    });

    const rows = [...grouped.values()]
      .map((row) => {
        const enrolled = row.courseIds.size;
        const completed = Math.min(enrolled, row.completedCourses);
        return {
          ...row,
          courseIds: [...row.courseIds],
          coursesEnrolled: enrolled,
          completedCourses: completed,
          progress: enrolled ? Math.round((completed / enrolled) * 100) : 0,
        };
      })
      .sort((a, b) => a.studentName.localeCompare(b.studentName));

    setReportRows(rows);
    setGenerated(true);
    const now = new Date().toISOString();
    setGeneratedAt(now);

    const snapshot = {
      id: `report_${Date.now()}`,
      generatedAt: now,
      studentFilter,
      courseFilter,
      dateRange,
      rows,
    };
    const nextSaved = [snapshot, ...savedReports].slice(0, 30);
    setSavedReports(nextSaved);
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(nextSaved));
    } catch (error) {
      console.error("Unable to save report history:", error);
    }
  };

  const reportStats = useMemo(() => {
    const totalStudents = reportRows.length;
    const totalCourses = reportRows.reduce(
      (sum, row) => sum + row.coursesEnrolled,
      0,
    );
    const completedCourses = reportRows.reduce(
      (sum, row) => sum + row.completedCourses,
      0,
    );
    const average = totalCourses
      ? Math.round((completedCourses / totalCourses) * 100)
      : 0;
    return { totalStudents, totalCourses, completedCourses, average };
  }, [reportRows]);

  const exportCSV = () => {
    if (!generated) return;
    const headers = [
      "Student",
      "Student ID",
      "Courses Enrolled",
      "Completed Courses",
      "Progress",
      "Courses",
      "Last Activity",
    ];
    const lines = reportRows.map((row) => [
      row.studentName,
      row.studentId,
      row.coursesEnrolled,
      row.completedCourses,
      `${row.progress}%`,
      row.courseIds
        .map(
          (id) =>
            courses.find((course) => String(course.id) === id)?.title ||
            "Unknown",
        )
        .join("; "),
      formatDate(row.lastActivity),
    ]);
    const csv = [headers, ...lines]
      .map((line) =>
        line
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `edusphere-progress-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const clearReport = () => {
    setGenerated(false);
    setReportRows([]);
    setGeneratedAt("");
  };

  const selectedCourseName = (ids) =>
    ids
      .map(
        (id) =>
          courses.find((course) => String(course.id) === String(id))?.title ||
          "Unknown Course",
      )
      .join(", ");

  const statCards = [
    {
      title: "Students Included",
      value: reportStats.totalStudents,
      icon: Users,
      tint: "bg-[#E7F3FC] text-[#398DCC]",
    },
    {
      title: "Courses Enrolled",
      value: reportStats.totalCourses,
      icon: BookOpen,
      tint: "bg-[#F4EDE6] text-[#A68868]",
    },
    {
      title: "Completed Courses",
      value: reportStats.completedCourses,
      icon: CheckCircle2,
      tint: "bg-[#E5F4EC] text-[#3D9A70]",
    },
    {
      title: "Average Progress",
      value: `${reportStats.average}%`,
      icon: TrendingUp,
      tint: "bg-[#EAEFF8] text-[#5f839b]",
    },
  ];

  return (
    <AdminLayout>
      <div className="min-h-full space-y-5  p-1">
        <div className="flex flex-wrap items-center justify-between gap-4 px-1 py-2">
          <div className="flex items-center gap-4">
            <div className="flex h-[82px] w-[82px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#62C7EC] to-[#3989D2] text-white shadow-md shadow-[#8FC8F5]/30">
              <BarChart3 className="h-11 w-11" strokeWidth={2.4} />
            </div>
            <div>
              <p className="text-[13px] font-medium text-[#398DCC]">
                Student Progress
              </p>
              <h1 className="text-[27px] font-bold tracking-tight text-[#123F79]">
                Progress Reports
              </h1>
              <p className="mt-1 text-[13px] text-[#285B96]">
                Detailed reports on student performance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={exportCSV}
            disabled={!generated}
            className="inline-flex items-center gap-2 rounded-xl bg-[#398ED4] px-5 py-3 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#2D79BD] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Export Report
          </button>
        </div>

        <section className="overflow-hidden rounded-[18px] border border-[#E5F0FA] bg-white shadow-[0_3px_12px_rgba(53,119,177,0.06)]">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#EDF4FA] px-5 py-4">
            <div className="relative min-w-[190px] flex-1">
              <select
                value={studentFilter}
                onChange={(event) => setStudentFilter(event.target.value)}
                className="h-[46px] w-full appearance-none rounded-xl border border-[#D8E8F8] bg-white px-4 pr-10 text-[13px] text-[#17447D] outline-none focus:border-[#69AEE8] focus:ring-2 focus:ring-[#DDEEFF]"
              >
                <option value="All">All Students</option>
                {students.map((student) => (
                  <option key={student.key} value={student.key}>
                    {student.name}
                    {student.id ? ` (${student.id})` : ""}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17447D]" />
            </div>
            <div className="relative min-w-[190px] flex-1">
              <select
                value={courseFilter}
                onChange={(event) => setCourseFilter(event.target.value)}
                className="h-[46px] w-full appearance-none rounded-xl border border-[#D8E8F8] bg-white px-4 pr-10 text-[13px] text-[#17447D] outline-none focus:border-[#69AEE8] focus:ring-2 focus:ring-[#DDEEFF]"
              >
                <option value="All">All Courses</option>
                {courses.map((course) => (
                  <option key={course.id} value={String(course.id)}>
                    {course.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17447D]" />
            </div>
            <div className="relative min-w-[190px] flex-1">
              <select
                value={dateRange}
                onChange={(event) => setDateRange(event.target.value)}
                className="h-[46px] w-full appearance-none rounded-xl border border-[#D8E8F8] bg-white px-4 pr-10 text-[13px] text-[#17447D] outline-none focus:border-[#69AEE8] focus:ring-2 focus:ring-[#DDEEFF]"
              >
                <option>Last 30 Days</option>
                <option>Last 3 Months</option>
                <option>Last 6 Months</option>
                <option>All Time</option>
              </select>
              <CalendarDays className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#17447D]" />
            </div>
            <button
              type="button"
              onClick={generateReport}
              className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-[#398ED4] px-6 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#2D79BD]"
            >
              <BarChart3 className="h-4 w-4" /> Generate Report
            </button>
          </div>

          {!generated ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center px-6 py-10 text-center">
              <EmptyReportIllustration />
              <h2 className="mt-2 text-[22px] font-bold text-[#123F79]">
                No Report Generated Yet
              </h2>
              <p className="mt-3 max-w-2xl text-[14px] leading-6 text-[#285B96]">
                Select your filters and click on "Generate Report" to view
                detailed progress reports.
              </p>
            </div>
          ) : reportRows.length === 0 ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF4FD] text-[#5f9ed1]">
                <FileBarChart className="h-8 w-8" />
              </div>
              <h2 className="text-[20px] font-bold text-[#123F79]">
                No Matching Records
              </h2>
              <p className="mt-2 max-w-xl text-[13px] text-[#6683A1]">
                No student progress records match the selected filters and date
                range. Try another filter or choose All Time.
              </p>
              <button
                type="button"
                onClick={clearReport}
                className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#D8E8F8] px-4 py-2 text-[12px] font-semibold text-[#2D6FA9] hover:bg-[#F4F9FE]"
              >
                <RefreshCw className="h-4 w-4" /> Reset report
              </button>
            </div>
          ) : (
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[17px] font-bold text-[#123F79]">
                    Generated Progress Report
                  </h2>
                  <p className="mt-1 text-[11px] text-[#7890A8]">
                    Generated {formatDate(generatedAt)} · {dateRange}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearReport}
                  className="rounded-lg border border-[#D8E8F8] px-3 py-2 text-[11px] font-semibold text-[#2D6FA9] hover:bg-[#F4F9FE]"
                >
                  Clear Report
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#E8F1F9] bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-medium text-[#718AA2]">
                            {item.title}
                          </p>
                          <p className="mt-2 text-[25px] font-bold text-[#173F70]">
                            {item.value}
                          </p>
                        </div>
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tint}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="overflow-hidden rounded-xl border border-[#E4EDF6]">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F0F6FC] px-4 py-3">
                  <div className="flex items-center gap-2 text-[13px] font-bold text-[#173F70]">
                    <Users className="h-4 w-4 text-[#398DCC]" /> Student
                    Performance
                  </div>
                  <span className="text-[11px] text-[#6E89A4]">
                    {reportRows.length} students
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left">
                    <thead className="bg-[#F8FBFE]">
                      <tr className="text-[11px] font-semibold text-[#315B86]">
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Courses Enrolled</th>
                        <th className="px-4 py-3">Completed</th>
                        <th className="px-4 py-3">Progress</th>
                        <th className="px-4 py-3">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF3F8]">
                      {reportRows.map((row) => (
                        <tr key={row.key} className="hover:bg-[#FBFDFF]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DCEEFF] text-[10px] font-bold text-[#327BB6]">
                                {row.studentName
                                  .split(" ")
                                  .map((part) => part[0])
                                  .join("")
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </div>
                              <div>
                                <p className="text-[12px] font-semibold text-[#1E4776]">
                                  {row.studentName}
                                </p>
                                <p className="text-[10px] text-[#8AA0B5]">
                                  {row.studentId || "Student"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[12px] text-[#315B86]">
                            {row.coursesEnrolled}
                          </td>
                          <td className="px-4 py-3 text-[12px] text-[#315B86]">
                            {row.completedCourses}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex min-w-[145px] items-center gap-3">
                              <div className="w-24">
                                <ProgressBar value={row.progress} />
                              </div>
                              <span className="text-[11px] font-semibold text-[#398DCC]">
                                {row.progress}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[11px] text-[#6E89A4]">
                            {formatDate(row.lastActivity)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-[10px] text-[#8AA0B5]">
                Course details:{" "}
                {courseFilter === "All"
                  ? "All courses"
                  : courses.find(
                      (course) => String(course.id) === String(courseFilter),
                    )?.title}
              </p>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};

export default ProgressReports;
