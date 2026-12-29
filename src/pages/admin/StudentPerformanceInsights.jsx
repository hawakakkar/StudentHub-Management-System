import React, { useEffect, useMemo, useState } from "react";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  COURSE_USERS_KEY,
  DEFAULT_COURSE_USERS,
  getStoredList,
} from "../../components/admin/courses/courseUsersData";
import AdminLayout from "../../layouts/AdminLayout";
import {
  GraduationCap,
  Star,
  CheckCircle2,
  Clock3,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Lightbulb,
  Trophy,
  Target,
  PlayCircle,
  FileText,
  BookOpen,
  Users,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  PieChart,
  Sparkles,
  Activity,
  Brain,
  RefreshCw,
  Eye,
  X,
  AlertCircle,
} from "lucide-react";

// ==========================================
// EDU SPHERE COLOR PALETTE
// ==========================================

const COLORS = {
  primary: "#5f839b",
  secondary: "#2d526f",
  light: "#c4d8e7",
  dark: "#263F52",
  accent: "#A68868",
};

// ==========================================
// MOCK DATA
// ==========================================

const statistics = [];

const courses = [];

const learningPatterns = [];

const recommendations = [];

// ==========================================
// REUSABLE COMPONENTS
// ==========================================

function SectionTitle({ icon: Icon, title, action }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-5">
      <div className="flex items-center gap-3 min-w-0">
        <Icon size={23} className="text-[#2d526f] shrink-0" />
        <h2 className="text-lg md:text-xl font-bold text-[#263F52] truncate">
          {title}
        </h2>
      </div>

      {action && (
        <button className="flex items-center gap-2 text-sm font-semibold text-[#2d526f] hover:text-[#A68868] transition shrink-0">
          {action}
          <ArrowRight size={17} />
        </button>
      )}
    </div>
  );
}

function Sparkline({ points, color }) {
  return (
    <svg
      viewBox="0 0 135 40"
      className="w-full h-11"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient
          id={`gradient-${color.replace("#", "")}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor={color} stopOpacity="0.23" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon
        points={`0,40 ${points} 135,40`}
        fill={`url(#gradient-${color.replace("#", "")})`}
      />
    </svg>
  );
}

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7]/60 shadow-sm hover:shadow-md transition-all duration-300 p-4 md:p-5 min-w-0">
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: item.bg }}
        >
          <Icon size={29} style={{ color: item.color }} strokeWidth={2.5} />
        </div>

        <div className="min-w-0">
          <p className="text-sm text-[#2d526f] font-medium truncate">
            {item.title}
          </p>

          <div className="flex items-center gap-2 flex-wrap mt-1">
            <span className="text-2xl font-extrabold text-[#263F52]">
              {item.value}
            </span>

            <span className="flex items-center text-xs font-bold text-emerald-600">
              <TrendingUp size={14} className="mr-0.5" />
              {item.change}
            </span>
          </div>
        </div>
      </div>

      <Sparkline points={item.points} color={item.color} />
    </div>
  );
}

// ==========================================
// PERFORMANCE LINE CHART
// ==========================================

function PerformanceChart({ period, results }) {
  const valid = results.filter(
    (item) => Number(item.total) > 0 && Number.isFinite(Number(item.score)),
  );
  if (!valid.length) {
    return (
      <div className="flex min-h-[220px] items-center justify-center text-sm text-[#7891a3]">
        No exam results available for the selected period.
      </div>
    );
  }
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return {
      label: date.toLocaleDateString("en-US", { month: "short" }),
      year: date.getFullYear(),
      month: date.getMonth(),
    };
  });
  const averages = months.map((month) => {
    const rows = valid.filter((item) => {
      const date = new Date(`${item.date}T00:00:00`);
      return (
        !Number.isNaN(date.getTime()) &&
        date.getFullYear() === month.year &&
        date.getMonth() === month.month
      );
    });
    return rows.length
      ? rows.reduce(
          (sum, item) => sum + (Number(item.score) / Number(item.total)) * 100,
          0,
        ) / rows.length
      : null;
  });
  const plotted = averages.map((value) => value ?? 0);
  const getPoints = (data) =>
    data
      .map((value, index) => `${50 + index * 134},${190 - value * 1.8}`)
      .join(" ");
  const lineColors = [COLORS.primary];
  return (
    <div className="w-full">
      <div className="mb-2 flex justify-end text-xs text-[#2d526f]">
        Average score from saved Grade Results
      </div>
      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 750 235"
          className="h-auto w-full"
          preserveAspectRatio="none"
        >
          {[0, 25, 50, 75, 100].map((value) => {
            const y = 190 - value * 1.8;
            return (
              <g key={value}>
                <line
                  x1="42"
                  y1={y}
                  x2="730"
                  y2={y}
                  stroke="#dce6ed"
                  strokeWidth="1"
                />
                <text
                  x="35"
                  y={y + 4}
                  textAnchor="end"
                  fill="#2d526f"
                  fontSize="14"
                >
                  {value}%
                </text>
              </g>
            );
          })}
          {months.map((month, index) => (
            <text
              key={`${month.year}-${month.month}`}
              x={50 + index * 134}
              y="218"
              textAnchor="middle"
              fill="#263F52"
              fontSize="14"
            >
              {month.label}
            </text>
          ))}
          <polyline
            points={getPoints(plotted)}
            fill="none"
            stroke={lineColors[0]}
            strokeWidth="2.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {plotted.map((value, index) =>
            value > 0 ? (
              <circle
                key={index}
                cx={50 + index * 134}
                cy={190 - value * 1.8}
                r="4.5"
                fill={lineColors[0]}
              />
            ) : null,
          )}
        </svg>
      </div>
    </div>
  );
}

// ==========================================
// COURSE PERFORMANCE DONUT
// ==========================================

function CoursePerformance({ courses }) {
  const segments = courses
    .filter((course) => course.progress > 0)
    .map((course, index) => ({
      color: ["#5f839b", "#A68868", "#70b9ac", "#a58bc0", "#a9cce3"][index % 5],
      value: course.progress,
    }));

  let current = 0;

  const totalSegment =
    segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const gradient = segments
    .map((segment) => {
      const start = current;
      current += (segment.value / totalSegment) * 100;
      return `${segment.color} ${start}% ${current}%`;
    })
    .join(", ");

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-44 h-44 shrink-0">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: `conic-gradient(${gradient})`,
          }}
        />
        <div className="absolute inset-[18%] bg-white rounded-full flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-[#263F52]">
            {courses.some((course) => course.score !== "—")
              ? `${(courses.filter((course) => course.score !== "—").reduce((sum, course) => sum + Number.parseFloat(course.score), 0) / courses.filter((course) => course.score !== "—").length).toFixed(1)}%`
              : "—"}
          </span>
          <span className="text-sm text-[#2d526f] text-center leading-tight">
            Overall
            <br />
            Average
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        {courses.map((course) => (
          <div
            key={course.name}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: course.color }}
              />
              <span className="text-sm text-[#263F52] truncate">
                {course.name}
              </span>
            </div>

            <span className="text-sm font-bold text-[#263F52]">
              {course.score}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function StudentPerformanceInsights() {
  const [period, setPeriod] = useState("6 Months");
  const [gradeResults, setGradeResults] = useState(() =>
    JSON.parse(localStorage.getItem("edusphere_grade_results_v2") || "[]"),
  );
  const [coursesData, setCoursesData] = useState(loadCourses);
  const [examsData, setExamsData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("edusphere_exams_v1") || "[]");
    } catch {
      return [];
    }
  });
  const [courseUsersData, setCourseUsersData] = useState(() =>
    getStoredList(COURSE_USERS_KEY, DEFAULT_COURSE_USERS),
  );
  useEffect(() => {
    const refresh = () => {
      try {
        setGradeResults(
          JSON.parse(
            localStorage.getItem("edusphere_grade_results_v2") || "[]",
          ),
        );
      } catch {
        setGradeResults([]);
      }
      setCoursesData(loadCourses());
      try {
        setExamsData(
          JSON.parse(localStorage.getItem("edusphere_exams_v1") || "[]"),
        );
      } catch {
        setExamsData([]);
      }
      setCourseUsersData(getStoredList(COURSE_USERS_KEY, DEFAULT_COURSE_USERS));
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("edusphere-data-updated", refresh);
    refresh();
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("edusphere-data-updated", refresh);
    };
  }, []);
  const actualStats = useMemo(() => {
    const valid = gradeResults.filter(
      (item) => Number(item.total) > 0 && Number.isFinite(Number(item.score)),
    );
    const avg = valid.length
      ? valid.reduce(
          (sum, item) => sum + (Number(item.score) / Number(item.total)) * 100,
          0,
        ) / valid.length
      : 0;
    const passed = valid.filter(
      (item) => (Number(item.score) / Number(item.total)) * 100 >= 60,
    ).length;
    return [
      {
        title: "Total Students",
        value: String(
          courseUsersData.filter(
            (u) => String(u.role).toLowerCase() === "student",
          ).length,
        ),
        icon: Users,
        color: COLORS.primary,
        bg: "#e8f2f8",
        change: "Actual",
        points: "0,30 135,30",
      },
      {
        title: "Average Score",
        value: valid.length ? `${avg.toFixed(1)}%` : "—",
        icon: Trophy,
        color: COLORS.accent,
        bg: "#f4eee8",
        change: `${valid.length} results`,
        points: "0,30 135,30",
      },
      {
        title: "Pass Rate",
        value: valid.length
          ? `${((passed / valid.length) * 100).toFixed(1)}%`
          : "—",
        icon: CheckCircle2,
        color: "#5f9989",
        bg: "#e5f4ef",
        change: `${valid.length} results`,
        points: "0,30 135,30",
      },
      {
        title: "Courses",
        value: String(coursesData.length),
        icon: BookOpen,
        color: COLORS.primary,
        bg: "#e8f2f8",
        change: "All Courses",
        points: "0,30 135,30",
      },
    ];
  }, [gradeResults, coursesData, courseUsersData]);
  const actualCourses = useMemo(
    () =>
      coursesData.map((course) => {
        const rows = gradeResults.filter((r) => {
          const linkedExam = examsData.find(
            (exam) => String(exam.id) === String(r.examId),
          );
          const linkedCourseId = r.courseId ?? linkedExam?.courseId;
          const linkedCourseName = r.course ?? linkedExam?.category;
          return (
            String(linkedCourseId ?? "") === String(course.id) ||
            (!linkedCourseId && linkedCourseName === course.title)
          );
        });
        const avg = rows.length
          ? rows.reduce(
              (sum, r) =>
                sum +
                (Number(r.total) > 0
                  ? (Number(r.score) / Number(r.total)) * 100
                  : 0),
              0,
            ) / rows.length
          : 0;
        return {
          name: course.title,
          students: courseUsersData.filter(
            (u) =>
              String(
                u.courseId ?? coursesData.find((c) => c.title === u.course)?.id,
              ) === String(course.id) &&
              String(u.role).toLowerCase() === "student",
          ).length,
          score: rows.length ? `${avg.toFixed(1)}%` : "—",
          progress: Math.round(avg),
          color: COLORS.primary,
        };
      }),
    [coursesData, gradeResults, courseUsersData, examsData],
  );
  const [selectedRecommendation, setSelectedRecommendation] = useState(null);
  const [showInsights, setShowInsights] = useState(false);

  return (
    <AdminLayout>
      <div className="min-h-screen  p-3 sm:p-5 lg:p-6">
        {/* PAGE CONTENT */}

        <div className="max-w-[1600px] mx-auto space-y-5">
          {/* =================================
              PAGE INTRODUCTION
          ================================== */}

          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex w-24 h-24 rounded-full bg-[#5f839b] items-center justify-center shadow-lg shadow-[#5f839b]/20">
                <BarChart3 size={52} color="white" strokeWidth={2.5} />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#5f839b] mb-1">
                  AI Intelligence Center
                </p>

                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#263F52] leading-tight">
                  Student Performance Insights
                </h1>

                <p className="text-sm sm:text-base text-[#2d526f] mt-2">
                  Deep insights. Smarter decisions. Better outcomes.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start xl:self-center">
              <div className="relative">
                <CalendarDays
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
                />

                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="appearance-none bg-white border border-[#c4d8e7] rounded-xl pl-10 pr-10 py-3 text-sm font-semibold text-[#263F52] outline-none focus:ring-2 focus:ring-[#5f839b]/30 cursor-pointer shadow-sm"
                >
                  <option>6 Months</option>
                  <option>1 Year</option>
                  <option>All Time</option>
                </select>

                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#2d526f]"
                />
              </div>
            </div>
          </div>

          {/* =================================
              STATISTICS CARDS
          ================================== */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {actualStats.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>

          {/* =================================
              PERFORMANCE OVERVIEW + INSIGHTS
          ================================== */}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Performance Overview */}

            <div className="xl:col-span-7 bg-white rounded-2xl border border-[#c4d8e7]/70 shadow-sm p-4 sm:p-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <SectionTitle icon={BarChart3} title="Performance Overview" />

                <div className="flex items-center gap-1 bg-[#f0f5f8] rounded-xl p-1 self-start">
                  {["6 Months", "1 Year", "All Time"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setPeriod(item)}
                      className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                        period === item
                          ? "bg-[#2d526f] text-white shadow-sm"
                          : "text-[#2d526f] hover:bg-[#c4d8e7]/50"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <PerformanceChart period={period} results={gradeResults} />
            </div>

            {/* Key Insights */}

            <div className="xl:col-span-5 bg-white rounded-2xl border border-[#c4d8e7]/70 shadow-sm p-4 sm:p-5 min-w-0">
              <div className="flex items-center justify-between mb-5">
                <SectionTitle icon={Lightbulb} title="Key Insights" />

                <button
                  onClick={() => setShowInsights(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-[#2d526f] bg-[#edf3f7] hover:bg-[#c4d8e7] rounded-full px-3 py-2 transition"
                >
                  View Details
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Insight 1 */}

                <div className="flex items-center gap-3 border-b border-[#e8eef2] pb-4">
                  <div className="w-14 h-14 rounded-full bg-[#f4eee8] flex items-center justify-center shrink-0">
                    <Trophy size={29} className="text-[#A68868]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-[#263F52]">
                      Performance Increased
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2d526f] mt-1">
                      Performance trends are calculated from saved Grade
                      Results.
                    </p>
                  </div>

                  <div className="hidden sm:block w-24 shrink-0">
                    <Sparkline
                      points="0,34 15,28 30,31 45,18 60,23 75,9 90,12 105,2"
                      color="#5f9989"
                    />
                  </div>
                </div>

                {/* Insight 2 */}

                <div className="flex items-center gap-3 border-b border-[#e8eef2] pb-4">
                  <div className="w-14 h-14 rounded-full bg-[#f7eded] flex items-center justify-center shrink-0">
                    <Target size={29} className="text-rose-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-[#263F52]">
                      Math Needs Attention
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2d526f] mt-1">
                      Course-level performance is shown using the selected
                      course records.
                    </p>
                  </div>

                  <div className="hidden sm:block w-24 shrink-0">
                    <Sparkline
                      points="0,3 15,12 30,18 45,16 60,29 75,24 90,32 105,26"
                      color="#cf7181"
                    />
                  </div>
                </div>

                {/* Insight 3 */}

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-[#eaf1f6] flex items-center justify-center shrink-0">
                    <Star size={29} className="text-[#5f839b]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-[#263F52]">
                      Top Performing Course
                    </h3>
                    <p className="text-xs sm:text-sm text-[#2d526f] mt-1">
                      Data Science has a 96.4% pass rate.
                    </p>
                  </div>

                  <div className="hidden sm:block w-24 shrink-0">
                    <Sparkline
                      points="0,34 15,25 30,31 45,18 60,22 75,11 90,14 105,2"
                      color="#5f839b"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =================================
              BOTTOM DASHBOARD SECTIONS
          ================================== */}

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-12 gap-4">
            {/* Performance by Course */}

            <div className="xl:col-span-4 bg-white rounded-2xl border border-[#c4d8e7]/70 shadow-sm p-4 sm:p-5 min-w-0">
              <SectionTitle icon={PieChart} title="Performance by Course" />

              <CoursePerformance courses={actualCourses} />
            </div>

            {/* Learning Patterns */}

            <div className="xl:col-span-4 bg-white rounded-2xl border border-[#c4d8e7]/70 shadow-sm p-4 sm:p-5 min-w-0">
              <SectionTitle
                icon={Activity}
                title="Learning Patterns"
                action="View More"
              />

              <div className="space-y-6 mt-2">
                {learningPatterns.length === 0 ? (
                  <p className="text-sm text-[#7891a3]">
                    Not enough real learning activity data yet.
                  </p>
                ) : (
                  learningPatterns.map((item) => {
                    const Icon = item.icon;

                    return (
                      <div key={item.title}>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-full bg-[#edf3f7] flex items-center justify-center shrink-0">
                            <Icon size={23} className="text-[#2d526f]" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#263F52]">
                              {item.title}
                            </p>

                            <div className="mt-3 w-full h-2.5 rounded-full bg-[#e8eff3] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: item.width,
                                  backgroundColor: item.color,
                                }}
                              />
                            </div>
                          </div>

                          <span className="text-sm font-bold text-[#5f9989] shrink-0">
                            {item.value}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-7 p-3 rounded-xl bg-[#f0f5f8] flex items-center gap-2">
                <Brain size={19} className="text-[#5f839b] shrink-0" />
                <p className="text-xs text-[#2d526f]">
                  Learning patterns are based on student activity trends.
                </p>
              </div>
            </div>

            {/* AI Recommendations */}

            <div className="xl:col-span-4 bg-white rounded-2xl border border-[#c4d8e7]/70 shadow-sm p-4 sm:p-5 min-w-0">
              <SectionTitle icon={Sparkles} title="AI Recommendations" />

              <div className="space-y-2.5">
                {recommendations.length === 0 ? (
                  <p className="text-sm text-[#7891a3]">
                    Recommendations will appear when real exam and student
                    activity data is available.
                  </p>
                ) : (
                  recommendations.map((item, index) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#edf3f7] hover:bg-[#e2edf4] transition"
                      >
                        <div className="shrink-0">
                          <Icon size={25} className="text-[#2d526f]" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-[#263F52] leading-relaxed">
                            {item.title}
                          </p>

                          <span className="text-[10px] text-[#5f839b]">
                            {item.category}
                          </span>
                        </div>

                        <button
                          onClick={() => setSelectedRecommendation(item)}
                          className="shrink-0 text-[10px] sm:text-xs font-bold bg-[#5f839b] hover:bg-[#2d526f] text-white px-2.5 py-2 rounded-lg transition"
                        >
                          {item.action}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-[#5f839b]">
                <Sparkles size={15} />
                Insights are calculated from saved course and grade records.
                Connect an AI model service to enable generated recommendations.
              </div>
            </div>
          </div>

          {/* =================================
              FOOTER NOTE
          ================================== */}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 py-2">
            <p className="text-xs text-[#5f839b]">
              Student Performance Insights · EduSphere
            </p>

            <p className="text-xs text-[#5f839b]">
              Live records · Course Management, Course Users and Grade Results
            </p>
          </div>
        </div>

        {/* =================================
            RECOMMENDATION MODAL
        ================================== */}

        {selectedRecommendation && (
          <div
            className="fixed inset-0 z-50 bg-[#263F52]/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedRecommendation(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-xl bg-[#edf3f7] flex items-center justify-center">
                  <Sparkles size={25} className="text-[#2d526f]" />
                </div>

                <button
                  onClick={() => setSelectedRecommendation(null)}
                  className="p-2 rounded-lg hover:bg-[#edf3f7] text-[#2d526f]"
                >
                  <X size={20} />
                </button>
              </div>

              <p className="text-xs font-semibold text-[#A68868] mb-2">
                {selectedRecommendation.category}
              </p>

              <h3 className="text-xl font-bold text-[#263F52] mb-3">
                AI Recommendation
              </h3>

              <p className="text-sm leading-relaxed text-[#2d526f]">
                {selectedRecommendation.title}
              </p>

              <div className="mt-6 p-3 rounded-xl bg-[#f0f5f8] flex gap-2">
                <AlertCircle size={18} className="text-[#5f839b] shrink-0" />
                <p className="text-xs text-[#2d526f]">
                  This is a visual preview. Recommendation execution will be
                  connected to the backend later.
                </p>
              </div>

              <button
                onClick={() => setSelectedRecommendation(null)}
                className="mt-5 w-full py-3 rounded-xl bg-[#2d526f] text-white font-semibold hover:bg-[#263F52] transition"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* =================================
            INSIGHTS MODAL
        ================================== */}

        {showInsights && (
          <div
            className="fixed inset-0 z-50 bg-[#263F52]/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowInsights(false)}
          >
            <div
              className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3">
                  <Lightbulb size={25} className="text-[#A68868]" />
                  <h3 className="text-xl font-bold text-[#263F52]">
                    Key Insights Details
                  </h3>
                </div>

                <button
                  onClick={() => setShowInsights(false)}
                  className="p-2 hover:bg-[#edf3f7] rounded-lg"
                >
                  <X size={20} className="text-[#2d526f]" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-[#edf3f7]">
                  <p className="font-bold text-[#263F52] text-sm">
                    Performance Increased
                  </p>
                  <p className="text-sm text-[#2d526f] mt-1">
                    Average student score has increased by 2.8%.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#f5eeee]">
                  <p className="font-bold text-[#263F52] text-sm">
                    Mathematics Needs Attention
                  </p>
                  <p className="text-sm text-[#2d526f] mt-1">
                    Additional academic support may improve Math outcomes.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#edf3f7]">
                  <p className="font-bold text-[#263F52] text-sm">
                    Top Performing Course
                  </p>
                  <p className="text-sm text-[#2d526f] mt-1">
                    Data Science currently has the highest course score.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowInsights(false)}
                className="mt-5 w-full py-3 rounded-xl bg-[#2d526f] text-white font-semibold hover:bg-[#263F52] transition"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
