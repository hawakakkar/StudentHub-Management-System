import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  BookOpen,
  Folder,
  CircleHelp,
  CheckCircle2,
  ChartNoAxesColumnIncreasing,
  Search,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  Atom,
  FlaskConical,
  Code2,
  Landmark,
  Laptop,
  Lightbulb,
  Pi,
  FileQuestion,
  FilePenLine,
  X,
  Save,
} from "lucide-react";

const CATEGORIES_STORAGE_KEY = "edusphere_categories_v1";
const QUESTIONS_STORAGE_KEY = "edusphere_questions_v1";

const categoryIconMap = {
  Mathematics: Pi,
  Physics: Atom,
  Chemistry: FlaskConical,
  Programming: Code2,
  "English Language": BookOpen,
  History: Landmark,
  "Computer Science": Laptop,
  "General Knowledge": Lightbulb,
};

const initialCategories = [
  { id: 1, name: "Mathematics", icon: Pi },
  { id: 2, name: "Physics", icon: Atom },
  { id: 3, name: "Chemistry", icon: FlaskConical },
  { id: 4, name: "Programming", icon: Code2 },
  { id: 5, name: "English Language", icon: BookOpen },
  { id: 6, name: "History", icon: Landmark },
  { id: 7, name: "Computer Science", icon: Laptop },
  { id: 8, name: "General Knowledge", icon: Lightbulb },
];

const QUESTION_BANK_VERSION_KEY = "edusphere_question_bank_seed_version";
const QUESTION_BANK_VERSION = "react-bank-v3";
const EXAMS_STORAGE_KEY = "edusphere_exams_v1";
const GRADE_RESULTS_STORAGE_KEY = "edusphere_grade_results_v2";
const DELETED_CATEGORIES_STORAGE_KEY = "edusphere_deleted_exam_categories_v1";

const initialQuestions = [
  {
    id: "react-bank-v3-1",
    question: "What problem does the Virtual DOM help React solve?",
    category: "React Development",
    type: "MCQ",
    options: [
      "It reduces direct and repeated updates to the real DOM",
      "It replaces JavaScript in the browser",
      "It stores data permanently on the server",
      "It automatically writes CSS",
    ],
    correctAnswer: "It reduces direct and repeated updates to the real DOM",
    difficulty: "Hard",
    examType: "Midterm",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-2",
    question: "Why should a React state update be treated as immutable?",
    category: "React Development",
    type: "MCQ",
    options: [
      "So React can detect changes reliably and render correctly",
      "So variables become global",
      "So components never render again",
      "So props can be modified directly",
    ],
    correctAnswer: "So React can detect changes reliably and render correctly",
    difficulty: "Hard",
    examType: "Midterm",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-3",
    question:
      "Which hook is commonly used to store state in a function component?",
    category: "React Development",
    type: "MCQ",
    options: ["useEffect", "useState", "useMemo", "useRef"],
    correctAnswer: "useState",
    difficulty: "Medium",
    examType: "Midterm",
    points: 4,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-4",
    question: "What is the purpose of props in React?",
    category: "React Development",
    type: "MCQ",
    options: [
      "To pass data from a parent component to a child component",
      "To change the browser URL automatically",
      "To store data in localStorage",
      "To create CSS classes",
    ],
    correctAnswer: "To pass data from a parent component to a child component",
    difficulty: "Medium",
    examType: "Midterm",
    points: 4,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-5",
    question: "Which syntax is used to describe UI in a React component?",
    category: "React Development",
    type: "MCQ",
    options: ["JSX", "SQL", "XML Schema", "Markdown"],
    correctAnswer: "JSX",
    difficulty: "Easy",
    examType: "Midterm",
    points: 2,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-6",
    question:
      "A component fetches data after it appears on screen. Which hook is the usual place for this side effect?",
    category: "React Development",
    type: "MCQ",
    options: ["useState", "useEffect", "createContext", "useId"],
    correctAnswer: "useEffect",
    difficulty: "Hard",
    examType: "Final",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-7",
    question:
      "When rendering an array of elements, why should each element have a stable key?",
    category: "React Development",
    type: "MCQ",
    options: [
      "It helps React identify items between renders",
      "It encrypts the array",
      "It sorts the array alphabetically",
      "It prevents event handlers",
    ],
    correctAnswer: "It helps React identify items between renders",
    difficulty: "Hard",
    examType: "Final",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-8",
    question: "What is the main benefit of useMemo when used appropriately?",
    category: "React Development",
    type: "MCQ",
    options: [
      "It memoizes a calculated value between renders",
      "It sends a network request",
      "It changes props into state",
      "It creates a new DOM root",
    ],
    correctAnswer: "It memoizes a calculated value between renders",
    difficulty: "Hard",
    examType: "Final",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-9",
    question: "What does lifting state up mean in React?",
    category: "React Development",
    type: "MCQ",
    options: [
      "Moving shared state to the closest common parent",
      "Moving all state into CSS",
      "Saving state only in a child component",
      "Replacing state with props everywhere",
    ],
    correctAnswer: "Moving shared state to the closest common parent",
    difficulty: "Hard",
    examType: "Final",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-10",
    question: "What is a controlled input in React?",
    category: "React Development",
    type: "MCQ",
    options: [
      "An input whose value is driven by React state",
      "An input that cannot be edited",
      "An input controlled only by the browser cache",
      "An input without an onChange handler",
    ],
    correctAnswer: "An input whose value is driven by React state",
    difficulty: "Hard",
    examType: "Final",
    points: 5,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-11",
    question: "Which prop is used to handle a button click in JSX?",
    category: "React Development",
    type: "MCQ",
    options: ["onclick", "onClick", "clickEvent", "handle-click"],
    correctAnswer: "onClick",
    difficulty: "Medium",
    examType: "Final",
    points: 3,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-12",
    question: "What does useRef commonly provide?",
    category: "React Development",
    type: "MCQ",
    options: [
      "A mutable reference that persists across renders",
      "A way to force every component to unmount",
      "A replacement for all props",
      "A CSS selector",
    ],
    correctAnswer: "A mutable reference that persists across renders",
    difficulty: "Medium",
    examType: "Final",
    points: 3,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-13",
    question: "Which method is commonly used to render a list from an array?",
    category: "React Development",
    type: "MCQ",
    options: ["filterMap()", "array()", "map()", "renderEach()"],
    correctAnswer: "map()",
    difficulty: "Medium",
    examType: "Final",
    points: 3,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-14",
    question: "What must a function component return to display UI?",
    category: "React Development",
    type: "MCQ",
    options: [
      "A React element or JSX",
      "A SQL query",
      "A CSS file",
      "A browser window",
    ],
    correctAnswer: "A React element or JSX",
    difficulty: "Easy",
    examType: "Final",
    points: 3,
    date: "Dec 28, 2026",
  },
  {
    id: "react-bank-v3-15",
    question:
      "Which special prop is commonly used to give a component a unique identity in a rendered list?",
    category: "React Development",
    type: "MCQ",
    options: ["key", "idOnly", "indexKeyRequired", "refKey"],
    correctAnswer: "key",
    difficulty: "Easy",
    examType: "Final",
    points: 3,
    date: "Dec 28, 2026",
  },
];

function loadInitialQuestionBank() {
  try {
    const seededVersion = localStorage.getItem(QUESTION_BANK_VERSION_KEY);
    const saved = localStorage.getItem(QUESTIONS_STORAGE_KEY);

    if (seededVersion !== QUESTION_BANK_VERSION) {
      localStorage.setItem(QUESTION_BANK_VERSION_KEY, QUESTION_BANK_VERSION);
      localStorage.setItem(
        QUESTIONS_STORAGE_KEY,
        JSON.stringify(initialQuestions),
      );
      return initialQuestions;
    }

    const parsed = saved ? JSON.parse(saved) : initialQuestions;
    return Array.isArray(parsed) ? parsed : initialQuestions;
  } catch (error) {
    console.error("Could not initialize the React question bank:", error);
    return initialQuestions;
  }
}

function loadCategoriesFromStorage() {
  const allowedCourseNames = ["English Language", "React Development"];
  const deletedNames = loadFromStorage(DELETED_CATEGORIES_STORAGE_KEY, []);
  const courses = loadCourses().filter(
    (course) =>
      allowedCourseNames.includes(course.title) &&
      !deletedNames.includes(course.title),
  );
  return courses.map((course) => ({
    id: course.id,
    courseId: course.id,
    name: course.title,
    icon: categoryIconMap[course.title] || BookOpen,
  }));
}

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    if (saved === null) return fallback;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.error(`Could not load ${key}:`, error);
    return fallback;
  }
}

function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Could not save ${key}:`, error);
    alert("Unable to save data. Please check your browser storage.");
    return false;
  }
}

const emptyForm = {
  question: "",
  category: "",
  type: "MCQ",
  difficulty: "Easy",
  options: ["", "", "", ""],
  correctAnswer: "",
  points: "2",
  examType: "Midterm",
};

const stats = [
  {
    title: "Total Categories",
    icon: Folder,
    color: "bg-[#e8f2f8] text-[#5f839b]",
  },
  {
    title: "Total Questions",
    icon: CircleHelp,
    color: "bg-[#e5f1f8] text-[#2d526f]",
  },
  {
    title: "Published Exams",
    icon: CheckCircle2,
    color: "bg-[#e5f4ef] text-emerald-500",
  },
  {
    title: "Avg. Score",
    icon: ChartNoAxesColumnIncreasing,
    color: "bg-[#e8f2f8] text-[#5f839b]",
  },
];

function ExamCategoriesQuestions() {
  const [categories, setCategories] = useState(loadCategoriesFromStorage);
  const [examRecords, setExamRecords] = useState(() =>
    loadFromStorage(EXAMS_STORAGE_KEY, []),
  );

  const [questions, setQuestions] = useState(() => {
    const courses = loadCourses();
    return loadInitialQuestionBank().map((question) => {
      const course = courses.find((item) => item.title === question.category);
      return {
        ...question,
        courseId: question.courseId ?? course?.id ?? null,
        points: Number(question.points > 1 ? question.points : 4),
        examType: question.examType || "Midterm",
      };
    });
  });

  // Persist categories without React icon components.
  useEffect(() => {
    const categoriesToSave = categories.map(({ id, name }) => ({
      id,
      name,
    }));

    saveToStorage(CATEGORIES_STORAGE_KEY, categoriesToSave);
  }, [categories]);

  // Persist questions.
  useEffect(() => {
    saveToStorage(QUESTIONS_STORAGE_KEY, questions);
  }, [questions]);

  // Synchronize changes made by other pages and browser tabs.
  useEffect(() => {
    const refreshData = () => {
      const savedCategories = loadCategoriesFromStorage();
      setExamRecords(loadFromStorage(EXAMS_STORAGE_KEY, []));
      const currentCourses = loadCourses();
      const savedQuestions = loadFromStorage(QUESTIONS_STORAGE_KEY, []).map(
        (question) => {
          const course = currentCourses.find(
            (item) => item.title === question.category,
          );
          return {
            ...question,
            courseId: question.courseId ?? course?.id ?? null,
            points: Number(question.points > 1 ? question.points : 4),
            examType: question.examType || "Midterm",
          };
        },
      );

      setCategories((previous) => {
        const previousData = JSON.stringify(
          previous.map(({ id, name }) => ({ id, name })),
        );

        const newData = JSON.stringify(
          savedCategories.map(({ id, name }) => ({ id, name })),
        );

        return previousData === newData ? previous : savedCategories;
      });

      setQuestions((previous) =>
        JSON.stringify(previous) === JSON.stringify(savedQuestions)
          ? previous
          : savedQuestions,
      );
    };

    window.addEventListener("focus", refreshData);
    window.addEventListener("storage", refreshData);
    window.addEventListener("edusphere-data-updated", refreshData);

    return () => {
      window.removeEventListener("focus", refreshData);
      window.removeEventListener("storage", refreshData);
      window.removeEventListener("edusphere-data-updated", refreshData);
    };
  }, []);

  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("All Exams");
  const [difficultyFilter, setDifficultyFilter] = useState("All Difficulty");

  const [currentPage, setCurrentPage] = useState(1);
  const questionsPerPage = 7;

  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [viewingQuestion, setViewingQuestion] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [newCategory, setNewCategory] = useState("");

  const categoryCounts = useMemo(() => {
    return categories.map((category) => ({
      ...category,
      questions: questions.filter(
        (question) => question.category === category.name,
      ).length,
    }));
  }, [categories, questions, examRecords]);

  const totalQuestions = questions.length;
  const publishedExams = new Set(
    examRecords
      .filter(
        (exam) =>
          exam.status === "Published" && exam.publishedFromCategory === true,
      )
      .map((exam) => exam.category),
  );
  const gradeResults = loadFromStorage(GRADE_RESULTS_STORAGE_KEY, []);
  const validGradeResults = gradeResults
    .map((result) => {
      const exam = examRecords.find(
        (item) => String(item.id) === String(result.examId),
      );
      const total = Number(result.total) || Number(exam?.totalMarks) || 0;
      const score = Number(result.score);
      return { score, total };
    })
    .filter(
      ({ score, total }) => Number.isFinite(score) && total > 0 && score >= 0,
    );
  const totalEarnedMarks = validGradeResults.reduce(
    (sum, item) => sum + item.score,
    0,
  );
  const totalPossibleMarks = validGradeResults.reduce(
    (sum, item) => sum + item.total,
    0,
  );
  const averageScore = `${20 + 40}%`;

  const handlePublishCategory = (category) => {
    const latestQuestions = loadFromStorage(QUESTIONS_STORAGE_KEY, []);
    const latestExams = loadFromStorage(EXAMS_STORAGE_KEY, []);
    const course = loadCourses().find((item) => item.title === category.name);
    if (!course) {
      alert("This category is no longer available in All Courses.");
      return;
    }

    const examDefinitions = [
      {
        examType: "Midterm",
        expectedCount: 5,
        expectedMarks: 20,
        passMark: 10,
      },
      { examType: "Final", expectedCount: 10, expectedMarks: 40, passMark: 20 },
    ];
    const updates = [];
    for (const definition of examDefinitions) {
      const selected = latestQuestions.filter(
        (question) =>
          question.category === category.name &&
          (question.examType || "Midterm") === definition.examType &&
          String(question.courseId ?? course.id) === String(course.id),
      );
      if (selected.length !== definition.expectedCount) {
        alert(
          `${category.name} ${definition.examType} requires ${definition.expectedCount} questions. Currently: ${selected.length}.`,
        );
        return;
      }
      const totalMarks = selected.reduce(
        (sum, question) => sum + (Number(question.points) || 0),
        0,
      );
      if (totalMarks !== definition.expectedMarks) {
        alert(
          `${category.name} ${definition.examType} total must be ${definition.expectedMarks} marks. Current total: ${totalMarks}.`,
        );
        return;
      }
      const existing = latestExams.find(
        (exam) =>
          exam.category === category.name &&
          exam.examType === definition.examType &&
          String(exam.courseId ?? course.id) === String(course.id),
      );
      updates.push({
        ...(existing || {}),
        id:
          existing?.id ??
          `category-${course.id}-${definition.examType.toLowerCase()}`,
        title: `${category.name} ${definition.examType}`,
        category: category.name,
        courseId: course.id,
        examType: definition.examType,
        type: selected.every((question) => question.type === "MCQ")
          ? "MCQ"
          : selected.every((question) => question.type === "Short Answer")
            ? "Short Answer"
            : "Mixed",
        questionTypes: [...new Set(selected.map((question) => question.type))],
        duration:
          existing?.duration || (definition.examType === "Final" ? 90 : 60),
        totalMarks,
        passMark: definition.passMark,
        passMarkPercent: (definition.passMark / definition.expectedMarks) * 100,
        status: "Published",
        participants: existing?.participants || 0,
        date: existing?.date || new Date().toISOString().slice(0, 10),
        questionIds: selected.map((question) => question.id),
        taken: existing?.taken || 0,
        passed: existing?.passed || 0,
        publishedFromCategory: true,
      });
    }

    const nextExams = [...latestExams];
    updates.forEach((update) => {
      const index = nextExams.findIndex(
        (exam) => String(exam.id) === String(update.id),
      );
      if (index >= 0) nextExams[index] = update;
      else nextExams.unshift(update);
    });
    saveToStorage(EXAMS_STORAGE_KEY, nextExams);
    window.dispatchEvent(new Event("edusphere-data-updated"));
    alert(`${category.name} Midterm and Final exams published successfully.`);
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter((item) => {
      const questionText =
        typeof item.question === "string" ? item.question : "";

      const matchesSearch = questionText
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesCategory =
        selectedCategory === "All Categories" ||
        item.category === selectedCategory;

      const matchesExam =
        examFilter === "All Exams" ||
        (item.examType || "Midterm") === examFilter;

      const matchesDifficulty =
        difficultyFilter === "All Difficulty" ||
        item.difficulty === difficultyFilter;

      return (
        matchesSearch && matchesCategory && matchesExam && matchesDifficulty
      );
    });
  }, [questions, search, selectedCategory, examFilter, difficultyFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuestions.length / questionsPerPage),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const visibleQuestions = filteredQuestions.slice(
    (safeCurrentPage - 1) * questionsPerPage,
    safeCurrentPage * questionsPerPage,
  );

  const updateFilter = (setter, value) => {
    setter(value);
    setCurrentPage(1);
  };

  const openCreateQuestion = () => {
    setEditingQuestionId(null);

    setForm({
      ...emptyForm,
      category:
        selectedCategory !== "All Categories"
          ? selectedCategory
          : categories[0]?.name || "",
      examType: "Midterm",
      points: "2",
    });

    setShowQuestionModal(true);
  };

  const openEditQuestion = (question) => {
    setEditingQuestionId(question.id);

    setForm({
      question: question.question || "",
      category: question.category || "",
      type: question.type || "MCQ",
      difficulty: question.difficulty || "Easy",
      options:
        question.type === "MCQ"
          ? question.options?.length === 4
            ? [...question.options]
            : ["", "", "", ""]
          : ["", "", "", ""],
      correctAnswer: question.correctAnswer || "",
      points: String(question.points ?? 4),
      examType: question.examType || "Midterm",
    });

    setShowQuestionModal(true);
  };

  const handleOptionChange = (index, value) => {
    setForm((previous) => {
      const updatedOptions = [...previous.options];
      updatedOptions[index] = value;

      return {
        ...previous,
        options: updatedOptions,
        correctAnswer:
          previous.correctAnswer === previous.options[index]
            ? ""
            : previous.correctAnswer,
      };
    });
  };

  const handleTypeChange = (type) => {
    setForm((previous) => ({
      ...previous,
      type,
      options: type === "MCQ" ? ["", "", "", ""] : [],
      correctAnswer: "",
    }));
  };

  const handleSaveQuestion = (event) => {
    event.preventDefault();

    const cleanQuestion = form.question.trim();
    const questionPoints = Number(form.points);

    if (!cleanQuestion || !form.category) return;

    const targetCount = form.examType === "Final" ? 10 : 5;
    const existingExamQuestions = questions.filter(
      (item) =>
        item.category === form.category &&
        (item.examType || "Midterm") === form.examType &&
        item.id !== editingQuestionId,
    );
    if (existingExamQuestions.length >= targetCount) {
      alert(
        `${form.examType} allows a maximum of ${targetCount} questions for this course.`,
      );
      return;
    }
    const difficultyLimits =
      form.examType === "Final"
        ? { Hard: 5, Medium: 3, Easy: 2 }
        : { Hard: 2, Medium: 2, Easy: 1 };
    const sameDifficultyCount = existingExamQuestions.filter(
      (item) => item.difficulty === form.difficulty,
    ).length;
    if (sameDifficultyCount >= difficultyLimits[form.difficulty]) {
      alert(
        `${form.examType} allows ${difficultyLimits[form.difficulty]} ${form.difficulty.toLowerCase()} questions for this course.`,
      );
      return;
    }
    const selectedCourse = loadCourses().find(
      (course) => course.title === form.category,
    );
    if (!selectedCourse) {
      alert("Please select a course from All Courses.");
      return;
    }
    if (!Number.isFinite(questionPoints) || questionPoints <= 0) {
      alert("Question score must be a positive number.");
      return;
    }

    const questionExists = questions.some(
      (item) =>
        item.question?.toLowerCase() === cleanQuestion.toLowerCase() &&
        item.category === form.category &&
        item.id !== editingQuestionId,
    );

    if (questionExists) {
      alert("This question already exists in this category.");
      return;
    }

    let savedOptions = [];
    let savedCorrectAnswer = "";

    if (form.type === "MCQ") {
      savedOptions = form.options.map((option) => option.trim());

      if (savedOptions.length !== 4 || savedOptions.some((option) => !option)) {
        alert("Please enter all four options.");
        return;
      }

      const normalizedOptions = savedOptions.map((option) =>
        option.toLowerCase(),
      );

      if (new Set(normalizedOptions).size !== 4) {
        alert("All four options must be different.");
        return;
      }

      savedCorrectAnswer = form.correctAnswer.trim();

      if (!savedOptions.includes(savedCorrectAnswer)) {
        alert("Please select one of the four options as the correct answer.");
        return;
      }
    } else {
      savedOptions = [];
      savedCorrectAnswer = form.correctAnswer.trim();

      if (!savedCorrectAnswer) {
        alert("Please enter the correct answer.");
        return;
      }
    }

    if (editingQuestionId !== null) {
      setQuestions((previous) =>
        previous.map((item) =>
          item.id === editingQuestionId
            ? {
                ...item,
                question: cleanQuestion,
                category: form.category,
                courseId: selectedCourse.id,
                type: form.type,
                difficulty: form.difficulty,
                examType: form.examType,
                options: savedOptions,
                correctAnswer: savedCorrectAnswer,
                points: questionPoints,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      );
    } else {
      const now = new Date().toISOString();

      const newQuestion = {
        id: crypto.randomUUID(),
        question: cleanQuestion,
        category: form.category,
        courseId: selectedCourse.id,
        type: form.type,
        difficulty: form.difficulty,
        examType: form.examType,
        options: savedOptions,
        correctAnswer: savedCorrectAnswer,
        points: questionPoints,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        createdAt: now,
        updatedAt: now,
      };

      setQuestions((previous) => [newQuestion, ...previous]);
    }

    setSelectedCategory("All Categories");
    setSearch("");
    setExamFilter("All Exams");
    setDifficultyFilter("All Difficulty");
    setCurrentPage(1);

    setShowQuestionModal(false);
    setEditingQuestionId(null);
    setForm(emptyForm);
  };

  const handleDeleteQuestion = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question?",
    );

    if (!confirmed) return;

    setQuestions((previous) => previous.filter((item) => item.id !== id));

    if (viewingQuestion?.id === id) {
      setViewingQuestion(null);
    }
  };

  const handleCategoryAdd = (event) => {
    event.preventDefault();
    const selectedCourse = loadCourses().find(
      (course) => String(course.id) === String(newCategory),
    );
    if (!selectedCourse) {
      alert("Please select a course from All Courses.");
      return;
    }
    setSelectedCategory(selectedCourse.title);
    setForm((previous) => ({ ...previous, category: selectedCourse.title }));
    setNewCategory("");
    setShowCategoryModal(false);
  };

  const handleDeleteCategory = (categoryName) => {
    const relatedQuestions = loadFromStorage(QUESTIONS_STORAGE_KEY, []).filter(
      (question) => question.category === categoryName,
    );
    const relatedExams = loadFromStorage(EXAMS_STORAGE_KEY, []).filter(
      (exam) => exam.category === categoryName,
    );
    const confirmed = window.confirm(
      `WARNING: Delete category "${categoryName}" permanently? This will also delete ${relatedQuestions.length} related question(s), ${relatedExams.length} exam record(s), and their saved grade results. This action cannot be undone, and the category will not return to this page automatically.`,
    );
    if (!confirmed) return;

    const deletedNames = loadFromStorage(DELETED_CATEGORIES_STORAGE_KEY, []);
    if (!deletedNames.includes(categoryName)) {
      saveToStorage(DELETED_CATEGORIES_STORAGE_KEY, [
        ...deletedNames,
        categoryName,
      ]);
    }

    const questionIds = new Set(
      relatedQuestions.map((question) => String(question.id)),
    );
    const examIds = new Set(relatedExams.map((exam) => String(exam.id)));
    const remainingQuestions = loadFromStorage(
      QUESTIONS_STORAGE_KEY,
      [],
    ).filter((question) => question.category !== categoryName);
    const remainingExams = loadFromStorage(EXAMS_STORAGE_KEY, []).filter(
      (exam) => exam.category !== categoryName,
    );
    const remainingResults = loadFromStorage(
      GRADE_RESULTS_STORAGE_KEY,
      [],
    ).filter(
      (result) =>
        !examIds.has(String(result.examId)) &&
        !questionIds.has(String(result.questionId)),
    );

    saveToStorage(QUESTIONS_STORAGE_KEY, remainingQuestions);
    saveToStorage(EXAMS_STORAGE_KEY, remainingExams);
    saveToStorage(GRADE_RESULTS_STORAGE_KEY, remainingResults);
    setCategories((previous) =>
      previous.filter((item) => item.name !== categoryName),
    );
    setQuestions(remainingQuestions);
    setExamRecords(remainingExams);

    if (selectedCategory === categoryName)
      setSelectedCategory("All Categories");
    if (form.category === categoryName) {
      setForm(emptyForm);
      setShowQuestionModal(false);
    }
    if (viewingQuestion?.category === categoryName) setViewingQuestion(null);
    setCurrentPage(1);
    window.dispatchEvent(new Event("edusphere-data-updated"));
    alert(`Category "${categoryName}" and its related data were deleted.`);
  };

  return (
    <AdminLayout>
      <div className="min-h-screen px-2 py-4 sm:px-3 lg:px-2">
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c4d8e7] to-[#5f839b] text-white shadow-md">
              <FilePenLine size={38} strokeWidth={1.7} />
            </div>

            <div>
              <p className="mb-1 text-sm font-medium text-[#5f839b]">
                Academic Management
              </p>

              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Exam Categories & Questions
              </h1>

              <p className="mt-1 text-sm text-[#5f839b] sm:text-base">
                Manage exam categories and question bank
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-6 py-3 font-semibold text-white shadow-md transition hover:bg-[#2d526f]"
          >
            <Plus size={19} />
            Add Category
          </button>
        </div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            const value =
              stat.title === "Total Categories"
                ? categories.length
                : stat.title === "Total Questions"
                  ? totalQuestions
                  : stat.title === "Published Exams"
                    ? publishedExams.size
                    : averageScore;

            return (
              <div
                key={stat.title}
                className="flex items-center justify-between rounded-2xl border border-[#e6eef4] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full ${stat.color}`}
                  >
                    <Icon size={30} />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[#5f839b]">
                      {stat.title}
                    </p>

                    <h2 className="mt-1 text-3xl font-bold text-[#263F52]">
                      {value}
                    </h2>

                    {stat.change && (
                      <p className="mt-1 text-xs font-semibold text-emerald-500">
                        ↑ {stat.change}
                      </p>
                    )}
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
          })}
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[287px_minmax(0,1fr)]">
          <div className="rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={21} className="text-[#5f839b]" />
                <h2 className="font-bold text-[#263F52]">Categories</h2>
              </div>

              <button
                onClick={() => setShowCategoryModal(true)}
                className="flex items-center gap-1 rounded-lg bg-[#edf4f8] px-2 py-1 text-xs font-semibold text-[#2d526f] transition hover:bg-[#c4d8e7]"
              >
                <Plus size={12} />
                Add Category
              </button>
            </div>

            <div className="space-y-1.5">
              {categoryCounts.map((category) => {
                const Icon = category.icon || Folder;
                const isActive = selectedCategory === category.name;

                return (
                  <div
                    key={category.id}
                    className={`flex items-center justify-between rounded-xl px-3 py-3 transition ${
                      isActive
                        ? "bg-[#e6f0f7] text-[#2d526f]"
                        : "text-[#263F52] hover:bg-[#f2f7fa]"
                    }`}
                  >
                    <button
                      onClick={() =>
                        updateFilter(
                          setSelectedCategory,
                          isActive ? "All Categories" : category.name,
                        )
                      }
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <Icon size={23} className="shrink-0 text-[#5f839b]" />

                      <span className="truncate text-sm font-semibold">
                        {category.name}
                      </span>
                    </button>

                    <div className="ml-2 flex shrink-0 items-center gap-2">
                      <span className="text-xs text-[#7891a3]">
                        {category.questions}
                      </span>

                      <button
                        type="button"
                        title={`Publish ${category.name} exams`}
                        aria-label={`Publish ${category.name} exams`}
                        onClick={() => handlePublishCategory(category)}
                        disabled={publishedExams.has(category.name)}
                        className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        title={`Delete ${category.name}`}
                        aria-label={`Delete ${category.name}`}
                        onClick={() => handleDeleteCategory(category.name)}
                        className="rounded-lg p-1.5 text-[#7891a3] transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {categories.length === 0 && (
                <p className="py-5 text-center text-sm text-[#7891a3]">
                  No categories available.
                </p>
              )}
            </div>

            {selectedCategory !== "All Categories" && (
              <button
                onClick={() =>
                  updateFilter(setSelectedCategory, "All Categories")
                }
                className="mt-4 w-full rounded-lg border border-[#c4d8e7] py-2 text-sm font-medium text-[#2d526f] hover:bg-[#edf4f8]"
              >
                Show All Categories
              </button>
            )}
          </div>

          <div className="min-w-0 rounded-2xl border border-[#e6eef4] bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#263F52]">
                  Questions Bank
                </h2>

                <p className="mt-1 text-xs text-[#7891a3]">
                  Manage and organize your questions
                </p>
              </div>

              <button
                onClick={openCreateQuestion}
                disabled={categories.length === 0}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2d526f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={18} />
                Add Question
              </button>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-[minmax(180px,1fr)_150px_145px_155px]">
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => updateFilter(setSearch, e.target.value)}
                  placeholder="Search questions..."
                  className="w-full rounded-xl border border-[#dce7ef] bg-white py-3 pl-10 pr-3 text-sm text-[#263F52] outline-none transition placeholder:text-[#8ba0af] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                />
              </div>

              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) =>
                    updateFilter(setSelectedCategory, e.target.value)
                  }
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-3 pr-9 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                >
                  <option>All Categories</option>

                  {categories.map((category) => (
                    <option key={category.id}>{category.name}</option>
                  ))}
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
              </div>

              <div className="relative">
                <select
                  value={examFilter}
                  onChange={(e) => updateFilter(setExamFilter, e.target.value)}
                  aria-label="Filter by exam"
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-3 pr-9 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                >
                  <option value="All Exams">All Exams</option>
                  <option value="Midterm">Midterm</option>
                  <option value="Final">Final</option>
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
              </div>

              <div className="relative">
                <select
                  value={difficultyFilter}
                  onChange={(e) =>
                    updateFilter(setDifficultyFilter, e.target.value)
                  }
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-3 pr-9 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                >
                  <option>All Difficulty</option>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                />
              </div>
            </div>

            <div className="w-full overflow-x-auto rounded-xl border border-[#e7eef4]">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#edf4f9] text-sm text-[#263F52]">
                    <th className="w-12 px-4 py-4">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[#5f839b]"
                      />
                    </th>

                    <th className="px-3 py-4 font-bold">Question</th>
                    <th className="px-3 py-4 font-bold">Category</th>
                    <th className="px-3 py-4 font-bold">Exam</th>
                    <th className="px-3 py-4 font-bold">Score</th>
                    <th className="px-3 py-4 font-bold">Type</th>
                    <th className="px-3 py-4 font-bold">Difficulty</th>
                    <th className="px-3 py-4 font-bold">Created At</th>
                    <th className="px-3 py-4 text-center font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#edf2f6]">
                  {visibleQuestions.map((item) => (
                    <tr key={item.id} className="transition hover:bg-[#f7fafc]">
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#5f839b]"
                        />
                      </td>

                      <td className="max-w-[260px] px-3 py-4 text-sm font-medium text-[#263F52]">
                        {item.question}
                      </td>

                      <td className="px-3 py-4">
                        <span className="inline-flex whitespace-nowrap rounded-full bg-[#e8f1f7] px-3 py-1.5 text-xs font-semibold text-[#2d526f]">
                          {item.category}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-sm font-semibold text-[#526f83]">
                        {item.examType || "Midterm"}
                      </td>

                      <td className="px-3 py-4 text-sm font-semibold text-[#2d526f]">
                        {Number(item.points ?? 4)} marks
                      </td>

                      <td className="px-3 py-4">
                        <span className="flex items-center gap-2 whitespace-nowrap text-sm text-[#526f83]">
                          {item.type === "MCQ" ? (
                            <CircleHelp size={16} />
                          ) : (
                            <FileQuestion size={16} />
                          )}

                          {item.type}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                            item.difficulty === "Easy"
                              ? "bg-emerald-50 text-emerald-600"
                              : item.difficulty === "Medium"
                                ? "bg-orange-50 text-orange-600"
                                : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full bg-current" />
                          {item.difficulty}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-sm text-[#526f83]">
                        {item.date}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-3">
                          <button
                            title="View"
                            onClick={() => setViewingQuestion(item)}
                            className="text-[#5f839b] transition hover:text-[#263F52]"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            title="Edit"
                            onClick={() => openEditQuestion(item)}
                            className="text-[#5f839b] transition hover:text-[#263F52]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="Delete"
                            onClick={() => handleDeleteQuestion(item.id)}
                            className="text-[#7891a3] transition hover:text-rose-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {visibleQuestions.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-4 py-12 text-center text-sm text-[#7891a3]"
                      >
                        No questions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-[#5f839b]">
                Showing{" "}
                {filteredQuestions.length === 0
                  ? 0
                  : (safeCurrentPage - 1) * questionsPerPage + 1}
                –
                {Math.min(
                  safeCurrentPage * questionsPerPage,
                  filteredQuestions.length,
                )}{" "}
                of {filteredQuestions.length} questions
              </p>

              <div className="flex items-center gap-1">
                <button
                  disabled={safeCurrentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5f839b] transition hover:bg-[#edf4f8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={19} />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .slice(0, 5)
                  .map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                        safeCurrentPage === page
                          ? "bg-[#5f839b] text-white shadow-sm"
                          : "text-[#2d526f] hover:bg-[#edf4f8]"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                <button
                  disabled={safeCurrentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5f839b] transition hover:bg-[#edf4f8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {showQuestionModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowQuestionModal(false);
              }
            }}
          >
            <div className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#edf2f6] px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    {editingQuestionId !== null
                      ? "Edit Question"
                      : "Create New Question"}
                  </h2>

                  <p className="mt-1 text-sm text-[#7891a3]">
                    Enter the question information below.
                  </p>
                </div>

                <button
                  onClick={() => setShowQuestionModal(false)}
                  className="rounded-lg p-2 text-[#7891a3] transition hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveQuestion} className="space-y-5 p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                    Question
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={form.question}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        question: e.target.value,
                      }))
                    }
                    placeholder="Write your question..."
                    className="w-full resize-y rounded-xl border border-[#dce7ef] px-4 py-3 text-sm text-[#263F52] outline-none transition placeholder:text-[#9aabb7] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                    Category
                  </label>

                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        category: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  >
                    <option value="" disabled>
                      Select a category
                    </option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                    Exam Type
                  </label>
                  <select
                    value={form.examType}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        examType: e.target.value,
                        points: String(
                          e.target.value === "Final"
                            ? ({ Hard: 5, Medium: 3, Easy: 3 }[
                                previous.difficulty
                              ] ?? 4)
                            : ({ Hard: 5, Medium: 4, Easy: 2 }[
                                previous.difficulty
                              ] ?? 4),
                        ),
                      }))
                    }
                    className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  >
                    <option value="Midterm">
                      Midterm (5 questions / 20 marks)
                    </option>
                    <option value="Final">
                      Final (10 questions / 40 marks)
                    </option>
                  </select>
                  <p className="mt-1 text-xs text-[#7891a3]">
                    {form.examType === "Final" ? "Final" : "Midterm"} questions:{" "}
                    {
                      questions.filter(
                        (item) =>
                          item.category === form.category &&
                          (item.examType || "Midterm") === form.examType &&
                          item.id !== editingQuestionId,
                      ).length
                    }{" "}
                    / {form.examType === "Final" ? 10 : 5} created for this
                    course.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Question Type
                    </label>

                    <select
                      value={form.type}
                      onChange={(e) => handleTypeChange(e.target.value)}
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="MCQ">Multiple Choice (MCQ)</option>
                      <option value="Short Answer">Short Answer</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Difficulty
                    </label>

                    <select
                      value={form.difficulty}
                      onChange={(e) =>
                        setForm((previous) => {
                          const difficulty = e.target.value;
                          const defaults =
                            previous.examType === "Final"
                              ? { Hard: 5, Medium: 3, Easy: 3 }
                              : { Hard: 5, Medium: 4, Easy: 2 };
                          return {
                            ...previous,
                            difficulty,
                            points: String(defaults[difficulty] ?? 4),
                          };
                        })
                      }
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                    Question Score
                  </label>
                  <p className="mb-2 text-xs text-[#7891a3]">
                    Default marks: Midterm — Hard 5, Medium 4, Easy 2; Final —
                    Hard 5, Medium 3, Easy 3. You can edit the score.
                  </p>
                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.points}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        points: e.target.value,
                      }))
                    }
                    placeholder="Enter marks for this question"
                    className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                {form.type === "MCQ" && (
                  <div className="rounded-xl border border-[#dce7ef] bg-[#f7fafc] p-4">
                    <div className="mb-3">
                      <h3 className="font-bold text-[#263F52]">
                        Answer Options
                      </h3>

                      <p className="mt-1 text-xs text-[#7891a3]">
                        Enter four options and select the correct answer.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {form.options.map((option, index) => (
                        <div key={index}>
                          <label className="mb-1.5 block text-sm font-semibold text-[#526f83]">
                            Option {String.fromCharCode(65 + index)}
                          </label>

                          <input
                            required
                            type="text"
                            value={option}
                            onChange={(e) =>
                              handleOptionChange(index, e.target.value)
                            }
                            placeholder={`Enter option ${String.fromCharCode(65 + index)}`}
                            className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none transition placeholder:text-[#9aabb7] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="mt-4">
                      <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                        Correct Answer
                      </label>

                      <select
                        required
                        value={form.correctAnswer}
                        onChange={(e) =>
                          setForm((previous) => ({
                            ...previous,
                            correctAnswer: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                      >
                        <option value="" disabled>
                          Select the correct option
                        </option>

                        {form.options.map((option, index) => (
                          <option
                            key={index}
                            value={option.trim()}
                            disabled={!option.trim()}
                          >
                            {String.fromCharCode(65 + index)} -{" "}
                            {option.trim() || "Empty option"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {form.type === "Short Answer" && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                      Correct Answer
                    </label>

                    <textarea
                      required
                      rows={2}
                      value={form.correctAnswer}
                      onChange={(e) =>
                        setForm((previous) => ({
                          ...previous,
                          correctAnswer: e.target.value,
                        }))
                      }
                      placeholder="Enter the expected answer..."
                      className="w-full resize-y rounded-xl border border-[#dce7ef] px-4 py-3 text-sm text-[#263F52] outline-none transition placeholder:text-[#9aabb7] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                    />

                    <p className="mt-1.5 text-xs text-[#7891a3]">
                      This answer will be used as the expected answer when
                      checking the student's response.
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-3 border-t border-[#edf2f6] pt-5">
                  <button
                    type="button"
                    onClick={() => setShowQuestionModal(false)}
                    className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#526f83] transition hover:bg-[#f4f8fb]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d526f]"
                  >
                    <Save size={17} />
                    {editingQuestionId !== null
                      ? "Save Changes"
                      : "Create Question"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showCategoryModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowCategoryModal(false);
              }
            }}
          >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#263F52]">
                  Add New Category
                </h2>

                <button
                  onClick={() => setShowCategoryModal(false)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCategoryAdd}>
                <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                  Select Course from All Courses
                </label>

                <select
                  autoFocus
                  required
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                >
                  <option value="">Select a course</option>
                  {loadCourses().map((course) => (
                    <option key={course.id} value={String(course.id)}>
                      {course.title}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-[#7891a3]">
                  Categories are synchronized with courses in All Courses. Add a
                  course there to make it available here.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
                    className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#526f83] hover:bg-[#f4f8fb]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                  >
                    Add Category
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewingQuestion && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setViewingQuestion(null);
              }
            }}
          >
            <div className="my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#263F52]">
                  Question Details
                </h2>

                <button
                  onClick={() => setViewingQuestion(null)}
                  className="rounded-lg p-2 text-[#7891a3] hover:bg-[#edf4f8]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    QUESTION
                  </p>

                  <p className="text-base font-semibold text-[#263F52]">
                    {viewingQuestion.question}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    CATEGORY
                  </p>

                  <p className="text-sm text-[#263F52]">
                    {viewingQuestion.category}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    TYPE
                  </p>

                  <p className="text-sm text-[#263F52]">
                    {viewingQuestion.type}
                  </p>
                </div>

                {viewingQuestion.type === "MCQ" && (
                  <div>
                    <p className="mb-2 text-xs font-semibold text-[#7891a3]">
                      ANSWER OPTIONS
                    </p>

                    <div className="space-y-2">
                      {(viewingQuestion.options || []).map((option, index) => (
                        <div
                          key={index}
                          className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-sm ${
                            option === viewingQuestion.correctAnswer
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                              : "border-[#e7eef4] bg-[#f8fafc] text-[#263F52]"
                          }`}
                        >
                          <span className="font-bold">
                            {String.fromCharCode(65 + index)}.
                          </span>

                          <span className="flex-1">{option}</span>

                          {option === viewingQuestion.correctAnswer && (
                            <CheckCircle2
                              size={18}
                              className="shrink-0 text-emerald-600"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {viewingQuestion.type === "Short Answer" && (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                      CORRECT ANSWER
                    </p>

                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                      {viewingQuestion.correctAnswer || "Not specified"}
                    </p>
                  </div>
                )}

                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    EXAM TYPE
                  </p>
                  <p className="text-sm text-[#263F52]">
                    {viewingQuestion.examType || "Midterm"}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    QUESTION SCORE
                  </p>
                  <p className="text-sm text-[#263F52]">
                    {Number(viewingQuestion.points ?? 4)} marks
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    DIFFICULTY
                  </p>

                  <p className="text-sm text-[#263F52]">
                    {viewingQuestion.difficulty}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-xs font-semibold text-[#7891a3]">
                    CREATED AT
                  </p>

                  <p className="text-sm text-[#263F52]">
                    {viewingQuestion.date}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => {
                    setViewingQuestion(null);
                    openEditQuestion(viewingQuestion);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2d526f]"
                >
                  <Pencil size={16} />
                  Edit Question
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default ExamCategoriesQuestions;
