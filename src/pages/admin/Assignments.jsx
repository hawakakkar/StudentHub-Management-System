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
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  COURSE_USERS_KEY,
  getStoredList,
} from "../../components/admin/courses/courseUsersData";

/* =========================
   LOCAL STORAGE
========================= */

const STORAGE_KEY = "smartEducationAssignments";

const DEFAULT_ASSIGNMENTS = [];
const ASSIGNMENTS_RESET_KEY = "studenthub_assignments_reset_v2";

// Remove the old demo rows once; the user confirmed that no real records exist yet.
const clearLegacySampleData = () => {
  try {
    if (localStorage.getItem(ASSIGNMENTS_RESET_KEY) !== "done") {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(ASSIGNMENTS_RESET_KEY, "done");
    }
  } catch (error) {
    console.error("Could not reset assignments:", error);
  }
};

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
  clearLegacySampleData();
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
  const [availableCourses, setAvailableCourses] = useState(loadCourses);
  const [courseUsers, setCourseUsers] = useState(() =>
    getStoredList(COURSE_USERS_KEY, []),
  );
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const STUDENT_GRADES_KEY = "studenthub_assignment_student_grades_v1";
  const [studentGrades, setStudentGrades] = useState(() =>
    readJSON("studenthub_assignment_student_grades_v1", []),
  );
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [studentGradeDraft, setStudentGradeDraft] = useState({
    courseId: "",
    studentId: "",
    completedCount: "0",
    marksEarned: "0",
    finalGrade: "0",
  });

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [dateFilter, setDateFilter] = useState("All Dates");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [showModal, setShowModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [viewAssignment, setViewAssignment] = useState(null);
  const [menuAssignment, setMenuAssignment] = useState(null);
  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [assignmentDrafts, setAssignmentDrafts] = useState(
    Array.from({ length: 5 }, () => ({
      title: "",
      description: "",
      marks: "",
      type: "Essay",
      dueDate: "",
    })),
  );

  const [formData, setFormData] = useState({
    title: "",
    course: "",
    description: "",
    dueDate: "",
    submissions: 0,
    totalStudents: 30,
    status: "Open",
    type: "Essay",
    marks: 0,
    courseId: "",
  });

  /* =========================
     REFRESH LOCAL STORAGE
  ========================= */

  useEffect(() => {
    const refresh = () => {
      setAssignments(readAssignments());
      setAvailableCourses(loadCourses());
      setCourseUsers(getStoredList(COURSE_USERS_KEY, []));
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        refresh();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("assignmentsChanged", refresh);
    window.addEventListener("edusphere-data-updated", refresh);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("assignmentsChanged", refresh);
      window.removeEventListener("edusphere-data-updated", refresh);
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
    (item) => item.status === "Pending",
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

  const courses = availableCourses;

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

  const groupedAssignments = useMemo(() => {
    const groups = new Map();
    filteredAssignments.forEach((item) => {
      const key = String(item.courseId || item.course || "unknown");
      if (!groups.has(key))
        groups.set(key, {
          key,
          course: item.course || "Unassigned Course",
          items: [],
        });
      groups.get(key).items.push(item);
    });
    return Array.from(groups.values());
  }, [filteredAssignments]);

  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(groupedAssignments.length / itemsPerPage),
  );

  const paginatedAssignments = groupedAssignments.slice(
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
    setAssignmentDrafts(
      Array.from({ length: 5 }, () => ({
        title: "",
        description: "",
        marks: "",
        type: "Essay",
        dueDate: "",
      })),
    );

    setFormData({
      title: "",
      course: "",
      description: "",
      dueDate: "",
      submissions: 0,
      totalStudents: 30,
      status: "Open",
      type: "Essay",
      marks: 0,
      courseId: "",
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
      type: assignment.type === "Project" ? "Project" : "Essay",
      marks: Number(assignment.marks) || 0,
      courseId: assignment.courseId || "",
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

    const selectedCourse = availableCourses.find(
      (course) => String(course.id) === String(formData.courseId),
    );
    if (!selectedCourse) {
      alert("Please select a course.");
      return;
    }

    let updatedAssignments;
    if (!editingAssignment) {
      const existingForCourse = assignments.filter(
        (item) => String(item.courseId || "") === String(selectedCourse.id),
      );
      if (existingForCourse.length > 0) {
        alert(
          "This course already has assignments. Edit the existing five assignments instead of creating another set.",
        );
        return;
      }
      if (
        assignmentDrafts.length !== 5 ||
        assignmentDrafts.some(
          (item) =>
            !item.title.trim() ||
            !item.description.trim() ||
            !item.marks ||
            Number(item.marks) <= 0 ||
            !item.dueDate,
        )
      ) {
        alert(
          "Enter a title, description, positive mark, and due date for all five assignments.",
        );
        return;
      }
      const marksTotal = assignmentDrafts.reduce(
        (sum, item) => sum + Number(item.marks),
        0,
      );
      if (Math.abs(marksTotal - 30) > 0.0001) {
        alert(
          `The five assignment marks must total exactly 30. Current total: ${marksTotal}.`,
        );
        return;
      }
      const createdAt = new Date().toISOString();
      updatedAssignments = [
        ...assignmentDrafts.map((item) => ({
          id: createId(),
          title: item.title.trim(),
          description: item.description.trim(),
          course: selectedCourse.title,
          courseId: selectedCourse.id,
          type: item.type,
          marks: Number(item.marks),
          dueDate: item.dueDate,
          submissions: 0,
          totalStudents: 0,
          status: "Open",
          createdAt,
        })),
        ...assignments,
      ];
    } else {
      if (!formData.title.trim() || !formData.dueDate) {
        alert("Please enter the assignment title and due date.");
        return;
      }
      updatedAssignments = assignments.map((item) =>
        item.id === editingAssignment.id
          ? {
              ...item,
              ...formData,
              title: formData.title.trim(),
              course: selectedCourse.title,
              courseId: selectedCourse.id,
              marks: Number(formData.marks),
              submissions: Number(formData.submissions),
              totalStudents: Number(formData.totalStudents),
              updatedAt: new Date().toISOString(),
            }
          : item,
      );
      const courseTotal = updatedAssignments
        .filter((item) => String(item.courseId) === String(selectedCourse.id))
        .reduce((sum, item) => sum + Number(item.marks || 0), 0);
      if (
        updatedAssignments.filter(
          (item) => String(item.courseId) === String(selectedCourse.id),
        ).length === 5 &&
        Math.abs(courseTotal - 30) > 0.0001
      ) {
        alert(
          "The total marks for this course's five assignments must remain exactly 30.",
        );
        return;
      }
    }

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

  const chartValues = [0, 1, 2, 3, 4, 5].map((index) => {
    const group = assignments.filter(
      (item) =>
        new Date(item.createdAt || item.dueDate || 0).getMonth() === index,
    );
    return group.length
      ? group.reduce(
          (sum, item) =>
            sum +
            (Array.isArray(item.completedStudentIds)
              ? item.completedStudentIds.length
              : 0),
          0,
        )
      : 0;
  });

  /* =========================
     RENDER
  ========================= */

  const courseAssignmentSet = assignments.filter(
    (item) => String(item.courseId || "") === String(selectedCourseId),
  );
  const approvedCourseStudents = courseUsers.filter(
    (user) =>
      String(user.courseId || "") === String(selectedCourseId) &&
      (user.status === "Active" || user.status === "Approved"),
  );
  const activeStudent = approvedCourseStudents.find(
    (user) => String(user.id) === String(selectedStudentId),
  );
  const studentCompletedIds = new Set(
    activeStudent?.completedAssignmentIds || [],
  );
  const studentAssignmentMarks = courseAssignmentSet
    .filter((item) => studentCompletedIds.has(item.id))
    .reduce((sum, item) => sum + Number(item.marks || 0), 0);
  const markAssignmentCompleted = (assignment) => {
    if (!activeStudent) return;
    if (studentCompletedIds.has(assignment.id)) return;
    const updated = assignments.map((item) =>
      item.id === assignment.id
        ? {
            ...item,
            completedStudentIds: [
              ...new Set([
                ...(item.completedStudentIds || []),
                activeStudent.id,
              ]),
            ],
          }
        : item,
    );
    const usersUpdated = courseUsers.map((user) =>
      String(user.id) === String(activeStudent.id)
        ? {
            ...user,
            completedAssignmentIds: [
              ...new Set([
                ...(user.completedAssignmentIds || []),
                assignment.id,
              ]),
            ],
          }
        : user,
    );
    setAssignments(updated);
    saveAssignments(updated);
    setCourseUsers(usersUpdated);
    localStorage.setItem(COURSE_USERS_KEY, JSON.stringify(usersUpdated));
  };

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

        {/* STUDENT ASSIGNMENT RESULTS */}
        <section className="mb-5 overflow-hidden rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#263F52]">
                Student Assignment Results
              </h2>
              <p className="mt-1 text-xs text-[#7893a6]">
                Add approved students and record their assignment completion and
                grades.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStudentGradeDraft({
                  courseId: "",
                  studentId: "",
                  completedCount: "0",
                  marksEarned: "0",
                  finalGrade: "0",
                });
                setShowStudentModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#5f839b] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2d526f]"
            >
              <FaPlus /> Add Student
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="bg-[#edf4f8] text-xs font-bold text-[#263F52]">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Completed Assignments</th>
                  <th className="px-4 py-3">Marks Earned</th>
                  <th className="px-4 py-3">Final Grade / 30</th>
                </tr>
              </thead>
              <tbody>
                {studentGrades.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b border-[#edf2f6] text-xs"
                  >
                    <td className="px-4 py-3 font-semibold text-[#263F52]">
                      {record.studentName}
                    </td>
                    <td className="px-4 py-3 text-[#5f839b]">
                      {record.courseName}
                    </td>
                    <td className="px-4 py-3 text-[#5f839b]">
                      {record.completedCount} / 5
                    </td>
                    <td className="px-4 py-3 text-[#5f839b]">
                      {record.marksEarned}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#263F52]">
                      {record.finalGrade} / 30
                    </td>
                  </tr>
                ))}
                {studentGrades.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-8 text-center text-sm text-[#7893a6]"
                    >
                      No student results added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ADD STUDENT RESULT MODAL */}
        {showStudentModal && (
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget)
                setShowStudentModal(false);
            }}
          >
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between rounded-t-2xl bg-[#2d526f] px-5 py-4 text-white">
                <div>
                  <h2 className="font-bold">Add Student Assignment Result</h2>
                  <p className="mt-1 text-xs text-white/75">
                    Select a student enrolled in the chosen course.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15"
                >
                  <FaTimes />
                </button>
              </div>
              <form
                className="space-y-4 p-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  const course = availableCourses.find(
                    (item) =>
                      String(item.id) === String(studentGradeDraft.courseId),
                  );
                  const student = courseUsers.find(
                    (item) =>
                      String(item.id) === String(studentGradeDraft.studentId) &&
                      String(item.courseId) ===
                        String(studentGradeDraft.courseId) &&
                      (item.status === "Active" || item.status === "Approved"),
                  );
                  if (!course || !student) {
                    alert("Select a valid approved student and course.");
                    return;
                  }
                  const completed = Number(studentGradeDraft.completedCount),
                    marks = Number(studentGradeDraft.marksEarned),
                    grade = Number(studentGradeDraft.finalGrade);
                  if (
                    !Number.isInteger(completed) ||
                    completed < 0 ||
                    completed > 5 ||
                    !Number.isFinite(marks) ||
                    marks < 0 ||
                    marks > 30 ||
                    !Number.isFinite(grade) ||
                    grade < 0 ||
                    grade > 30
                  ) {
                    alert(
                      "Enter valid values. Completed assignments: 0–5; marks and final grade: 0–30.",
                    );
                    return;
                  }
                  const duplicate = studentGrades.some(
                    (item) =>
                      String(item.studentId) === String(student.id) &&
                      String(item.courseId) === String(course.id),
                  );
                  if (duplicate) {
                    alert(
                      "A result for this student and course already exists.",
                    );
                    return;
                  }
                  const next = [
                    ...studentGrades,
                    {
                      id: createId(),
                      studentId: student.id,
                      studentName:
                        student.name ||
                        student.fullName ||
                        student.email ||
                        "Unnamed student",
                      courseId: course.id,
                      courseName: course.title,
                      completedCount: completed,
                      marksEarned: marks,
                      finalGrade: grade,
                      createdAt: new Date().toISOString(),
                    },
                  ];
                  setStudentGrades(next);
                  localStorage.setItem(
                    STUDENT_GRADES_KEY,
                    JSON.stringify(next),
                  );
                  setShowStudentModal(false);
                }}
              >
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Course *
                  </label>
                  <select
                    required
                    value={studentGradeDraft.courseId}
                    onChange={(e) =>
                      setStudentGradeDraft((old) => ({
                        ...old,
                        courseId: e.target.value,
                        studentId: "",
                      }))
                    }
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm"
                  >
                    <option value="">Select course</option>
                    {availableCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Student *
                  </label>
                  <select
                    required
                    disabled={!studentGradeDraft.courseId}
                    value={studentGradeDraft.studentId}
                    onChange={(e) =>
                      setStudentGradeDraft((old) => ({
                        ...old,
                        studentId: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm"
                  >
                    <option value="">Select student</option>
                    {courseUsers
                      .filter(
                        (user) =>
                          String(user.courseId) ===
                            String(studentGradeDraft.courseId) &&
                          (user.status === "Active" ||
                            user.status === "Approved"),
                      )
                      .map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.name ||
                            student.fullName ||
                            student.email ||
                            student.id}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Completed / 5
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="5"
                      step="1"
                      required
                      value={studentGradeDraft.completedCount}
                      onChange={(e) =>
                        setStudentGradeDraft((old) => ({
                          ...old,
                          completedCount: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Marks Earned
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="0.5"
                      required
                      value={studentGradeDraft.marksEarned}
                      onChange={(e) =>
                        setStudentGradeDraft((old) => ({
                          ...old,
                          marksEarned: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Final Grade / 30
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      step="0.5"
                      required
                      value={studentGradeDraft.finalGrade}
                      onChange={(e) =>
                        setStudentGradeDraft((old) => ({
                          ...old,
                          finalGrade: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 border-t border-[#edf2f6] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowStudentModal(false)}
                    className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#5f839b]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#2d526f] px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Save Student
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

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
                <option key={course.id} value={course.title}>
                  {course.title}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none"
            >
              <option>All Statuses</option>
              <option>Pending</option>
              <option>Overdue</option>
              <option>Submitted</option>
            </select>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none"
            >
              <option value="All Types">All Types</option>
              <option value="Essay">Essay</option>
              <option value="Project">Project</option>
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
              onClick={() =>
                setExpandedCourseId((current) =>
                  current === "all" ? null : "all",
                )
              }
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#5f839b] hover:text-[#2d526f]"
            >
              {expandedCourseId === "all" ? "View Less" : "View All"}{" "}
              <FaArrowRight />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-[#edf4f8] text-xs font-bold text-[#263F52]">
                  <th className="rounded-l-lg px-4 py-3">Course</th>
                  <th className="px-4 py-3">Assignment Overview</th>
                  <th className="px-4 py-3">Assignments</th>
                  <th className="px-4 py-3">Submission Status</th>
                  <th className="px-4 py-3">Total Marks</th>
                  <th className="rounded-r-lg px-4 py-3 text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {(expandedCourseId === "all"
                  ? groupedAssignments
                  : paginatedAssignments
                ).map((group) => {
                  const totalMarks = group.items.reduce(
                    (sum, item) => sum + Number(item.marks || 0),
                    0,
                  );
                  const submitted = group.items.filter(
                    (item) => item.status === "Submitted",
                  ).length;
                  const overdue = group.items.filter(
                    (item) => item.status === "Overdue",
                  ).length;
                  const expanded =
                    expandedCourseId === "all" ||
                    expandedCourseId === group.key;
                  return (
                    <React.Fragment key={group.key}>
                      <tr className="border-b border-[#edf2f6] text-xs hover:bg-[#f7fafc]">
                        <td className="px-4 py-3 font-semibold text-[#263F52]">
                          {group.course}
                        </td>
                        <td className="px-4 py-3 text-[#5f839b]">
                          {group.items
                            .slice(0, 2)
                            .map((item) => item.title)
                            .join(", ")}
                          {group.items.length > 2 ? "…" : ""}
                        </td>
                        <td className="px-4 py-3">
                          {group.items.length} assignments
                        </td>
                        <td className="px-4 py-3">
                          {submitted} submitted / {overdue} overdue
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {totalMarks} / 30 marks
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCourseId((current) =>
                                current === "all"
                                  ? null
                                  : current === group.key
                                    ? null
                                    : group.key,
                              )
                            }
                            className="inline-flex h-8 items-center gap-2 rounded-lg bg-[#f0f6fa] px-3 text-[#5f839b] hover:bg-[#e2eef6]"
                            title="Show all assignments"
                          >
                            <FaEye /> {expanded ? "View Less" : "View All"}
                          </button>
                        </td>
                      </tr>
                      {(expanded ? group.items : group.items.slice(0, 1)).map(
                        (assignment) => (
                          <tr
                            key={assignment.id}
                            className="border-b border-[#edf2f6] bg-[#f8fbfd] text-xs"
                          >
                            <td className="py-3 pl-8 pr-3 font-semibold text-[#263F52]">
                              {assignment.title}
                              <p className="mt-1 font-normal text-[#7893a6]">
                                {assignment.description}
                              </p>
                            </td>
                            <td className="px-4 py-3">{assignment.type}</td>
                            <td className="px-4 py-3">
                              {formatDate(assignment.dueDate)}
                            </td>
                            <td className="px-4 py-3">
                              {assignment.marks} marks
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={assignment.status || "Pending"}
                                onChange={(e) => {
                                  const updated = assignments.map((item) =>
                                    item.id === assignment.id
                                      ? { ...item, status: e.target.value }
                                      : item,
                                  );
                                  setAssignments(updated);
                                  saveAssignments(updated);
                                }}
                                className="rounded-lg border border-[#dce7ef] bg-white px-2 py-1.5"
                              >
                                <option>Pending</option>
                                <option>Submitted</option>
                                <option>Overdue</option>
                              </select>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleViewAssignment(assignment)
                                  }
                                  className="rounded-lg p-2 text-[#5f839b] hover:bg-white"
                                >
                                  <FaEye />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(assignment)}
                                  className="rounded-lg p-2 text-[#5f839b] hover:bg-white"
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteAssignment(assignment)
                                  }
                                  className="rounded-lg p-2 text-rose-500 hover:bg-white"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ),
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>

            {paginatedAssignments.length === 0 && (
              <div className="py-12 text-center">
                <FaClipboardCheck className="mx-auto mb-3 text-4xl text-[#c4d8e7]" />
                <p className="font-bold text-[#263F52]">No assignments found</p>
                <p className="mt-1 text-xs text-[#7893a6]">
                  Create assignments for a course or change your filters.
                </p>
              </div>
            )}
          </div>

          {/* PAGINATION */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#7893a6]">
              Showing{" "}
              {groupedAssignments.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              –{Math.min(currentPage * itemsPerPage, groupedAssignments.length)}{" "}
              of {groupedAssignments.length} courses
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
        #5f839b 0% ${totalAssignments > 0 ? (submittedAssignments / totalAssignments) * 100 : 0}%,
        #A68868 ${totalAssignments > 0 ? (submittedAssignments / totalAssignments) * 100 : 0}% ${totalAssignments > 0 ? ((submittedAssignments + overdueAssignments) / totalAssignments) * 100 : 0}%,
        #c4d8e7 ${totalAssignments > 0 ? ((submittedAssignments + overdueAssignments) / totalAssignments) * 100 : 0}% 100%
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
                    <span className="h-3 w-3 rounded-full bg-[#5f839b]" />
                    Submitted
                  </span>
                  <strong className="text-sm text-[#263F52]">
                    {submittedAssignments}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-[#5f839b]">
                    <span className="h-3 w-3 rounded-full bg-[#c4d8e7]" />
                    Pending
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
                    Course *
                  </label>
                  <select
                    name="courseId"
                    value={formData.courseId}
                    onChange={(event) => {
                      const selected = availableCourses.find(
                        (course) => String(course.id) === event.target.value,
                      );
                      setFormData((previous) => ({
                        ...previous,
                        courseId: event.target.value,
                        course: selected?.title || "",
                      }));
                    }}
                    required
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  >
                    <option value="">Select a course</option>
                    {availableCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                {!editingAssignment ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-[#263F52]">
                          Assignments for this course
                        </p>
                        <p className="text-xs text-[#7893a6]">
                          Exactly 5 assignments · total marks must equal 30
                        </p>
                      </div>
                      <span className="rounded-lg bg-[#edf4f8] px-3 py-2 text-sm font-bold text-[#263F52]">
                        5 Assignments
                      </span>
                    </div>
                    {assignmentDrafts.map((draft, index) => (
                      <div
                        key={index}
                        className="space-y-2 rounded-xl border border-[#dce7ef] p-3"
                      >
                        <p className="text-sm font-bold text-[#263F52]">
                          Assignment {index + 1}
                        </p>
                        <input
                          value={draft.title}
                          onChange={(e) =>
                            setAssignmentDrafts((items) =>
                              items.map((item, i) =>
                                i === index
                                  ? { ...item, title: e.target.value }
                                  : item,
                              ),
                            )
                          }
                          placeholder="Assignment title"
                          required
                          className="w-full rounded-xl border border-[#dce7ef] px-3 py-2.5 text-sm"
                        />
                        <textarea
                          value={draft.description}
                          onChange={(e) =>
                            setAssignmentDrafts((items) =>
                              items.map((item, i) =>
                                i === index
                                  ? { ...item, description: e.target.value }
                                  : item,
                              ),
                            )
                          }
                          placeholder="Description"
                          rows={2}
                          required
                          className="w-full rounded-xl border border-[#dce7ef] px-3 py-2.5 text-sm"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={draft.marks}
                            onChange={(e) =>
                              setAssignmentDrafts((items) =>
                                items.map((item, i) =>
                                  i === index
                                    ? { ...item, marks: e.target.value }
                                    : item,
                                ),
                              )
                            }
                            placeholder="Marks"
                            required
                            className="min-w-0 rounded-xl border border-[#dce7ef] px-2 py-2 text-sm"
                          />
                          <select
                            value={draft.type}
                            onChange={(e) =>
                              setAssignmentDrafts((items) =>
                                items.map((item, i) =>
                                  i === index
                                    ? { ...item, type: e.target.value }
                                    : item,
                                ),
                              )
                            }
                            className="min-w-0 rounded-xl border border-[#dce7ef] px-2 py-2 text-sm"
                          >
                            <option>Essay</option>
                            <option>Project</option>
                          </select>
                          <input
                            type="date"
                            value={draft.dueDate}
                            onChange={(e) =>
                              setAssignmentDrafts((items) =>
                                items.map((item, i) =>
                                  i === index
                                    ? { ...item, dueDate: e.target.value }
                                    : item,
                                ),
                              )
                            }
                            required
                            className="min-w-0 rounded-xl border border-[#dce7ef] px-2 py-2 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                    <p className="text-sm font-semibold text-[#263F52]">
                      Total marks:{" "}
                      {assignmentDrafts.reduce(
                        (sum, item) => sum + (Number(item.marks) || 0),
                        0,
                      )}{" "}
                      / 30
                    </p>
                  </div>
                ) : (
                  <>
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
                        className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm"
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
                        className="w-full resize-none rounded-xl border border-[#dce7ef] px-3 py-3 text-sm"
                      />
                    </div>
                  </>
                )}

                {editingAssignment && (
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
                        <option>Essay</option>
                        <option>Project</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                        Assignment Marks (part of 30)
                      </label>
                      <input
                        type="number"
                        name="marks"
                        min="0"
                        step="0.5"
                        value={formData.marks}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm"
                      />
                    </div>
                  </div>
                )}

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
