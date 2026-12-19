import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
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

const initialQuestions = [
  {
    id: 1,
    question: "What is the value of x in 2x + 3 = 11?",
    category: "Mathematics",
    type: "MCQ",
    options: ["2", "3", "4", "5"],
    correctAnswer: "4",
    difficulty: "Easy",
    date: "May 10, 2025",
  },
  {
    id: 2,
    question: "Which law explains gravity?",
    category: "Physics",
    type: "MCQ",
    options: [
      "Newton's law of universal gravitation",
      "Ohm's law",
      "Boyle's law",
      "Hooke's law",
    ],
    correctAnswer: "Newton's law of universal gravitation",
    difficulty: "Medium",
    date: "May 9, 2025",
  },
  {
    id: 3,
    question: "What is H₂O?",
    category: "Chemistry",
    type: "Short Answer",
    options: [],
    correctAnswer: "Water",
    difficulty: "Easy",
    date: "May 8, 2025",
  },
  {
    id: 4,
    question: "What is a loop in programming?",
    category: "Programming",
    type: "MCQ",
    options: [
      "A structure that repeats instructions",
      "A type of variable",
      "A programming language",
      "A database",
    ],
    correctAnswer: "A structure that repeats instructions",
    difficulty: "Medium",
    date: "May 7, 2025",
  },
  {
    id: 5,
    question: "Choose the correct tense: She ____.",
    category: "English Language",
    type: "MCQ",
    options: ["go", "goes", "going", "gone"],
    correctAnswer: "goes",
    difficulty: "Easy",
    date: "May 5, 2025",
  },
  {
    id: 6,
    question: "When was the Renaissance?",
    category: "History",
    type: "Short Answer",
    options: [],
    correctAnswer: "Approximately the 14th to 17th centuries",
    difficulty: "Medium",
    date: "May 3, 2025",
  },
  {
    id: 7,
    question: "What does CPU stand for?",
    category: "Computer Science",
    type: "MCQ",
    options: [
      "Central Processing Unit",
      "Computer Personal Unit",
      "Central Program Utility",
      "Control Processing User",
    ],
    correctAnswer: "Central Processing Unit",
    difficulty: "Hard",
    date: "May 1, 2025",
  },
  {
    id: 8,
    question: "What is the capital of France?",
    category: "General Knowledge",
    type: "MCQ",
    options: ["London", "Berlin", "Paris", "Rome"],
    correctAnswer: "Paris",
    difficulty: "Easy",
    date: "April 28, 2025",
  },
];

function loadCategoriesFromStorage() {
  try {
    const saved = localStorage.getItem(CATEGORIES_STORAGE_KEY);

    if (saved === null) return initialCategories;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return initialCategories;

    return parsed
      .filter(
        (category) =>
          category &&
          category.id !== undefined &&
          typeof category.name === "string",
      )
      .map((category) => ({
        id: category.id,
        name: category.name,
        icon: categoryIconMap[category.name] || Folder,
      }));
  } catch (error) {
    console.error("Could not load categories:", error);
    return initialCategories;
  }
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
    value: "—",
    icon: CheckCircle2,
    color: "bg-[#e5f4ef] text-emerald-500",
  },
  {
    title: "Avg. Score",
    value: "—",
    icon: ChartNoAxesColumnIncreasing,
    color: "bg-[#e8f2f8] text-[#5f839b]",
  },
];

function ExamCategoriesQuestions() {
  const [categories, setCategories] = useState(loadCategoriesFromStorage);

  const [questions, setQuestions] = useState(() =>
    loadFromStorage(QUESTIONS_STORAGE_KEY, initialQuestions),
  );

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
      const savedQuestions = loadFromStorage(
        QUESTIONS_STORAGE_KEY,
        initialQuestions,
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
  const [typeFilter, setTypeFilter] = useState("All Types");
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
  }, [categories, questions]);

  const totalQuestions = questions.length;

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

      const matchesType =
        typeFilter === "All Types" || item.type === typeFilter;

      const matchesDifficulty =
        difficultyFilter === "All Difficulty" ||
        item.difficulty === difficultyFilter;

      return (
        matchesSearch && matchesCategory && matchesType && matchesDifficulty
      );
    });
  }, [questions, search, selectedCategory, typeFilter, difficultyFilter]);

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

    if (!cleanQuestion || !form.category) return;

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
                type: form.type,
                difficulty: form.difficulty,
                options: savedOptions,
                correctAnswer: savedCorrectAnswer,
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
        type: form.type,
        difficulty: form.difficulty,
        options: savedOptions,
        correctAnswer: savedCorrectAnswer,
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
    setTypeFilter("All Types");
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

    const cleanName = newCategory.trim();

    if (!cleanName) return;

    const alreadyExists = categories.some(
      (category) => category.name.toLowerCase() === cleanName.toLowerCase(),
    );

    if (alreadyExists) {
      alert("This category already exists.");
      return;
    }

    setCategories((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        name: cleanName,
        icon: categoryIconMap[cleanName] || Folder,
      },
    ]);

    setNewCategory("");
    setShowCategoryModal(false);
  };

  const handleDeleteCategory = (categoryName) => {
    const relatedQuestions = questions.filter(
      (question) => question.category === categoryName,
    );

    const confirmed = window.confirm(
      `Are you sure you want to delete "${categoryName}"? ${
        relatedQuestions.length
      } related question(s) will also be deleted.`,
    );

    if (!confirmed) return;

    setCategories((previous) =>
      previous.filter((category) => category.name !== categoryName),
    );

    setQuestions((previous) =>
      previous.filter((question) => question.category !== categoryName),
    );

    if (selectedCategory === categoryName) {
      setSelectedCategory("All Categories");
    }

    if (form.category === categoryName) {
      setForm(emptyForm);
      setShowQuestionModal(false);
    }

    if (viewingQuestion?.category === categoryName) {
      setViewingQuestion(null);
    }

    setCurrentPage(1);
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
                  : stat.value;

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
                  value={typeFilter}
                  onChange={(e) => updateFilter(setTypeFilter, e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#dce7ef] bg-white px-3 py-3 pr-9 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                >
                  <option>All Types</option>
                  <option>MCQ</option>
                  <option>Short Answer</option>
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
              <table className="w-full min-w-[850px] border-collapse text-left">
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
                        setForm((previous) => ({
                          ...previous,
                          difficulty: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#dce7ef] bg-white px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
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
                  Category Name
                </label>

                <input
                  autoFocus
                  required
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Enter category name"
                  className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                />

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
