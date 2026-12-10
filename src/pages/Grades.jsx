import React, { useMemo, useState } from "react";
import {
  FaGraduationCap,
  FaBook,
  FaChartBar,
  FaClipboardList,
  FaChevronDown,
  FaArrowRight,
  FaArrowLeft,
  FaDownload,
  FaCalculator,
  FaAtom,
  FaLaptop,
  FaBookOpen,
  FaBrain,
  FaCheckCircle,
  FaChartLine,
  FaSearch,
} from "react-icons/fa";

import DashboardLayout from "../layouts/DashboardLayout";

// Subjects and Sample Grades
const subjects = [
  {
    name: "Mathematics",
    icon: FaCalculator,
    color: "blue",
    assignments: [
      { name: "Assignment 1", score: 9, total: 10 },
      { name: "Assignment 2", score: 9.5, total: 10 },
      { name: "Assignment 3", score: 8.5, total: 10 },
      { name: "Assignment 4", score: 9.5, total: 10 },
    ],
    quiz: { score: 18, total: 20 },
    final: { score: 38, total: 40 },
  },
  {
    name: "Physics",
    icon: FaAtom,
    color: "purple",
    assignments: [
      { name: "Assignment 1", score: 9, total: 10 },
      { name: "Assignment 2", score: 8.5, total: 10 },
      { name: "Assignment 3", score: 9.5, total: 10 },
      { name: "Assignment 4", score: 9, total: 10 },
    ],
    quiz: { score: 19, total: 20 },
    final: { score: 36, total: 40 },
  },
  {
    name: "Computer Science",
    icon: FaLaptop,
    color: "cyan",
    assignments: [
      { name: "Assignment 1", score: 10, total: 10 },
      { name: "Assignment 2", score: 9.5, total: 10 },
      { name: "Assignment 3", score: 9, total: 10 },
      { name: "Assignment 4", score: 10, total: 10 },
    ],
    quiz: { score: 20, total: 20 },
    final: { score: 40, total: 40 },
  },
  {
    name: "English Language",
    icon: FaBookOpen,
    color: "orange",
    assignments: [
      { name: "Assignment 1", score: 9, total: 10 },
      { name: "Assignment 2", score: 9, total: 10 },
      { name: "Assignment 3", score: 8.5, total: 10 },
      { name: "Assignment 4", score: 9.5, total: 10 },
    ],
    quiz: { score: 18, total: 20 },
    final: { score: 38, total: 40 },
  },
  {
    name: "Data Structures",
    icon: FaChartBar,
    color: "indigo",
    assignments: [
      { name: "Assignment 1", score: 9, total: 10 },
      { name: "Assignment 2", score: 8.5, total: 10 },
      { name: "Assignment 3", score: 9, total: 10 },
      { name: "Assignment 4", score: 9.5, total: 10 },
    ],
    quiz: { score: 17, total: 20 },
    final: { score: 38, total: 40 },
  },
  {
    name: "Machine Learning",
    icon: FaBrain,
    color: "pink",
    assignments: [
      { name: "Assignment 1", score: 9, total: 10 },
      { name: "Assignment 2", score: 9.5, total: 10 },
      { name: "Assignment 3", score: 9, total: 10 },
      { name: "Assignment 4", score: 8.5, total: 10 },
    ],
    quiz: { score: 18, total: 20 },
    final: { score: 38, total: 40 },
  },
];

// Calculate Subject Results
const getSubjectResult = (subject) => {
  const assignmentScore = subject.assignments.reduce(
    (sum, item) => sum + item.score,
    0,
  );

  const assignmentTotal = subject.assignments.reduce(
    (sum, item) => sum + item.total,
    0,
  );

  const assignmentPercent = (assignmentScore / assignmentTotal) * 100;
  const quizPercent = (subject.quiz.score / subject.quiz.total) * 100;
  const finalPercent = (subject.final.score / subject.final.total) * 100;

  const totalPercent =
    assignmentPercent * 0.4 + quizPercent * 0.2 + finalPercent * 0.4;

  let grade = "F";

  if (totalPercent >= 95) grade = "A+";
  else if (totalPercent >= 90) grade = "A";
  else if (totalPercent >= 85) grade = "A-";
  else if (totalPercent >= 80) grade = "B+";
  else if (totalPercent >= 75) grade = "B";
  else if (totalPercent >= 70) grade = "B-";
  else if (totalPercent >= 65) grade = "C+";
  else if (totalPercent >= 60) grade = "C";
  else if (totalPercent >= 50) grade = "D";

  return {
    assignmentScore,
    assignmentTotal,
    assignmentPercent,
    quizPercent,
    finalPercent,
    totalPercent,
    grade,
  };
};

const getStatus = (percentage) => {
  if (percentage >= 90) return "Excellent";
  if (percentage >= 80) return "Very Good";
  if (percentage >= 70) return "Good";
  if (percentage >= 60) return "Average";
  return "Needs Improvement";
};

const gradeColor = (grade) => {
  if (grade.startsWith("A")) return "bg-blue-50 text-blue-700";
  if (grade.startsWith("B")) return "bg-indigo-50 text-indigo-700";
  if (grade.startsWith("C")) return "bg-amber-50 text-amber-700";
  return "bg-red-50 text-red-700";
};

const colorStyles = {
  blue: "bg-blue-100 text-blue-600",
  purple: "bg-purple-100 text-purple-600",
  cyan: "bg-cyan-100 text-cyan-600",
  orange: "bg-orange-100 text-orange-600",
  indigo: "bg-indigo-100 text-indigo-600",
  pink: "bg-pink-100 text-pink-600",
};

// Grade Badge
const GradeBadge = ({ grade }) => (
  <span
    className={`inline-flex items-center justify-center min-w-[48px] px-3 py-1 rounded-full text-sm font-bold ${gradeColor(
      grade,
    )}`}
  >
    {grade}
  </span>
);

// Subject Icon
const SubjectIcon = ({ subject }) => {
  const Icon = subject.icon;

  return (
    <div
      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
        colorStyles[subject.color]
      }`}
    >
      <Icon className="text-lg" />
    </div>
  );
};

// GPA Overview
const GPAOverview = ({ average }) => {
  const gpa = (average / 25).toFixed(2);

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 md:p-7">
      <div className="flex flex-col md:flex-row items-center justify-around gap-7">
        <div
          className="w-[190px] h-[190px] rounded-full flex items-center justify-center"
          style={{
            background: `conic-gradient(#10c5c5 ${
              (average / 100) * 360
            }deg, #e5edfc 0deg)`,
          }}
        >
          <div className="w-[166px] h-[166px] bg-white rounded-full flex flex-col items-center justify-center">
            <span className="text-4xl font-extrabold text-[#10265c]">
              {gpa}
            </span>
            <span className="font-bold text-[#10265c]">GPA</span>
            <span className="text-xs text-slate-500 mt-1">Overall GPA</span>
          </div>
        </div>

        <div className="space-y-4 w-full md:w-auto">
          {[
            ["Excellent", "3.7 – 4.0", "bg-blue-500"],
            ["Good", "3.0 – 3.6", "bg-emerald-500"],
            ["Average", "2.0 – 2.9", "bg-amber-400"],
            ["Poor", "0.0 – 1.9", "bg-violet-500"],
          ].map(([label, range, color]) => (
            <div key={label} className="flex items-center gap-3">
              <span className={`w-3 h-3 rounded-full ${color}`} />
              <span className="text-[#142d62] w-24 text-sm">{label}</span>
              <span className="text-[#142d62] text-sm font-medium">
                {range}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 pt-5 border-t border-slate-100">
        <div className="flex items-end justify-between h-[120px] gap-3">
          {[3.3, 3.2, 3.7, 3.2, 3.5, 3.2].map((value, index) => (
            <div
              key={index}
              className="flex-1 flex flex-col items-center justify-end h-full gap-2"
            >
              <div className="w-full max-w-[34px] flex-1 flex items-end">
                <div
                  className="w-full bg-blue-500 rounded-t-md"
                  style={{ height: `${(value / 4) * 100}%` }}
                />
              </div>

              <span className="text-xs text-slate-600">
                {["Jan", "Feb", "Mar", "Apr", "May", "Jun"][index]}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-between text-xs text-slate-400 mt-2">
          <span>0.0</span>
          <span>1.0</span>
          <span>2.0</span>
          <span>3.0</span>
          <span>4.0</span>
        </div>
      </div>
    </div>
  );
};

// Grades Overview
const GradesOverview = ({ onViewDetails }) => (
  <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-xl font-bold text-[#10265c] flex items-center gap-3">
        <FaChartLine className="text-blue-600" />
        Grades Overview
      </h2>

      <button
        onClick={onViewDetails}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold text-sm"
      >
        View Details <FaArrowRight />
      </button>
    </div>

    <div className="divide-y divide-slate-100">
      {subjects.map((subject) => {
        const result = getSubjectResult(subject);

        return (
          <div key={subject.name} className="flex items-center gap-3 py-2.5">
            <SubjectIcon subject={subject} />

            <span className="flex-1 text-sm md:text-base text-[#142d62] font-medium">
              {subject.name}
            </span>

            <span className="font-bold text-[#10265c]">
              {result.totalPercent.toFixed(1)}
            </span>

            <GradeBadge grade={result.grade} />
          </div>
        );
      })}
    </div>
  </div>
);

// Grade Table
const GradeTable = () => (
  <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <h2 className="text-xl font-bold text-[#10265c] flex items-center gap-3">
        <FaChartBar className="text-blue-600" />
        Grade Details
      </h2>

      <button
        onClick={() => window.print()}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 font-semibold text-sm hover:bg-blue-100"
      >
        <FaDownload /> Download Report
      </button>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-sm text-left">
        <thead>
          <tr className="bg-[#edf3ff] text-[#284879]">
            <th className="p-3 rounded-l-xl">Course</th>
            <th className="p-3">Total Points</th>
            <th className="p-3">Obtained</th>
            <th className="p-3">Percentage</th>
            <th className="p-3">Grade</th>
            <th className="p-3 rounded-r-xl">Status</th>
          </tr>
        </thead>

        <tbody>
          {subjects.map((subject) => {
            const result = getSubjectResult(subject);

            return (
              <tr
                key={subject.name}
                className="border-b border-slate-100 last:border-0 hover:bg-blue-50/40"
              >
                <td className="p-3">
                  <div className="flex items-center gap-3 font-medium text-[#142d62]">
                    <SubjectIcon subject={subject} />
                    {subject.name}
                  </div>
                </td>

                <td className="p-3 text-[#142d62]">100</td>

                <td className="p-3 text-[#142d62]">
                  {result.totalPercent.toFixed(1)}
                </td>

                <td className="p-3 text-[#142d62]">
                  {result.totalPercent.toFixed(1)}%
                </td>

                <td className="p-3">
                  <GradeBadge grade={result.grade} />
                </td>

                <td className="p-3">
                  <span className="flex items-center gap-2 text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {getStatus(result.totalPercent)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

// Summary Card
const SummaryCard = ({ label, value, subtitle, icon: Icon }) => (
  <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-slate-500">{label}</p>

        <h3 className="text-2xl font-extrabold text-[#10265c] mt-2">{value}</h3>

        <p className="text-xs text-emerald-600 mt-1">{subtitle}</p>
      </div>

      <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
        <Icon />
      </div>
    </div>
  </div>
);

// Subject Detail
const SubjectDetail = ({ subject }) => {
  const result = getSubjectResult(subject);

  return (
    <div className="bg-white rounded-2xl border border-blue-100 shadow-sm p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <SubjectIcon subject={subject} />

          <div>
            <h3 className="text-lg font-bold text-[#10265c]">{subject.name}</h3>

            <p className="text-xs text-slate-500">Semester Grade Report</p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-extrabold text-[#10265c]">
            {result.totalPercent.toFixed(1)}%
          </p>

          <GradeBadge grade={result.grade} />
        </div>
      </div>

      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-blue-500 rounded-full"
          style={{ width: `${result.totalPercent}%` }}
        />
      </div>

      {/* Grade Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <div className="rounded-xl bg-blue-50 p-4">
          <p className="text-xs text-blue-700 font-medium">Assignments · 40%</p>

          <p className="text-xl font-bold text-[#10265c] mt-2">
            {result.assignmentScore}/{result.assignmentTotal}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            {result.assignmentPercent.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-xl bg-purple-50 p-4">
          <p className="text-xs text-purple-700 font-medium">Quiz · 20%</p>

          <p className="text-xl font-bold text-[#10265c] mt-2">
            {subject.quiz.score}/{subject.quiz.total}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            {result.quizPercent.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-xs text-emerald-700 font-medium">
            Final Exam · 40%
          </p>

          <p className="text-xl font-bold text-[#10265c] mt-2">
            {subject.final.score}/{subject.final.total}
          </p>

          <p className="text-xs text-slate-500 mt-1">
            {result.finalPercent.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Assignment Details */}
      <h4 className="font-bold text-[#10265c] mb-3">Assignment Details</h4>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[450px] text-sm">
          <thead>
            <tr className="bg-[#f1f5ff] text-[#284879]">
              <th className="text-left p-3 rounded-l-lg">Assignment</th>
              <th className="text-center p-3">Total Points</th>
              <th className="text-center p-3">Obtained</th>
              <th className="text-center p-3 rounded-r-lg">Status</th>
            </tr>
          </thead>

          <tbody>
            {subject.assignments.map((assignment) => {
              const percentage = (assignment.score / assignment.total) * 100;

              return (
                <tr key={assignment.name} className="border-b border-slate-100">
                  <td className="p-3 text-[#142d62]">{assignment.name}</td>

                  <td className="p-3 text-center text-[#142d62]">
                    {assignment.total}
                  </td>

                  <td className="p-3 text-center font-semibold text-[#142d62]">
                    {assignment.score}
                  </td>

                  <td className="p-3 text-center">
                    <span className="text-emerald-600 text-xs font-medium">
                      <FaCheckCircle className="inline mr-1" />
                      {percentage.toFixed(0)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Quiz, Final and Overall Status */}
      <div className="mt-5 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[150px] border border-slate-100 rounded-xl p-3">
          <p className="text-xs text-slate-500">Quiz Result</p>

          <p className="font-bold text-[#10265c] mt-1">
            {subject.quiz.score}/{subject.quiz.total}
          </p>
        </div>

        <div className="flex-1 min-w-[150px] border border-slate-100 rounded-xl p-3">
          <p className="text-xs text-slate-500">Final Exam Result</p>

          <p className="font-bold text-[#10265c] mt-1">
            {subject.final.score}/{subject.final.total}
          </p>
        </div>

        <div className="flex-1 min-w-[150px] border border-slate-100 rounded-xl p-3">
          <p className="text-xs text-slate-500">Overall Status</p>

          <p className="font-bold text-emerald-600 mt-1">
            {getStatus(result.totalPercent)}
          </p>
        </div>
      </div>
    </div>
  );
};

// Main Grades Page
export default function Grades() {
  const [showDetails, setShowDetails] = useState(false);
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("This Semester");

  const average = useMemo(() => {
    return (
      subjects.reduce(
        (sum, subject) => sum + getSubjectResult(subject).totalPercent,
        0,
      ) / subjects.length
    );
  }, []);

  const filteredSubjects = subjects.filter((subject) =>
    subject.name.toLowerCase().includes(search.toLowerCase()),
  );

  const totalAssignments = subjects.reduce(
    (sum, subject) => sum + subject.assignments.length,
    0,
  );

  const handleDownload = () => {
    window.print();
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen w-full min-w-0 bg-[#fff]">
        <main className="p-4 md:p-7 max-w-[1600px] mx-auto">
          {!showDetails ? (
            <>
              {/* Page Heading */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-[#10265c]">
                    Grades
                  </h1>

                  <p className="text-[#284879] mt-1">
                    Check your academic performance and track your progress.
                  </p>
                </div>

                <div className="relative">
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="appearance-none bg-white border border-blue-100 rounded-xl py-3 pl-4 pr-10 text-sm font-semibold text-[#10265c] outline-none"
                  >
                    <option>This Semester</option>
                    <option>Previous Semester</option>
                    <option>All Semesters</option>
                  </select>

                  <FaChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-700 text-xs pointer-events-none" />
                </div>
              </div>

              {/* GPA and Grades Overview */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5">
                <GPAOverview average={average} />

                <GradesOverview onViewDetails={() => setShowDetails(true)} />
              </div>

              {/* Grade Table */}
              <div className="mb-5">
                <GradeTable />
              </div>
            </>
          ) : (
            <>
              {/* Details Page Heading */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="flex items-center gap-2 text-blue-600 font-semibold text-sm mb-3 hover:text-blue-800"
                  >
                    <FaArrowLeft /> Back to Grades
                  </button>

                  <h1 className="text-3xl font-extrabold text-[#10265c]">
                    All Grades Details
                  </h1>

                  <p className="text-[#284879] mt-1">
                    Complete academic results for all six subjects.
                  </p>
                </div>

                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 shadow-md shadow-blue-200"
                >
                  <FaDownload /> Download Report
                </button>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <SummaryCard
                  label="Overall GPA"
                  value={(average / 25).toFixed(2)}
                  subtitle="Current semester"
                  icon={FaGraduationCap}
                />

                <SummaryCard
                  label="Average Score"
                  value={`${average.toFixed(1)}%`}
                  subtitle="Across all subjects"
                  icon={FaChartLine}
                />

                <SummaryCard
                  label="Total Subjects"
                  value={subjects.length}
                  subtitle="Enrolled subjects"
                  icon={FaBook}
                />

                <SummaryCard
                  label="Assignments"
                  value={totalAssignments}
                  subtitle="Sample graded assignments"
                  icon={FaClipboardList}
                />
              </div>

              {/* Subject Performance */}
              <div className="bg-white border border-blue-100 rounded-2xl p-4 md:p-5 shadow-sm mb-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-[#10265c]">
                      Subject Performance
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      Assignments, quizzes and final examination results.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search subject..."
                      className="w-full border border-blue-100 bg-[#f7f9ff] rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {filteredSubjects.map((subject) => (
                    <SubjectDetail key={subject.name} subject={subject} />
                  ))}

                  {filteredSubjects.length === 0 && (
                    <div className="text-center py-10 text-slate-500">
                      No subjects found.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          <footer className="text-center text-xs text-slate-400 py-5">
            2025 EduSphere: All rights reserved.
          </footer>
        </main>
      </div>
    </DashboardLayout>
  );
}
