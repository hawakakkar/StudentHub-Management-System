import React, { useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";

import {
  Users,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  BarChart3,
  Target,
  Lightbulb,
  Search,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  MoreHorizontal,
  Eye,
  X,
  Activity,
  CheckCircle2,
  BookOpen,
  Clock3,
  AlertCircle,
  Filter,
  MessageSquare,
} from "lucide-react";

// ============================================
// BRAND COLORS - EDUSPHERE
// ============================================

const C = {
  primary: "#5f839b",
  secondary: "#2d526f",
  light: "#c4d8e7",
  dark: "#263F52",
  accent: "#A68868",
  white: "#ffffff",
};

// ============================================
// SAMPLE DATA
// ============================================

const statistics = [
  {
    title: "Total Students Analyzed",
    value: "1,248",
    change: "12%",
    icon: Users,
    color: C.primary,
    bg: "#c4d8e7",
    points: "0,30 15,24 30,28 45,17 60,21 75,12 90,17 105,7 120,13 135,2",
  },
  {
    title: "At Risk Students",
    value: "126",
    change: "8%",
    icon: AlertTriangle,
    color: C.accent,
    bg: "#f0e9e1",
    points: "0,30 15,26 30,28 45,19 60,24 75,13 90,19 105,9 120,14 135,3",
  },
  {
    title: "Risk Detection Accuracy",
    value: "94.2%",
    change: "1.5%",
    icon: ShieldCheck,
    color: C.secondary,
    bg: "#e6eef3",
    points: "0,31 15,26 30,20 45,24 60,15 75,18 90,7 105,13 120,4 135,2",
  },
  {
    title: "Intervention Success Rate",
    value: "78.6%",
    change: "6.3%",
    icon: TrendingUp,
    color: C.primary,
    bg: "#e6eef3",
    points: "0,32 15,26 30,29 45,19 60,23 75,13 90,16 105,7 120,12 135,2",
  },
];

const students = [
  {
    id: 1,
    name: "Ali Rezaei",
    initials: "AR",
    risk: "High",
    score: 92.5,
    issues: "Low activity, poor grades",
    activity: "2 days ago",
    course: "Mathematics",
    attendance: "62%",
    email: "ali@example.com",
  },
  {
    id: 2,
    name: "Sara Mohammadi",
    initials: "SM",
    risk: "High",
    score: 91.8,
    issues: "Missed assignments",
    activity: "3 days ago",
    course: "Programming",
    attendance: "68%",
    email: "sara@example.com",
  },
  {
    id: 3,
    name: "Mehdi Karimi",
    initials: "MK",
    risk: "Medium",
    score: 85.2,
    issues: "Falling performance",
    activity: "1 day ago",
    course: "Physics",
    attendance: "76%",
    email: "mehdi@example.com",
  },
  {
    id: 4,
    name: "Fatemeh Ahmadi",
    initials: "FA",
    risk: "Medium",
    score: 83.7,
    issues: "Low quiz scores",
    activity: "2 days ago",
    course: "Mathematics",
    attendance: "79%",
    email: "fatemeh@example.com",
  },
  {
    id: 5,
    name: "Hossein Tavakoli",
    initials: "HT",
    risk: "Low",
    score: 75.1,
    issues: "Decreased activity",
    activity: "3 days ago",
    course: "Data Science",
    attendance: "85%",
    email: "hossein@example.com",
  },
  {
    id: 6,
    name: "Maryam Ahmadi",
    initials: "MA",
    risk: "High",
    score: 93.1,
    issues: "Poor attendance",
    activity: "4 days ago",
    course: "English",
    attendance: "55%",
    email: "maryam@example.com",
  },
  {
    id: 7,
    name: "Omid Rahimi",
    initials: "OR",
    risk: "Medium",
    score: 81.4,
    issues: "Missed assignments",
    activity: "1 day ago",
    course: "Programming",
    attendance: "73%",
    email: "omid@example.com",
  },
  {
    id: 8,
    name: "Nadia Farhadi",
    initials: "NF",
    risk: "Low",
    score: 72.8,
    issues: "Decreased activity",
    activity: "5 days ago",
    course: "Physics",
    attendance: "88%",
    email: "nadia@example.com",
  },
];

const recommendations = [
  {
    title: "48 high-risk students may fail without intervention.",
    category: "Critical Alert",
    icon: AlertTriangle,
    color: C.accent,
    action: "View Details",
  },
  {
    title: "Students with low activity are 2.3x more likely to be at risk.",
    category: "Behavioral Insight",
    icon: BarChart3,
    color: C.primary,
    action: "Learn More",
  },
  {
    title: "Send personalized support messages to at-risk students.",
    category: "Recommended Action",
    icon: CheckCircle2,
    color: C.secondary,
    action: "Send Now",
  },
];

// ============================================
// SECTION TITLE
// ============================================

function SectionTitle({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-3 mb-5 min-w-0">
      <Icon size={24} className="text-[#2d526f] shrink-0" strokeWidth={2.4} />

      <h2 className="text-lg md:text-xl font-bold text-[#263F52]">{title}</h2>
    </div>
  );
}

// ============================================
// SPARKLINE
// ============================================

function Sparkline({ points, color }) {
  const gradientId = `gradient-${color.replace("#", "")}`;

  return (
    <svg
      viewBox="0 0 135 40"
      className="w-full h-10"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      <polygon points={`0,40 ${points} 135,40`} fill={`url(#${gradientId})`} />

      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ============================================
// STAT CARD
// ============================================

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7] shadow-sm hover:shadow-md transition-all p-4 sm:p-5 min-w-0">
      <div className="flex items-center gap-3">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: item.bg }}
        >
          <Icon size={29} style={{ color: item.color }} strokeWidth={2.5} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm text-[#2d526f] font-medium leading-tight">
            {item.title}
          </p>

          <div className="flex items-center gap-2 flex-wrap mt-2">
            <span className="text-2xl font-extrabold text-[#263F52]">
              {item.value}
            </span>

            <span className="flex items-center gap-1 text-xs font-bold text-[#5f839b]">
              <TrendingUp size={14} />
              {item.change}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2">
        <Sparkline points={item.points} color={item.color} />
      </div>
    </div>
  );
}

// ============================================
// RISK TREND CHART
// ============================================

function RiskTrendChart({ period }) {
  const chartData = {
    "6 Months": {
      risk: [70, 105, 112, 124, 110, 124],
      normal: [140, 163, 165, 158, 157, 165],
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    },
    "1 Year": {
      risk: [60, 75, 85, 92, 105, 124],
      normal: [115, 125, 140, 148, 155, 165],
      months: ["Jul", "Sep", "Nov", "Jan", "Mar", "Jun"],
    },
    "All Time": {
      risk: [40, 55, 72, 85, 105, 124],
      normal: [85, 105, 120, 140, 150, 165],
      months: ["2021", "2022", "2023", "2024", "2025", "2026"],
    },
  };

  const data = chartData[period];

  const getPoints = (values) =>
    values
      .map((value, index) => {
        const x = 52 + index * 134;
        const y = 190 - value * 0.98;
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-5 mb-2 text-xs">
        <span className="flex items-center gap-2 text-[#2d526f]">
          <span className="w-3 h-3 rounded-full bg-[#A68868]" />
          At Risk
        </span>

        <span className="flex items-center gap-2 text-[#2d526f]">
          <span className="w-3 h-3 rounded-full bg-[#5f839b]" />
          Normal
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 750 225"
          className="w-full h-auto"
          preserveAspectRatio="none"
        >
          {[0, 50, 100, 150, 200].map((value) => {
            const y = 190 - value * 0.98;

            return (
              <g key={value}>
                <line
                  x1="50"
                  y1={y}
                  x2="730"
                  y2={y}
                  stroke="#c4d8e7"
                  strokeWidth="1"
                />

                <text
                  x="29"
                  y={y + 5}
                  textAnchor="end"
                  fill="#2d526f"
                  fontSize="15"
                >
                  {value}
                </text>
              </g>
            );
          })}

          {data.months.map((month, index) => {
            const x = 52 + index * 134;

            return (
              <g key={month}>
                <line
                  x1={x}
                  y1="5"
                  x2={x}
                  y2="190"
                  stroke="#c4d8e7"
                  strokeWidth="1"
                  opacity=".6"
                />

                <text
                  x={x}
                  y="215"
                  textAnchor="middle"
                  fill="#263F52"
                  fontSize="13"
                >
                  {month}
                </text>
              </g>
            );
          })}

          <polygon
            points={`52,190 ${getPoints(data.risk)} 722,190`}
            fill="#A68868"
            opacity=".12"
          />

          <polyline
            points={getPoints(data.normal)}
            fill="none"
            stroke="#5f839b"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={getPoints(data.risk)}
            fill="none"
            stroke="#A68868"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {data.normal.map((value, index) => (
            <circle
              key={`normal-${index}`}
              cx={52 + index * 134}
              cy={190 - value * 0.98}
              r="4.5"
              fill="#5f839b"
            />
          ))}

          {data.risk.map((value, index) => (
            <circle
              key={`risk-${index}`}
              cx={52 + index * 134}
              cy={190 - value * 0.98}
              r="4.5"
              fill="#A68868"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

// ============================================
// RISK LEVEL DONUT
// ============================================

function RiskLevels() {
  const levels = [
    {
      name: "High Risk",
      count: 48,
      percentage: "38.1%",
      color: C.dark,
    },
    {
      name: "Medium Risk",
      count: 52,
      percentage: "41.3%",
      color: C.accent,
    },
    {
      name: "Low Risk",
      count: 26,
      percentage: "20.6%",
      color: C.primary,
    },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-7 py-2">
      <div className="relative w-48 h-48 shrink-0">
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              "conic-gradient(#263F52 0% 38.1%, white 38.1% 38.7%, #A68868 38.7% 80%, white 80% 80.6%, #5f839b 80.6% 100%)",
          }}
        />

        <div className="absolute inset-[19%] bg-white rounded-full flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-[#263F52]">126</span>

          <span className="text-base font-semibold text-[#2d526f]">
            At Risk
          </span>
        </div>
      </div>

      <div className="space-y-5 w-full sm:w-auto">
        {levels.map((level) => (
          <div key={level.name} className="flex items-center gap-3">
            <span
              className="w-4 h-4 rounded-full shrink-0"
              style={{ backgroundColor: level.color }}
            />

            <div>
              <p className="text-base text-[#2d526f]">{level.name}</p>

              <p className="text-lg font-bold text-[#263F52]">
                {level.count} ({level.percentage})
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// RISK BADGE
// ============================================

function RiskBadge({ risk }) {
  const styles = {
    High: "bg-[#263F52] text-white",
    Medium: "bg-[#f0e9e1] text-[#A68868]",
    Low: "bg-[#e6eef3] text-[#2d526f]",
  };

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[68px] px-3 py-1 rounded-full text-xs font-bold ${styles[risk]}`}
    >
      {risk}
    </span>
  );
}

// ============================================
// STUDENT AVATAR
// ============================================

function StudentAvatar({ initials }) {
  return (
    <div className="w-8 h-8 rounded-full bg-[#c4d8e7] text-[#263F52] flex items-center justify-center text-[10px] font-bold border border-white shrink-0">
      {initials}
    </div>
  );
}

// ============================================
// MAIN PAGE
// ============================================

export default function AtRiskStudentDetection() {
  const [period, setPeriod] = useState("6 Months");
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All Risk Levels");
  const [sortBy, setSortBy] = useState("Highest Risk");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [activeRecommendation, setActiveRecommendation] = useState(null);
  const [showAllStudents, setShowAllStudents] = useState(false);

  // ==========================================
  // SEARCH / FILTER / SORT
  // ==========================================

  const filteredStudents = useMemo(() => {
    let result = students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.course.toLowerCase().includes(search.toLowerCase());

      const matchesRisk =
        riskFilter === "All Risk Levels" || student.risk === riskFilter;

      return matchesSearch && matchesRisk;
    });

    if (sortBy === "Highest Risk") {
      result.sort((a, b) => b.score - a.score);
    } else if (sortBy === "Lowest Risk") {
      result.sort((a, b) => a.score - b.score);
    } else if (sortBy === "Name A-Z") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [search, riskFilter, sortBy]);

  const visibleStudents = showAllStudents
    ? filteredStudents
    : filteredStudents.slice(0, 5);

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <AdminLayout>
      <div className="min-h-screen  p-3 sm:p-5 lg:p-6">
        <div className="max-w-[1600px] mx-auto space-y-4">
          {/* PAGE HEADER */}

          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex w-24 h-24 rounded-full bg-[#5f839b] items-center justify-center shadow-lg shadow-[#5f839b]/20 shrink-0">
                <AlertTriangle size={49} color="white" strokeWidth={2.5} />
              </div>

              <div>
                <p className="text-sm font-semibold text-[#5f839b] mb-1">
                  AI Intelligence Center
                </p>

                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#263F52] leading-tight">
                  At Risk Student Detection
                </h1>

                <p className="text-sm sm:text-base text-[#2d526f] mt-2">
                  Identify students at risk of academic failure using AI-powered
                  analysis
                </p>
              </div>
            </div>

            <div className="relative self-start xl:self-center">
              <CalendarDays
                size={18}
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

          {/* STATISTICS */}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {statistics.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>

          {/* CHARTS */}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* RISK TREND */}

            <div className="xl:col-span-7 bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 sm:p-5 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <SectionTitle icon={BarChart3} title="Risk Trend Analysis" />

                <div className="relative self-start">
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="appearance-none bg-[#f3f7fa] border border-[#c4d8e7] rounded-xl pl-4 pr-9 py-2 text-sm font-semibold text-[#263F52] outline-none cursor-pointer"
                  >
                    <option>6 Months</option>
                    <option>1 Year</option>
                    <option>All Time</option>
                  </select>

                  <ChevronDown
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
                  />
                </div>
              </div>

              <RiskTrendChart period={period} />
            </div>

            {/* RISK LEVELS */}

            <div className="xl:col-span-5 bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 sm:p-5 min-w-0">
              <SectionTitle icon={Target} title="Risk Levels" />

              <RiskLevels />
            </div>
          </div>

          {/* STUDENTS + AI INSIGHTS */}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* STUDENTS TABLE */}

            <div className="xl:col-span-8 bg-white rounded-2xl border border-[#c4d8e7] shadow-sm overflow-hidden min-w-0">
              <div className="p-4 sm:p-5 border-b border-[#c4d8e7]">
                <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Users size={25} className="text-[#2d526f] shrink-0" />

                    <h2 className="text-lg md:text-xl font-bold text-[#263F52]">
                      At Risk Students List
                    </h2>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                    {/* SEARCH */}

                    <div className="relative flex-1 min-w-[150px]">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]"
                      />

                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search students..."
                        className="w-full bg-white border border-[#c4d8e7] rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-[#263F52] outline-none focus:ring-2 focus:ring-[#5f839b]/30 placeholder:text-[#5f839b]"
                      />
                    </div>

                    {/* FILTER */}

                    <div className="relative">
                      <select
                        value={riskFilter}
                        onChange={(e) => setRiskFilter(e.target.value)}
                        className="appearance-none w-full bg-white border border-[#c4d8e7] rounded-xl pl-3 pr-8 py-2.5 text-xs sm:text-sm text-[#263F52] outline-none cursor-pointer"
                      >
                        <option>All Risk Levels</option>
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                      </select>

                      <ChevronDown
                        size={14}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
                      />
                    </div>

                    {/* SORT */}

                    <div className="relative">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="appearance-none w-full bg-white border border-[#c4d8e7] rounded-xl pl-3 pr-8 py-2.5 text-xs sm:text-sm text-[#263F52] outline-none cursor-pointer"
                      >
                        <option>Highest Risk</option>
                        <option>Lowest Risk</option>
                        <option>Name A-Z</option>
                      </select>

                      <ChevronDown
                        size={14}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* TABLE */}

              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[760px]">
                  <thead>
                    <tr className="bg-[#c4d8e7]/50 text-[#263F52] text-xs font-bold">
                      <th className="px-4 py-3">Student</th>
                      <th className="px-3 py-3">Risk Level</th>
                      <th className="px-3 py-3">Risk Score</th>
                      <th className="px-3 py-3">Main Issues</th>
                      <th className="px-3 py-3">Last Activity</th>
                      <th className="px-3 py-3 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="border-b border-[#c4d8e7]/60 hover:bg-[#c4d8e7]/20 transition text-xs sm:text-sm"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <StudentAvatar initials={student.initials} />

                            <span className="font-semibold text-[#263F52] whitespace-nowrap">
                              {student.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <RiskBadge risk={student.risk} />
                        </td>

                        <td className="px-3 py-3 font-bold text-[#2d526f] whitespace-nowrap">
                          {student.score}%
                        </td>

                        <td className="px-3 py-3 text-[#2d526f] whitespace-nowrap">
                          {student.issues}
                        </td>

                        <td className="px-3 py-3 text-[#2d526f] whitespace-nowrap">
                          {student.activity}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setSelectedStudent(student)}
                              className="px-3 py-1.5 rounded-full border border-[#c4d8e7] text-[#2d526f] font-semibold hover:bg-[#2d526f] hover:text-white transition"
                            >
                              View
                            </button>

                            <button
                              onClick={() => setSelectedStudent(student)}
                              className="p-1.5 text-[#2d526f] hover:bg-[#c4d8e7]/50 rounded-lg"
                              title="More details"
                            >
                              <MoreHorizontal size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {visibleStudents.length === 0 && (
                      <tr>
                        <td colSpan="6" className="py-12 text-center">
                          <Search
                            size={30}
                            className="mx-auto text-[#5f839b] mb-3"
                          />

                          <p className="font-semibold text-[#263F52]">
                            No students found
                          </p>

                          <p className="text-xs text-[#5f839b] mt-1">
                            Try changing your search or filter.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* TABLE FOOTER */}

              <div className="px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#c4d8e7]">
                <p className="text-xs text-[#5f839b]">
                  Showing {visibleStudents.length} of {filteredStudents.length}{" "}
                  students
                </p>

                <button
                  onClick={() => setShowAllStudents(!showAllStudents)}
                  className="flex items-center gap-2 text-xs font-bold text-[#2d526f] hover:text-[#A68868] transition"
                >
                  {showAllStudents ? "Show Less" : "View All Students"}

                  <ArrowRight
                    size={15}
                    className={showAllStudents ? "rotate-180" : ""}
                  />
                </button>
              </div>
            </div>

            {/* AI INSIGHTS */}

            <div className="xl:col-span-4 bg-white rounded-2xl border border-[#c4d8e7] shadow-sm p-4 sm:p-5 min-w-0">
              <SectionTitle
                icon={Lightbulb}
                title="AI Insights & Recommendations"
              />

              <div className="space-y-3">
                {recommendations.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[#c4d8e7]/30 hover:bg-[#c4d8e7]/50 transition"
                    >
                      <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-white">
                        <Icon size={21} style={{ color: item.color }} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-[#263F52] leading-relaxed">
                          {item.title}
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveRecommendation(item)}
                        className="shrink-0 px-2.5 py-2 rounded-full bg-white border border-[#c4d8e7] text-[#2d526f] text-[10px] sm:text-xs font-bold hover:bg-[#2d526f] hover:text-white transition"
                      >
                        {item.action}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 p-3 rounded-xl bg-[#c4d8e7]/30 flex items-center gap-2">
                <Activity size={17} className="text-[#5f839b] shrink-0" />

                <p className="text-xs text-[#2d526f]">
                  Insights are based on sample student performance data.
                </p>
              </div>
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 py-2">
            <p className="text-xs text-[#5f839b]">
              At Risk Student Detection · EduSphere
            </p>

            <p className="text-xs text-[#5f839b]">
              Sample dashboard data · UI Preview
            </p>
          </div>
        </div>

        {/* ======================================
            STUDENT DETAILS MODAL
        ====================================== */}

        {selectedStudent && (
          <div
            className="fixed inset-0 z-50 bg-[#263F52]/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedStudent(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-5">
                <div className="flex items-center gap-3">
                  <StudentAvatar initials={selectedStudent.initials} />

                  <div>
                    <h3 className="font-bold text-[#263F52]">
                      {selectedStudent.name}
                    </h3>

                    <p className="text-xs text-[#5f839b]">Student Details</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 rounded-lg hover:bg-[#c4d8e7]/40 text-[#2d526f]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#c4d8e7]/30 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[#2d526f]">Risk Level</span>

                  <RiskBadge risk={selectedStudent.risk} />
                </div>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm text-[#2d526f]">Risk Score</span>

                  <span className="font-bold text-[#263F52]">
                    {selectedStudent.score}%
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <BookOpen size={19} className="text-[#5f839b]" />

                  <div>
                    <p className="text-xs text-[#5f839b]">Course</p>

                    <p className="text-sm font-semibold text-[#263F52]">
                      {selectedStudent.course}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <AlertCircle size={19} className="text-[#A68868]" />

                  <div>
                    <p className="text-xs text-[#5f839b]">Main Issues</p>

                    <p className="text-sm font-semibold text-[#263F52]">
                      {selectedStudent.issues}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-[#5f839b]" />

                  <div>
                    <p className="text-xs text-[#5f839b]">Attendance</p>

                    <p className="text-sm font-semibold text-[#263F52]">
                      {selectedStudent.attendance}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock3 size={19} className="text-[#5f839b]" />

                  <div>
                    <p className="text-xs text-[#5f839b]">Last Activity</p>

                    <p className="text-sm font-semibold text-[#263F52]">
                      {selectedStudent.activity}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-3 rounded-xl bg-[#c4d8e7]/30">
                <p className="text-xs text-[#2d526f]">
                  This is a sample student profile preview. Real student data
                  will be connected later.
                </p>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="mt-5 w-full py-3 rounded-xl bg-[#2d526f] text-white font-semibold hover:bg-[#263F52] transition"
              >
                Close Details
              </button>
            </div>
          </div>
        )}

        {/* ======================================
            AI RECOMMENDATION MODAL
        ====================================== */}

        {activeRecommendation && (
          <div
            className="fixed inset-0 z-50 bg-[#263F52]/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveRecommendation(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-5">
                <div className="w-12 h-12 rounded-xl bg-[#c4d8e7]/40 flex items-center justify-center">
                  <Lightbulb size={25} className="text-[#A68868]" />
                </div>

                <button
                  onClick={() => setActiveRecommendation(null)}
                  className="p-2 hover:bg-[#c4d8e7]/40 rounded-lg"
                >
                  <X size={20} className="text-[#2d526f]" />
                </button>
              </div>

              <p className="text-xs font-semibold text-[#A68868] mb-2">
                {activeRecommendation.category}
              </p>

              <h3 className="text-xl font-bold text-[#263F52] mb-3">
                AI Recommendation
              </h3>

              <p className="text-sm leading-relaxed text-[#2d526f]">
                {activeRecommendation.title}
              </p>

              <div className="mt-5 p-3 rounded-xl bg-[#c4d8e7]/30">
                <p className="text-xs text-[#2d526f]">
                  This action is currently a UI preview. Its actual execution
                  will be connected to the backend later.
                </p>
              </div>

              <button
                onClick={() => setActiveRecommendation(null)}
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
