import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Users,
  TrendingUp,
  Award,
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  GraduationCap,
  Save,
  AlertCircle,
  Download,
  CheckCircle2,
} from "lucide-react";
import { loadCourses } from "../../components/admin/courses/courseStorage";

const PROGRESS_KEY = "edusphere_course_progress_v1";
const palette = {
  navy: "#263F52",
  blue: "#2d526f",
  mutedBlue: "#5f839b",
  paleBlue: "#c4d8e7",
  beige: "#A68868",
};

const emptyForm = {
  studentName: "",
  studentId: "",
  courseIds: [],
  completedCourses: "0",
  lastActivity: new Date().toISOString().slice(0, 10),
  notes: "",
};

const safeNumber = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};
const createId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `progress_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const getProgress = (record) => {
  const total = Array.isArray(record.courseIds) ? record.courseIds.length : 0;
  return total
    ? Math.round((safeNumber(record.completedCourses) / total) * 100)
    : 0;
};
const getStatus = (record) => {
  const total = record.courseIds?.length || 0;
  const completed = safeNumber(record.completedCourses);
  if (total > 0 && completed >= total) return "Completed";
  if (completed > 0) return "In Progress";
  return "Not Started";
};

// Converts old per-course rows into one record per student. This keeps the same LocalStorage key.
const normalizeRecords = (items) => {
  if (!Array.isArray(items)) return [];
  const grouped = new Map();
  items.forEach((item) => {
    if (!item || !String(item.studentId || "").trim()) return;
    const key = String(item.studentId).trim().toLowerCase();
    if (Array.isArray(item.courseIds)) {
      const previous = grouped.get(key);
      if (!previous)
        grouped.set(key, {
          ...item,
          courseIds: [...new Set(item.courseIds.map(String))],
        });
      else {
        previous.courseIds = [
          ...new Set([...previous.courseIds, ...item.courseIds.map(String)]),
        ];
        previous.completedCourses = Math.max(
          safeNumber(previous.completedCourses),
          safeNumber(item.completedCourses),
        );
      }
      return;
    }
    const previous = grouped.get(key);
    const courseId = String(item.courseId || "");
    if (!previous) {
      grouped.set(key, {
        id: item.id || createId(),
        studentName: item.studentName || "",
        studentId: item.studentId,
        courseIds: courseId ? [courseId] : [],
        completedCourses: safeNumber(item.progress) >= 100 ? 1 : 0,
        lastActivity: item.lastActivity || "",
        notes: item.notes || "",
        updatedAt: item.updatedAt || new Date().toISOString(),
      });
    } else if (courseId && !previous.courseIds.includes(courseId)) {
      previous.courseIds.push(courseId);
      if (safeNumber(item.progress) >= 100) previous.completedCourses += 1;
      if (String(item.lastActivity || "") > String(previous.lastActivity || ""))
        previous.lastActivity = item.lastActivity;
    }
  });
  return [...grouped.values()].map((item) => ({
    ...item,
    courseIds: [...new Set((item.courseIds || []).map(String))],
    completedCourses: Math.min(
      Math.max(0, safeNumber(item.completedCourses)),
      (item.courseIds || []).length,
    ),
  }));
};

const readProgress = () => {
  try {
    return normalizeRecords(
      JSON.parse(localStorage.getItem(PROGRESS_KEY) || "[]"),
    );
  } catch {
    return [];
  }
};

const ProgressBar = ({ value }) => (
  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAF0F5]">
    <div
      className="h-full rounded-full bg-[#5f839b] transition-all"
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
);

const StatCard = ({ title, value, subtitle, icon: Icon, tone }) => (
  <div className="flex min-h-[104px] items-center justify-between rounded-2xl border border-[#E7EEF3] bg-white px-4 py-4 shadow-[0_3px_14px_rgba(38,63,82,0.05)]">
    <div>
      <p className="text-xs font-medium text-[#5f839b]">{title}</p>
      <p className="mt-1 text-[26px] font-bold leading-none text-[#263F52]">
        {value}
      </p>
      <p className="mt-2 text-[10px] text-[#8A9AA6]">{subtitle}</p>
    </div>
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-full ${tone}`}
    >
      <Icon className="h-5 w-5" />
    </div>
  </div>
);

export default function CourseProgress() {
  const [courses, setCourses] = useState(() => loadCourses());
  const [records, setRecords] = useState(() => readProgress());
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [courseSearch, setCourseSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(records));
    } catch (error) {
      console.error("Could not save course progress:", error);
    }
  }, [records]);

  useEffect(() => {
    const refresh = () => {
      setCourses(loadCourses());
      setRecords(readProgress());
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("edusphere-data-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("edusphere-data-updated", refresh);
    };
  }, []);

  const validRecords = useMemo(
    () =>
      records.filter(
        (r) =>
          r &&
          String(r.studentName || "").trim() &&
          courses.some((c) =>
            r.courseIds?.some((id) => String(id) === String(c.id)),
          ),
      ),
    [records, courses],
  );

  const stats = useMemo(() => {
    const totalCourseSelections = validRecords.reduce(
      (sum, r) => sum + (r.courseIds?.length || 0),
      0,
    );
    const completed = validRecords.reduce(
      (sum, r) => sum + safeNumber(r.completedCourses),
      0,
    );
    const average = totalCourseSelections
      ? Math.round((completed / totalCourseSelections) * 100)
      : 0;
    return {
      students: validRecords.length,
      tracked: totalCourseSelections,
      completed,
      average,
    };
  }, [validRecords]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return validRecords.filter((r) => {
      const selectedCourses = courses.filter((c) =>
        r.courseIds?.includes(String(c.id)),
      );
      const matchesSearch = [
        r.studentName,
        r.studentId,
        ...selectedCourses.map((c) => c.title),
      ].some((v) =>
        String(v || "")
          .toLowerCase()
          .includes(q),
      );
      const matchesCourse =
        courseFilter === "All" || r.courseIds?.includes(String(courseFilter));
      return (
        matchesSearch &&
        matchesCourse &&
        (statusFilter === "All" || getStatus(r) === statusFilter)
      );
    });
  }, [validRecords, courses, search, courseFilter, statusFilter]);

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const currentItems = filteredRecords.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );

  const courseSummary = useMemo(
    () =>
      courses.map((course) => {
        const students = validRecords.filter((r) =>
          r.courseIds?.includes(String(course.id)),
        );
        const completed = students.filter(
          (r) =>
            safeNumber(r.completedCourses) > 0 && getStatus(r) === "Completed",
        ).length;
        const inProgress = students.filter(
          (r) => getStatus(r) === "In Progress",
        ).length;
        const average = students.length
          ? Math.round(
              students.reduce((s, r) => s + getProgress(r), 0) /
                students.length,
            )
          : 0;
        return {
          ...course,
          trackedStudents: students.length,
          completed,
          inProgress,
          average,
        };
      }),
    [courses, validRecords],
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setCourseSearch("");
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingId(record.id);
    setForm({
      studentName: record.studentName || "",
      studentId: record.studentId || "",
      courseIds: (record.courseIds || []).map(String),
      completedCourses: String(record.completedCourses ?? 0),
      lastActivity:
        record.lastActivity || new Date().toISOString().slice(0, 10),
      notes: record.notes || "",
    });
    setCourseSearch("");
    setError("");
    setModalOpen(true);
  };

  const toggleCourse = (id) =>
    setForm((prev) => {
      const courseIds = prev.courseIds.includes(String(id))
        ? prev.courseIds.filter((x) => x !== String(id))
        : [...prev.courseIds, String(id)];
      return {
        ...prev,
        courseIds,
        completedCourses: String(
          Math.min(safeNumber(prev.completedCourses), courseIds.length),
        ),
      };
    });

  const handleSave = (event) => {
    event.preventDefault();
    setError("");
    const latestCourses = loadCourses();
    setCourses(latestCourses);
    const selectedIds = [...new Set(form.courseIds.map(String))].filter((id) =>
      latestCourses.some((c) => String(c.id) === id),
    );
    if (!form.studentName.trim()) return setError("Student name is required.");
    if (!form.studentId.trim()) return setError("Student ID is required.");
    if (!selectedIds.length)
      return setError("Please select at least one course.");
    const completed = Number(form.completedCourses);
    if (
      !Number.isInteger(completed) ||
      completed < 0 ||
      completed > selectedIds.length
    )
      return setError(
        `Completed courses must be between 0 and ${selectedIds.length}.`,
      );
    if (!form.lastActivity || Number.isNaN(Date.parse(form.lastActivity)))
      return setError("Please select a valid activity date.");

    const normalizedId = form.studentId.trim().toLowerCase();
    const duplicate = records.some(
      (r) =>
        String(r.studentId || "")
          .trim()
          .toLowerCase() === normalizedId && r.id !== editingId,
    );
    if (duplicate)
      return setError(
        "This student already has a progress row. Edit that existing record instead.",
      );

    const updated = {
      id: editingId || createId(),
      studentName: form.studentName.trim(),
      studentId: form.studentId.trim(),
      courseIds: selectedIds,
      completedCourses: completed,
      lastActivity: form.lastActivity,
      notes: form.notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    setRecords((prev) =>
      editingId
        ? prev.map((r) => (r.id === editingId ? updated : r))
        : [updated, ...prev],
    );
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this student's progress record?",
      )
    )
      setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const getCourseNames = (record) =>
    courses
      .filter((c) => record.courseIds?.includes(String(c.id)))
      .map((c) => c.title);

  const exportCsv = () => {
    const headers = [
      "Student",
      "Student ID",
      "Courses Enrolled",
      "Completed Courses",
      "Progress",
      "Status",
      "Last Activity",
    ];
    const rows = filteredRecords.map((r) => [
      r.studentName,
      r.studentId,
      getCourseNames(r).join("; "),
      r.completedCourses,
      getProgress(r) + "%",
      getStatus(r),
      r.lastActivity,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "course-progress-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleCourses = courses.filter((c) =>
    String(c.title || "")
      .toLowerCase()
      .includes(courseSearch.toLowerCase()),
  );

  return (
    <AdminLayout>
      <div className="min-h-full space-y-5  p-1 sm:p-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-white shadow-md">
              <TrendingUp className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#5f839b]">
                Student Analytics
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#263F52] sm:text-[30px]">
                Course Progress
              </h1>
              <p className="mt-1 text-sm text-[#5f839b]">
                Track and monitor student learning progress
              </p>
            </div>
          </div>
          <button
            onClick={exportCsv}
            className="flex items-center gap-2 rounded-xl bg-[#2d526f] px-4 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#263F52]"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Students"
            value={stats.students.toLocaleString()}
            subtitle="Unique students tracked"
            icon={Users}
            tone="bg-[#E7F2FA] text-[#2d526f]"
          />
          <StatCard
            title="Courses Enrolled"
            value={stats.tracked.toLocaleString()}
            subtitle="Selected course assignments"
            icon={GraduationCap}
            tone="bg-[#F4EEE7] text-[#A68868]"
          />
          <StatCard
            title="Completed Courses"
            value={stats.completed.toLocaleString()}
            subtitle="Courses completed by students"
            icon={CheckCircle2}
            tone="bg-[#E6F3EC] text-[#3B8060]"
          />
          <StatCard
            title="Average Progress"
            value={`${stats.average}%`}
            subtitle="Completed / enrolled courses"
            icon={Award}
            tone="bg-[#EAF2F7] text-[#5f839b]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_0.85fr]">
          <section className="rounded-2xl border border-[#E7EEF3] bg-white p-4 shadow-[0_3px_14px_rgba(38,63,82,0.05)]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#5f839b]" />
                <h2 className="text-base font-bold text-[#263F52]">
                  Progress Overview
                </h2>
              </div>
              <span className="rounded-lg bg-[#EFF5F9] px-3 py-1.5 text-[11px] font-medium text-[#2d526f]">
                By enrolled courses
              </span>
            </div>
            <div className="flex h-[190px] items-end justify-around gap-3 border-b border-l border-[#E7EEF3] px-3 pt-4">
              {courseSummary.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  className="flex h-full min-w-0 flex-1 items-end justify-center gap-1"
                >
                  <div
                    className="w-5 rounded-t-md bg-[#5f839b]"
                    style={{ height: `${c.average}%` }}
                    title={`${c.average}% completed`}
                  />
                  <div
                    className="w-5 rounded-t-md bg-[#A68868]"
                    style={{ height: `${Math.max(0, 100 - c.average)}%` }}
                    title={`${100 - c.average}% remaining`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-around gap-2 text-[9px] text-[#71899A]">
              {courseSummary.slice(0, 6).map((c) => (
                <span key={c.id} className="max-w-[75px] truncate">
                  {c.title}
                </span>
              ))}
            </div>
            <div className="mt-3 flex justify-center gap-5 text-[11px] text-[#5f839b]">
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#5f839b]" />
                Completed
              </span>
              <span className="flex items-center gap-1.5">
                <i className="h-2.5 w-2.5 rounded-full bg-[#A68868]" />
                Remaining
              </span>
            </div>
          </section>
          <section className="rounded-2xl border border-[#E7EEF3] bg-white p-4 shadow-[0_3px_14px_rgba(38,63,82,0.05)]">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#5f839b]" />
              <h2 className="text-base font-bold text-[#263F52]">
                Progress Distribution
              </h2>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 py-3">
              <div
                className="relative h-40 w-40 rounded-full"
                style={{
                  background: `conic-gradient(#5f839b 0% ${stats.average}%, #A68868 ${stats.average}% 100%)`,
                }}
              >
                <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white text-center">
                  <strong className="text-3xl text-[#263F52]">
                    {stats.average}%
                  </strong>
                  <span className="text-xs text-[#5f839b]">
                    Overall
                    <br />
                    Progress
                  </span>
                </div>
              </div>
              <div className="space-y-3 text-xs text-[#5f839b]">
                <div>
                  <p className="flex items-center gap-2">
                    <i className="h-3 w-3 rounded-full bg-[#5f839b]" />
                    Completed
                  </p>
                  <strong className="ml-5 text-base text-[#263F52]">
                    {stats.completed} (
                    {stats.tracked
                      ? Math.round((stats.completed / stats.tracked) * 100)
                      : 0}
                    %)
                  </strong>
                </div>
                <div>
                  <p className="flex items-center gap-2">
                    <i className="h-3 w-3 rounded-full bg-[#A68868]" />
                    Remaining
                  </p>
                  <strong className="ml-5 text-base text-[#263F52]">
                    {Math.max(0, stats.tracked - stats.completed)}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#E7EEF3] bg-white shadow-[0_3px_14px_rgba(38,63,82,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAF0F4] p-4">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#263F52]">
                <Users className="h-5 w-5 text-[#5f839b]" />
                Recent Students
              </h2>
              <p className="mt-1 text-[11px] text-[#7892A4]">
                One progress row per student, with multiple enrolled courses
              </p>
            </div>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-[#2d526f] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#263F52]"
            >
              <Plus className="h-4 w-4" />
              Add Progress
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-[#EAF0F4] p-3">
            <div className="relative min-w-[190px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8AA0AF]" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search student or course..."
                className="w-full rounded-xl border border-[#DCE7EE] bg-[#FAFCFE] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#5f839b]"
              />
            </div>
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#DCE7EE] bg-[#FAFCFE] px-3 py-2 text-xs text-[#2d526f]"
            >
              <option value="All">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.title}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#DCE7EE] bg-[#FAFCFE] px-3 py-2 text-xs text-[#2d526f]"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Not Started">Not Started</option>
            </select>
          </div>
          {!filteredRecords.length ? (
            <div className="p-10 text-center">
              <GraduationCap className="mx-auto mb-2 h-8 w-8 text-[#A8B7C0]" />
              <p className="text-sm font-semibold text-[#263F52]">
                No progress records found
              </p>
              <p className="mt-1 text-xs text-[#899198]">
                Add one progress record for a student and select their courses.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#EFF5F9]">
                    <tr className="text-[10px] font-semibold text-[#263F52]">
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Courses Enrolled</th>
                      <th className="px-4 py-3">Completed</th>
                      <th className="px-4 py-3">Progress</th>
                      <th className="px-4 py-3">Last Activity</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2F5]">
                    {currentItems.map((r) => {
                      const total = r.courseIds.length;
                      const progress = getProgress(r);
                      const status = getStatus(r);
                      return (
                        <tr key={r.id} className="hover:bg-[#FAFCFE]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DCEAF4] text-[10px] font-bold text-[#2d526f]">
                                {r.studentName
                                  .split(" ")
                                  .map((s) => s[0])
                                  .join("")
                                  .slice(0, 2)
                                  .toUpperCase()}
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-[#263F52]">
                                  {r.studentName}
                                </p>
                                <p className="text-[10px] text-[#8A9AA6]">
                                  {r.studentId}
                                </p>
                                <p
                                  className="max-w-[240px] truncate text-[9px] text-[#8A9AA6]"
                                  title={getCourseNames(r).join(", ")}
                                >
                                  {getCourseNames(r).join(", ")}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#2d526f]">
                            {total}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-[#2d526f]">
                            {r.completedCourses} / {total}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex w-36 items-center gap-2">
                              <ProgressBar value={progress} />
                              <span className="w-9 text-[10px] font-semibold text-[#2d526f]">
                                {progress}%
                              </span>
                            </div>
                            <span className="mt-1 inline-block rounded-full bg-[#EAF2F7] px-2 py-0.5 text-[9px] font-semibold text-[#2d526f]">
                              {status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[11px] text-[#71899A]">
                            {r.lastActivity || "—"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-1.5">
                              <button
                                title="Edit"
                                onClick={() => openEditModal(r)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2F8] text-[#2d526f]"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                title="Delete"
                                onClick={() => handleDelete(r.id)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4EEE7] text-[#A68868]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAF0F4] px-4 py-3 text-[10px] text-[#71899A]">
                <span>
                  Showing {(currentPage - 1) * perPage + 1}–
                  {(currentPage - 1) * perPage + currentItems.length} of{" "}
                  {filteredRecords.length} students
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setPage((v) => Math.max(1, v - 1))}
                    className="rounded-lg border border-[#E1EAF0] p-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-semibold text-[#2d526f]">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
                    className="rounded-lg border border-[#E1EAF0] p-1.5 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#142B3D]/55 p-4">
            <div className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#E7EEF3] pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#263F52]">
                    {editingId
                      ? "Edit Student Progress"
                      : "Add Student Progress"}
                  </h3>
                  <p className="mt-1 text-xs text-[#7892A4]">
                    Select multiple courses and enter how many of them the
                    student has completed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg bg-[#EEF4F8] p-2 text-[#2d526f]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#2d526f]">
                    Student Name *
                    <input
                      required
                      value={form.studentName}
                      onChange={(e) =>
                        setForm({ ...form, studentName: e.target.value })
                      }
                      placeholder="Enter student name"
                      className="mt-1.5 w-full rounded-xl border border-[#DCE7EE] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5f839b]"
                    />
                  </label>
                  <label className="text-xs font-semibold text-[#2d526f]">
                    Student ID *
                    <input
                      required
                      value={form.studentId}
                      onChange={(e) =>
                        setForm({ ...form, studentId: e.target.value })
                      }
                      placeholder="Enter student ID"
                      className="mt-1.5 w-full rounded-xl border border-[#DCE7EE] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5f839b]"
                    />
                  </label>
                </div>
                <div className="rounded-xl border border-[#DCE7EE] p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#263F52]">
                      Courses *{" "}
                      <span className="font-normal text-[#7892A4]">
                        ({form.courseIds.length} selected)
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          courseIds: courses.map((c) => String(c.id)),
                          completedCourses: String(
                            Math.min(
                              safeNumber(p.completedCourses),
                              courses.length,
                            ),
                          ),
                        }))
                      }
                      className="text-[10px] font-semibold text-[#2d526f] hover:underline"
                    >
                      Select all
                    </button>
                  </div>
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8AA0AF]" />
                    <input
                      value={courseSearch}
                      onChange={(e) => setCourseSearch(e.target.value)}
                      placeholder="Search courses..."
                      className="w-full rounded-lg border border-[#E1EAF0] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#5f839b]"
                    />
                  </div>
                  <div className="grid max-h-40 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2">
                    {visibleCourses.map((c) => {
                      const checked = form.courseIds.includes(String(c.id));
                      return (
                        <label
                          key={c.id}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${checked ? "bg-[#EAF2F8] text-[#263F52]" : "text-[#607D91] hover:bg-[#F6F9FB]"}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCourse(c.id)}
                            className="h-4 w-4 accent-[#2d526f]"
                          />
                          <span className="min-w-0 flex-1 truncate">
                            {c.title}
                          </span>
                          {checked && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#5f839b]" />
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#2d526f]">
                    Completed Courses *
                    <input
                      required
                      type="number"
                      min="0"
                      max={form.courseIds.length}
                      step="1"
                      value={form.completedCourses}
                      onChange={(e) =>
                        setForm({ ...form, completedCourses: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#DCE7EE] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5f839b]"
                    />
                    <span className="mt-1 block text-[10px] font-normal text-[#7892A4]">
                      Number completed out of {form.courseIds.length} selected
                      courses.
                    </span>
                  </label>
                  <label className="text-xs font-semibold text-[#2d526f]">
                    Last Activity *
                    <input
                      required
                      type="date"
                      value={form.lastActivity}
                      onChange={(e) =>
                        setForm({ ...form, lastActivity: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#DCE7EE] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5f839b]"
                    />
                  </label>
                </div>
                <label className="block text-xs font-semibold text-[#2d526f]">
                  Notes
                  <textarea
                    rows="2"
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    placeholder="Optional notes..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-[#DCE7EE] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5f839b]"
                  />
                </label>
                {error && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#FBEDEC] p-3 text-xs text-[#A65A5A]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}
                <div className="flex justify-end gap-2 border-t border-[#E7EEF3] pt-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-[#DCE7EE] px-4 py-2.5 text-xs font-semibold text-[#71899A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#2d526f] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#263F52]"
                  >
                    <Save className="h-4 w-4" />
                    {editingId ? "Update Progress" : "Save Progress"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
