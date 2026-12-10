import React, { useEffect, useMemo, useState } from "react";
import {
  FaArrowLeft,
  FaBookOpen,
  FaClock,
  FaPlayCircle,
  FaChartBar,
  FaListUl,
  FaFolder,
  FaDownload,
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaLock,
  FaRobot,
  FaArrowRight,
  FaUserTie,
  FaClipboardList,
  FaCalendarAlt,
  FaExternalLinkAlt,
} from "react-icons/fa";

// Shared dates for ALL courses
const COURSE_START_DATE = "2026-01-01";
const COURSE_END_DATE = "2027-03-01";

const FINAL_EXAM_START_DATE = "2027-03-02";
const FINAL_EXAM_END_DATE = "2027-03-05";

// Data Structures has FOUR modules
const moduleTitles = [
  "Introduction to Data Structures",
  "Linear Data Structures",
  "Non-Linear Data Structures",
  "Algorithms, Searching and Sorting",
];

const defaultLessons = [
  [
    "Introduction to Data Structures",
    "Data Types and Abstract Data Types",
    "Arrays and Their Operations",
    "Introduction to Time and Space Complexity",
  ],
  [
    "Linked Lists",
    "Stacks and Stack Operations",
    "Queues and Their Applications",
    "Circular Queues and Deques",
  ],
  [
    "Trees and Binary Trees",
    "Binary Search Trees",
    "Heaps and Priority Queues",
    "Graphs and Graph Representations",
  ],
  [
    "Searching Algorithms",
    "Sorting Algorithms",
    "Hash Tables and Hashing",
    "Data Structures Review and Practice",
  ],
];

const getCourseId = (course) =>
  String(course?.id || course?.title || "data-structures")
    .replace(/\s+/g, "-")
    .toLowerCase();

const lessonStorageKey = (courseId) => `edusphere:lessons:${courseId}`;

const assignmentStorageKey = (courseId, moduleIndex) =>
  `edusphere:assignment:${courseId}:${moduleIndex}`;

const quizStorageKey = (courseId) => `edusphere:graded-quiz:${courseId}`;

const getDateOnly = (date) => {
  if (!date) return null;

  const parts = String(date).split("-").map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
};

const addDays = (timestamp, days) => timestamp + days * 24 * 60 * 60 * 1000;

const formatDate = (timestamp) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(timestamp);

const makeSearchLink = (text) =>
  `https://www.google.com/search?q=${encodeURIComponent(text)}`;

const getLessonResources = (lesson) => {
  const title = lesson.toLowerCase();

  const topics = [
    {
      keywords: ["array", "data type", "abstract data type"],
      links: [
        {
          title: "Data Structures – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/data-structures/",
        },
        {
          title: "Arrays – Programiz",
          url: "https://www.programiz.com/dsa/array",
        },
      ],
    },
    {
      keywords: ["linked list"],
      links: [
        {
          title: "Linked List – Programiz",
          url: "https://www.programiz.com/dsa/linked-list",
        },
        {
          title: "Linked Lists – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/data-structures/linked-list/",
        },
      ],
    },
    {
      keywords: ["stack"],
      links: [
        {
          title: "Stack Data Structure – Programiz",
          url: "https://www.programiz.com/dsa/stack",
        },
        {
          title: "Stack – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/stack-data-structure/",
        },
      ],
    },
    {
      keywords: ["queue", "deque"],
      links: [
        {
          title: "Queue Data Structure – Programiz",
          url: "https://www.programiz.com/dsa/queue",
        },
        {
          title: "Queue – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/queue-data-structure/",
        },
      ],
    },
    {
      keywords: ["tree", "binary search tree", "heap"],
      links: [
        {
          title: "Tree Data Structure – Programiz",
          url: "https://www.programiz.com/dsa/trees",
        },
        {
          title: "Binary Search Tree – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/binary-search-tree-data-structure/",
        },
      ],
    },
    {
      keywords: ["graph"],
      links: [
        {
          title: "Graph Data Structure – Programiz",
          url: "https://www.programiz.com/dsa/graph",
        },
        {
          title: "Graph Data Structure – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/",
        },
      ],
    },
    {
      keywords: ["searching", "search algorithm"],
      links: [
        {
          title: "Searching Algorithms – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/searching-algorithms/",
        },
        {
          title: "Binary Search – Programiz",
          url: "https://www.programiz.com/dsa/binary-search",
        },
      ],
    },
    {
      keywords: ["sorting"],
      links: [
        {
          title: "Sorting Algorithms – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/sorting-algorithms/",
        },
        {
          title: "Sorting Algorithms – Programiz",
          url: "https://www.programiz.com/dsa/sorting-algorithm",
        },
      ],
    },
    {
      keywords: ["hash"],
      links: [
        {
          title: "Hashing – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/hashing-data-structure/",
        },
        {
          title: "Hash Table – Programiz",
          url: "https://www.programiz.com/dsa/hash-table",
        },
      ],
    },
    {
      keywords: ["complexity", "time and space"],
      links: [
        {
          title: "Analysis of Algorithms – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/",
        },
        {
          title: "Big O Notation – Programiz",
          url: "https://www.programiz.com/dsa/asymptotic-notations",
        },
      ],
    },
  ];

  const matchedTopic = topics.find((topic) =>
    topic.keywords.some((keyword) => title.includes(keyword)),
  );

  return matchedTopic
    ? matchedTopic.links
    : [
        {
          title: `${lesson} – Tutorial`,
          url: makeSearchLink(`${lesson} data structures tutorial`),
        },
        {
          title: `${lesson} – Examples and Practice`,
          url: makeSearchLink(
            `${lesson} data structures examples and practice`,
          ),
        },
      ];
};

// Graded Quiz: Module 2
const dataStructuresQuizQuestions = [
  {
    question:
      "Which data structure stores elements in contiguous memory locations?",
    options: ["Linked List", "Array", "Tree", "Graph"],
    answer: 1,
  },
  {
    question: "Which data structure follows the LIFO principle?",
    options: ["Queue", "Array", "Stack", "Linked List"],
    answer: 2,
  },
  {
    question: "Which data structure follows the FIFO principle?",
    options: ["Stack", "Queue", "Tree", "Heap"],
    answer: 1,
  },
  {
    question:
      "What is the time complexity of accessing an array element by index?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    answer: 0,
  },
  {
    question: "Which operation adds an element to the top of a stack?",
    options: ["Pop", "Dequeue", "Push", "Search"],
    answer: 2,
  },
  {
    question: "Which operation removes the top element from a stack?",
    options: ["Push", "Pop", "Enqueue", "Insert"],
    answer: 1,
  },
  {
    question: "What is a node in a linked list?",
    options: [
      "A sorting operation",
      "An element containing data and a link",
      "A type of array index",
      "A graph algorithm",
    ],
    answer: 1,
  },
  {
    question:
      "Which pointer usually indicates the first node of a linked list?",
    options: ["Tail", "Root", "Head", "Top"],
    answer: 2,
  },
  {
    question:
      "What is the main advantage of a linked list over a fixed-size array?",
    options: [
      "Constant-time access to every element",
      "Dynamic size",
      "Always uses less memory",
      "Elements are always sorted",
    ],
    answer: 1,
  },
  {
    question: "Which data structure is commonly used to manage function calls?",
    options: ["Queue", "Stack", "Graph", "Hash Table"],
    answer: 1,
  },
  {
    question: "What does the enqueue operation do?",
    options: [
      "Removes an item from a queue",
      "Adds an item to a queue",
      "Sorts a queue",
      "Searches a tree",
    ],
    answer: 1,
  },
  {
    question: "Which data structure is commonly used in Breadth-First Search?",
    options: ["Stack", "Queue", "Heap", "Array only"],
    answer: 1,
  },
  {
    question:
      "What is the time complexity of inserting an element at the beginning of a linked list?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    answer: 0,
  },
  {
    question:
      "Which data structure is suitable for implementing undo functionality?",
    options: ["Stack", "Queue", "Graph", "Tree"],
    answer: 0,
  },
  {
    question: "What happens when a stack is popped while it is empty?",
    options: [
      "Stack overflow",
      "Stack underflow",
      "Queue overflow",
      "Automatic insertion",
    ],
    answer: 1,
  },
  {
    question:
      "Which data structure is commonly used to represent hierarchical data?",
    options: ["Stack", "Queue", "Tree", "Array"],
    answer: 2,
  },
  {
    question: "In a singly linked list, each node usually contains:",
    options: [
      "Data and a pointer to the next node",
      "Only an index",
      "Two parent nodes",
      "A sorting algorithm",
    ],
    answer: 0,
  },
  {
    question:
      "Which data structure allows insertion and deletion at both ends?",
    options: ["Stack", "Deque", "Binary Tree", "Hash Table"],
    answer: 1,
  },
  {
    question:
      "What is the average time complexity of searching for an element in an unsorted linked list?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
    answer: 2,
  },
  {
    question: "Which of the following is a linear data structure?",
    options: ["Binary Tree", "Graph", "Stack", "Heap"],
    answer: 2,
  },
];

function GradedQuiz({ courseId }) {
  const [answers, setAnswers] = useState({});
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [remainingTime, setRemainingTime] = useState(60 * 60);

  const savedResult = useMemo(() => {
    try {
      return JSON.parse(
        localStorage.getItem(quizStorageKey(courseId)) || "null",
      );
    } catch {
      return null;
    }
  }, [courseId]);

  useEffect(() => {
    if (!started || submitted) return;

    const timer = window.setInterval(() => {
      setRemainingTime((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [started, submitted]);

  useEffect(() => {
    if (started && remainingTime === 0 && !submitted) {
      submitQuiz();
    }
  }, [remainingTime, started, submitted]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  const submitQuiz = () => {
    if (submitted) return;

    const score = dataStructuresQuizQuestions.reduce(
      (total, question, index) =>
        total + (Number(answers[index]) === question.answer ? 1 : 0),
      0,
    );

    const result = {
      score,
      totalQuestions: dataStructuresQuizQuestions.length,
      submittedAt: new Date().toISOString(),
      answers,
    };

    localStorage.setItem(quizStorageKey(courseId), JSON.stringify(result));

    setSubmitted(true);
  };

  const startQuiz = () => {
    setAnswers({});
    setRemainingTime(60 * 60);
    setSubmitted(false);
    setStarted(true);
  };

  const currentResult = (() => {
    try {
      return JSON.parse(
        localStorage.getItem(quizStorageKey(courseId)) || "null",
      );
    } catch {
      return null;
    }
  })();

  return (
    <div className="mt-4 rounded-xl border border-indigo-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-extrabold text-[#071d49]">
            Graded Quiz – Module 2
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            20 Questions · 20 Marks · 60 Minutes
          </p>
        </div>

        <span className="rounded-full bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-700">
          Course Weight: 20%
        </span>
      </div>

      {!started && !submitted && (
        <div className="mt-4">
          <p className="text-sm leading-6 text-[#52658b]">
            This graded quiz contains 20 multiple-choice questions about data
            structures. You have one hour to complete the quiz. Your result will
            be saved for the Grade page.
          </p>

          {savedResult && (
            <p className="mt-3 text-xs font-semibold text-emerald-700">
              A previous quiz result is saved. Starting again will replace it.
            </p>
          )}

          <button
            type="button"
            onClick={startQuiz}
            className="mt-4 rounded-full bg-blue-600 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-blue-700"
          >
            {savedResult ? "Retake Quiz" : "Start Graded Quiz"}
          </button>
        </div>
      )}

      {started && !submitted && (
        <div className="mt-4">
          <div className="sticky top-2 z-10 mb-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 p-3">
            <span className="text-xs font-bold text-[#071d49]">
              Time Remaining
            </span>
            <span
              className={`font-extrabold tabular-nums ${
                remainingTime <= 300 ? "text-red-600" : "text-blue-700"
              }`}
            >
              <FaClock className="mr-2 inline" />
              {formatTime(remainingTime)}
            </span>
          </div>

          <div className="space-y-4">
            {dataStructuresQuizQuestions.map((question, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-100 p-3"
              >
                <p className="text-sm font-bold leading-6 text-[#071d49]">
                  {index + 1}. {question.question}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {question.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-xs transition ${
                        Number(answers[index]) === optionIndex
                          ? "border-blue-500 bg-blue-50 text-blue-800"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        checked={Number(answers[index]) === optionIndex}
                        onChange={() =>
                          setAnswers((previous) => ({
                            ...previous,
                            [index]: optionIndex,
                          }))
                        }
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Answered: {Object.keys(answers).length} / 20
            </span>

            <button
              type="button"
              onClick={submitQuiz}
              className="rounded-full bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              Submit Quiz
            </button>
          </div>
        </div>
      )}

      {submitted && currentResult && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <FaCheckCircle className="text-2xl text-emerald-600" />

          <h4 className="mt-2 font-extrabold text-emerald-800">
            Quiz Submitted Successfully
          </h4>

          <p className="mt-2 text-sm text-emerald-700">
            Your quiz result has been saved and is available to the Grade page.
          </p>

          <p className="mt-2 text-xs text-emerald-700">
            Result: {currentResult.score} / {currentResult.totalQuestions}
          </p>

          <button
            type="button"
            onClick={startQuiz}
            className="mt-4 rounded-full bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            Retake Quiz
          </button>
        </div>
      )}
    </div>
  );
}

export default function DataStructuresDetails({ course, onBack }) {
  const dataStructuresCourse = {
    ...course,
    title: "Data Structures",
    description:
      course?.description ||
      "Learn data structures through structured lessons covering arrays, linked lists, stacks, queues, trees, graphs, searching, sorting and hashing.",
    duration: course?.duration || "4 Modules",
    level: course?.level || "Beginner",
  };

  const courseId = getCourseId(dataStructuresCourse);

  const [openModule, setOpenModule] = useState(0);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [playingVideo, setPlayingVideo] = useState(false);

  const [completedLessons, setCompletedLessons] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(lessonStorageKey(courseId)) || "[]",
      );
    } catch {
      return [];
    }
  });

  const [assignmentStatus, setAssignmentStatus] = useState(() => {
    const statuses = {};

    for (let i = 0; i < 4; i++) {
      statuses[i] =
        localStorage.getItem(assignmentStorageKey(courseId, i)) || "pending";
    }

    return statuses;
  });

  const modules = useMemo(() => {
    return moduleTitles.map((title, index) => ({
      title,
      lessons: defaultLessons[index].map((lesson, lessonIndex) => ({
        title: lesson,
        duration: `${15 + lessonIndex * 5} min`,
        videoId: "",
        description: `${lesson} introduces important data structures concepts. Study the explanations, review the examples and practise implementing the concepts in context.`,
        resources: getLessonResources(lesson),
      })),
      duration: ["2h", "2h 15m", "2h 10m", "2h 30m"][index],
    }));
  }, []);

  const courseStart = getDateOnly(COURSE_START_DATE);
  const courseEnd = getDateOnly(COURSE_END_DATE);

  const examStart = getDateOnly(FINAL_EXAM_START_DATE);
  const examEnd = getDateOnly(FINAL_EXAM_END_DATE);

  const now = new Date();

  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  const getModuleReleaseDate = (index) => addDays(courseStart, index * 7);

  const getModuleEndDate = (index) => addDays(courseStart, (index + 1) * 7);

  const getModuleLessons = (moduleIndex) => {
    const startIndex = modules
      .slice(0, moduleIndex)
      .reduce((sum, item) => sum + item.lessons.length, 0);

    return modules[moduleIndex].lessons.map((lesson, lessonIndex) => ({
      ...lesson,
      globalIndex: startIndex + lessonIndex,
    }));
  };

  const isModuleContentComplete = (moduleIndex) => {
    const lessons = getModuleLessons(moduleIndex);

    return lessons.every((lesson) =>
      completedLessons.includes(lesson.globalIndex),
    );
  };

  const isModuleComplete = (moduleIndex) =>
    isModuleContentComplete(moduleIndex) &&
    assignmentStatus[moduleIndex] === "approved";

  const isModuleUnlocked = (moduleIndex) => {
    if (moduleIndex === 0) {
      return today >= courseStart && today <= courseEnd;
    }

    if (today < getModuleReleaseDate(moduleIndex)) {
      return false;
    }

    if (today > courseEnd) {
      return false;
    }

    return isModuleComplete(moduleIndex - 1);
  };

  // Final exam now depends on Module 4
  const isFinalExamUnlocked =
    today >= examStart && today <= examEnd && isModuleComplete(3);

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );

  const completedCount = completedLessons.length;

  const progress = totalLessons
    ? Math.round((completedCount / totalLessons) * 100)
    : 0;

  const activeLesson =
    currentLesson !== null
      ? modules
          .flatMap((module, moduleIndex) => getModuleLessons(moduleIndex))
          .find((lesson) => lesson.globalIndex === currentLesson)
      : null;

  const videoId = activeLesson?.videoId || dataStructuresCourse?.videoId || "";

  const toggleModule = (index) => {
    if (!isModuleUnlocked(index)) return;

    setOpenModule(openModule === index ? -1 : index);
  };

  const selectLesson = (lesson) => {
    setCurrentLesson(lesson.globalIndex);
    setPlayingVideo(false);
  };

  const markLessonComplete = (lessonIndex) => {
    setCompletedLessons((previous) => {
      const updated = previous.includes(lessonIndex)
        ? previous
        : [...previous, lessonIndex];

      localStorage.setItem(lessonStorageKey(courseId), JSON.stringify(updated));

      return updated;
    });
  };

  useEffect(() => {
    const updateAssignments = () => {
      const statuses = {};

      for (let i = 0; i < 4; i++) {
        statuses[i] =
          localStorage.getItem(assignmentStorageKey(courseId, i)) || "pending";
      }

      setAssignmentStatus(statuses);
    };

    window.addEventListener("storage", updateAssignments);
    window.addEventListener("focus", updateAssignments);

    return () => {
      window.removeEventListener("storage", updateAssignments);
      window.removeEventListener("focus", updateAssignments);
    };
  }, [courseId]);

  const assignmentLink = (moduleIndex) =>
    `/assignments?course=${encodeURIComponent(courseId)}&module=${moduleIndex + 1}`;

  const courseDescription = dataStructuresCourse.description;

  const instructor = dataStructuresCourse?.instructor || {
    name: "Data Structures Instructor",
    title: "Data Structures Subject Instructor",
    image: "",
    bio: "Your data structures instructor will guide you through fundamental concepts, explain important principles and algorithms, and support your learning journey.",
    resources: [
      {
        title: "Data Structures Learning Resources",
        url: makeSearchLink("data structures learning resources"),
      },
      {
        title: "Additional Data Structures Tutorials",
        url: makeSearchLink("data structures tutorials"),
      },
    ],
    assignmentAdvice:
      "Read the assignment instructions carefully. Understand the data structure and its operations before solving the problems. Write clear and efficient solutions, consider time and space complexity, and test your code with different inputs before submitting your work.",
  };

  const lessonDescription =
    activeLesson?.description ||
    (activeLesson
      ? `${activeLesson.title} is an important topic in Data Structures. Review the lesson carefully, understand its main ideas and practise the examples before moving forward.`
      : "");

  const lessonResources = activeLesson?.resources || [
    {
      title: `${activeLesson?.title} - Tutorial`,
      url: makeSearchLink(`data structures ${activeLesson?.title} tutorial`),
    },
    {
      title: `${activeLesson?.title} - Practice`,
      url: makeSearchLink(`data structures ${activeLesson?.title} exercises`),
    },
  ];

  const instructorResources = instructor.resources || [];

  return (
    <div className="min-h-screen w-full px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-5 flex items-center gap-3 text-sm font-semibold text-[#082050]">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
        >
          <FaArrowLeft />
          My Courses
        </button>

        <span className="text-slate-400">›</span>
        <span>Data Structures</span>
      </div>

      {/* Course Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-[#dce5ff] bg-white/80 p-5 shadow-sm">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex h-[95px] w-[95px] shrink-0 items-center justify-center rounded-2xl bg-[#0861e9] text-4xl text-white shadow-lg">
            {dataStructuresCourse.icon ? (
              React.createElement(dataStructuresCourse.icon, { size: 36 })
            ) : (
              <FaBookOpen />
            )}
          </div>

          <div>
            <span className="inline-block rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {dataStructuresCourse.status || "In Progress"}
            </span>

            <h1 className="mt-2 text-2xl font-extrabold text-[#071d49] sm:text-3xl">
              Data Structures
            </h1>

            <p className="mt-1 text-sm text-[#52658b]">{courseDescription}</p>

            <div className="mt-3 flex flex-wrap items-center gap-5 text-xs font-bold text-[#203b70]">
              <span className="flex items-center gap-2">
                <FaClock className="text-blue-600" />
                {dataStructuresCourse.duration}
              </span>

              <span className="flex items-center gap-2">
                <FaPlayCircle className="text-blue-600" />
                {totalLessons} Lessons
              </span>

              <span className="flex items-center gap-2">
                <FaChartBar className="text-blue-600" />
                Level: {dataStructuresCourse.level}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-3 text-xs font-bold text-[#203b70]">
              <span className="rounded-lg bg-blue-50 px-3 py-2">
                <FaCalendarAlt className="mr-1 inline text-blue-600" />
                Start: {formatDate(courseStart)}
              </span>

              <span className="rounded-lg bg-blue-50 px-3 py-2">
                <FaCalendarAlt className="mr-1 inline text-blue-600" />
                End: {formatDate(courseEnd)}
              </span>
            </div>
          </div>
        </div>

        {/* Circular Progress */}
        <div className="flex justify-center">
          <div
            className="relative flex h-[135px] w-[135px] items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#0861e9 ${progress}%, #dce6ff ${progress}% 100%)`,
            }}
          >
            <div className="flex h-[113px] w-[113px] flex-col items-center justify-center rounded-full bg-white">
              <strong className="text-[29px] font-extrabold text-[#071d49]">
                {progress}%
              </strong>

              <span className="text-[11px] font-semibold text-[#52658b]">
                Overall Progress
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Notice */}
      <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm font-semibold text-blue-800">
        <FaCalendarAlt className="mr-2 inline" />
        All courses run from January 1, 2027 to March 1, 2027. Final
        examinations take place from March 2 to March 5, 2027.
      </div>

      {/* Grade Distribution */}
      <div className="mb-5 rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
        <h3 className="mb-4 flex items-center gap-3 font-extrabold text-[#071d49]">
          <FaChartBar className="text-xl text-blue-600" />
          Course Grade Distribution
        </h3>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-sm font-bold text-indigo-800">Graded Quiz</p>
            <p className="mt-2 text-2xl font-extrabold text-indigo-700">20%</p>
          </div>

          <div className="rounded-xl bg-blue-50 p-4">
            <p className="text-sm font-bold text-blue-800">Final Exam</p>
            <p className="mt-2 text-2xl font-extrabold text-blue-700">40%</p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-sm font-bold text-emerald-800">
              Daily Assignments
            </p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-700">40%</p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-6 text-slate-500">
          Grade calculations are handled on the Grade page. This section only
          displays the percentage distribution.
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(340px,1fr)]">
        {/* Left Column */}
        <div className="space-y-5">
          {/* YouTube Video */}
          <div className="overflow-hidden rounded-[20px] border border-[#dce5ff] bg-white shadow-md">
            <div className="relative aspect-video w-full bg-[#071d49]">
              {playingVideo && videoId ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
                  title="Data Structures Video Lesson"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : videoId ? (
                <button
                  type="button"
                  onClick={() => setPlayingVideo(true)}
                  className="group absolute inset-0 h-full w-full"
                  aria-label="Play video"
                >
                  <img
                    src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
                    alt="YouTube video thumbnail"
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/35">
                    <span className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white bg-blue-600/90 text-4xl text-white shadow-xl transition group-hover:scale-110">
                      <FaPlayCircle />
                    </span>
                  </div>
                </button>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-white">
                  <FaPlayCircle className="text-5xl text-blue-300" />
                  <p className="text-sm font-semibold">Video coming soon</p>
                  <p className="text-xs text-blue-200">
                    A YouTube video will be added for this lesson.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <h3 className="font-extrabold text-[#071d49]">
                  {activeLesson?.title || "Data Structures - Video Lessons"}
                </h3>

                <p className="mt-1 text-xs text-[#52658b]">
                  {activeLesson
                    ? `Lesson duration: ${activeLesson.duration || "15 min"}`
                    : "Select a lesson from the course content to start learning."}
                </p>
              </div>

              {activeLesson && (
                <button
                  onClick={() => markLessonComplete(activeLesson.globalIndex)}
                  disabled={completedLessons.includes(activeLesson.globalIndex)}
                  className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 disabled:bg-emerald-50 disabled:text-emerald-700"
                >
                  {completedLessons.includes(activeLesson.globalIndex)
                    ? "Lesson Completed ✓"
                    : "Mark as Complete"}
                </button>
              )}
            </div>
          </div>

          {/* Selected Lesson Description and Links */}
          {activeLesson && (
            <div className="rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
              <h3 className="mb-3 flex items-center gap-3 font-extrabold text-[#071d49]">
                <FaBookOpen className="text-xl text-blue-600" />
                Lesson Overview
              </h3>

              <h4 className="mb-2 font-bold text-[#203b70]">
                {activeLesson.title}
              </h4>

              <p className="text-sm leading-7 text-[#52658b]">
                {lessonDescription}
              </p>

              <h4 className="mt-5 mb-3 text-sm font-extrabold text-[#071d49]">
                Recommended Learning Links
              </h4>

              <div className="space-y-2">
                {lessonResources.map((resource, index) => (
                  <a
                    key={index}
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f7ff] p-3 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <span>{resource.title}</span>
                    <FaExternalLinkAlt />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* About Course */}
          <div className="rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-3 font-extrabold text-[#071d49]">
              <FaChartBar className="text-xl text-blue-600" />
              About This Course
            </h3>

            <p className="text-sm leading-7 text-[#52658b]">
              {courseDescription}
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                Beginner Friendly
              </span>

              <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                Practical Learning
              </span>

              <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                4 Modules
              </span>
            </div>
          </div>

          {/* Instructor */}
          <div className="rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-3 font-extrabold text-[#071d49]">
              <FaUserTie className="text-xl text-blue-600" />
              About the Instructor
            </h3>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {instructor.image ? (
                <img
                  src={instructor.image}
                  alt={instructor.name}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-50 text-3xl text-blue-600">
                  <FaUserTie />
                </div>
              )}

              <div>
                <h4 className="font-extrabold text-[#071d49]">
                  {instructor.name}
                </h4>

                <p className="mt-1 text-xs font-semibold text-blue-600">
                  {instructor.title}
                </p>

                <p className="mt-2 text-sm leading-6 text-[#52658b]">
                  {instructor.bio}
                </p>
              </div>
            </div>

            {/* Instructor Recommended Links */}
            <div className="mt-5">
              <h4 className="mb-3 text-sm font-extrabold text-[#071d49]">
                Instructor Recommended Links
              </h4>

              <div className="space-y-2">
                {instructorResources.map((resource, index) => (
                  <a
                    key={index}
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f7ff] p-3 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <span>{resource.title}</span>
                    <FaExternalLinkAlt />
                  </a>
                ))}
              </div>
            </div>

            {/* Instructor Assignment Advice */}
            <div className="mt-5 rounded-xl border border-blue-100 bg-[#f5f7ff] p-4">
              <h4 className="mb-2 flex items-center gap-2 text-sm font-extrabold text-[#071d49]">
                <FaClipboardList className="text-blue-600" />
                Instructor's Assignment Advice
              </h4>

              <p className="text-sm leading-7 text-[#52658b]">
                {instructor.assignmentAdvice}
              </p>
            </div>
          </div>

          {/* Resources */}
          <div className="rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-extrabold text-[#071d49]">
              <FaFolder className="text-lg text-blue-600" />
              Course Resources
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              {(
                dataStructuresCourse.resources || [
                  {
                    title: "Data Structures Lecture Slides",
                    type: "PDF Resource",
                    url: "",
                  },
                  {
                    title: "Data Structures Practice Exercises",
                    type: "PDF Resource",
                    url: "",
                  },
                ]
              ).map((resource, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#f5f7ff] p-3"
                >
                  <div className="flex items-center gap-3">
                    <FaBookOpen className="text-2xl text-red-500" />

                    <div>
                      <p className="text-sm font-bold text-[#071d49]">
                        {resource.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {resource.type || "PDF Resource"}
                      </p>
                    </div>
                  </div>

                  {resource.url ? (
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full bg-white px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50"
                    >
                      <FaDownload className="mr-1 inline" />
                      Download
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">Coming soon</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Course Content */}
          <div className="overflow-hidden rounded-[20px] border border-[#dce5ff] bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h3 className="flex items-center gap-3 font-extrabold text-[#071d49]">
                <FaListUl className="text-blue-600" />
                Course Content
              </h3>

              <button
                onClick={() => {
                  setOpenModule(openModule === -2 ? -1 : -2);
                }}
                className="text-xs font-bold text-blue-600"
              >
                {openModule === -2 ? "Collapse All" : "Expand All"}
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {modules.map((module, moduleIndex) => {
                const unlocked = isModuleUnlocked(moduleIndex);
                const isOpen = openModule === -2 || openModule === moduleIndex;

                const lessons = getModuleLessons(moduleIndex);
                const completed = isModuleComplete(moduleIndex);
                const releaseDate = getModuleReleaseDate(moduleIndex);

                return (
                  <div key={moduleIndex}>
                    <button
                      onClick={() => toggleModule(moduleIndex)}
                      disabled={!unlocked}
                      className={`flex w-full items-center justify-between gap-3 p-4 text-left transition ${
                        isOpen
                          ? "bg-[#edf3ff]"
                          : unlocked
                            ? "hover:bg-slate-50"
                            : "cursor-not-allowed bg-slate-50/60"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {unlocked ? (
                          <FaBookOpen className="shrink-0 text-blue-600" />
                        ) : (
                          <FaLock className="shrink-0 text-slate-400" />
                        )}

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#071d49]">
                            Module {moduleIndex + 1}: {module.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {module.lessons.length} Lessons · {module.duration}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            Opens: {formatDate(releaseDate)}
                          </p>

                          {!unlocked && (
                            <p className="mt-1 text-[11px] font-semibold text-amber-600">
                              {today < releaseDate
                                ? "Available on its scheduled date"
                                : today > courseEnd
                                  ? "Course schedule has ended"
                                  : "Complete the previous module and get assignment approval"}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {completed && (
                          <FaCheckCircle className="text-emerald-500" />
                        )}

                        {!unlocked ? (
                          <FaLock className="text-slate-400" />
                        ) : isOpen ? (
                          <FaChevronUp className="text-blue-600" />
                        ) : (
                          <FaChevronDown className="text-slate-500" />
                        )}
                      </div>
                    </button>

                    {isOpen && unlocked && (
                      <div className="space-y-1 p-3">
                        {lessons.map((lesson, lessonIndex) => {
                          const isCompleted = completedLessons.includes(
                            lesson.globalIndex,
                          );

                          return (
                            <button
                              key={lesson.globalIndex}
                              onClick={() => selectLesson(lesson)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg p-3 text-left transition ${
                                currentLesson === lesson.globalIndex
                                  ? "bg-blue-50"
                                  : "hover:bg-slate-50"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                {isCompleted ? (
                                  <FaCheckCircle className="shrink-0 text-emerald-500" />
                                ) : (
                                  <FaPlayCircle className="shrink-0 text-blue-600" />
                                )}

                                <span className="truncate text-xs font-semibold text-[#203b70]">
                                  Lesson {lessonIndex + 1}: {lesson.title}
                                </span>
                              </span>

                              <span className="shrink-0 text-xs text-slate-400">
                                {lesson.duration || "15 min"}
                              </span>
                            </button>
                          );
                        })}

                        {/* Graded Quiz - Module 2 only */}
                        {moduleIndex === 1 && (
                          <GradedQuiz courseId={courseId} />
                        )}

                        {/* Assignment */}
                        <div className="mt-3 rounded-xl border border-blue-100 bg-[#f5f7ff] p-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <FaClipboardList className="text-blue-600" />

                              <span className="text-xs font-bold text-[#071d49]">
                                Daily Assignment
                              </span>
                            </div>

                            {assignmentStatus[moduleIndex] === "approved" ? (
                              <span className="text-[11px] font-bold text-emerald-600">
                                Approved ✓
                              </span>
                            ) : (
                              <span className="text-[11px] font-semibold text-amber-600">
                                {assignmentStatus[moduleIndex] === "submitted"
                                  ? "Submitted"
                                  : "Not completed"}
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-xs leading-5 text-slate-500">
                            Complete and submit this assignment through the
                            Assignments page. Your instructor must approve it
                            before the next module can unlock.
                          </p>

                          <a
                            href={assignmentLink(moduleIndex)}
                            className="mt-3 inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                          >
                            Open Assignment
                            <FaArrowRight />
                          </a>

                          {!isModuleContentComplete(moduleIndex) && (
                            <p className="mt-2 text-[11px] text-amber-600">
                              Complete all lessons to finish this module.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Exam */}
          <div className="rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FaClipboardList className="text-xl text-blue-600" />
                <h3 className="font-extrabold text-[#071d49]">
                  Final Examination
                </h3>
              </div>

              {isFinalExamUnlocked ? (
                <FaCheckCircle className="text-emerald-500" />
              ) : (
                <FaLock className="text-slate-400" />
              )}
            </div>

            <p className="mt-3 text-sm leading-6 text-[#52658b]">
              The final exam is scheduled from March 2 to March 5, 2027.
              Students must complete all four modules and receive approval for
              the Module 4 assignment before starting the exam.
            </p>

            <div className="mt-3 rounded-xl bg-blue-50 p-3 text-xs font-semibold leading-6 text-blue-800">
              <p>Exam Opens: {formatDate(examStart)}</p>
              <p>Exam Closes: {formatDate(examEnd)}</p>
              <p>Course Grade Weight: 40%</p>
            </div>

            <button
              disabled={!isFinalExamUnlocked}
              className={`mt-4 w-full rounded-full px-5 py-3 text-xs font-extrabold transition ${
                isFinalExamUnlocked
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "cursor-not-allowed bg-slate-100 text-slate-400"
              }`}
            >
              {isFinalExamUnlocked ? "Start Final Exam" : "Final Exam Locked"}
            </button>
          </div>

          {/* AI Assistant - unchanged */}
          <div className="rounded-[20px] bg-gradient-to-br from-[#071d49] to-[#1051a4] p-5 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
                <FaRobot className="text-2xl text-blue-200" />
              </div>

              <div>
                <h3 className="font-extrabold">Need Help?</h3>
                <p className="text-xs text-blue-100">AI Course Assistant</p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-blue-100">
              Ask our AI Assistant anything about this course.
            </p>

            <button
              type="button"
              className="mt-4 flex items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#082050] hover:bg-blue-50"
            >
              Chat Now <FaArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
