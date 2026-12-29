import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  Users,
  Trophy,
  CheckCircle2,
  ChartNoAxesCombined,
  CalendarDays,
  Search,
  ChevronDown,
  Eye,
  Download,
  Printer,
  Settings,
  BarChart3,
  FileText,
  X,
  Save,
  Filter,
  ArrowRight,
  PieChart,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  COURSE_USERS_KEY,
  DEFAULT_COURSE_USERS,
  getStoredList,
} from "../../components/admin/courses/courseUsersData";

const STORAGE_KEY = "edusphere_grade_results_v2";
const SCALE_KEY = "edusphere_grading_scale_v1";
const EXAMS_STORAGE_KEY = "edusphere_exams_v1";
const QUESTIONS_STORAGE_KEY = "edusphere_questions_v1";

const initialResults = [];

const defaultScale = [
  { grade: "A", min: 90, max: 100 },
  { grade: "B", min: 80, max: 89 },
  { grade: "C", min: 70, max: 79 },
  { grade: "D", min: 60, max: 69 },
  { grade: "F", min: 0, max: 59 },
];

const emptyResultForm = {
  student: "",
  studentId: "",
  examId: "",
  score: "",
  total: "",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
};

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return fallback;

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.error(`Could not read ${key}:`, error);
    return fallback;
  }
}

function latestExamForId(exams, id) {
  return exams.find((exam) => String(exam.id) === String(id));
}

function readExams() {
  return readStorage(EXAMS_STORAGE_KEY, []);
}

function readQuestions() {
  return readStorage(QUESTIONS_STORAGE_KEY, []);
}

function getExamTotalMarks(exam, questions = readQuestions()) {
  if (!exam) return null;
  const examType = String(exam.type || exam.examType || "").toLowerCase();
  if (examType.includes("midterm")) return 20;
  if (examType.includes("final")) return 40;
  if (!Array.isArray(exam.questionIds) || exam.questionIds.length === 0) {
    return Number(exam.totalMarks) > 0 ? Number(exam.totalMarks) : null;
  }
  return exam.questionIds.reduce((sum, id) => {
    const question = questions.find((item) => String(item.id) === String(id));
    const points = Number(question?.points ?? 1);
    return sum + (Number.isFinite(points) && points > 0 ? points : 1);
  }, 0);
}

function readCourseUsers() {
  return getStoredList(COURSE_USERS_KEY, DEFAULT_COURSE_USERS);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getPercentage(item) {
  const total = Number(item.total);
  const score = Number(item.score);

  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(score)) {
    return 0;
  }

  return Math.min(100, Math.max(0, (score / total) * 100));
}

function getGrade(score, scale) {
  const item = scale.find(
    (entry) => score >= Number(entry.min) && score <= Number(entry.max),
  );

  return item?.grade || "—";
}

function getExamPassMark(result, exams) {
  const exam = exams.find((item) => String(item.id) === String(result.examId));
  const passMark = Number(exam?.passMark);
  return Number.isFinite(passMark) ? passMark : Number(result.total) * 0.5;
}

function getStatus(result, exams) {
  return Number(result.score) >= getExamPassMark(result, exams)
    ? "Passed"
    : "Failed";
}

function StatusBadge({ status }) {
  const styles = {
    Passed: "bg-emerald-50 text-emerald-600",
    Failed: "bg-rose-50 text-rose-600",
    Pending: "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {status}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color, change }) {
  return (
    <div className="flex min-w-0 items-center justify-between rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${color}`}
        >
          <Icon size={27} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-[#5f839b]">{title}</p>
          <h2 className="mt-1 text-2xl font-bold text-[#263F52]">{value}</h2>
          <p className="mt-1 text-xs font-semibold text-emerald-500">
            {change}
          </p>
        </div>
      </div>

      <div className="hidden items-end gap-1 sm:flex">
        {[18, 25, 21, 32, 28, 39, 34, 48].map((height, index) => (
          <div
            key={index}
            className="w-1.5 rounded-full bg-[#c4d8e7]"
            style={{ height: `${height}px` }}
          />
        ))}
      </div>
    </div>
  );
}

function PerformanceOverview({ results, period, setPeriod, exams }) {
  const chartData = useMemo(() => {
    const now = new Date();

    const days =
      period === "This Month" ? 30 : period === "Last 3 Months" ? 90 : 180;

    return Array.from({ length: 5 }, (_, index) => {
      const end = new Date(now);
      end.setDate(now.getDate() - Math.floor(((4 - index) * days) / 5));
      end.setHours(23, 59, 59, 999);

      const start = new Date(now);
      start.setDate(now.getDate() - Math.floor(((5 - index) * days) / 5));
      start.setHours(0, 0, 0, 0);

      const matching = results.filter((item) => {
        const date = new Date(item.date);

        return (
          !Number.isNaN(date.getTime()) &&
          date >= start &&
          date <= end &&
          Number(item.total) > 0
        );
      });

      const average = matching.length
        ? matching.reduce((sum, item) => sum + getPercentage(item), 0) /
          matching.length
        : 0;

      const passed = matching.filter(
        (item) => getStatus(item, exams) === "Passed",
      ).length;

      return {
        label:
          period === "This Month"
            ? ["Start", "Week 1", "Week 2", "Week 3", "Today"][index]
            : `Period ${index + 1}`,
        average: Math.round(average),
        passRate: matching.length
          ? Math.round((passed / matching.length) * 100)
          : 0,
      };
    });
  }, [results, period, exams]);

  const validResults = results.filter((item) => Number(item.total) > 0);

  const passed = validResults.filter(
    (item) => getStatus(item, exams) === "Passed",
  ).length;

  const passRate = validResults.length
    ? Math.round((passed / validResults.length) * 100)
    : 0;

  const points = (key) =>
    chartData
      .map((item, index) => {
        const x = 10 + index * 140;
        const y = 130 - (item[key] / 100) * 110;

        return `${x},${y}`;
      })
      .join(" ");

  return (
    <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ChartNoAxesCombined size={21} className="text-[#5f839b]" />
          <h2 className="font-bold text-[#263F52]">Performance Overview</h2>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl bg-[#f3f7fa] p-1">
          {["This Month", "Last 3 Months", "Last 6 Months"].map((item) => (
            <button
              key={item}
              onClick={() => setPeriod(item)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                period === item
                  ? "bg-[#e0edf7] text-[#2d526f]"
                  : "text-[#7891a3]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 flex justify-center gap-5 text-xs text-[#526f83]">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#4b9bd2]" />
          Pass Rate
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#d7a779]" />
          Average Score
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[minmax(0,1fr)_135px]">
        <div className="min-w-0">
          <svg
            viewBox="0 0 580 150"
            className="w-full overflow-visible"
            role="img"
            aria-label="Performance chart"
          >
            {[15, 43, 71, 99, 127].map((y) => (
              <g key={y}>
                <line x1="0" x2="570" y1={y} y2={y} stroke="#e8eff4" />
                <text x="0" y={y - 3} fontSize="10" fill="#7891a3">
                  {100 - Math.round(((y - 15) / 112) * 100)}%
                </text>
              </g>
            ))}

            <polyline
              points={points("passRate")}
              fill="none"
              stroke="#4b9bd2"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <polyline
              points={points("average")}
              fill="none"
              stroke="#d7a779"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {chartData.map((item, index) => {
              const x = 10 + index * 140;

              return (
                <g key={index}>
                  <circle
                    cx={x}
                    cy={130 - (item.passRate / 100) * 110}
                    r="4.5"
                    fill="#4b9bd2"
                    stroke="white"
                    strokeWidth="1.5"
                  />

                  <circle
                    cx={x}
                    cy={130 - (item.average / 100) * 110}
                    r="4.5"
                    fill="#d7a779"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </svg>

          <div className="flex justify-between pl-2 text-[10px] text-[#7891a3]">
            {chartData.map((item, index) => (
              <span key={index}>{item.label}</span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#eff7fc] px-3 py-5">
          <div
            className="flex h-28 w-28 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#4b9bd2 ${passRate}%, #d7e8f3 ${passRate}% 100%)`,
            }}
          >
            <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-[#eff7fc]">
              <span className="text-2xl font-bold text-[#263F52]">
                {passRate}%
              </span>
              <span className="text-xs text-[#5f839b]">Pass Rate</span>
            </div>
          </div>
        </div>
      </div>

      {validResults.length === 0 && (
        <p className="mt-2 text-center text-xs text-[#7891a3]">
          No grade data available for this period.
        </p>
      )}
    </div>
  );
}

function GradeDistribution({ results, scale }) {
  const counts = scale.map((item) => ({
    ...item,
    count: results.filter(
      (result) => getGrade(getPercentage(result), scale) === item.grade,
    ).length,
  }));

  const colors = ["#4b9bd2", "#a9d5ef", "#e5c7a9", "#f3c99d", "#efb6b6"];

  const total = results.length || 1;
  let accumulated = 0;

  const gradient = counts
    .map((item, index) => {
      const percentage = (item.count / total) * 100;
      const start = accumulated;

      accumulated += percentage;

      return `${colors[index % colors.length]} ${start}% ${accumulated}%`;
    })
    .join(", ");

  return (
    <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PieChart size={21} className="text-[#5f839b]" />
          <h2 className="font-bold text-[#263F52]">Grade Distribution</h2>
        </div>

        <span className="text-xs font-semibold text-[#5f839b]">
          View Details
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-around gap-4 py-2">
        <div
          className="flex h-36 w-36 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${gradient || "#e6eef4 0% 100%"})`,
          }}
        >
          <div className="h-24 w-24 rounded-full bg-white" />
        </div>

        <div className="space-y-2.5">
          {counts.map((item, index) => (
            <div
              key={item.grade}
              className="flex min-w-[155px] items-center justify-between gap-4 text-xs"
            >
              <span className="flex items-center gap-2 text-[#526f83]">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{
                    background: colors[index % colors.length],
                  }}
                />
                {item.grade} ({item.min}–{item.max})
              </span>

              <strong className="text-sm text-[#263F52]">
                {Math.round((item.count / total) * 100)}%
              </strong>
            </div>
          ))}
        </div>
      </div>

      {results.length === 0 && (
        <p className="text-center text-xs text-[#7891a3]">
          No grade data available.
        </p>
      )}
    </div>
  );
}

function GradeResults() {
  const [results, setResults] = useState(() =>
    readStorage(STORAGE_KEY, initialResults),
  );

  const [exams, setExams] = useState(() => readExams());

  const [courseUsers, setCourseUsers] = useState(() => readCourseUsers());
  const [courses, setCourses] = useState(loadCourses);

  const [studentEntryMode, setStudentEntryMode] = useState("course");

  const [scale, setScale] = useState(() =>
    readStorage(SCALE_KEY, defaultScale),
  );

  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All Exams");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [dateRange, setDateRange] = useState("All Time");
  const [period, setPeriod] = useState("This Month");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [showScale, setShowScale] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [scaleDraft, setScaleDraft] = useState(scale);

  const [showResultModal, setShowResultModal] = useState(false);
  const [editingResultId, setEditingResultId] = useState(null);
  const [resultForm, setResultForm] = useState(emptyResultForm);
  const [resultFormError, setResultFormError] = useState("");

  const perPage = 5;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    } catch (error) {
      console.error("Could not save grade results:", error);
    }
  }, [results]);

  useEffect(() => {
    try {
      localStorage.setItem(SCALE_KEY, JSON.stringify(scale));
    } catch (error) {
      console.error("Could not save grading scale:", error);
    }
  }, [scale]);

  useEffect(() => {
    const refreshExams = () => {
      setExams(readExams());
    };

    refreshExams();

    window.addEventListener("storage", refreshExams);
    window.addEventListener("edusphere-data-updated", refreshExams);

    return () => {
      window.removeEventListener("storage", refreshExams);
      window.removeEventListener("edusphere-data-updated", refreshExams);
    };
  }, []);

  useEffect(() => {
    const refreshCourseUsers = () => {
      setCourseUsers(readCourseUsers());
      setCourses(loadCourses());
    };

    refreshCourseUsers();

    window.addEventListener("storage", refreshCourseUsers);
    window.addEventListener("edusphere-data-updated", refreshCourseUsers);
    window.addEventListener("focus", refreshCourseUsers);

    return () => {
      window.removeEventListener("storage", refreshCourseUsers);
      window.removeEventListener("edusphere-data-updated", refreshCourseUsers);
      window.removeEventListener("focus", refreshCourseUsers);
    };
  }, []);

  const selectedExamForStudents = exams.find(
    (exam) => String(exam.id) === String(resultForm.examId),
  );
  const availableStudents = useMemo(() => {
    return courseUsers.filter((user) => {
      if (
        String(user.role || "").toLowerCase() !== "student" ||
        user.id === undefined ||
        user.id === null ||
        String(user.id).trim() === ""
      )
        return false;
      if (!selectedExamForStudents?.courseId) return true;
      const userCourseId =
        user.courseId ??
        courses.find((course) => course.title === user.course)?.id;
      return String(userCourseId) === String(selectedExamForStudents.courseId);
    });
  }, [courseUsers, selectedExamForStudents, courses]);

  const examNames = useMemo(() => {
    return [
      ...new Set(results.map((item) => item.exam || "Unknown Exam")),
    ].sort();
  }, [results]);

  const statistics = useMemo(() => {
    const valid = results.filter(
      (item) => Number(item.total) > 0 && Number.isFinite(Number(item.score)),
    );

    const percentages = valid.map(getPercentage);

    const average = percentages.length
      ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length
      : 0;

    const passed = valid.filter(
      (item) => getStatus(item, exams) === "Passed",
    ).length;

    const students = new Set(
      valid.map((item) =>
        item.studentId
          ? String(item.studentId)
          : String(item.student || "")
              .trim()
              .toLowerCase(),
      ),
    );

    return {
      students: students.size,
      average: average.toFixed(1),
      passRate: valid.length ? Math.round((passed / valid.length) * 100) : 0,
      top: percentages.length ? Math.max(...percentages).toFixed(1) : "0.0",
    };
  }, [results, exams, courseUsers]);

  const filteredResults = useMemo(() => {
    return results
      .filter((item) => {
        const query = search.trim().toLowerCase();

        const student = String(item.student || "").toLowerCase();
        const exam = String(item.exam || "").toLowerCase();

        const matchesSearch = student.includes(query) || exam.includes(query);

        const status = getStatus(item, exams);

        const matchesExam =
          examFilter === "All Exams" || item.exam === examFilter;

        const matchesStatus =
          statusFilter === "All Statuses" || status === statusFilter;

        let matchesDate = true;

        if (dateRange !== "All Time") {
          const days =
            dateRange === "7 Days" ? 7 : dateRange === "30 Days" ? 30 : 90;

          const cutoff = new Date();
          cutoff.setDate(cutoff.getDate() - days);

          const itemDate = new Date(item.date);
          if (!Number.isNaN(itemDate.getTime()))
            itemDate.setHours(23, 59, 59, 999);

          matchesDate = !Number.isNaN(itemDate.getTime()) && itemDate >= cutoff;
        }

        return matchesSearch && matchesExam && matchesStatus && matchesDate;
      })
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }, [results, search, examFilter, statusFilter, dateRange, exams]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / perPage));

  const safePage = Math.min(currentPage, totalPages);

  const visibleResults = filteredResults.slice(
    (safePage - 1) * perPage,
    safePage * perPage,
  );

  const updateForm = (field, value) => {
    setResultForm((old) => ({
      ...old,
      [field]: value,
    }));
  };

  const openAddResult = () => {
    setEditingResultId(null);
    setStudentEntryMode("course");

    setResultForm({
      ...emptyResultForm,
      date: new Date().toISOString().slice(0, 10),
    });

    setResultFormError("");
    setShowResultModal(true);
  };

  const openEditResult = (item) => {
    setEditingResultId(item.id);
    setStudentEntryMode("manual");

    setResultForm({
      student: item.student || "",
      studentId: item.studentId || "",
      examId: item.examId || "",
      score: String(item.score ?? ""),
      total: String(item.total ?? ""),
      date: item.date || "",
      notes: item.notes || "",
    });

    setResultFormError("");
    setShowResultModal(true);
  };

  const handleSaveResult = (event) => {
    event.preventDefault();
    setResultFormError("");

    const latestExams = readExams();
    setExams(latestExams);

    if (latestExams.length === 0) {
      setResultFormError(
        "No exams found. Please create an exam in Exam Management first.",
      );
      return;
    }

    const selectedExam = latestExams.find(
      (exam) => String(exam.id) === String(resultForm.examId),
    );

    if (!selectedExam) {
      setResultFormError("Please select a valid exam.");
      return;
    }

    const student = resultForm.student.trim();
    const studentId = resultForm.studentId.trim();
    const score = Number(resultForm.score);
    const calculatedTotal = getExamTotalMarks(selectedExam);
    const total = calculatedTotal ?? Number(resultForm.total);

    if (!student || !studentId) {
      setResultFormError("Please enter the student's name and student ID.");
      return;
    }

    if (!resultForm.date) {
      setResultFormError("Please select the result date.");
      return;
    }

    if (
      !Number.isFinite(score) ||
      !Number.isFinite(total) ||
      total <= 0 ||
      score < 0 ||
      score > total
    ) {
      setResultFormError("Score must be between 0 and the total marks.");
      return;
    }

    const result = {
      id: editingResultId || Date.now(),
      student,
      studentId,
      examId: selectedExam.id,
      exam: selectedExam.title || selectedExam.name || "Untitled Exam",
      courseId:
        selectedExam.courseId ??
        courses.find((course) => course.title === selectedExam.category)?.id ??
        null,
      course: selectedExam.category || "",
      score,
      total,
      date: resultForm.date,
      notes: resultForm.notes.trim(),
    };

    setResults((old) => {
      if (editingResultId) {
        return old.map((item) =>
          String(item.id) === String(editingResultId) ? result : item,
        );
      }

      return [result, ...old];
    });

    setShowResultModal(false);
    setEditingResultId(null);
    setResultForm(emptyResultForm);
  };

  const handleDeleteResult = (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the result for ${item.student}?`,
    );

    if (!confirmed) return;

    setResults((old) =>
      old.filter((result) => String(result.id) !== String(item.id)),
    );

    if (viewing && String(viewing.id) === String(item.id)) {
      setViewing(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setExamFilter("All Exams");
    setStatusFilter("All Statuses");
    setDateRange("All Time");
    setCurrentPage(1);
  };

  const downloadCSV = (header, rows, filename) => {
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  };

  const downloadRow = (item) => {
    const percentage = getPercentage(item);

    const header = [
      "Student",
      "Student ID",
      "Exam",
      "Score",
      "Total",
      "Percentage",
      "Grade",
      "Status",
      "Date",
      "Notes",
    ];

    const row = [
      item.student,
      item.studentId,
      item.exam,
      item.score,
      item.total,
      `${percentage.toFixed(1)}%`,
      getGrade(percentage, scale),
      getStatus(item, exams),
      item.date,
      item.notes,
    ];

    downloadCSV(header, [row], `grade-result-${item.id}.csv`);
  };

  const exportResults = () => {
    const header = [
      "Student",
      "Student ID",
      "Exam",
      "Score",
      "Total",
      "Percentage",
      "Grade",
      "Status",
      "Date",
      "Notes",
    ];

    const rows = filteredResults.map((item) => {
      const percentage = getPercentage(item);

      return [
        item.student,
        item.studentId,
        item.exam,
        item.score,
        item.total,
        `${percentage.toFixed(1)}%`,
        getGrade(percentage, scale),
        getStatus(item, exams),
        item.date,
        item.notes,
      ];
    });

    downloadCSV(header, rows, "edusphere-grade-results.csv");
  };

  const printStudentResult = (item) => {
    if (!item) {
      alert(
        "Please open the View Result profile for the student you want to print.",
      );
      return;
    }
    const percentage = getPercentage(item).toFixed(1);
    const reportWindow = window.open("", "_blank", "width=800,height=700");
    if (!reportWindow) {
      alert("Please allow pop-ups to print the student report.");
      return;
    }
    reportWindow.document.write(
      `<!doctype html><html><head><title>Student Grade Report</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#172b3a}h1{font-size:22px}table{width:100%;border-collapse:collapse;margin-top:20px}td,th{border:1px solid #ccd5dc;padding:12px;text-align:left}</style></head><body><h1>Student Grade Report</h1><table><tr><th>Student</th><td>${String(item.student || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}</td></tr><tr><th>Student ID</th><td>${item.studentId || "—"}</td></tr><tr><th>Exam</th><td>${item.exam || "—"}</td></tr><tr><th>Score</th><td>${item.score} / ${item.total}</td></tr><tr><th>Percentage</th><td>${percentage}%</td></tr><tr><th>Grade</th><td>${getGrade(Number(percentage), scale)}</td></tr><tr><th>Status</th><td>${getStatus(item, exams)}</td></tr><tr><th>Date</th><td>${item.date || "—"}</td></tr><tr><th>Notes</th><td>${item.notes || "—"}</td></tr></table></body></html>`,
    );
    reportWindow.document.close();
    reportWindow.focus();
    reportWindow.print();
  };
  const printResults = () => printStudentResult(viewing);

  const saveScale = (event) => {
    event.preventDefault();

    const sorted = [...scaleDraft]
      .map((item) => ({
        grade: String(item.grade).trim(),
        min: Number(item.min),
        max: Number(item.max),
      }))
      .sort((a, b) => a.min - b.min);

    const valid =
      sorted.length > 0 &&
      sorted.every(
        (item) =>
          item.grade &&
          Number.isFinite(item.min) &&
          Number.isFinite(item.max) &&
          item.min >= 0 &&
          item.max <= 100 &&
          item.min <= item.max,
      );

    if (
      !valid ||
      sorted[0].min !== 0 ||
      sorted[sorted.length - 1].max !== 100
    ) {
      alert("Please enter valid grading ranges from 0 to 100.");
      return;
    }

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i].min !== sorted[i - 1].max + 1) {
        alert("Grading ranges must be continuous and must not overlap.");
        return;
      }
    }

    if (new Set(sorted.map((item) => item.grade)).size !== sorted.length) {
      alert("Each grade name must be unique.");
      return;
    }

    setScale(sorted);
    setShowScale(false);
  };

  return (
    <AdminLayout>
      <div className="min-h-screen px-2 py-4 sm:px-3 lg:px-2">
        <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#c4d8e7] to-[#5f839b] text-white shadow-md">
              <FileText size={38} />
            </div>

            <div>
              <p className="mb-1 text-sm font-medium text-[#5f839b]">
                Exam &amp; Grades
              </p>

              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Grade &amp; Results
              </h1>

              <p className="mt-1 text-sm text-[#5f839b]">
                View and manage student grades and exam results
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={openAddResult}
              className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2d526f]"
            >
              <Plus size={17} />
              Add Result
            </button>

            <div className="relative">
              <select
                value={dateRange}
                onChange={(e) => {
                  setDateRange(e.target.value);
                  setCurrentPage(1);
                }}
                className="appearance-none rounded-xl border border-[#e1eaf0] bg-white py-3 pl-10 pr-9 text-sm font-semibold text-[#263F52] shadow-sm outline-none"
              >
                <option value="All Time">All Time</option>
                <option value="7 Days">Last 7 Days</option>
                <option value="30 Days">Last 30 Days</option>
                <option value="90 Days">Last 90 Days</option>
              </select>

              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
              />

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
              />
            </div>
          </div>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Students"
            value={statistics.students.toLocaleString("en-US")}
            icon={Users}
            color="bg-[#e8f2f8] text-[#2d526f]"
            change="From recorded results"
          />

          <StatCard
            title="Average Score"
            value={`${statistics.average}%`}
            icon={Trophy}
            color="bg-[#fff3e8] text-[#d7a05e]"
            change="Calculated from results"
          />

          <StatCard
            title="Pass Rate"
            value={`${statistics.passRate}%`}
            icon={CheckCircle2}
            color="bg-[#e5f4ef] text-emerald-500"
            change="Based on exam pass marks"
          />

          <StatCard
            title="Top Performer"
            value={`${statistics.top}%`}
            icon={BarChart3}
            color="bg-[#e8f2f8] text-[#4b9bd2]"
            change="Highest recorded score"
          />
        </div>

        <div
          id="grade-analytics"
          className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]"
        >
          <PerformanceOverview
            results={results}
            period={period}
            setPeriod={setPeriod}
            exams={exams}
          />

          <GradeDistribution results={results} scale={scale} />
        </div>

        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,2.4fr)_minmax(250px,.8fr)]">
          <div className="min-w-0 rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2">
                <Trophy size={21} className="text-[#5f839b]" />

                <h2 className="font-bold text-[#263F52]">Recent Results</h2>

                <span className="rounded-full bg-[#edf4f8] px-2.5 py-1 text-xs font-semibold text-[#2d526f]">
                  {filteredResults.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[170px] flex-1">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                  />

                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search students..."
                    className="w-full rounded-xl border border-[#dce7ef] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                <select
                  value={examFilter}
                  onChange={(e) => {
                    setExamFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-[#dce7ef] bg-white px-3 py-2.5 text-sm text-[#263F52] outline-none"
                >
                  <option>All Exams</option>

                  {examNames.map((exam) => (
                    <option key={exam}>{exam}</option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-[#dce7ef] bg-white px-3 py-2.5 text-sm text-[#263F52] outline-none"
                >
                  <option>All Statuses</option>
                  <option>Passed</option>
                  <option>Failed</option>
                </select>

                <button
                  onClick={() => setShowFilters((value) => !value)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                    showFilters
                      ? "border-[#5f839b] bg-[#edf4f8] text-[#2d526f]"
                      : "border-[#dce7ef] text-[#526f83]"
                  }`}
                >
                  <Filter size={16} />
                  Filter
                </button>
              </div>
            </div>

            {showFilters && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f4f8fb] p-3">
                <p className="text-sm text-[#526f83]">
                  Date filter: {dateRange}
                </p>

                <button
                  onClick={resetFilters}
                  className="text-sm font-semibold text-[#5f839b]"
                >
                  Clear all filters
                </button>
              </div>
            )}

            <div className="w-full overflow-x-auto rounded-xl border border-[#e7eef4]">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#edf4f9] text-sm text-[#263F52]">
                    <th className="px-3 py-3 font-bold">Student</th>
                    <th className="px-3 py-3 font-bold">Exam</th>
                    <th className="px-3 py-3 font-bold">Score</th>
                    <th className="px-3 py-3 font-bold">Assignment / 30</th>
                    <th className="px-3 py-3 font-bold">Attendance / 10</th>
                    <th className="px-3 py-3 font-bold">Grade</th>
                    <th className="px-3 py-3 font-bold">Status</th>
                    <th className="px-3 py-3 font-bold">Date</th>
                    <th className="px-3 py-3 text-center font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf2f6]">
                  {visibleResults.map((item, index) => {
                    const percentage = getPercentage(item);
                    const status = getStatus(item, exams);

                    const colors = [
                      "bg-[#e8efff] text-[#5b79b8]",
                      "bg-[#e4f5fc] text-[#4b9bd2]",
                      "bg-[#f4ede4] text-[#b18d68]",
                      "bg-[#fff0dc] text-[#d7a05e]",
                      "bg-[#e3f5f0] text-[#55bda9]",
                    ];

                    const studentName = item.student || "Unknown Student";

                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-[#f7fafc]"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                colors[index % colors.length]
                              }`}
                            >
                              {studentName
                                .split(" ")
                                .map((part) => part[0])
                                .slice(0, 2)
                                .join("")}
                            </div>

                            <div>
                              <span className="whitespace-nowrap text-sm font-semibold text-[#263F52]">
                                {studentName}
                              </span>

                              {item.studentId && (
                                <p className="text-xs text-[#7891a3]">
                                  ID: {item.studentId}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3 text-sm text-[#526f83]">
                          {item.exam || "—"}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-[#2d526f]">
                          {item.score} / {item.total}
                        </td>

                        <td className="px-3 py-3 text-sm text-[#7891a3]">
                          — / 30
                        </td>
                        <td className="px-3 py-3 text-sm text-[#7891a3]">
                          — / 10
                        </td>
                        <td className="px-3 py-3 text-sm font-bold text-[#263F52]">
                          {getGrade(percentage, scale)}
                        </td>

                        <td className="px-3 py-3">
                          <StatusBadge status={status} />
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-sm text-[#526f83]">
                          {formatDate(item.date)}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              title="View result"
                              onClick={() => setViewing(item)}
                              className="text-[#5f839b] hover:text-[#263F52]"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              title="Edit result"
                              onClick={() => openEditResult(item)}
                              className="text-[#5f839b] hover:text-[#263F52]"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title="Print this student's report"
                              onClick={() => printStudentResult(item)}
                              className="text-[#5f839b] hover:text-[#263F52]"
                            >
                              <Printer size={16} />
                            </button>
                            <button
                              title="Download result"
                              onClick={() => downloadRow(item)}
                              className="text-[#5f839b] hover:text-[#263F52]"
                            >
                              <Download size={16} />
                            </button>

                            <button
                              title="Delete result"
                              onClick={() => handleDeleteResult(item)}
                              className="text-rose-400 hover:text-rose-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {visibleResults.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-4 py-12 text-center text-sm text-[#7891a3]"
                      >
                        No results found. Add a result or change your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-[#5f839b]">
                Showing{" "}
                {filteredResults.length ? (safePage - 1) * perPage + 1 : 0}–
                {Math.min(safePage * perPage, filteredResults.length)} of{" "}
                {filteredResults.length} results
              </p>

              <div className="flex items-center gap-1">
                <button
                  disabled={safePage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5f839b] hover:bg-[#edf4f8] disabled:opacity-40"
                >
                  <ChevronLeft size={19} />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .slice(0, 5)
                  .map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 w-9 rounded-lg text-sm font-semibold ${
                        safePage === page
                          ? "bg-[#5f839b] text-white"
                          : "text-[#2d526f] hover:bg-[#edf4f8]"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                <button
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5f839b] hover:bg-[#edf4f8] disabled:opacity-40"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <SlidersHorizontal size={20} className="text-[#5f839b]" />

                <h2 className="font-bold text-[#263F52]">Quick Actions</h2>
              </div>

              <div className="space-y-2">
                <button
                  onClick={openAddResult}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#5f839b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2d526f]"
                >
                  <Plus size={17} />
                  Add Result
                </button>

                <button
                  onClick={exportResults}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf5fb] px-4 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#dcecf7]"
                >
                  <Download size={17} />
                  Export Results
                </button>

                <button
                  onClick={printResults}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf5fb] px-4 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#dcecf7]"
                >
                  <Printer size={17} />
                  Print Grade Report
                </button>

                <button
                  onClick={() => {
                    setScaleDraft(scale.map((item) => ({ ...item })));
                    setShowScale(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf5fb] px-4 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#dcecf7]"
                >
                  <Settings size={17} />
                  Manage Grading Scale
                </button>

                <button
                  onClick={() =>
                    document
                      .getElementById("grade-analytics")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf5fb] px-4 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#dcecf7]"
                >
                  <BarChart3 size={17} />
                  View Analytics
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6eef4] bg-gradient-to-br from-[#eaf4fb] to-[#d8eaf7] p-4 text-center shadow-sm">
              <GraduationCap
                size={54}
                className="mx-auto mb-2 text-[#5f839b]"
              />

              <h3 className="font-bold text-[#263F52]">
                Track Student Progress
              </h3>

              <p className="mt-1 text-xs text-[#526f83]">
                Get detailed insights into student performance.
              </p>

              <button
                onClick={printResults}
                className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#5f839b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2d526f]"
              >
                View Reports <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {showResultModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm">
            <form
              onSubmit={handleSaveResult}
              className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    {editingResultId
                      ? "Edit Student Result"
                      : "Add Student Result"}
                  </h2>

                  <p className="mt-1 text-sm text-[#7891a3]">
                    Select a student from Course Users or enter student details
                    manually.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowResultModal(false)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>

              {exams.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  No exams are available. Create an exam in Exam Management
                  before adding a result.
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                      Exam
                    </label>

                    <select
                      required
                      value={resultForm.examId}
                      onChange={(e) => {
                        const selected = latestExamForId(exams, e.target.value);
                        const examTotal = getExamTotalMarks(selected);
                        setResultForm((old) => ({
                          ...old,
                          examId: e.target.value,
                          total:
                            examTotal !== null ? String(examTotal) : old.total,
                        }));
                      }}
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-3 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="">Select an exam</option>

                      {exams.map((exam) => (
                        <option key={exam.id} value={exam.id}>
                          {exam.title || exam.name || "Untitled Exam"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                        Student Source
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStudentEntryMode("course");
                            updateForm("student", "");
                            updateForm("studentId", "");
                          }}
                          className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                            studentEntryMode === "course"
                              ? "border-[#5f839b] bg-[#edf4f8] text-[#2d526f]"
                              : "border-[#dce7ef] text-[#7891a3]"
                          }`}
                        >
                          Course Users
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setStudentEntryMode("manual");
                            updateForm("student", "");
                            updateForm("studentId", "");
                          }}
                          className={`rounded-xl border px-3 py-2.5 text-sm font-semibold ${
                            studentEntryMode === "manual"
                              ? "border-[#5f839b] bg-[#edf4f8] text-[#2d526f]"
                              : "border-[#dce7ef] text-[#7891a3]"
                          }`}
                        >
                          Manual Entry
                        </button>
                      </div>
                    </div>

                    {studentEntryMode === "course" ? (
                      <div>
                        <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                          Select Student
                        </label>

                        <select
                          required
                          value={resultForm.studentId}
                          onChange={(e) => {
                            const selected = availableStudents.find(
                              (user) =>
                                String(user.id) === String(e.target.value),
                            );

                            setResultForm((old) => ({
                              ...old,
                              student: selected?.name || "",
                              studentId: selected ? String(selected.id) : "",
                            }));
                          }}
                          className="w-full rounded-xl border border-[#dce7ef] bg-white px-3 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                        >
                          <option value="">
                            Select a student from Course Users
                          </option>

                          {availableStudents.map((user) => (
                            <option key={user.id} value={String(user.id)}>
                              {user.name} — {user.course || "No course"}
                            </option>
                          ))}
                        </select>

                        {availableStudents.length === 0 && (
                          <p className="mt-2 text-xs text-amber-700">
                            No students found in Course Users. You can use
                            Manual Entry.
                          </p>
                        )}

                        {resultForm.studentId && (
                          <div className="mt-3 rounded-xl bg-[#edf4f8] p-3 text-sm text-[#2d526f]">
                            <p className="font-semibold">
                              {resultForm.student}
                            </p>
                            <p className="mt-1 text-xs">
                              Student ID: {resultForm.studentId}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                            Student Name
                          </label>

                          <input
                            required
                            value={resultForm.student}
                            onChange={(e) =>
                              updateForm("student", e.target.value)
                            }
                            placeholder="Enter student name"
                            className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                            Student ID
                          </label>

                          <input
                            required
                            value={resultForm.studentId}
                            onChange={(e) =>
                              updateForm("studentId", e.target.value)
                            }
                            placeholder="Enter student ID"
                            className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                        Earned Marks
                      </label>

                      <input
                        required
                        type="number"
                        min="0"
                        step="any"
                        value={resultForm.score}
                        onChange={(e) => updateForm("score", e.target.value)}
                        placeholder="e.g. 85"
                        className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                        Total Marks
                      </label>

                      <input
                        required
                        type="number"
                        min="0.01"
                        step="any"
                        value={resultForm.total}
                        readOnly={
                          getExamTotalMarks(
                            exams.find(
                              (exam) =>
                                String(exam.id) === String(resultForm.examId),
                            ),
                          ) !== null
                        }
                        onChange={(e) => updateForm("total", e.target.value)}
                        placeholder="Auto-calculated from exam questions"
                        className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                      Result Date
                    </label>

                    <input
                      required
                      type="date"
                      value={resultForm.date}
                      onChange={(e) => updateForm("date", e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                      Notes (Optional)
                    </label>

                    <textarea
                      value={resultForm.notes}
                      onChange={(e) => updateForm("notes", e.target.value)}
                      rows="3"
                      placeholder="Additional notes..."
                      className="w-full resize-none rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>
                </div>
              )}

              {resultFormError && (
                <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-600">
                  {resultFormError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3 border-t border-[#edf2f6] pt-5">
                <button
                  type="button"
                  onClick={() => setShowResultModal(false)}
                  className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#526f83]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={exams.length === 0}
                  className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={16} />
                  {editingResultId ? "Update Result" : "Save Result"}
                </button>
              </div>
            </form>
          </div>
        )}

        {showScale && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm">
            <form
              onSubmit={saveScale}
              className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    Manage Grading Scale
                  </h2>

                  <p className="mt-1 text-sm text-[#7891a3]">
                    Set the grade boundaries from 0 to 100.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowScale(false)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3">
                {scaleDraft.map((item, index) => (
                  <div key={index} className="grid grid-cols-3 gap-3">
                    <input
                      aria-label="Grade"
                      value={item.grade}
                      onChange={(e) =>
                        setScaleDraft((old) =>
                          old.map((row, i) =>
                            i === index
                              ? { ...row, grade: e.target.value }
                              : row,
                          ),
                        )
                      }
                      className="min-w-0 rounded-xl border border-[#dce7ef] px-3 py-2.5 text-sm outline-none focus:border-[#5f839b]"
                    />

                    <input
                      aria-label="Minimum score"
                      type="number"
                      min="0"
                      max="100"
                      value={item.min}
                      onChange={(e) =>
                        setScaleDraft((old) =>
                          old.map((row, i) =>
                            i === index ? { ...row, min: e.target.value } : row,
                          ),
                        )
                      }
                      className="min-w-0 rounded-xl border border-[#dce7ef] px-3 py-2.5 text-sm outline-none focus:border-[#5f839b]"
                    />

                    <input
                      aria-label="Maximum score"
                      type="number"
                      min="0"
                      max="100"
                      value={item.max}
                      onChange={(e) =>
                        setScaleDraft((old) =>
                          old.map((row, i) =>
                            i === index ? { ...row, max: e.target.value } : row,
                          ),
                        )
                      }
                      className="min-w-0 rounded-xl border border-[#dce7ef] px-3 py-2.5 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>
                ))}

                <p className="text-xs text-[#7891a3]">
                  Columns: Grade, Minimum, Maximum.
                </p>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-[#edf2f6] pt-5">
                <button
                  type="button"
                  onClick={() => setShowScale(false)}
                  className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#526f83]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                >
                  <Save size={16} />
                  Save Scale
                </button>
              </div>
            </form>
          </div>
        )}

        {viewing && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setViewing(null);
              }
            }}
          >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    Result Details
                  </h2>

                  <p className="mt-1 text-sm text-[#7891a3]">
                    Student exam performance
                  </p>
                </div>

                <button
                  onClick={() => setViewing(null)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#7891a3]">
                    STUDENT
                  </p>

                  <p className="mt-1 font-semibold text-[#263F52]">
                    {viewing.student}
                  </p>

                  {viewing.studentId && (
                    <p className="mt-1 text-xs text-[#7891a3]">
                      ID: {viewing.studentId}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#7891a3]">EXAM</p>

                  <p className="mt-1 text-sm text-[#263F52]">{viewing.exam}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-xl bg-[#f4f8fb] p-4">
                  <div>
                    <p className="text-xs text-[#7891a3]">Score</p>

                    <p className="mt-1 text-xl font-bold text-[#263F52]">
                      {viewing.score} / {viewing.total}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#7891a3]">Percentage</p>

                    <p className="mt-1 text-xl font-bold text-[#263F52]">
                      {getPercentage(viewing).toFixed(1)}%
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#7891a3]">Grade</p>

                    <p className="mt-1 text-lg font-bold text-[#263F52]">
                      {getGrade(getPercentage(viewing), scale)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#7891a3]">Status</p>

                    <div className="mt-1">
                      <StatusBadge status={getStatus(viewing, exams)} />
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#7891a3]">DATE</p>

                  <p className="mt-1 text-sm text-[#263F52]">
                    {formatDate(viewing.date)}
                  </p>
                </div>

                {viewing.notes && (
                  <div>
                    <p className="text-xs font-semibold text-[#7891a3]">
                      NOTES
                    </p>

                    <p className="mt-1 text-sm text-[#526f83]">
                      {viewing.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setViewing(null)}
                  className="rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default GradeResults;
