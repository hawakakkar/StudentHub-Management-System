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

// Computer Science has FOUR modules
const moduleTitles = [
  "Introduction to Computer Science",
  "Programming Fundamentals",
  "Data Structures and Algorithms",
  "Web Development and Database Systems",
];

const defaultLessons = [
  [
    "Introduction to Computer Science",
    "History and Evolution of Computers",
    "Computer Hardware and Software",
    "Operating Systems and Computer Networks",
  ],
  [
    "Introduction to Programming",
    "Variables, Data Types and Operators",
    "Conditional Statements and Loops",
    "Functions and Problem Solving",
  ],
  [
    "Introduction to Data Structures",
    "Arrays, Lists and Linked Lists",
    "Stacks, Queues and Trees",
    "Introduction to Algorithms",
  ],
  [
    "Introduction to Web Development",
    "HTML and CSS Fundamentals",
    "JavaScript and Interactive Websites",
    "Database Fundamentals and SQL",
  ],
];

const getCourseId = (course) =>
  String(course?.id || course?.title || "computer-science")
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
      keywords: [
        "programming",
        "variables",
        "functions",
        "conditional",
        "loops",
      ],
      links: [
        {
          title: "Programming – W3Schools",
          url: "https://www.w3schools.com/",
        },
        {
          title: "Python Programming – Python.org",
          url: "https://www.python.org/about/gettingstarted/",
        },
      ],
    },
    {
      keywords: [
        "data structures",
        "arrays",
        "lists",
        "linked lists",
        "stacks",
        "queues",
        "trees",
      ],
      links: [
        {
          title: "Data Structures – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/data-structures/",
        },
        {
          title: "Data Structures – Programiz",
          url: "https://www.programiz.com/dsa",
        },
      ],
    },
    {
      keywords: ["algorithms"],
      links: [
        {
          title: "Algorithms – Khan Academy",
          url: "https://www.khanacademy.org/computing/computer-science/algorithms",
        },
        {
          title: "Algorithms – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/fundamentals-of-algorithms/",
        },
      ],
    },
    {
      keywords: [
        "web development",
        "html",
        "css",
        "javascript",
        "interactive websites",
      ],
      links: [
        {
          title: "Web Development – W3Schools",
          url: "https://www.w3schools.com/",
        },
        {
          title: "MDN Web Docs",
          url: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
        },
      ],
    },
    {
      keywords: ["database", "sql"],
      links: [
        {
          title: "SQL Tutorial – W3Schools",
          url: "https://www.w3schools.com/sql/",
        },
        {
          title: "Database Fundamentals – IBM",
          url: "https://www.ibm.com/think/topics/database",
        },
      ],
    },
    {
      keywords: [
        "hardware",
        "software",
        "operating systems",
        "computer networks",
      ],
      links: [
        {
          title: "Computer Science – Britannica",
          url: "https://www.britannica.com/technology/computer-science",
        },
        {
          title: "Computer Science – GeeksforGeeks",
          url: "https://www.geeksforgeeks.org/computer-science-fundamentals/",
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
          url: makeSearchLink(`${lesson} tutorial`),
        },
        {
          title: `${lesson} – Examples and Practice`,
          url: makeSearchLink(`${lesson} examples and practice`),
        },
      ];
};

// Graded Quiz: Module 2
const computerScienceQuizQuestions = [
  {
    question: "What is a variable in programming?",
    options: [
      "A storage location for data",
      "A computer device",
      "An operating system",
      "A programming language",
    ],
    answer: 0,
  },
  {
    question: "Which of the following is a programming language?",
    options: ["HTML", "Python", "HTTP", "Wi-Fi"],
    answer: 1,
  },
  {
    question: "Which data type is used for whole numbers?",
    options: ["String", "Boolean", "Integer", "Float"],
    answer: 2,
  },
  {
    question: "What does an if statement do?",
    options: [
      "Repeats code forever",
      "Checks a condition",
      "Deletes a variable",
      "Creates a database",
    ],
    answer: 1,
  },
  {
    question:
      "Which symbol is commonly used for equality comparison in JavaScript?",
    options: ["=", "==", "+", "%"],
    answer: 1,
  },
  {
    question: "What is a loop used for?",
    options: [
      "Repeating instructions",
      "Storing files",
      "Designing hardware",
      "Connecting networks",
    ],
    answer: 0,
  },
  {
    question: "Which data type represents true or false?",
    options: ["String", "Integer", "Boolean", "Array"],
    answer: 2,
  },
  {
    question: "What is a function?",
    options: [
      "A reusable block of code",
      "A computer screen",
      "A database table",
      "A network cable",
    ],
    answer: 0,
  },
  {
    question: "Which operator is used for addition?",
    options: ["-", "*", "+", "/"],
    answer: 2,
  },
  {
    question: "What does an array store?",
    options: [
      "Only one character",
      "A collection of values",
      "Only images",
      "Operating system files",
    ],
    answer: 1,
  },
  {
    question: "What is the result of 10 % 3?",
    options: ["0", "1", "2", "3"],
    answer: 1,
  },
  {
    question: "Which keyword declares a constant in JavaScript?",
    options: ["var", "let", "const", "static"],
    answer: 2,
  },
  {
    question: "What is debugging?",
    options: [
      "Finding and fixing errors",
      "Creating a website design",
      "Installing hardware",
      "Deleting source code",
    ],
    answer: 0,
  },
  {
    question:
      "Which statement is used to repeat code while a condition is true?",
    options: ["if", "while", "return", "break"],
    answer: 1,
  },
  {
    question: "What is the purpose of a return statement?",
    options: [
      "To stop the computer",
      "To send a value back from a function",
      "To create a variable",
      "To start a loop",
    ],
    answer: 1,
  },
  {
    question: "Which of these is a valid string?",
    options: ["25", "true", '"Hello"', "null"],
    answer: 2,
  },
  {
    question: "What is an algorithm?",
    options: [
      "A step-by-step problem-solving procedure",
      "A computer monitor",
      "A programming error",
      "A type of database",
    ],
    answer: 0,
  },
  {
    question: "Which operator represents logical AND in JavaScript?",
    options: ["||", "!", "&&", "=="],
    answer: 2,
  },
  {
    question: "What does the break statement do inside a loop?",
    options: [
      "Restarts the loop",
      "Exits the loop",
      "Creates a function",
      "Adds a new variable",
    ],
    answer: 1,
  },
  {
    question:
      "Which of the following is commonly used to display output in JavaScript?",
    options: ["console.log()", "printScreen()", "displayHTML()", "showData()"],
    answer: 0,
  },
];

function GradedQuiz({ courseId }) {
  const [answers, setAnswers] = useState({});
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [remainingTime, setRemainingTime] = useState(60 * 60);
  const [result, setResult] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(quizStorageKey(courseId)) || "null",
      );
    } catch {
      return null;
    }
  });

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

  const submitQuiz = () => {
    if (submitted) return;

    const score = computerScienceQuizQuestions.reduce(
      (total, question, index) =>
        total + (Number(answers[index]) === question.answer ? 1 : 0),
      0,
    );

    const quizResult = {
      score,
      totalQuestions: computerScienceQuizQuestions.length,
      submittedAt: new Date().toISOString(),
      answers,
    };

    localStorage.setItem(quizStorageKey(courseId), JSON.stringify(quizResult));

    setResult(quizResult);
    setSubmitted(true);
    setStarted(false);
  };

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

  const startQuiz = () => {
    setAnswers({});
    setRemainingTime(60 * 60);
    setSubmitted(false);
    setStarted(true);
  };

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

      {!started && (
        <div className="mt-4">
          <p className="text-sm leading-6 text-[#52658b]">
            This graded quiz contains 20 multiple-choice questions. You have one
            hour to complete the quiz. Your result will be saved for the Grade
            page.
          </p>

          {result && (
            <p className="mt-3 text-xs font-semibold text-emerald-700">
              Previous result: {result.score} / {result.totalQuestions}.
              Starting again will replace it.
            </p>
          )}

          <button
            type="button"
            onClick={startQuiz}
            className="mt-4 rounded-full bg-blue-600 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-blue-700"
          >
            {result ? "Retake Quiz" : "Start Graded Quiz"}
          </button>
        </div>
      )}

      {started && (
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
            {computerScienceQuizQuestions.map((question, index) => (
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

      {submitted && result && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <FaCheckCircle className="text-2xl text-emerald-600" />

          <h4 className="mt-2 font-extrabold text-emerald-800">
            Quiz Submitted Successfully
          </h4>

          <p className="mt-2 text-sm text-emerald-700">
            Your quiz result has been saved and is available to the Grade page.
          </p>

          <p className="mt-2 text-xs text-emerald-700">
            Result: {result.score} / {result.totalQuestions}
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

export default function ComputerScienceDetails({ course, onBack }) {
  const computerScienceCourse = {
    ...course,
    title: "Computer Science",
    description:
      course?.description ||
      "Explore computer science through programming, problem solving, data structures, algorithms, web development and database fundamentals.",
    duration: course?.duration || "4 Modules",
    level: course?.level || "Beginner",
  };

  const courseId = getCourseId(computerScienceCourse);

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
        description: `${lesson} introduces important computer science concepts. Study the main ideas, understand the examples and practise what you have learned through practical exercises.`,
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

  const getModuleReleaseDate = (index) => addDays(courseStart, index * 14);

  const getModuleEndDate = (index) => addDays(courseStart, (index + 1) * 14);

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
    if (today < courseStart || today > courseEnd) return false;

    if (moduleIndex === 0) return true;

    if (today < getModuleReleaseDate(moduleIndex)) return false;

    return isModuleComplete(moduleIndex - 1);
  };

  // Final examination depends on Module 4
  const isFinalExamUnlocked =
    today >= examStart && today <= examEnd && isModuleComplete(3);

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );

  const completedCount = completedLessons.length;

  const progress = totalLessons
    ? Math.min(100, Math.round((completedCount / totalLessons) * 100))
    : 0;

  const activeLesson =
    currentLesson !== null
      ? modules
          .flatMap((module, moduleIndex) => getModuleLessons(moduleIndex))
          .find((lesson) => lesson.globalIndex === currentLesson)
      : null;

  const videoId = activeLesson?.videoId || computerScienceCourse?.videoId || "";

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

  const courseDescription = computerScienceCourse.description;

  const instructor = computerScienceCourse?.instructor || {
    name: "Prof. Reza Khan",
    title: "Computer Science Instructor",
    image: "",
    bio: "Your computer science instructor will guide you through programming concepts, problem-solving techniques and practical computer science skills. The course focuses on building a strong foundation through explanations, examples and hands-on learning.",
    resources: [
      {
        title: "Computer Science Learning Resources",
        url: makeSearchLink("computer science learning resources"),
      },
      {
        title: "Programming Tutorials and Practice",
        url: "https://www.w3schools.com/",
      },
    ],
    assignmentAdvice:
      "Read each assignment carefully before starting. Break complex problems into smaller steps, write clear and organised code, test your solutions and explain your approach. Review your work for errors before submitting it.",
  };

  const lessonDescription =
    activeLesson?.description ||
    (activeLesson
      ? `${activeLesson.title} is an important topic in Computer Science. Review the lesson carefully, understand its main concepts and practise the examples before moving forward.`
      : "");

  const lessonResources = activeLesson?.resources || [
    {
      title: `${activeLesson?.title} - Tutorial`,
      url: makeSearchLink(`computer science ${activeLesson?.title} tutorial`),
    },
    {
      title: `${activeLesson?.title} - Practice`,
      url: makeSearchLink(`computer science ${activeLesson?.title} exercises`),
    },
  ];

  const instructorResources = instructor.resources || [];

  const courseResources = computerScienceCourse.resources || [
    {
      title: "Computer Science Lecture Notes",
      type: "PDF Resource",
      url: "",
    },
    {
      title: "Programming Practice Exercises",
      type: "PDF Resource",
      url: "",
    },
  ];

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
        <span>Computer Science</span>
      </div>

      {/* Course Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-[#dce5ff] bg-white/80 p-5 shadow-sm">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex h-[95px] w-[95px] shrink-0 items-center justify-center rounded-2xl bg-[#0861e9] text-4xl text-white shadow-lg">
            {computerScienceCourse.icon ? (
              React.createElement(computerScienceCourse.icon, {
                size: 36,
              })
            ) : (
              <FaBookOpen />
            )}
          </div>

          <div>
            <span className="inline-block rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {computerScienceCourse.status || "In Progress"}
            </span>

            <h1 className="mt-2 text-2xl font-extrabold text-[#071d49] sm:text-3xl">
              Computer Science
            </h1>

            <p className="mt-1 text-sm text-[#52658b]">{courseDescription}</p>

            <div className="mt-3 flex flex-wrap items-center gap-5 text-xs font-bold text-[#203b70]">
              <span className="flex items-center gap-2">
                <FaClock className="text-blue-600" />
                {computerScienceCourse.duration}
              </span>

              <span className="flex items-center gap-2">
                <FaPlayCircle className="text-blue-600" />
                {totalLessons} Lessons
              </span>

              <span className="flex items-center gap-2">
                <FaChartBar className="text-blue-600" />
                Level: {computerScienceCourse.level}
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
                  title="Computer Science Video Lesson"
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
                  {activeLesson?.title || "Computer Science - Video Lessons"}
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

          {/* Course Resources */}
          <div className="rounded-[20px] border border-[#dce5ff] bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-extrabold text-[#071d49]">
              <FaFolder className="text-lg text-blue-600" />
              Course Resources
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              {courseResources.map((resource, index) => (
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

                          {isModuleContentComplete(moduleIndex) &&
                            assignmentStatus[moduleIndex] !== "approved" && (
                              <p className="mt-2 text-[11px] text-amber-600">
                                Your assignment must be approved to unlock the
                                next module.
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

          {/* AI Assistant */}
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
              onClick={() =>
                window.open(
                  makeSearchLink("Computer Science programming help"),
                  "_blank",
                  "noopener,noreferrer",
                )
              }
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
