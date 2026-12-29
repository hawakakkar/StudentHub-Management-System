import React, { useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";

import {
  FileQuestion,
  CheckSquare,
  Target,
  Clock,
  WandSparkles,
  Eye,
  Download,
  Copy,
  BookOpen,
  CircleHelp,
  BarChart3,
  Hash,
  Settings,
  ChevronDown,
  Plus,
  Minus,
  RotateCcw,
  ArrowRight,
  FileText,
  GraduationCap,
  Trophy,
  Zap,
  RefreshCw,
  Check,
  Circle,
  CalendarDays,
} from "lucide-react";

const C = {
  primary: "#5f839b",
  secondary: "#2d526f",
  light: "#c4d8e7",
  dark: "#263F52",
  accent: "#A68868",
  white: "#ffffff",
};

const stats = [
  {
    title: "Total Generated Sets",
    value: "2,458",
    change: "18%",
    icon: CircleHelp,
    color: C.primary,
    points:
      "0,27 15,25 30,28 45,19 60,22 75,14 90,19 105,10 120,14 135,3 150,9 165,0",
  },
  {
    title: "This Month",
    value: "892",
    change: "22%",
    icon: CheckSquare,
    color: C.accent,
    points:
      "0,29 15,26 30,28 45,20 60,24 75,14 90,19 105,12 120,17 135,5 150,10 165,15",
  },
  {
    title: "Accuracy Rate",
    value: "96.4%",
    change: "1.2%",
    icon: Target,
    color: C.primary,
    points:
      "0,28 15,23 30,26 45,18 60,22 75,12 90,17 105,8 120,13 135,2 150,8 165,0",
  },
  {
    title: "Avg. Generation Time",
    value: "12.8s",
    change: "15%",
    icon: Clock,
    color: C.accent,
    down: true,
    points:
      "0,29 15,26 30,23 45,26 60,18 75,21 90,14 105,18 120,9 135,12 150,4 165,0",
  },
];

const initialQuestions = [
  {
    question: "What is the value of x² + 2x + 1 if x = 2?",
    options: ["A) 1", "B) 3", "C) 5", "D) 9"],
    answer: 3,
  },
  {
    question: "Which of the following is a correct solution for 2x + 4 = 12?",
    options: ["A) x = 2", "B) x = 4", "C) x = 6", "D) x = 8"],
    answer: 1,
  },
  {
    question: "What is the square root of 144?",
    options: ["A) 10", "B) 11", "C) 12", "D) 14"],
    answer: 2,
  },
  {
    question: "Which expression represents the area of a rectangle?",
    options: [
      "A) Length + Width",
      "B) Length × Width",
      "C) 2 × Length",
      "D) Length ÷ Width",
    ],
    answer: 1,
  },
  {
    question: "What is the value of 5²?",
    options: ["A) 10", "B) 15", "C) 20", "D) 25"],
    answer: 3,
  },
];

const recentGenerations = [
  { title: "Mathematics 101 - 20 Questions", time: "2 hours ago" },
  { title: "Physics - 15 Questions", time: "3 hours ago" },
  { title: "Computer Science - 25 Questions", time: "1 day ago" },
  { title: "English - 20 Questions", time: "2 days ago" },
];

const templates = [
  {
    title: "Midterm Exam",
    subtitle: "(50 Questions)",
    icon: GraduationCap,
  },
  {
    title: "Final Exam",
    subtitle: "(100 Questions)",
    icon: Trophy,
  },
  {
    title: "Quiz",
    subtitle: "(10 Questions)",
    icon: Zap,
  },
  {
    title: "Practice Test",
    subtitle: "(30 Questions)",
    icon: FileText,
  },
];

// STAT CARD

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm px-4 py-4 h-[136px] min-w-0 overflow-hidden">
      <div className="flex items-center gap-3">
        <div
          className="w-[58px] h-[58px] rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${item.color}20` }}
        >
          <Icon size={30} color={item.color} strokeWidth={2.5} />
        </div>

        <div className="min-w-0">
          <p className="text-[13px] text-[#263F52] font-medium whitespace-nowrap">
            {item.title}
          </p>

          <div className="flex items-center gap-2 mt-1">
            <span className="text-[27px] font-extrabold text-[#263F52] leading-none">
              {item.value}
            </span>

            <span className="text-xs font-bold text-[#5f839b] whitespace-nowrap">
              {item.down ? "↓" : "↑"} {item.change}
            </span>
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 165 34"
        className="w-full h-[34px] mt-2"
        preserveAspectRatio="none"
      >
        <polyline
          points={item.points}
          fill="none"
          stroke={item.color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// SECTION TITLE

function SectionTitle({ icon: Icon, children, right }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="flex items-center gap-3 min-w-0">
        <Icon size={24} className="text-[#2d526f] shrink-0" strokeWidth={2.5} />
        <h2 className="text-[18px] font-bold text-[#263F52] truncate">
          {children}
        </h2>
      </div>

      {right}
    </div>
  );
}

// GENERATE FORM

function GenerateForm({ onGenerate, onReset }) {
  const [course, setCourse] = useState("Mathematics 101");
  const [type, setType] = useState("Multiple Choice");
  const [count, setCount] = useState(20);
  const [difficulty, setDifficulty] = useState("Mixed (Easy to Hard)");
  const [topic, setTopic] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [answerKey, setAnswerKey] = useState(true);
  const [explanations, setExplanations] = useState(false);
  const [randomize, setRandomize] = useState(true);

  const reset = () => {
    setCourse("Mathematics 101");
    setType("Multiple Choice");
    setCount(20);
    setDifficulty("Mixed (Easy to Hard)");
    setTopic("");
    setAdvanced(false);
    setAnswerKey(true);
    setExplanations(false);
    setRandomize(true);
    onReset();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 h-full">
      <SectionTitle icon={WandSparkles}>Generate Exam Questions</SectionTitle>

      <div className="space-y-[10px]">
        {/* COURSE */}

        <div className="grid grid-cols-[138px_1fr] items-center gap-3">
          <label className="text-sm font-semibold text-[#263F52]">Course</label>

          <div className="relative">
            <BookOpen
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
            />

            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full h-[36px] appearance-none pl-10 pr-8 rounded-xl border border-[#c4d8e7] bg-white text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
            >
              <option>Mathematics 101</option>
              <option>Physics</option>
              <option>Computer Science</option>
              <option>English</option>
              <option>Data Science</option>
            </select>

            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
            />
          </div>
        </div>

        {/* QUESTION TYPE */}

        {/* QUESTION TYPE */}

        <div className="grid grid-cols-[138px_minmax(0,1fr)] items-center gap-3">
          <label className="text-sm font-semibold text-[#263F52]">
            Question Type
          </label>

          <div className="grid grid-cols-4 gap-1 min-w-0 w-full">
            {["Multiple Choice", "True/False", "Short Answer", "Essay"].map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setType(item)}
                  className={`w-full min-w-0 h-[34px] px-0.5 rounded-lg border text-[10px] font-medium leading-tight text-center transition ${
                    type === item
                      ? "bg-[#c4d8e7]/60 border-[#5f839b] text-[#2d526f]"
                      : "bg-white border-[#c4d8e7] text-[#263F52] hover:bg-[#c4d8e7]/30"
                  }`}
                >
                  <span className="block w-full truncate">{item}</span>
                </button>
              ),
            )}
          </div>
        </div>
        {/* NUMBER */}

        <div className="grid grid-cols-[138px_1fr] items-center gap-3">
          <label className="text-sm font-semibold text-[#263F52]">
            Number of Questions
          </label>

          <div className="flex items-center h-[36px]">
            <button
              onClick={() => setCount((v) => Math.max(1, v - 5))}
              className="h-full w-10 rounded-l-lg border border-[#c4d8e7] bg-[#c4d8e7]/30 text-[#2d526f] flex items-center justify-center"
            >
              <Minus size={18} />
            </button>

            <input
              type="number"
              min="1"
              max="200"
              value={count}
              onChange={(e) =>
                setCount(
                  Math.min(200, Math.max(1, Number(e.target.value) || 1)),
                )
              }
              className="w-24 h-full text-center border-y border-[#c4d8e7] text-sm font-bold text-[#263F52] outline-none"
            />

            <button
              onClick={() => setCount((v) => Math.min(200, v + 5))}
              className="h-full w-10 rounded-r-lg border border-[#c4d8e7] bg-[#c4d8e7]/30 text-[#2d526f] flex items-center justify-center"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

        {/* DIFFICULTY */}

        <div className="grid grid-cols-[138px_1fr] items-center gap-3">
          <label className="text-sm font-semibold text-[#263F52]">
            Difficulty Level
          </label>

          <div className="relative">
            <BarChart3
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
            />

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full h-[36px] appearance-none pl-10 pr-8 rounded-xl border border-[#c4d8e7] bg-white text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
            >
              <option>Mixed (Easy to Hard)</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>

            <ChevronDown
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
            />
          </div>
        </div>

        {/* TOPIC */}

        <div className="grid grid-cols-[138px_1fr] items-center gap-3">
          <label className="text-sm font-semibold text-[#263F52]">
            Topic (Optional)
          </label>

          <div className="relative">
            <Hash
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
            />

            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Linear Equations..."
              className="w-full h-[36px] pl-10 pr-3 rounded-xl border border-[#c4d8e7] text-sm text-[#263F52] outline-none focus:border-[#5f839b] placeholder:text-[#5f839b]"
            />
          </div>
        </div>

        {/* ADVANCED */}

        <div className="border border-[#c4d8e7] rounded-xl overflow-hidden">
          <button
            onClick={() => setAdvanced(!advanced)}
            className="w-full h-[36px] flex items-center justify-between px-3 bg-[#c4d8e7]/20 hover:bg-[#c4d8e7]/40"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-[#263F52]">
              <Settings size={18} className="text-[#2d526f]" />
              Advanced Options
            </span>

            <ChevronDown
              size={17}
              className={`text-[#2d526f] transition ${
                advanced ? "rotate-180" : ""
              }`}
            />
          </button>

          {advanced && (
            <div className="p-3 space-y-3 border-t border-[#c4d8e7]">
              {[
                ["Include Answer Key", answerKey, setAnswerKey],
                ["Include Explanations", explanations, setExplanations],
                ["Randomize Questions", randomize, setRandomize],
              ].map(([label, checked, setter]) => (
                <label
                  key={label}
                  className="flex items-center gap-2 text-sm text-[#263F52] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setter(e.target.checked)}
                    className="accent-[#2d526f]"
                  />
                  {label}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* ACTIONS */}

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={() =>
              onGenerate({
                course,
                type,
                count,
                difficulty,
                topic,
                answerKey,
                explanations,
                randomize,
              })
            }
            className="flex-1 h-[43px] rounded-xl bg-[#2d526f] hover:bg-[#263F52] text-white flex items-center justify-center gap-2 text-sm font-bold transition"
          >
            <WandSparkles size={19} />
            Generate Questions
            <ArrowRight size={18} />
          </button>

          <button
            onClick={reset}
            className="h-[43px] px-5 rounded-xl border border-[#c4d8e7] bg-[#c4d8e7]/20 hover:bg-[#c4d8e7]/50 text-[#2d526f] flex items-center gap-2 text-sm font-semibold transition"
          >
            <RotateCcw size={17} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

// QUESTION PREVIEW

function QuestionsPreview({ questions, course, count, onDownload }) {
  const [selected, setSelected] = useState({});

  const copyAll = () => {
    const text = questions
      .map((q, i) => `${i + 1}. ${q.question}\n${q.options.join("\n")}`)
      .join("\n\n");

    navigator.clipboard?.writeText(text);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 h-full min-w-0">
      <div className="flex items-center justify-between gap-2 mb-3">
        <SectionTitle icon={Eye}>Questions Preview</SectionTitle>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={onDownload}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#c4d8e7]/30 hover:bg-[#c4d8e7]/60 text-[#2d526f] text-xs font-bold border border-[#c4d8e7]"
          >
            <Download size={16} />
            Download PDF
          </button>

          <button
            onClick={copyAll}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#c4d8e7]/30 hover:bg-[#c4d8e7]/60 text-[#2d526f] text-xs font-bold border border-[#c4d8e7]"
          >
            <Copy size={16} />
            Copy All
          </button>
        </div>
      </div>

      <div className="bg-[#c4d8e7]/55 rounded-lg px-4 py-3 mb-2 text-sm font-semibold text-[#263F52]">
        {course} <span className="mx-1">•</span>
        {count} Questions <span className="mx-1">•</span>
        Mixed Difficulty
      </div>

      <div className="h-[260px] lg:h-[260px] overflow-y-auto pr-2 custom-scrollbar">
        {questions.map((q, index) => (
          <div
            key={index}
            className="py-3 border-b border-[#c4d8e7]/60 last:border-0"
          >
            <div className="flex items-start gap-2">
              <span className="text-sm font-bold text-[#263F52]">
                {index + 1}.
              </span>

              <p className="text-[15px] font-medium text-[#263F52] leading-relaxed">
                {q.question}
              </p>
            </div>

            <div className="ml-7 mt-2 space-y-1">
              {q.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() =>
                    setSelected((prev) => ({
                      ...prev,
                      [index]: i,
                    }))
                  }
                  className="flex items-center gap-2 text-sm text-[#263F52] hover:text-[#5f839b] transition"
                >
                  {selected[index] === i ? (
                    <CheckSquare size={17} className="text-[#2d526f]" />
                  ) : (
                    <Circle size={17} className="text-[#5f839b]" />
                  )}
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// RECENT GENERATIONS

function RecentGenerations() {
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 h-full">
      <SectionTitle
        icon={Clock}
        right={
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-1 text-sm font-semibold text-[#2d526f] whitespace-nowrap"
          >
            {showAll ? "Show Less" : "View All"}
            <ArrowRight size={16} />
          </button>
        }
      >
        Recent Generations
      </SectionTitle>

      <div className="space-y-1">
        {(showAll
          ? [
              ...recentGenerations,
              { title: "Chemistry - 30 Questions", time: "3 days ago" },
              { title: "Biology - 20 Questions", time: "4 days ago" },
            ]
          : recentGenerations
        ).map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-2 py-[7px] border-b border-[#c4d8e7]/50 last:border-0 min-w-0"
          >
            <div className="w-7 h-7 rounded-lg bg-[#c4d8e7]/50 flex items-center justify-center shrink-0">
              <FileText size={17} className="text-[#2d526f]" />
            </div>

            <p className="flex-1 min-w-0 truncate text-xs sm:text-sm font-medium text-[#263F52]">
              {item.title}
            </p>

            <span className="text-[11px] text-[#5f839b] whitespace-nowrap">
              {item.time}
            </span>

            <button className="px-2.5 py-1 rounded-lg bg-[#c4d8e7]/40 text-[#2d526f] text-xs font-bold hover:bg-[#c4d8e7]/70">
              Download
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// QUESTION ANALYTICS

function QuestionAnalytics() {
  const [period, setPeriod] = useState("This Month");

  const data = [
    { label: "MCQ", value: "62%", color: C.secondary },
    { label: "True/False", value: "18%", color: C.primary },
    { label: "Short Answer", value: "12%", color: C.accent },
    { label: "Essay", value: "8%", color: C.light },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 h-full">
      <div className="flex items-center justify-between gap-2 mb-2">
        <SectionTitle icon={BarChart3}>Question Analytics</SectionTitle>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-[#c4d8e7] px-3 py-2 text-xs text-[#263F52] outline-none bg-white"
        >
          <option>This Month</option>
          <option>Last Month</option>
          <option>This Year</option>
        </select>
      </div>

      <div className="flex items-center justify-center gap-4 pt-2">
        <div className="relative w-[145px] h-[145px] shrink-0">
          <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="57"
              fill="none"
              stroke={C.light}
              strokeWidth="18"
              strokeDasharray="29 329"
              strokeDashoffset="0"
            />
            <circle
              cx="80"
              cy="80"
              r="57"
              fill="none"
              stroke={C.accent}
              strokeWidth="18"
              strokeDasharray="43 329"
              strokeDashoffset="-31"
            />
            <circle
              cx="80"
              cy="80"
              r="57"
              fill="none"
              stroke={C.primary}
              strokeWidth="18"
              strokeDasharray="59 329"
              strokeDashoffset="-77"
            />
            <circle
              cx="80"
              cy="80"
              r="57"
              fill="none"
              stroke={C.secondary}
              strokeWidth="18"
              strokeDasharray="204 329"
              strokeDashoffset="-139"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <strong className="text-[24px] text-[#263F52]">2,458</strong>
            <span className="text-sm font-semibold text-[#2d526f]">Total</span>
          </div>
        </div>

        <div className="space-y-3 flex-1 min-w-0">
          {data.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 text-xs sm:text-sm text-[#263F52]">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>

              <strong className="text-sm text-[#263F52]">{item.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// QUICK TEMPLATES

function QuickTemplates({ onSelect }) {
  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 h-full">
      <SectionTitle icon={Zap}>Quick Templates</SectionTitle>

      <div className="grid grid-cols-2 gap-2.5">
        {templates.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              onClick={() => onSelect(item)}
              className="flex items-center gap-3 min-h-[66px] p-3 rounded-xl bg-[#c4d8e7]/30 border border-[#c4d8e7] hover:bg-[#c4d8e7]/60 transition text-left"
            >
              <Icon size={29} className="text-[#2d526f] shrink-0" />

              <span className="min-w-0">
                <strong className="block text-xs sm:text-sm text-[#263F52] whitespace-nowrap">
                  {item.title}
                </strong>
                <span className="block text-xs text-[#5f839b] mt-1">
                  {item.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// MAIN PAGE

export default function ExamQuestionsGenerator() {
  const [questions, setQuestions] = useState(initialQuestions);
  const [course, setCourse] = useState("Mathematics 101");
  const [count, setCount] = useState(20);

  const handleGenerate = (config) => {
    setCourse(config.course);
    setCount(config.count);

    // Frontend preview only.
    // Connect your AI API here later.
    setQuestions(initialQuestions);
  };

  const handleReset = () => {
    setQuestions(initialQuestions);
    setCourse("Mathematics 101");
    setCount(20);
  };

  const handleTemplate = (template) => {
    const templateCounts = {
      "Midterm Exam": 50,
      "Final Exam": 100,
      Quiz: 10,
      "Practice Test": 30,
    };

    setCount(templateCounts[template.title]);
  };

  const handleDownload = () => {
    const text = questions
      .map((q, i) => `${i + 1}. ${q.question}\n${q.options.join("\n")}`)
      .join("\n\n");

    const blob = new Blob([text], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "exam-questions.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <div className="min-h-screen  p-3 sm:p-4 lg:p-5">
        <div className="max-w-[1650px] mx-auto space-y-4">
          {/* PAGE HEADER */}

          <div className="flex items-center justify-between gap-4 min-h-[105px]">
            <div className="flex items-center gap-5 min-w-0">
              <div className="hidden sm:flex w-[112px] h-[112px] rounded-full bg-[#c4d8e7]/60 border-[7px] border-white shadow-sm items-center justify-center shrink-0">
                <FileQuestion
                  size={62}
                  className="text-[#2d526f]"
                  strokeWidth={1.8}
                />
              </div>

              <div className="min-w-0">
                <p className="text-[16px] font-semibold text-[#5f839b] mb-1">
                  AI Intelligence Center
                </p>

                <h1 className="text-2xl sm:text-[36px] font-extrabold text-[#263F52] leading-tight">
                  Exam Questions Generator
                </h1>

                <p className="text-sm sm:text-[18px] text-[#2d526f] mt-2">
                  Generate high-quality exam questions using AI
                </p>
              </div>
            </div>

            <div className="relative shrink-0 hidden sm:block">
              <CalendarDays
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2d526f]"
              />

              <select className="appearance-none bg-white border border-[#c4d8e7] rounded-xl pl-10 pr-9 py-3 text-sm font-semibold text-[#263F52] outline-none shadow-sm">
                <option>Last 6 Months</option>
                <option>Last Year</option>
                <option>All Time</option>
              </select>

              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
              />
            </div>
          </div>

          {/* STATISTICS - ALL FOUR IN ONE ROW */}

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {stats.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>

          {/* GENERATOR + PREVIEW */}

          <div className="grid grid-cols-1 xl:grid-cols-[40%_60%] gap-4">
            <div className="min-w-0">
              <GenerateForm onGenerate={handleGenerate} onReset={handleReset} />
            </div>

            <div className="min-w-0">
              <QuestionsPreview
                questions={questions}
                course={course}
                count={count}
                onDownload={handleDownload}
              />
            </div>
          </div>

          {/* BOTTOM THREE SECTIONS */}

          <div className="grid grid-cols-1 xl:grid-cols-[32%_32%_36%] gap-4">
            <div className="min-w-0">
              <RecentGenerations />
            </div>

            <div className="min-w-0">
              <QuestionAnalytics />
            </div>

            <div className="min-w-0">
              <QuickTemplates onSelect={handleTemplate} />
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex items-center justify-between py-2 text-xs text-[#5f839b]">
            <span>EduSphere · Exam Questions Generator</span>
            <span>AI-Powered Exam Management</span>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
