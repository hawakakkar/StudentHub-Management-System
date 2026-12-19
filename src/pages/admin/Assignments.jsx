import React, { useEffect, useMemo, useState } from "react";
import {
  FaClipboardCheck,
  FaFileAlt,
  FaCheckCircle,
  FaClock,
  FaCalendarAlt,
  FaSearch,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaEllipsisV,
  FaBook,
  FaCode,
  FaFlask,
  FaPalette,
  FaArrowRight,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaList,
} from "react-icons/fa";

import AdminLayout from "../../layouts/AdminLayout";

/* =========================
   LOCAL STORAGE
========================= */

const STORAGE_KEY = "smartEducationAssignments";

const DEFAULT_ASSIGNMENTS = [
  {
    id: "assignment-1",
    title: "Mathematics Quiz #1",
    course: "Mathematics",
    description: "Complete the first mathematics quiz.",
    dueDate: "2026-12-20",
    submissions: 28,
    totalStudents: 35,
    status: "Open",
    type: "Quiz",
    createdAt: "2026-12-10",
  },
  {
    id: "assignment-2",
    title: "Python Project",
    course: "Programming",
    description: "Build a small Python application.",
    dueDate: "2026-12-18",
    submissions: 22,
    totalStudents: 30,
    status: "Review",
    type: "Project",
    createdAt: "2026-12-09",
  },
  {
    id: "assignment-3",
    title: "Science Lab Report",
    course: "Science",
    description: "Prepare and submit your laboratory report.",
    dueDate: "2026-12-15",
    submissions: 30,
    totalStudents: 30,
    status: "Closed",
    type: "Report",
    createdAt: "2026-12-08",
  },
  {
    id: "assignment-4",
    title: "History Essay",
    course: "History",
    description: "Write an essay about the selected history topic.",
    dueDate: "2026-12-01",
    submissions: 25,
    totalStudents: 30,
    status: "Overdue",
    type: "Essay",
    createdAt: "2026-12-07",
  },
  {
    id: "assignment-5",
    title: "Art Project",
    course: "Art",
    description: "Create and submit your final art project.",
    dueDate: "2026-12-25",
    submissions: 12,
    totalStudents: 25,
    status: "Open",
    type: "Project",
    createdAt: "2026-12-06",
  },
];

const readJSON = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return fallback;
  }
};

const readAssignments = () => {
  const saved = readJSON(STORAGE_KEY, null);

  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ASSIGNMENTS));
    return DEFAULT_ASSIGNMENTS;
  }

  return Array.isArray(saved) ? saved : [];
};

const saveAssignments = (assignments) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));

    window.dispatchEvent(new Event("assignmentsChanged"));
  } catch (error) {
    console.error("Error saving assignments:", error);
    alert("Unable to save assignments.");
  }
};

const createId = () =>
  `assignment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/* =========================
   HELPERS
========================= */

const formatNumber = (value) => Number(value || 0).toLocaleString();

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getCourseIcon = (course) => {
  const value = String(course || "").toLowerCase();

  if (value.includes("math")) return FaBook;
  if (value.includes("program")) return FaCode;
  if (value.includes("science")) return FaFlask;
  if (value.includes("art")) return FaPalette;

  return FaFileAlt;
};

const getCourseColor = (course) => {
  const value = String(course || "").toLowerCase();

  if (value.includes("math")) {
    return "bg-sky-100 text-sky-600";
  }

  if (value.includes("program")) {
    return "bg-purple-100 text-purple-600";
  }

  if (value.includes("science")) {
    return "bg-emerald-100 text-emerald-600";
  }

  if (value.includes("art")) {
    return "bg-orange-100 text-orange-600";
  }

  return "bg-blue-100 text-blue-600";
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Open":
      return "bg-emerald-50 text-emerald-600";

    case "Review":
      return "bg-orange-50 text-orange-600";

    case "Closed":
      return "bg-sky-50 text-sky-600";

    case "Overdue":
      return "bg-rose-50 text-rose-600";

    case "Submitted":
      return "bg-teal-50 text-teal-600";

    default:
      return "bg-gray-100 text-gray-600";
  }
};

/* =========================
   MAIN COMPONENT
========================= */

const Assignments = () => {
  const [assignments, setAssignments] = useState(readAssignments);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [dateFilter, setDateFilter] = useState("This Month");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [showModal, setShowModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [viewAssignment, setViewAssignment] = useState(null);
  const [menuAssignment, setMenuAssignment] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    course: "",
    description: "",
    dueDate: "",
    submissions: 0,
    totalStudents: 30,
    status: "Open",
    type: "Quiz",
  });

  /* =========================
     REFRESH LOCAL STORAGE
  ========================= */

  useEffect(() => {
    const refresh = () => {
      setAssignments(readAssignments());
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        refresh();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("assignmentsChanged", refresh);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("assignmentsChanged", refresh);
    };
  }, []);

  /* =========================
     STATISTICS
  ========================= */

  const totalAssignments = assignments.length;

  const submittedAssignments = assignments.filter(
    (item) => item.status === "Submitted",
  ).length;

  const pendingAssignments = assignments.filter(
    (item) => item.status === "Review",
  ).length;

  const overdueAssignments = assignments.filter(
    (item) => item.status === "Overdue",
  ).length;

  const statistics = [
    {
      title: "Total Assign",
      value: formatNumber(totalAssignments),
      trend: "+12%",
      icon: FaFileAlt,
      iconBg: "bg-[#c4d8e7]",
      iconColor: "text-[#263F52]",
      trendColor: "text-emerald-500",
    },
    {
      title: "Submitted",
      value: formatNumber(submittedAssignments),
      trend: "+8%",
      icon: FaCheckCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
      trendColor: "text-emerald-500",
    },
    {
      title: "Pending Review",
      value: formatNumber(pendingAssignments),
      trend: "+20%",
      icon: FaClock,
      iconBg: "bg-orange-50",
      iconColor: "text-[#A68868]",
      trendColor: "text-emerald-500",
    },
    {
      title: "Overdue",
      value: formatNumber(overdueAssignments),
      trend: "+50%",
      icon: FaCalendarAlt,
      iconBg: "bg-rose-50",
      iconColor: "text-rose-800",
      trendColor: "text-rose-500",
    },
  ];

  /* =========================
     FILTER OPTIONS
  ========================= */

  const courses = useMemo(
    () => [...new Set(assignments.map((item) => item.course).filter(Boolean))],
    [assignments],
  );

  const types = useMemo(
    () => [...new Set(assignments.map((item) => item.type).filter(Boolean))],
    [assignments],
  );

  /* =========================
     FILTERING
  ========================= */

  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        item.title?.toLowerCase().includes(query) ||
        item.course?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query);

      const matchesCourse =
        courseFilter === "All Courses" || item.course === courseFilter;

      const matchesStatus =
        statusFilter === "All Statuses" || item.status === statusFilter;

      const matchesType =
        typeFilter === "All Types" || item.type === typeFilter;

      let matchesDate = true;

      if (dateFilter === "This Month") {
        const due = new Date(`${item.dueDate}T00:00:00`);
        const now = new Date();

        matchesDate =
          due.getMonth() === now.getMonth() &&
          due.getFullYear() === now.getFullYear();
      }

      return (
        matchesSearch &&
        matchesCourse &&
        matchesStatus &&
        matchesType &&
        matchesDate
      );
    });
  }, [assignments, search, courseFilter, statusFilter, typeFilter, dateFilter]);

  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAssignments.length / itemsPerPage),
  );

  const paginatedAssignments = filteredAssignments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, courseFilter, statusFilter, typeFilter, dateFilter]);

  /* =========================
     UPCOMING DEADLINES
  ========================= */

  const upcomingDeadlines = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return [...assignments]
      .filter((item) => {
        if (!item.dueDate || item.status === "Closed") {
          return false;
        }

        const due = new Date(`${item.dueDate}T00:00:00`);

        return due >= today;
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 3);
  }, [assignments]);

  /* =========================
     FORM HANDLERS
  ========================= */

  const openAddModal = () => {
    setEditingAssignment(null);

    setFormData({
      title: "",
      course: "",
      description: "",
      dueDate: "",
      submissions: 0,
      totalStudents: 30,
      status: "Open",
      type: "Quiz",
    });

    setShowModal(true);
  };

  const openEditModal = (assignment) => {
    setEditingAssignment(assignment);

    setFormData({
      title: assignment.title || "",
      course: assignment.course || "",
      description: assignment.description || "",
      dueDate: assignment.dueDate || "",
      submissions: assignment.submissions || 0,
      totalStudents: assignment.totalStudents || 30,
      status: assignment.status || "Open",
      type: assignment.type || "Quiz",
    });

    setMenuAssignment(null);
    setShowModal(true);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveAssignment = (event) => {
    event.preventDefault();

    if (!formData.title.trim() || !formData.course.trim()) {
      alert("Please enter the assignment title and course.");
      return;
    }

    if (!formData.dueDate) {
      alert("Please select a due date.");
      return;
    }

    const updatedAssignments = editingAssignment
      ? assignments.map((item) =>
          item.id === editingAssignment.id
            ? {
                ...item,
                ...formData,
                title: formData.title.trim(),
                course: formData.course.trim(),
                submissions: Number(formData.submissions),
                totalStudents: Number(formData.totalStudents),
                updatedAt: new Date().toISOString(),
              }
            : item,
        )
      : [
          {
            id: createId(),
            ...formData,
            title: formData.title.trim(),
            course: formData.course.trim(),
            submissions: Number(formData.submissions),
            totalStudents: Number(formData.totalStudents),
            createdAt: new Date().toISOString(),
          },
          ...assignments,
        ];

    setAssignments(updatedAssignments);
    saveAssignments(updatedAssignments);

    setShowModal(false);
    setEditingAssignment(null);
  };

  /* =========================
     DELETE
  ========================= */

  const handleDeleteAssignment = (assignment) => {
    const confirmed = window.confirm(`Delete "${assignment.title}"?`);

    if (!confirmed) return;

    const updated = assignments.filter((item) => item.id !== assignment.id);

    setAssignments(updated);
    saveAssignments(updated);

    setMenuAssignment(null);

    if (viewAssignment?.id === assignment.id) {
      setViewAssignment(null);
    }
  };

  /* =========================
     VIEW
  ========================= */

  const handleViewAssignment = (assignment) => {
    setViewAssignment(assignment);
    setMenuAssignment(null);
  };

  /* =========================
     ASSIGNMENT STATISTICS
  ========================= */

  const submissionPercentage =
    totalAssignments > 0
      ? Math.round((submittedAssignments / totalAssignments) * 100)
      : 0;

  const chartValues = [35, 55, 45, 75, 70, 95];

  /* =========================
     RENDER
  ========================= */

  return (
    <AdminLayout>
      <div className="min-h-screen px-4 py-5 sm:px-6 lg:px-7">
        {/* PAGE HEADING */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-white shadow-lg shadow-[#5f839b]/20">
              <FaClipboardCheck className="text-4xl" />
            </div>

            <div>
              <p className="mb-1 text-sm font-semibold text-[#5f839b]">
                Academic Management
              </p>

              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Assignments
              </h1>

              <p className="mt-1 text-sm text-[#5f839b] sm:text-base">
                Create, manage and track assignments
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#2d526f]"
          >
            <FaPlus />
            Create Assignment
          </button>
        </div>

        {/* STATISTICS */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-[0_3px_12px_rgba(38,63,82,0.04)]"
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${stat.iconBg}`}
                >
                  <Icon className={`text-2xl ${stat.iconColor}`} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semi\\bold text-[#5f839b]">
                    {stat.title}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-[#263F52]">
                    {stat.value}
                  </h2>

                  <p
                    className={`mt-1 text-xs font-semibold ${stat.trendColor}`}
                  >
                    ↑ {stat.trend}
                  </p>
                </div>

                <div className="hidden h-12 w-24 items-end gap-1 sm:flex">
                  {[15, 22, 18, 30, 24, 38, 32, 45].map((height, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t-md bg-[#c4d8e7]"
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* SEARCH AND FILTERS */}

        <section className="mb-5 rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search assignments..."
                className="h-11 w-full rounded-xl border border-[#dce7ef] pl-11 pr-4 text-sm text-[#263F52] outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
              />
            </div>

            <select
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none"
            >
              <option>All Courses</option>
              {courses.map((course) => (
                <option key={course}>{course}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none"
            >
              <option>All Statuses</option>
              <option>Open</option>
              <option>Review</option>
              <option>Submitted</option>
              <option>Closed</option>
              <option>Overdue</option>
            </select>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none"
            >
              <option>All Types</option>
              {types.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>

            <select
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none"
            >
              <option>This Month</option>
              <option>All Dates</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCourseFilter("All Courses");
              setStatusFilter("All Statuses");
              setTypeFilter("All Types");
              setDateFilter("All Dates");
            }}
            className="mt-3 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#5f839b] transition hover:bg-[#edf4f8]"
          >
            Clear Filters
          </button>
        </section>

        {/* ASSIGNMENTS LIST */}

        <section className="mb-5 overflow-hidden rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FaList className="text-xl text-[#5f839b]" />

              <h2 className="text-base font-bold text-[#263F52]">
                Assignments List
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCourseFilter("All Courses");
                setStatusFilter("All Statuses");
                setTypeFilter("All Types");
                setDateFilter("All Dates");
              }}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#5f839b] hover:text-[#2d526f]"
            >
              View All <FaArrowRight />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-[#edf4f8] text-xs font-bold text-[#263F52]">
                  <th className="rounded-l-lg px-4 py-3">Title</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Submissions</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="rounded-r-lg px-4 py-3 text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedAssignments.map((assignment) => {
                  const Icon = getCourseIcon(assignment.course);

                  return (
                    <tr
                      key={assignment.id}
                      className="border-b border-[#edf2f6] text-xs transition hover:bg-[#f7fafc]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${getCourseColor(assignment.course)}`}
                          >
                            <Icon />
                          </span>

                          <span className="font-semibold text-[#263F52]">
                            {assignment.title}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-[#5f839b]">
                        {assignment.course}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-[#5f839b]">
                        {formatDate(assignment.dueDate)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#263F52]">
                        {assignment.submissions} / {assignment.totalStudents}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(assignment.status)}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {assignment.status}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewAssignment(assignment)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0f6fa] text-[#5f839b] hover:bg-[#e2eef6]"
                            title="View"
                          >
                            <FaEye />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(assignment)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f0f6fa] text-[#5f839b] hover:bg-[#e2eef6]"
                            title="Edit"
                          >
                            <FaEdit />
                          </button>

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setMenuAssignment(
                                  menuAssignment === assignment.id
                                    ? null
                                    : assignment.id,
                                )
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#5f839b] hover:bg-[#edf4f8]"
                              title="More actions"
                            >
                              <FaEllipsisV />
                            </button>

                            {menuAssignment === assignment.id && (
                              <div className="absolute right-0 top-9 z-30 w-36 overflow-hidden rounded-xl border border-[#e3edf4] bg-white py-1 shadow-xl">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleViewAssignment(assignment)
                                  }
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[#2d526f] hover:bg-[#f0f6fa]"
                                >
                                  <FaEye /> View
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openEditModal(assignment)}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[#2d526f] hover:bg-[#f0f6fa]"
                                >
                                  <FaEdit /> Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteAssignment(assignment)
                                  }
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-rose-900 hover:bg-rose-50"
                                >
                                  <FaTrash /> Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {paginatedAssignments.length === 0 && (
              <div className="py-12 text-center">
                <FaClipboardCheck className="mx-auto mb-3 text-4xl text-[#c4d8e7]" />
                <p className="font-bold text-[#263F52]">No assignments found</p>
                <p className="mt-1 text-xs text-[#7893a6]">
                  Try changing your search or filters.
                </p>
              </div>
            )}
          </div>

          {/* PAGINATION */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#7893a6]">
              Showing{" "}
              {filteredAssignments.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              –
              {Math.min(currentPage * itemsPerPage, filteredAssignments.length)}{" "}
              of {filteredAssignments.length} assignments
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce7ef] text-[#5f839b] disabled:opacity-40"
              >
                <FaChevronLeft />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 min-w-8 rounded-lg px-2 text-xs font-bold ${
                      currentPage === page
                        ? "bg-[#5f839b] text-white"
                        : "bg-[#f0f6fa] text-[#2d526f] hover:bg-[#dceaf3]"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dce7ef] text-[#5f839b] disabled:opacity-40"
              >
                <FaChevronRight />
              </button>
            </div>
          </div>
        </section>

        {/* BOTTOM PANELS */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* UPCOMING DEADLINES */}

          <section className="rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FaCalendarAlt className="text-xl text-[#5f839b]" />

                <h2 className="text-base font-bold text-[#263F52]">
                  Upcoming Deadlines
                </h2>
              </div>

              <span className="text-xs font-semibold text-[#5f839b]">
                Upcoming
              </span>
            </div>

            <div className="space-y-3">
              {upcomingDeadlines.map((assignment) => (
                <button
                  key={assignment.id}
                  type="button"
                  onClick={() => handleViewAssignment(assignment)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7fafc] p-3 text-left transition hover:bg-[#edf4f8]"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-[#e1eff8] px-3 py-2 text-xs font-bold text-[#2d526f]">
                      {new Date(
                        `${assignment.dueDate}T00:00:00`,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>

                    <div>
                      <p className="text-xs font-bold text-[#263F52]">
                        {assignment.title}
                      </p>

                      <p className="mt-1 text-[10px] text-[#7893a6]">
                        {assignment.course}
                      </p>
                    </div>
                  </div>

                  <FaArrowRight className="text-xs text-[#5f839b]" />
                </button>
              ))}

              {upcomingDeadlines.length === 0 && (
                <p className="py-8 text-center text-xs text-[#7893a6]">
                  No upcoming deadlines.
                </p>
              )}
            </div>
          </section>

          {/* ASSIGNMENT STATISTICS */}

          <section className="rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-sm">
            <div className="mb-5 flex items-center gap-4">
              <FaList className="text-xl text-[#5f839b]" />

              <h2 className="text-base font-bold text-[#263F52]">
                Assignment Statistics
              </h2>
            </div>

            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_1fr]">
              {/* DONUT CHART */}

              <div className="flex justify-center">
                <div
                  className="flex h-36 w-36 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(
        #5f839b 0% ${
          totalAssignments > 0
            ? (submittedAssignments / totalAssignments) * 100
            : 0
        }%,
        #c4d8e7 ${
          totalAssignments > 0
            ? (submittedAssignments / totalAssignments) * 100
            : 0
        }% ${
          totalAssignments > 0
            ? ((submittedAssignments + pendingAssignments) / totalAssignments) *
              100
            : 0
        }%,
        #A68868 ${
          totalAssignments > 0
            ? ((submittedAssignments + pendingAssignments) / totalAssignments) *
              100
            : 0
        }% 100%
      )`,
                  }}
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white">
                    <span className="text-2xl font-bold text-[#263F52]">
                      {submissionPercentage}%
                    </span>
                  </div>
                </div>
              </div>

              {/* LEGEND */}

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#5f839b]">
                    <span className="h-3 w-3 rounded-full bg-[#c4d8e7]" />
                    Submitted
                  </span>
                  <strong className="text-sm text-[#263F52]">
                    {submittedAssignments}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#5f839b]">
                    <span className="h-3 w-3 rounded-full bg-[#5f839b]" />
                    Pending Review
                  </span>
                  <strong className="text-sm text-[#263F52]">
                    {pendingAssignments}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#5f839b]">
                    <span className="h-3 w-3 rounded-full bg-[#A68868]" />
                    Overdue
                  </span>
                  <strong className="text-sm text-[#263F52]">
                    {overdueAssignments}
                  </strong>
                </div>
              </div>
            </div>

            {/* SIMPLE ACTIVITY CHART */}

            <div className="mt-6 flex h-24 items-end gap-3 border-b border-l border-[#dce7ef] px-3">
              {chartValues.map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t-lg bg-gradient-to-t from-[#263F52] to-[#5f839b]"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </section>
        </div>

        {/* ADD / EDIT MODAL */}

        {showModal && (
          <div
            className="fixed inset-0 z-[100]  flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowModal(false);
              }
            }}
          >
            <div className="my-auto w-full max-w-xl max-h-[95vh] overflow-y-auto custom-scrollbar rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between bg-[#2d526f] px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    {editingAssignment ? <FaEdit /> : <FaPlus />}
                  </span>

                  <div>
                    <h2 className="font-bold">
                      {editingAssignment
                        ? "Edit Assignment"
                        : "Create Assignment"}
                    </h2>
                    <p className="mt-1 text-xs text-white/75">
                      Manage assignment information
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSaveAssignment} className="space-y-4 p-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Assignment Title *
                  </label>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter assignment title"
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Course *
                  </label>
                  <input
                    name="course"
                    value={formData.course}
                    onChange={handleInputChange}
                    required
                    placeholder="Example: Mathematics"
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={2}
                    placeholder="Assignment description..."
                    className="w-full resize-none rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleInputChange}
                      required
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Assignment Type
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    >
                      <option>Quiz</option>
                      <option>Project</option>
                      <option>Report</option>
                      <option>Essay</option>
                      <option>Exam</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Submissions
                    </label>
                    <input
                      type="number"
                      name="submissions"
                      min="0"
                      value={formData.submissions}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Total Students
                    </label>
                    <input
                      type="number"
                      name="totalStudents"
                      min="1"
                      value={formData.totalStudents}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                  >
                    <option>Open</option>
                    <option>Review</option>
                    <option>Submitted</option>
                    <option>Closed</option>
                    <option>Overdue</option>
                  </select>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf2f6] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#5f839b] hover:bg-[#f5f9fc]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2d526f] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#5f839b]"
                  >
                    <FaCheckCircle />
                    {editingAssignment ? "Save Changes" : "Create Assignment"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* VIEW MODAL */}

        {viewAssignment && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setViewAssignment(null);
              }
            }}
          >
            <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between bg-[#2d526f] px-5 py-4 text-white">
                <div className="flex items-center gap-2">
                  <FaClipboardCheck className="text-xl" />
                  <h2 className="font-bold">Assignment Details</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setViewAssignment(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="space-y-4 p-6">
                <div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(viewAssignment.status)}`}
                  >
                    {viewAssignment.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#263F52]">
                  {viewAssignment.title}
                </h3>

                <p className="text-sm leading-6 text-[#5f839b]">
                  {viewAssignment.description || "No description provided."}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Course</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {viewAssignment.course}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Type</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {viewAssignment.type}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Due Date</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {formatDate(viewAssignment.dueDate)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Submissions</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {viewAssignment.submissions} /{" "}
                      {viewAssignment.totalStudents}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-[#edf2f6] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const selected = viewAssignment;
                      setViewAssignment(null);
                      openEditModal(selected);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2d526f] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#5f839b]"
                  >
                    <FaEdit /> Edit Assignment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Assignments;
