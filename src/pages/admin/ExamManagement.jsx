import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  FileText,
  CalendarDays,
  CheckCircle2,
  Users,
  Clock3,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  X,
  Save,
  Filter,
  ArrowRight,
  ChartNoAxesCombined,
  Atom,
  FlaskConical,
  Code2,
  Pi,
  BookOpen,
  Landmark,
  Laptop,
  Lightbulb,
  ClipboardList,
  CircleHelp,
  Check,
} from "lucide-react";

const STORAGE_KEY = "edusphere_exams_v1";
const CATEGORIES_STORAGE_KEY = "edusphere_categories_v1";
const QUESTIONS_STORAGE_KEY = "edusphere_questions_v1";

const categoryIcons = {
  Mathematics: Pi,
  Physics: Atom,
  Chemistry: FlaskConical,
  Programming: Code2,
  "English Language": BookOpen,
  History: Landmark,
  Science: Atom,
  "Computer Science": Laptop,
  "General Knowledge": Lightbulb,
};

const emptyForm = {
  title: "",
  category: "",
  type: "MCQ",
  examType: "Midterm",
  duration: "60",
  passMark: "10",
  status: "Draft",
  participants: "0",
  date: new Date().toISOString().slice(0, 10),
  questionIds: [],
};

const statusStyles = {
  Published: "bg-emerald-50 text-emerald-600",
  Active: "bg-blue-50 text-blue-600",
  Draft: "bg-orange-50 text-orange-600",
  "Pending Review": "bg-amber-50 text-amber-700",
};

function readArrayFromStorage(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : fallback;
  } catch (error) {
    console.error(`Could not read ${key}:`, error);
    return fallback;
  }
}

function loadExams() {
  const validCategories = new Set(loadCourses().map((course) => course.title));
  return readArrayFromStorage(STORAGE_KEY, []).filter(
    (exam) =>
      exam?.publishedFromCategory === true &&
      validCategories.has(exam.category),
  );
}

// ExamCategoriesQuestions stores category records as { id, name }.
// This loader also accepts legacy string entries.
function loadCategories() {
  return loadCourses().map((course) => course.title);
}

function loadQuestions() {
  try {
    const raw = localStorage.getItem(QUESTIONS_STORAGE_KEY);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.questions)
        ? parsed.questions
        : [];

    return list
      .map((item, index) => {
        if (!item || typeof item !== "object") return null;
        const question = String(
          item.question ?? item.text ?? item.title ?? item.questionText ?? "",
        ).trim();
        const categoryValue =
          item.category?.name ??
          item.category?.title ??
          item.category ??
          item.categoryName ??
          "";
        const typeValue = item.type ?? item.questionType ?? item.examType ?? "";
        return {
          ...item,
          id: item.id ?? item._id ?? `stored-question-${index}`,
          question,
          category: String(categoryValue).trim(),
          type: String(typeValue).trim(),
        };
      })
      .filter((item) => item && item.question && item.category && item.type);
  } catch (error) {
    console.error("Could not load questions from localStorage:", error);
    return [];
  }
}

function sameId(a, b) {
  return String(a) === String(b);
}

function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function normalizeQuestionType(value) {
  const type = normalize(value);
  if (
    [
      "multiple choice",
      "multiple choice question",
      "mcq",
      "objective",
    ].includes(type)
  )
    return "mcq";
  if (["short answer", "shortanswer", "brief answer"].includes(type))
    return "short answer";
  if (["essay", "long answer", "descriptive"].includes(type)) return "essay";
  return type;
}

function formatDate(date) {
  if (!date) return "—";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDateDaysAgo(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function questionText(question) {
  return question?.question || question?.text || "Question text unavailable.";
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status] || "bg-gray-100 text-gray-600"}`}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {status || "Draft"}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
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
          <h2 className="mt-1 text-2xl font-bold text-[#263F52]">
            {Number(value || 0).toLocaleString("en-US")}
          </h2>
        </div>
      </div>
    </div>
  );
}

function ExamOverview({ exams }) {
  const summary = useMemo(() => {
    const published = exams.filter((exam) => exam.status === "Published");
    const drafts = exams.filter((exam) => exam.status === "Draft");
    const countByType = (items, type) =>
      items.filter((exam) => (exam.examType || "Midterm") === type).length;

    return {
      published: published.length,
      drafts: drafts.length,
      midtermPublished: countByType(published, "Midterm"),
      finalPublished: countByType(published, "Final"),
      midtermDraft: countByType(drafts, "Midterm"),
      finalDraft: countByType(drafts, "Final"),
    };
  }, [exams]);

  const bars = [
    {
      label: "Midterm Published",
      value: summary.midtermPublished,
      color: "#4b9bd2",
    },
    {
      label: "Final Published",
      value: summary.finalPublished,
      color: "#4b9bd2",
    },
    { label: "Midterm Draft", value: summary.midtermDraft, color: "#d7a779" },
    { label: "Final Draft", value: summary.finalDraft, color: "#d7a779" },
  ];
  const maxValue = Math.max(1, ...bars.map((bar) => bar.value));

  return (
    <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ChartNoAxesCombined size={21} className="text-[#5f839b]" />
          <h2 className="font-bold text-[#263F52]">Exam Overview</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#526f83]">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#4b9bd2]" />
            Published
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#d7a779]" />
            Draft
          </span>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#eff7fc] px-4 py-3">
          <p className="text-xs font-medium text-[#5f839b]">Published Exams</p>
          <p className="mt-1 text-2xl font-bold text-[#263F52]">
            {summary.published}
          </p>
          <p className="mt-1 text-xs text-[#7891a3]">
            Midterm: {summary.midtermPublished} · Final:{" "}
            {summary.finalPublished}
          </p>
        </div>
        <div className="rounded-xl bg-[#fbf5ef] px-4 py-3">
          <p className="text-xs font-medium text-[#9b7958]">Draft Exams</p>
          <p className="mt-1 text-2xl font-bold text-[#263F52]">
            {summary.drafts}
          </p>
          <p className="mt-1 text-xs text-[#9b856f]">
            Midterm: {summary.midtermDraft} · Final: {summary.finalDraft}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {bars.map((bar) => (
          <div key={bar.label} className="flex min-w-0 flex-col items-center">
            <div className="flex h-36 w-full items-end justify-center rounded-xl bg-[#f7fafc] px-3 pb-2">
              <div
                className="w-full max-w-12 rounded-t-lg transition-all"
                style={{
                  height: `${Math.max(6, (bar.value / maxValue) * 112)}px`,
                  backgroundColor: bar.color,
                }}
                title={`${bar.label}: ${bar.value}`}
              />
            </div>
            <p className="mt-2 text-center text-xs font-semibold text-[#526f83]">
              {bar.label}
            </p>
            <p className="mt-1 text-sm font-bold text-[#263F52]">{bar.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExamManagement() {
  const [exams, setExams] = useState(loadExams);
  const [categories, setCategories] = useState(loadCategories);
  const [courses, setCourses] = useState(loadCourses);
  const [questions, setQuestions] = useState(loadQuestions);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [viewingExam, setViewingExam] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [range, setRange] = useState("7 Days");
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const examsPerPage = 7;

  // Persist exam updates.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
      window.dispatchEvent(new Event("edusphere-data-updated"));
    } catch (error) {
      console.error("Could not save exams:", error);
      alert("Unable to save exam data.");
    }
  }, [exams]);

  // Refresh all shared data when the other page updates localStorage.
  useEffect(() => {
    const refreshData = () => {
      const latestCategories = loadCategories();
      const latestCourses = loadCourses();
      setCourses(latestCourses);
      const latestQuestions = loadQuestions();
      const latestExams = loadExams();
      setCategories((old) =>
        JSON.stringify(old) === JSON.stringify(latestCategories)
          ? old
          : latestCategories,
      );
      setQuestions((old) =>
        JSON.stringify(old) === JSON.stringify(latestQuestions)
          ? old
          : latestQuestions,
      );
      setExams((old) =>
        JSON.stringify(old) === JSON.stringify(latestExams) ? old : latestExams,
      );
    };
    const onStorage = (event) => {
      if (
        !event.key ||
        [STORAGE_KEY, CATEGORIES_STORAGE_KEY, QUESTIONS_STORAGE_KEY].includes(
          event.key,
        )
      )
        refreshData();
    };
    refreshData();
    window.addEventListener("focus", refreshData);
    window.addEventListener("storage", onStorage);
    window.addEventListener("edusphere-data-updated", refreshData);
    document.addEventListener("visibilitychange", refreshData);
    return () => {
      window.removeEventListener("focus", refreshData);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("edusphere-data-updated", refreshData);
      document.removeEventListener("visibilitychange", refreshData);
    };
  }, []);

  const statistics = useMemo(
    () => ({
      total: exams.length,
      published: exams.filter((exam) => exam.status === "Published").length,
      pending: exams.filter((exam) => exam.status === "Pending Review").length,
      participants: exams.reduce(
        (sum, exam) => sum + (Number(exam.participants) || 0),
        0,
      ),
    }),
    [exams],
  );

  const filteredExams = useMemo(
    () =>
      exams.filter((exam) => {
        const query = search.trim().toLowerCase();
        const matchesSearch =
          String(exam.title || "")
            .toLowerCase()
            .includes(query) ||
          String(exam.category || "")
            .toLowerCase()
            .includes(query);
        return (
          matchesSearch &&
          (categoryFilter === "All Categories" ||
            exam.category === categoryFilter) &&
          (statusFilter === "All Status" || exam.status === statusFilter) &&
          (typeFilter === "All Types" || exam.type === typeFilter)
        );
      }),
    [exams, search, categoryFilter, statusFilter, typeFilter],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredExams.length / examsPerPage),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const visibleExams = filteredExams.slice(
    (safeCurrentPage - 1) * examsPerPage,
    safeCurrentPage * examsPerPage,
  );
  const recentExams = useMemo(
    () =>
      [...exams]
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
        .slice(0, 5),
    [exams],
  );

  const availableQuestions = useMemo(
    () =>
      questions.filter(
        (question) =>
          normalize(question.category) === normalize(form.category) &&
          (!question.courseId ||
            String(question.courseId) ===
              String(
                courses.find((course) => course.title === form.category)?.id,
              )) &&
          normalizeQuestionType(question.type) ===
            normalizeQuestionType(form.type) &&
          (question.examType || "Midterm") === form.examType &&
          Boolean(questionText(question).trim()),
      ),
    [questions, form.category, form.type],
  );

  const updateFilter = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };
  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("All Categories");
    setStatusFilter("All Status");
    setTypeFilter("All Types");
    setCurrentPage(1);
  };

  const openCreateExam = () => {
    const latestCategories = loadCategories();
    setCategories(latestCategories);
    setQuestions(loadQuestions());
    setEditingExamId(null);
    setForm({
      ...emptyForm,
      category: latestCategories.includes(categoryFilter)
        ? categoryFilter
        : latestCategories[0] || "",
    });
    setShowModal(true);
  };

  const openEditExam = (exam) => {
    const latestQuestions = loadQuestions();
    setCategories(loadCategories());
    setQuestions(latestQuestions);
    const validIds = (
      Array.isArray(exam.questionIds) ? exam.questionIds : []
    ).filter((id) =>
      latestQuestions.some(
        (question) =>
          sameId(question.id, id) &&
          normalize(question.category) === normalize(exam.category) &&
          (!question.courseId ||
            !exam.courseId ||
            String(question.courseId) === String(exam.courseId)) &&
          normalize(question.type) === normalize(exam.type),
      ),
    );
    setEditingExamId(exam.id);
    setForm({
      title: exam.title || "",
      category: exam.category || "",
      type: exam.type || "MCQ",
      examType: exam.examType || "Midterm",
      duration: String(exam.duration ?? 60),
      passMark: String(exam.passMark ?? (exam.examType === "Final" ? 20 : 10)),
      status: exam.status || "Draft",
      participants: String(exam.participants ?? 0),
      date: exam.date || "",
      questionIds: validIds,
    });
    setShowModal(true);
  };

  const updateForm = (field, value) =>
    setForm((old) => ({ ...old, [field]: value }));
  const toggleQuestion = (questionId) =>
    setForm((old) => {
      const selected = old.questionIds || [];
      const exists = selected.some((id) => sameId(id, questionId));
      return {
        ...old,
        questionIds: exists
          ? selected.filter((id) => !sameId(id, questionId))
          : [...selected, questionId],
      };
    });
  const handleCategoryChange = (value) =>
    setForm((old) => ({ ...old, category: value, questionIds: [] }));
  const handleTypeChange = (value) =>
    setForm((old) => ({ ...old, type: value, questionIds: [] }));

  const handleSaveExam = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const duration = Number(form.duration);
    const passMark = Number(form.passMark);
    const participants = Number(form.participants);
    if (!title || !form.category || !form.date)
      return alert("Please complete all required fields.");
    if (!Number.isInteger(duration) || duration < 1)
      return alert("Duration must be a positive whole number.");
    const examMaximum = form.examType === "Final" ? 40 : 20;
    if (!Number.isFinite(passMark) || passMark < 0 || passMark > examMaximum)
      return alert(`Pass mark must be between 0 and ${examMaximum}.`);
    if (!Number.isInteger(participants) || participants < 0)
      return alert("Participants must be zero or a positive whole number.");
    if (
      exams.some(
        (exam) =>
          String(exam.title || "").toLowerCase() === title.toLowerCase() &&
          !sameId(exam.id, editingExamId),
      )
    ) {
      return alert("An exam with this title already exists.");
    }

    const latestQuestions = loadQuestions();
    setQuestions(latestQuestions);
    const selectedQuestionIds = (form.questionIds || []).filter((id) =>
      latestQuestions.some(
        (question) =>
          sameId(question.id, id) &&
          normalize(question.category) === normalize(form.category) &&
          (!question.courseId ||
            String(question.courseId) ===
              String(
                courses.find((course) => course.title === form.category)?.id,
              )) &&
          normalizeQuestionType(question.type) ===
            normalizeQuestionType(form.type) &&
          (question.examType || "Midterm") === form.examType,
      ),
    );
    if (!selectedQuestionIds.length)
      return alert("Please select at least one question for this exam.");

    const totalMarks = selectedQuestionIds.reduce((sum, id) => {
      const question = latestQuestions.find((item) => sameId(item.id, id));
      const points = Number(question?.points ?? 1);
      return sum + (Number.isFinite(points) && points > 0 ? points : 1);
    }, 0);

    const expectedCount = form.examType === "Final" ? 10 : 5;
    const expectedTotal = form.examType === "Final" ? 40 : 20;
    if (selectedQuestionIds.length !== expectedCount)
      return alert(
        `${form.examType} requires exactly ${expectedCount} questions.`,
      );
    if (totalMarks !== expectedTotal)
      return alert(
        `${form.examType} questions must total exactly ${expectedTotal} marks. Current total: ${totalMarks}.`,
      );

    const examData = {
      title,
      totalMarks,
      category: form.category,
      courseId:
        courses.find((course) => course.title === form.category)?.id ?? null,
      type: form.type,
      examType: form.examType,
      duration,
      passMark,
      passMarkPercent: (passMark / (form.examType === "Final" ? 40 : 20)) * 100,
      status: form.status,
      participants,
      date: form.date,
      questionIds: selectedQuestionIds,
    };

    if (editingExamId !== null) {
      setExams((old) =>
        old.map((exam) =>
          sameId(exam.id, editingExamId) ? { ...exam, ...examData } : exam,
        ),
      );
    } else {
      setExams((old) => [
        {
          id:
            typeof crypto !== "undefined" && crypto.randomUUID
              ? crypto.randomUUID()
              : Date.now().toString(),
          ...examData,
          taken: 0,
          passed: 0,
        },
        ...old,
      ]);
    }
    resetFilters();
    setShowModal(false);
    setEditingExamId(null);
    setForm(emptyForm);
  };

  const handleTogglePublish = (exam) => {
    const nextStatus = exam.status === "Published" ? "Draft" : "Published";
    setExams((old) =>
      old.map((item) => {
        const belongsToSamePublishedCategory =
          exam.publishedFromCategory === true &&
          item.publishedFromCategory === true &&
          item.category === exam.category &&
          sameId(item.courseId, exam.courseId);
        return sameId(item.id, exam.id) || belongsToSamePublishedCategory
          ? { ...item, status: nextStatus }
          : item;
      }),
    );
    window.dispatchEvent(new Event("edusphere-data-updated"));
  };

  const handleDeleteExam = (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this exam? This action cannot be undone.",
      )
    )
      return;
    setExams((old) => old.filter((exam) => !sameId(exam.id, id)));
    if (viewingExam && sameId(viewingExam.id, id)) setViewingExam(null);
  };

  const getExamTotalMarks = (exam, sourceQuestions = questions) =>
    (Array.isArray(exam?.questionIds) ? exam.questionIds : []).reduce(
      (sum, id) => {
        const question = sourceQuestions.find((item) => sameId(item.id, id));
        const points = Number(question?.points ?? 1);
        return sum + (Number.isFinite(points) && points > 0 ? points : 1);
      },
      0,
    );

  const selectedCount = (exam) =>
    Array.isArray(exam.questionIds) ? exam.questionIds.length : 0;

  return (
    <AdminLayout>
      <div className="min-h-screen px-2 py-4 sm:px-3 lg:px-2">
        <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c4d8e7] to-[#5f839b] text-white shadow-md">
              <ClipboardList size={38} strokeWidth={1.7} />
            </div>
            <div>
              <p className="mb-1 text-sm font-medium text-[#5f839b]">
                Academic Management
              </p>
              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Exam Management
              </h1>
              <p className="mt-1 text-sm text-[#5f839b]">
                Create, manage and monitor exams
              </p>
            </div>
          </div>
          <button
            onClick={openCreateExam}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#2d526f]"
          >
            <Plus size={19} />
            Create New Exam
          </button>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Exams"
            value={statistics.total}
            icon={CalendarDays}
            color="bg-[#e8f2f8] text-[#5f839b]"
          />
          <StatCard
            title="Published Exams"
            value={statistics.published}
            icon={CheckCircle2}
            color="bg-[#e5f4ef] text-emerald-500"
          />
          <StatCard
            title="Pending Review"
            value={statistics.pending}
            icon={Clock3}
            color="bg-[#fff3e8] text-[#d7a05e]"
          />
          <StatCard
            title="Total Participants"
            value={statistics.participants}
            icon={Users}
            color="bg-[#e8f2f8] text-[#2d526f]"
          />
        </div>

        <div className="mb-5 grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,1fr)]">
          <ExamOverview exams={exams} />
          <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock3 size={21} className="text-[#5f839b]" />
                <h2 className="font-bold text-[#263F52]">Recent Exams</h2>
              </div>
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 text-xs font-semibold text-[#5f839b]"
              >
                View All
                <ArrowRight size={15} />
              </button>
            </div>
            <div className="space-y-1">
              {recentExams.map((exam) => {
                const Icon = categoryIcons[exam.category] || FileText;
                return (
                  <button
                    key={exam.id}
                    onClick={() => setViewingExam(exam)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-2.5 text-left hover:bg-[#f4f8fb]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#edf4f8] text-[#5f839b]">
                        <Icon size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#263F52]">
                          {exam.title}
                        </p>
                        <p className="text-xs text-[#7891a3]">
                          {formatDate(exam.date)}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={exam.status} />
                  </button>
                );
              })}
              {!recentExams.length && (
                <p className="py-8 text-center text-sm text-[#7891a3]">
                  No exams available.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
          <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2">
              <FileText size={21} className="text-[#5f839b]" />
              <h2 className="font-bold text-[#263F52]">All Exams</h2>
              <span className="rounded-full bg-[#edf4f8] px-2.5 py-1 text-xs font-semibold text-[#2d526f]">
                {filteredExams.length}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] flex-1 sm:flex-none">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
                <input
                  value={search}
                  onChange={(e) => updateFilter(setSearch, e.target.value)}
                  placeholder="Search exams..."
                  className="w-full rounded-xl border border-[#dce7ef] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#5f839b]"
                />
              </div>
              <div className="relative">
                <select
                  value={categoryFilter}
                  onChange={(e) =>
                    updateFilter(setCategoryFilter, e.target.value)
                  }
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-2.5 pr-8 text-sm"
                >
                  <option>All Categories</option>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
              </div>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    updateFilter(setStatusFilter, e.target.value)
                  }
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-2.5 pr-8 text-sm"
                >
                  <option>All Status</option>
                  <option>Published</option>
                  <option>Active</option>
                  <option>Draft</option>
                  <option>Pending Review</option>
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
              </div>
              <div className="relative">
                <select
                  value={typeFilter}
                  onChange={(e) => updateFilter(setTypeFilter, e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-2.5 pr-8 text-sm"
                >
                  <option>All Types</option>
                  <option>MCQ</option>
                  <option>Essay</option>
                  <option>Short Answer</option>
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
              </div>
              <button
                onClick={() => setShowAdvancedFilter((old) => !old)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold ${showAdvancedFilter ? "border-[#5f839b] bg-[#edf4f8] text-[#2d526f]" : "border-[#dce7ef] text-[#526f83]"}`}
              >
                <Filter size={16} />
                Filter
              </button>
            </div>
          </div>
          {showAdvancedFilter && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f4f8fb] p-3">
              <p className="text-sm text-[#526f83]">
                Showing {filteredExams.length} matching exams.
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
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="bg-[#edf4f9] text-sm text-[#263F52]">
                  {[
                    "Title",
                    "Category",
                    "Exam",
                    "Question Type",
                    "Questions",
                    "Duration",
                    "Pass Mark / Total",
                    "Status",
                    "Actions",
                  ].map((label) => (
                    <th key={label} className="px-3 py-3.5 font-bold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f6]">
                {visibleExams.map((exam) => {
                  const Icon = categoryIcons[exam.category] || FileText;
                  return (
                    <tr key={exam.id} className="hover:bg-[#f7fafc]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf4f8] text-[#5f839b]">
                            <Icon size={18} />
                          </div>
                          <span className="text-sm font-semibold text-[#263F52]">
                            {exam.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-sm text-[#526f83]">
                        {exam.category}
                      </td>
                      <td className="px-3 py-3 text-sm text-[#526f83]">
                        {exam.examType || "Midterm"}
                      </td>
                      <td className="px-3 py-3 text-sm text-[#526f83]">
                        {exam.type || "Mixed"}
                      </td>
                      <td className="px-3 py-3 text-sm text-[#526f83]">
                        {selectedCount(exam)}
                      </td>
                      <td className="px-3 py-3 text-sm text-[#526f83]">
                        {exam.duration} min
                      </td>
                      <td className="px-3 py-3 text-sm text-[#526f83]">
                        {Number(exam.passMark ?? 0)} /{" "}
                        {Number(exam.totalMarks ?? getExamTotalMarks(exam))}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={exam.status} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            title="View"
                            onClick={() => setViewingExam(exam)}
                            className="text-[#5f839b]"
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            title="Edit"
                            onClick={() => openEditExam(exam)}
                            className="text-[#5f839b]"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            title="Delete"
                            onClick={() => handleDeleteExam(exam.id)}
                            className="text-[#7891a3] hover:text-rose-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!visibleExams.length && (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-4 py-12 text-center text-sm text-[#7891a3]"
                    >
                      No exams found. Try changing your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-[#5f839b]">
              Showing{" "}
              {filteredExams.length
                ? (safeCurrentPage - 1) * examsPerPage + 1
                : 0}
              –{Math.min(safeCurrentPage * examsPerPage, filteredExams.length)}{" "}
              of {filteredExams.length} exams
            </p>
            <div className="flex items-center gap-1">
              <button
                disabled={safeCurrentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5f839b] disabled:opacity-40"
              >
                <ChevronLeft size={19} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .slice(0, 5)
                .map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 w-9 rounded-lg text-sm font-semibold ${safeCurrentPage === page ? "bg-[#5f839b] text-white" : "text-[#2d526f] hover:bg-[#edf4f8]"}`}
                  >
                    {page}
                  </button>
                ))}
              <button
                disabled={safeCurrentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5f839b] disabled:opacity-40"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>
        </div>

        {showModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
          >
            <div className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#edf2f6] px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    {editingExamId !== null ? "Edit Exam" : "Create New Exam"}
                  </h2>
                  <p className="mt-1 text-sm text-[#7891a3]">
                    Enter the exam information below.
                  </p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSaveExam} className="space-y-4 p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                    Exam Title
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="Enter exam title"
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Category
                    </label>
                    <select
                      required
                      value={form.category}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm"
                    >
                      <option value="">Select category</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Question Type
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) => handleTypeChange(e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm"
                    >
                      <option value="MCQ">MCQ</option>
                      <option value="Essay">Essay</option>
                      <option value="Short Answer">Short Answer</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Exam Type
                    </label>
                    <select
                      value={form.examType}
                      onChange={(e) => {
                        updateForm("examType", e.target.value);
                        updateForm(
                          "passMark",
                          e.target.value === "Final" ? "20" : "10",
                        );
                        updateForm("questionIds", []);
                      }}
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm"
                    >
                      <option value="Midterm">Midterm (20 Marks)</option>
                      <option value="Final">Final (40 Marks)</option>
                    </select>
                  </div>
                </div>
                <div className="rounded-xl border border-[#dce7ef] bg-[#f8fbfd] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CircleHelp size={19} className="text-[#5f839b]" />
                      <h3 className="text-sm font-bold text-[#263F52]">
                        Select Exam Questions
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#e5eff6] px-3 py-1 text-xs font-bold text-[#2d526f]">
                      {form.questionIds.length} Selected
                    </span>
                  </div>
                  <p className="mb-3 text-xs leading-5 text-[#7891a3]">
                    Questions are loaded from Exam Categories &amp; Questions.
                    Only questions matching the selected category, question type
                    and Midterm/Final exam type are displayed.
                  </p>
                  {!form.category ? (
                    <p className="rounded-lg bg-white p-4 text-center text-sm text-[#7891a3]">
                      Please select a category first.
                    </p>
                  ) : !availableQuestions.length ? (
                    <div className="rounded-lg border border-dashed border-[#c4d8e7] bg-white p-5 text-center">
                      <CircleHelp
                        size={25}
                        className="mx-auto mb-2 text-[#9aabb7]"
                      />
                      <p className="text-sm font-semibold text-[#526f83]">
                        No matching questions found.
                      </p>
                      <p className="mt-1 text-xs text-[#7891a3]">
                        Add questions for this category and type in Exam
                        Categories &amp; Questions first.
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                      {availableQuestions.map((question) => {
                        const selected = form.questionIds.some((id) =>
                          sameId(id, question.id),
                        );
                        return (
                          <button
                            key={question.id}
                            type="button"
                            onClick={() => toggleQuestion(question.id)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${selected ? "border-[#5f839b] bg-[#eaf3f9]" : "border-[#e4edf3] bg-white hover:border-[#9bb6c8]"}`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${selected ? "border-[#5f839b] bg-[#5f839b] text-white" : "border-[#c4d8e7] bg-white"}`}
                            >
                              {selected && <Check size={14} />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium text-[#263F52]">
                                {questionText(question)}
                              </span>
                              <span className="mt-1 block text-xs text-[#7891a3]">
                                {question.type} • {Number(question.points ?? 1)}{" "}
                                mark(s)
                                {question.difficulty
                                  ? ` • ${question.difficulty}`
                                  : ""}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t border-[#e4edf3] pt-3 text-xs text-[#7891a3]">
                    <span>Available: {availableQuestions.length}</span>
                    <span>Selected: {form.questionIds.length}</span>
                    <span>
                      Total Marks:{" "}
                      {form.questionIds.reduce((sum, id) => {
                        const item = questions.find((question) =>
                          sameId(question.id, id),
                        );
                        const points = Number(item?.points ?? 1);
                        return (
                          sum +
                          (Number.isFinite(points) && points > 0 ? points : 1)
                        );
                      }, 0)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Duration (Minutes)
                    </label>
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={form.duration}
                      onChange={(e) => updateForm("duration", e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Pass Mark (Marks)
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      max={form.examType === "Final" ? 40 : 20}
                      value={form.passMark}
                      onChange={(e) => updateForm("passMark", e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Exam Date
                    </label>
                    <input
                      required
                      type="date"
                      value={form.date}
                      onChange={(e) => updateForm("date", e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Participants
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      value={form.participants}
                      onChange={(e) =>
                        updateForm("participants", e.target.value)
                      }
                      className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => updateForm("status", e.target.value)}
                    className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Published">Published</option>
                    <option value="Active">Active</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3 border-t border-[#edf2f6] pt-5">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#526f83]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                  >
                    <Save size={17} />
                    {editingExamId !== null ? "Save Changes" : "Create Exam"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewingExam && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setViewingExam(null);
            }}
          >
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    Exam Details
                  </h2>
                  <p className="mt-1 text-sm text-[#7891a3]">
                    Full information about this exam.
                  </p>
                </div>
                <button
                  onClick={() => setViewingExam(null)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    EXAM TITLE
                  </p>
                  <p className="font-semibold text-[#263F52]">
                    {viewingExam.title}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ["CATEGORY", viewingExam.category],
                    ["TYPE", viewingExam.type],
                    ["DURATION", `${viewingExam.duration} minutes`],
                    ["EXAM TYPE", viewingExam.examType || "Midterm"],
                    ["QUESTION TYPE", viewingExam.type || "Mixed"],
                    [
                      "PASS MARK",
                      `${Number(viewingExam.passMark ?? 0)} / ${Number(viewingExam.totalMarks ?? getExamTotalMarks(viewingExam))}`,
                    ],
                    [
                      "PARTICIPANTS",
                      Number(viewingExam.participants || 0).toLocaleString(
                        "en-US",
                      ),
                    ],
                    ["EXAM DATE", formatDate(viewingExam.date)],
                    ["SELECTED QUESTIONS", selectedCount(viewingExam)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                        {label}
                      </p>
                      <p className="text-sm text-[#263F52]">{value}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#7891a3]">
                    STATUS
                  </p>
                  <StatusBadge status={viewingExam.status} />
                </div>
                <div className="grid grid-cols-3 gap-4 rounded-xl bg-[#f4f8fb] p-4">
                  <div>
                    <p className="text-xs text-[#7891a3]">Total Marks</p>
                    <p className="mt-1 text-lg font-bold text-[#263F52]">
                      {Number(
                        viewingExam.totalMarks ??
                          getExamTotalMarks(viewingExam),
                      ).toLocaleString("en-US")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7891a3]">Taken</p>
                    <p className="mt-1 text-lg font-bold text-[#263F52]">
                      {Number(viewingExam.taken || 0).toLocaleString("en-US")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#7891a3]">Passed</p>
                    <p className="mt-1 text-lg font-bold text-[#263F52]">
                      {Number(viewingExam.passed || 0).toLocaleString("en-US")}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#7891a3]">
                    EXAM QUESTIONS
                  </p>
                  <div className="max-h-48 space-y-2 overflow-y-auto">
                    {(viewingExam.questionIds || []).map((id, index) => {
                      const question = questions.find((item) =>
                        sameId(item.id, id),
                      );
                      return (
                        <div
                          key={`${id}-${index}`}
                          className="rounded-lg bg-[#f4f8fb] p-3"
                        >
                          <p className="text-xs font-semibold text-[#5f839b]">
                            Question {index + 1}
                          </p>
                          <p className="mt-1 text-sm text-[#263F52]">
                            {question
                              ? questionText(question)
                              : "This question is no longer available."}
                          </p>
                        </div>
                      );
                    })}
                    {!selectedCount(viewingExam) && (
                      <p className="rounded-lg bg-[#f4f8fb] p-3 text-sm text-[#7891a3]">
                        No questions have been assigned to this exam.
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    const selected = viewingExam;
                    setViewingExam(null);
                    openEditExam(selected);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                >
                  <Pencil size={16} />
                  Edit Exam
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
