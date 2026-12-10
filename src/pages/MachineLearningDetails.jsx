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
  FaBrain,
} from "react-icons/fa";

// Shared dates for ALL courses
const COURSE_START_DATE = "2026-01-01";
const COURSE_END_DATE = "2027-03-01";

const FINAL_EXAM_START_DATE = "2027-03-02";
const FINAL_EXAM_END_DATE = "2027-03-05";

// Machine Learning has FOUR modules
const moduleTitles = [
  "Introduction to Machine Learning",
  "Data Processing and Supervised Learning",
  "Unsupervised Learning and Neural Networks",
  "Deep Learning, AI Applications and Final Review",
];

const defaultLessons = [
  [
    "What Is Machine Learning?",
    "Types of Machine Learning",
    "Python for Machine Learning",
    "Introduction to Machine Learning Algorithms",
  ],
  [
    "Data Collection and Data Preparation",
    "Data Cleaning and Preprocessing",
    "Supervised Learning Fundamentals",
    "Regression and Classification Algorithms",
  ],
  [
    "Unsupervised Learning Fundamentals",
    "Clustering Algorithms",
    "Introduction to Neural Networks",
    "Model Training and Evaluation",
  ],
  [
    "Deep Learning Fundamentals",
    "Convolutional and Recurrent Neural Networks",
    "Real-World Machine Learning Applications",
    "Machine Learning Review and Practice",
  ],
];

const getCourseId = (course) =>
  String(course?.id || course?.title || "machine-learning")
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
      keywords: ["what is machine learning", "types of machine learning"],
      links: [
        {
          title: "Machine Learning – Google",
          url: "https://developers.google.com/machine-learning/intro-to-ml",
        },
        {
          title: "Machine Learning – IBM",
          url: "https://www.ibm.com/think/topics/machine-learning",
        },
      ],
    },
    {
      keywords: ["python"],
      links: [
        {
          title: "Python Official Tutorial",
          url: "https://docs.python.org/3/tutorial/",
        },
        {
          title: "Python for Data Science",
          url: "https://www.kaggle.com/learn/python",
        },
      ],
    },
    {
      keywords: ["algorithm"],
      links: [
        {
          title: "Machine Learning Algorithms",
          url: "https://scikit-learn.org/stable/supervised_learning.html",
        },
        {
          title: "Google Machine Learning Crash Course",
          url: "https://developers.google.com/machine-learning/crash-course",
        },
      ],
    },
    {
      keywords: [
        "data collection",
        "data preparation",
        "data cleaning",
        "preprocessing",
      ],
      links: [
        {
          title: "Pandas Documentation",
          url: "https://pandas.pydata.org/docs/",
        },
        {
          title: "Data Preprocessing – Scikit-learn",
          url: "https://scikit-learn.org/stable/modules/preprocessing.html",
        },
      ],
    },
    {
      keywords: ["supervised learning", "regression", "classification"],
      links: [
        {
          title: "Supervised Learning – Scikit-learn",
          url: "https://scikit-learn.org/stable/supervised_learning.html",
        },
        {
          title: "Supervised Learning – IBM",
          url: "https://www.ibm.com/think/topics/supervised-learning",
        },
      ],
    },
    {
      keywords: ["unsupervised", "clustering"],
      links: [
        {
          title: "Clustering – Scikit-learn",
          url: "https://scikit-learn.org/stable/modules/clustering.html",
        },
        {
          title: "Unsupervised Learning – IBM",
          url: "https://www.ibm.com/think/topics/unsupervised-learning",
        },
      ],
    },
    {
      keywords: ["neural network"],
      links: [
        {
          title: "Neural Networks – TensorFlow",
          url: "https://www.tensorflow.org/learn",
        },
        {
          title: "Neural Networks – IBM",
          url: "https://www.ibm.com/think/topics/neural-networks",
        },
      ],
    },
    {
      keywords: ["training", "evaluation"],
      links: [
        {
          title: "Model Evaluation – Scikit-learn",
          url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        },
        {
          title: "Google ML Crash Course",
          url: "https://developers.google.com/machine-learning/crash-course",
        },
      ],
    },
    {
      keywords: ["deep learning"],
      links: [
        {
          title: "Deep Learning – IBM",
          url: "https://www.ibm.com/think/topics/deep-learning",
        },
        {
          title: "Deep Learning with TensorFlow",
          url: "https://www.tensorflow.org/tutorials",
        },
      ],
    },
    {
      keywords: ["convolutional", "recurrent"],
      links: [
        {
          title: "CNN Tutorials – TensorFlow",
          url: "https://www.tensorflow.org/tutorials/images",
        },
        {
          title: "RNN Tutorials – TensorFlow",
          url: "https://www.tensorflow.org/guide/keras/working_with_rnns",
        },
      ],
    },
    {
      keywords: ["applications"],
      links: [
        {
          title: "Real-World AI Applications",
          url: "https://www.ibm.com/think/topics/artificial-intelligence",
        },
        {
          title: "Google AI",
          url: "https://ai.google/",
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
          url: makeSearchLink(`${lesson} machine learning tutorial`),
        },
        {
          title: `${lesson} – Examples and Practice`,
          url: makeSearchLink(
            `${lesson} machine learning examples and practice`,
          ),
        },
      ];
};

// Graded Quiz: Module 2
const machineLearningQuizQuestions = [
  {
    question: "What is the main purpose of Machine Learning?",
    options: [
      "To create computer hardware",
      "To enable systems to learn from data",
      "To design websites",
      "To replace operating systems",
    ],
    answer: 1,
  },
  {
    question: "Which programming language is widely used in Machine Learning?",
    options: ["HTML", "CSS", "Python", "SQL"],
    answer: 2,
  },
  {
    question: "What is supervised learning?",
    options: [
      "Learning without data",
      "Learning from labeled data",
      "Learning without algorithms",
      "Learning only from images",
    ],
    answer: 1,
  },
  {
    question: "Which of the following is a regression algorithm?",
    options: ["Linear Regression", "K-Means", "Apriori", "DBSCAN"],
    answer: 0,
  },
  {
    question: "What is classification used for?",
    options: [
      "Predicting continuous values only",
      "Grouping data without labels",
      "Predicting categories or classes",
      "Removing duplicate files",
    ],
    answer: 2,
  },
  {
    question: "What is the purpose of data preprocessing?",
    options: [
      "To prepare data for analysis and modeling",
      "To delete all training data",
      "To replace algorithms",
      "To create a user interface",
    ],
    answer: 0,
  },
  {
    question: "Which library is commonly used for data manipulation in Python?",
    options: ["React", "Pandas", "Express", "Bootstrap"],
    answer: 1,
  },
  {
    question: "What does a training dataset contain?",
    options: [
      "Only program instructions",
      "Data used to train a model",
      "Only final predictions",
      "Website components",
    ],
    answer: 1,
  },
  {
    question: "What is the purpose of a test dataset?",
    options: [
      "To evaluate model performance on unseen data",
      "To train the model repeatedly",
      "To remove model parameters",
      "To create a database",
    ],
    answer: 0,
  },
  {
    question: "Which algorithm is commonly used for classification?",
    options: ["K-Means", "Linear Regression", "Decision Tree", "PCA"],
    answer: 2,
  },
  {
    question: "What is overfitting?",
    options: [
      "A model performs poorly on training data",
      "A model memorizes training data and generalizes poorly",
      "A model has no parameters",
      "A model cannot process data",
    ],
    answer: 1,
  },
  {
    question: "What does accuracy measure?",
    options: [
      "The number of features",
      "The percentage of correct predictions",
      "The training time",
      "The size of a dataset",
    ],
    answer: 1,
  },
  {
    question: "Which algorithm is used for clustering?",
    options: [
      "Linear Regression",
      "Logistic Regression",
      "K-Means",
      "Decision Tree",
    ],
    answer: 2,
  },
  {
    question: "What is an important characteristic of unsupervised learning?",
    options: [
      "It always needs labeled data",
      "It works with unlabeled data",
      "It cannot find patterns",
      "It only uses regression",
    ],
    answer: 1,
  },
  {
    question: "What is a neural network inspired by?",
    options: [
      "Computer networks",
      "The human brain",
      "Database tables",
      "Operating systems",
    ],
    answer: 1,
  },
  {
    question: "What does a feature represent in Machine Learning?",
    options: [
      "An input variable used by a model",
      "The final exam result",
      "A programming error",
      "A database password",
    ],
    answer: 0,
  },
  {
    question: "What is the purpose of model validation?",
    options: [
      "To evaluate and tune model performance",
      "To delete training examples",
      "To install Python",
      "To create labels automatically",
    ],
    answer: 0,
  },
  {
    question: "Which tool is commonly used to build deep learning models?",
    options: ["TensorFlow", "HTML", "Git", "Figma"],
    answer: 0,
  },
  {
    question: "What does CNN stand for?",
    options: [
      "Computer Network Node",
      "Convolutional Neural Network",
      "Central Numeric Network",
      "Computational Number Notation",
    ],
    answer: 1,
  },
  {
    question: "Which is a real-world application of Machine Learning?",
    options: [
      "Email spam detection",
      "Printing paper",
      "Charging a battery",
      "Connecting a keyboard",
    ],
    answer: 0,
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
  }, [courseId, submitted]);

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

    const score = machineLearningQuizQuestions.reduce(
      (total, question, index) =>
        total + (Number(answers[index]) === question.answer ? 1 : 0),
      0,
    );

    const result = {
      score,
      totalQuestions: machineLearningQuizQuestions.length,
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
            This graded quiz contains 20 multiple-choice questions about Machine
            Learning. You have one hour to complete the quiz. Your result will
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
            {machineLearningQuizQuestions.map((question, index) => (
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

export default function MachineLearningDetails({ course, onBack }) {
  const machineLearningCourse = {
    ...course,
    id: course?.id || "machine-learning",
    title: "Machine Learning",
    description:
      course?.description ||
      "Learn Machine Learning from the fundamentals to advanced topics, including Python, data processing, supervised and unsupervised learning, neural networks, deep learning, model evaluation and real-world AI applications.",
    duration: course?.duration || "4 Modules",
    level: course?.level || "Beginner",
  };

  const courseId = getCourseId(machineLearningCourse);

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

  const moduleDurations = ["2h 30m", "3h", "3h 15m", "3h 30m"];

  const modules = useMemo(() => {
    return moduleTitles.map((title, index) => ({
      title,
      lessons: defaultLessons[index].map((lesson, lessonIndex) => ({
        title: lesson,
        duration: `${20 + lessonIndex * 10} min`,
        videoId: "",
        description: `${lesson} introduces important Machine Learning concepts. Learn the fundamental principles, explore practical examples, understand how the techniques work and practise applying them using Python and relevant Machine Learning tools.`,
        resources: getLessonResources(lesson),
      })),
      duration: moduleDurations[index],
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

  // Final exam depends on Module 4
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

  const videoId = activeLesson?.videoId || machineLearningCourse?.videoId || "";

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

  const courseDescription = machineLearningCourse.description;

  const instructor = machineLearningCourse?.instructor || {
    name: "Machine Learning Instructor",
    title: "Artificial Intelligence and Machine Learning Department",
    image: "",
    bio: "Your Machine Learning instructor will guide you through the fundamental and advanced concepts of Machine Learning, Python programming, data processing, model development, neural networks and practical AI applications.",
    resources: [
      {
        title: "Google Machine Learning Crash Course",
        url: "https://developers.google.com/machine-learning/crash-course",
      },
      {
        title: "Machine Learning – Scikit-learn",
        url: "https://scikit-learn.org/stable/",
      },
      {
        title: "TensorFlow Learning Resources",
        url: "https://www.tensorflow.org/learn",
      },
    ],
    assignmentAdvice:
      "Read the assignment instructions carefully. Understand the Machine Learning concepts before implementing your solutions. Use Python and appropriate libraries, prepare and clean your datasets, train and evaluate your models, explain your results clearly and include your code and observations in your submission.",
  };

  const lessonDescription =
    activeLesson?.description ||
    (activeLesson
      ? `${activeLesson.title} is an important topic in Machine Learning. Review the lesson carefully, understand its main ideas and practise the examples before moving forward.`
      : "");

  const lessonResources = activeLesson?.resources || [
    {
      title: `${activeLesson?.title} - Tutorial`,
      url: makeSearchLink(`machine learning ${activeLesson?.title} tutorial`),
    },
    {
      title: `${activeLesson?.title} - Practice`,
      url: makeSearchLink(`machine learning ${activeLesson?.title} exercises`),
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
        <span>Machine Learning</span>
      </div>

      {/* Course Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-5 rounded-[22px] border border-[#dce5ff] bg-white/80 p-5 shadow-sm">
        <div className="flex min-w-0 items-center gap-5">
          <div className="flex h-[95px] w-[95px] shrink-0 items-center justify-center rounded-2xl bg-[#0861e9] text-4xl text-white shadow-lg">
            {machineLearningCourse.icon ? (
              React.createElement(machineLearningCourse.icon, {
                size: 36,
              })
            ) : (
              <FaBrain />
            )}
          </div>

          <div>
            <span className="inline-block rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {machineLearningCourse.status || "In Progress"}
            </span>

            <h1 className="mt-2 text-2xl font-extrabold text-[#071d49] sm:text-3xl">
              Machine Learning
            </h1>

            <p className="mt-1 text-sm text-[#52658b]">{courseDescription}</p>

            <div className="mt-3 flex flex-wrap items-center gap-5 text-xs font-bold text-[#203b70]">
              <span className="flex items-center gap-2">
                <FaClock className="text-blue-600" />
                {machineLearningCourse.duration}
              </span>

              <span className="flex items-center gap-2">
                <FaPlayCircle className="text-blue-600" />
                {totalLessons} Lessons
              </span>

              <span className="flex items-center gap-2">
                <FaChartBar className="text-blue-600" />
                Level: {machineLearningCourse.level}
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
        All courses run from January 1, 2026 to March 1, 2027. Final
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
                  title="Machine Learning Video Lesson"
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
                  {activeLesson?.title || "Machine Learning - Video Lessons"}
                </h3>

                <p className="mt-1 text-xs text-[#52658b]">
                  {activeLesson
                    ? `Lesson duration: ${activeLesson.duration || "20 min"}`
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
                Python Based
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
                machineLearningCourse.resources || [
                  {
                    title: "Machine Learning Lecture Slides",
                    type: "PDF Resource",
                    url: "",
                  },
                  {
                    title: "Machine Learning Practice Exercises",
                    type: "PDF Resource",
                    url: "",
                  },
                  {
                    title: "Python Learning Materials",
                    type: "Documentation",
                    url: "https://docs.python.org/3/tutorial/",
                  },
                  {
                    title: "Machine Learning Crash Course",
                    type: "Course",
                    url: "https://developers.google.com/machine-learning/crash-course",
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
                                {lesson.duration || "20 min"}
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
              Ask our AI Assistant anything about Machine Learning, Python,
              algorithms, datasets, model training and deep learning.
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
