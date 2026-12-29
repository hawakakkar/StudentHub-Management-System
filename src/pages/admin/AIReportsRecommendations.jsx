import React, { useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";

import {
  FileText,
  Lightbulb,
  CheckCircle,
  Target,
  BarChart3,
  Star,
  Users,
  BookOpen,
  ClipboardCheck,
  Megaphone,
  Download,
  Share2,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  Info,
  GraduationCap,
  Clock,
  Sparkles,
} from "lucide-react";

// MAIN COLOR PALETTE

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
    title: "Total Reports",
    value: "24",
    change: "12%",
    icon: BarChart3,
    color: C.secondary,
    points:
      "0,28 15,26 30,29 45,19 60,23 75,15 90,20 105,10 120,15 135,4 150,10 165,0",
  },
  {
    title: "AI Insights",
    value: "18",
    change: "20%",
    icon: Lightbulb,
    color: C.accent,
    points:
      "0,28 15,25 30,28 45,19 60,23 75,13 90,18 105,9 120,14 135,4 150,10 165,0",
  },
  {
    title: "Recommendations",
    value: "32",
    change: "16%",
    icon: CheckCircle,
    color: C.primary,
    points:
      "0,29 15,24 30,27 45,18 60,22 75,12 90,17 105,8 120,13 135,3 150,9 165,0",
  },
  {
    title: "Improvement Potential",
    value: "87.5%",
    change: "8%",
    icon: Target,
    color: C.dark,
    points:
      "0,29 15,25 30,28 45,19 60,22 75,13 90,17 105,9 120,14 135,5 150,9 165,0",
  },
];

const topRecommendations = [
  {
    title: "Enhance support for at-risk students",
    description: "48 students may need additional help",
    icon: Users,
    priority: "High Priority",
    color: "high",
  },
  {
    title: "Improve Mathematics course content",
    description: "Based on 32% lower performance",
    icon: BookOpen,
    priority: "Medium",
    color: "medium",
  },
  {
    title: "Increase student engagement",
    description: "Engagement is 18% below target",
    icon: BarChart3,
    priority: "Medium",
    color: "medium",
  },
  {
    title: "Provide more practice quizzes",
    description: "Recommended for 72% of students",
    icon: ClipboardCheck,
    priority: "Low",
    color: "low",
  },
];

const recommendationDetails = [
  {
    title: "Support 48 At-Risk Students",
    description:
      "These students show declining performance. Consider personalized support and additional resources.",
    priority: "High Priority",
    color: "high",
    action: "Take Action",
  },
  {
    title: "Improve Mathematics Course",
    description:
      "Average score is 32% lower than other courses. Review the course content and teaching methods.",
    priority: "Medium",
    color: "medium",
    action: "Review",
  },
  {
    title: "Increase Engagement",
    description: "Consider more interactive content and discussion activities.",
    priority: "Low",
    color: "low",
    action: "Learn More",
  },
];

// PRIORITY BADGE

function PriorityBadge({ priority, color }) {
  const styles = {
    high: "bg-[#A68868]/20 text-[#263F52] border-[#A68868]/40",
    medium: "bg-[#c4d8e7]/60 text-[#2d526f] border-[#5f839b]/30",
    low: "bg-[#c4d8e7]/30 text-[#5f839b] border-[#c4d8e7]",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border px-3 py-2 text-[11px] font-bold ${styles[color]}`}
    >
      {priority}
    </span>
  );
}

// STAT CARD

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="h-[136px] min-w-0 overflow-hidden rounded-2xl border border-[#c4d8e7] bg-white px-4 py-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: `${item.color}20` }}
        >
          <Icon size={30} color={item.color} strokeWidth={2.5} />
        </div>

        <div className="min-w-0">
          <p className="whitespace-nowrap text-[13px] font-medium text-[#263F52]">
            {item.title}
          </p>

          <div className="mt-1 flex items-center gap-2">
            <span className="text-[27px] font-extrabold leading-none text-[#263F52]">
              {item.value}
            </span>

            <span className="whitespace-nowrap text-xs font-bold text-[#5f839b]">
              ↑ {item.change}
            </span>
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 165 34"
        className="mt-2 h-[34px] w-full"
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
    <div className="mb-3 flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-3">
        <Icon size={24} className="shrink-0 text-[#2d526f]" strokeWidth={2.5} />

        <h2 className="truncate text-[18px] font-bold text-[#263F52]">
          {children}
        </h2>
      </div>

      {right}
    </div>
  );
}

// KEY INSIGHTS OVERVIEW

function KeyInsights() {
  const [showDetails, setShowDetails] = useState(false);

  const insights = [
    {
      label: "Academic Performance",
      value: "87.5%",
      color: C.secondary,
    },
    {
      label: "Engagement Rate",
      value: "82.3%",
      color: C.primary,
    },
    {
      label: "Course Completion",
      value: "91.2%",
      color: C.accent,
    },
    {
      label: "Satisfaction Rate",
      value: "89.7%",
      color: C.dark,
    },
  ];

  return (
    <div className="h-full rounded-2xl border border-[#c4d8e7] bg-white p-4 shadow-sm">
      <SectionTitle
        icon={BarChart3}
        right={
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-[#c4d8e7] bg-[#c4d8e7]/30 px-3 py-2 text-xs font-semibold text-[#2d526f] hover:bg-[#c4d8e7]/60"
          >
            {showDetails ? "Show Less" : "View Details"}
            <ArrowRight size={16} />
          </button>
        }
      >
        Key Insights Overview
      </SectionTitle>

      <div className="flex items-center justify-center gap-5 pt-1">
        <div className="relative h-[220px] w-[220px] shrink-0">
          <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
            <circle
              cx="110"
              cy="110"
              r="82"
              fill="none"
              stroke={C.light}
              strokeWidth="23"
            />

            <circle
              cx="110"
              cy="110"
              r="82"
              fill="none"
              stroke={C.secondary}
              strokeWidth="23"
              strokeDasharray="290 515"
              strokeDashoffset="0"
            />

            <circle
              cx="110"
              cy="110"
              r="82"
              fill="none"
              stroke={C.primary}
              strokeWidth="23"
              strokeDasharray="110 515"
              strokeDashoffset="-295"
            />

            <circle
              cx="110"
              cy="110"
              r="82"
              fill="none"
              stroke={C.accent}
              strokeWidth="23"
              strokeDasharray="40 515"
              strokeDashoffset="-410"
            />

            <circle
              cx="110"
              cy="110"
              r="82"
              fill="none"
              stroke={C.dark}
              strokeWidth="23"
              strokeDasharray="60 515"
              strokeDashoffset="-455"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <strong className="text-[32px] font-extrabold text-[#263F52]">
              87.5%
            </strong>

            <span className="max-w-[120px] text-[15px] font-medium leading-5 text-[#2d526f]">
              Overall Improvement Potential
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-5">
          {insights.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex min-w-0 items-center gap-3 text-[14px] font-medium text-[#263F52]">
                <span
                  className="h-4 w-4 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="truncate">{item.label}</span>
              </span>

              <strong className="shrink-0 text-[15px] font-bold text-[#263F52]">
                {item.value}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {showDetails && (
        <div className="mt-3 rounded-xl border border-[#c4d8e7] bg-[#c4d8e7]/30 p-3 text-xs text-[#2d526f]">
          Overall performance indicators are based on the current reporting
          period.
        </div>
      )}
    </div>
  );
}

// TOP RECOMMENDATIONS

function TopRecommendations() {
  const [showAll, setShowAll] = useState(false);

  const list = showAll
    ? [
        ...topRecommendations,
        {
          title: "Review student attendance",
          description: "Attendance trends need attention",
          icon: Clock,
          priority: "Medium",
          color: "medium",
        },
        {
          title: "Improve learning resources",
          description: "Add more interactive materials",
          icon: GraduationCap,
          priority: "Low",
          color: "low",
        },
      ]
    : topRecommendations;

  return (
    <div className="h-full rounded-2xl border border-[#c4d8e7] bg-white p-4 shadow-sm">
      <SectionTitle
        icon={Star}
        right={
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-[#c4d8e7] bg-[#c4d8e7]/30 px-3 py-2 text-xs font-semibold text-[#2d526f] hover:bg-[#c4d8e7]/60"
          >
            {showAll ? "Show Less" : "View All"}
            <ArrowRight size={16} />
          </button>
        }
      >
        Top Recommendations
      </SectionTitle>

      <div className="space-y-1">
        {list.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="flex min-h-[57px] items-center gap-3 rounded-xl border border-[#c4d8e7]/70 bg-[#c4d8e7]/15 px-3 py-2"
            >
              <span className="w-5 shrink-0 text-center text-[17px] font-bold text-[#2d526f]">
                {index + 1}
              </span>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c4d8e7]/50">
                <Icon size={24} className="text-[#2d526f]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-[#263F52]">
                  {item.title}
                </p>

                <p className="truncate text-[11px] text-[#5f839b]">
                  {item.description}
                </p>
              </div>

              <PriorityBadge priority={item.priority} color={item.color} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// DETAILED AI REPORT

function DetailedReport() {
  const [period, setPeriod] = useState("Academic Performance");

  const chartData = {
    "Academic Performance": {
      current: [60, 75, 85, 78, 89, 94],
      previous: [50, 60, 70, 65, 72, 80],
    },
    Engagement: {
      current: [55, 65, 72, 80, 85, 90],
      previous: [45, 52, 61, 67, 72, 78],
    },
    "Course Completion": {
      current: [65, 72, 78, 83, 89, 95],
      previous: [55, 60, 68, 70, 76, 82],
    },
  };

  const data = chartData[period];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

  const points = (values) =>
    values.map((v, i) => `${48 + i * 105},${190 - v * 1.55}`).join(" ");

  return (
    <div className="h-full rounded-2xl border border-[#c4d8e7] bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-2">
        <SectionTitle icon={FileText}>Detailed AI Report</SectionTitle>

        <div className="relative shrink-0">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="h-[36px] appearance-none rounded-xl border border-[#c4d8e7] bg-white py-2 pl-3 pr-8 text-xs font-semibold text-[#263F52] outline-none"
          >
            <option>Academic Performance</option>
            <option>Engagement</option>
            <option>Course Completion</option>
          </select>

          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#2d526f]"
          />
        </div>
      </div>

      <div className="mb-1 flex items-center justify-center gap-6 text-xs text-[#263F52]">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2d526f]" />
          Current Period
        </span>

        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#A68868]" />
          Previous Period
        </span>
      </div>

      <div className="relative h-[215px] w-full">
        <svg
          viewBox="0 0 620 220"
          className="h-full w-full overflow-visible"
          preserveAspectRatio="none"
        >
          {[0, 25, 50, 75, 100].map((v) => {
            const y = 190 - v * 1.55;

            return (
              <g key={v}>
                <line
                  x1="48"
                  y1={y}
                  x2="573"
                  y2={y}
                  stroke={C.light}
                  strokeWidth="1"
                />

                <text x="3" y={y + 5} fill={C.secondary} fontSize="14">
                  {v}%
                </text>
              </g>
            );
          })}

          {months.map((month, i) => {
            const x = 48 + i * 105;

            return (
              <g key={month}>
                <line
                  x1={x}
                  y1="35"
                  x2={x}
                  y2="190"
                  stroke={C.light}
                  strokeWidth="1"
                />

                <text
                  x={x}
                  y="211"
                  textAnchor="middle"
                  fill={C.secondary}
                  fontSize="13"
                >
                  {month}
                </text>
              </g>
            );
          })}

          <polyline
            points={points(data.current)}
            fill="none"
            stroke={C.secondary}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={points(data.previous)}
            fill="none"
            stroke={C.accent}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {data.current.map((v, i) => (
            <circle
              key={i}
              cx={48 + i * 105}
              cy={190 - v * 1.55}
              r="4.5"
              fill={C.secondary}
            />
          ))}

          {data.previous.map((v, i) => (
            <circle
              key={i}
              cx={48 + i * 105}
              cy={190 - v * 1.55}
              r="4.5"
              fill={C.accent}
            />
          ))}
        </svg>
      </div>

      <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#c4d8e7] bg-[#c4d8e7]/35 px-4 py-3">
        <Info size={23} className="shrink-0 text-[#2d526f]" />

        <p className="text-[12px] font-medium text-[#2d526f]">
          Student performance has improved by 12.3% compared to the previous
          period.
        </p>
      </div>
    </div>
  );
}

// AI RECOMMENDATION DETAILS

function RecommendationDetails() {
  const [message, setMessage] = useState("");

  const handleAction = (item) => {
    setMessage(`${item} selected.`);
  };

  return (
    <div className="h-full rounded-2xl border border-[#c4d8e7] bg-white p-4 shadow-sm">
      <SectionTitle icon={Megaphone}>AI Recommendations Details</SectionTitle>

      <div className="space-y-2">
        {recommendationDetails.map((item, index) => (
          <div
            key={index}
            className={`flex min-h-[72px] items-center gap-3 rounded-xl border px-3 py-2 ${
              index === 0
                ? "border-[#c4d8e7] bg-[#c4d8e7]/35"
                : "border-[#c4d8e7]/60 bg-[#c4d8e7]/15"
            }`}
          >
            <PriorityBadge priority={item.priority} color={item.color} />

            <div className="min-w-0 flex-1">
              <h3 className="text-[13px] font-bold text-[#263F52]">
                {item.title}
              </h3>

              <p className="mt-1 text-[11px] leading-[15px] text-[#2d526f]">
                {item.description}
              </p>
            </div>

            <button
              onClick={() => handleAction(item.action)}
              className={`flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-[11px] font-bold transition ${
                index === 0
                  ? "bg-[#2d526f] text-white hover:bg-[#263F52]"
                  : "border border-[#c4d8e7] bg-white text-[#2d526f] hover:bg-[#c4d8e7]/40"
              }`}
            >
              {item.action}
              <ArrowRight size={15} />
            </button>
          </div>
        ))}
      </div>

      {message && (
        <p className="mt-2 rounded-lg border border-[#c4d8e7] bg-[#c4d8e7]/30 px-3 py-2 text-xs text-[#2d526f]">
          {message}
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
        <button
          onClick={() => handleAction("Export Report")}
          className="flex items-center gap-2 rounded-xl border border-[#c4d8e7] bg-white px-3 py-2 text-[11px] font-semibold text-[#2d526f] shadow-sm hover:bg-[#c4d8e7]/30"
        >
          <Download size={16} />
          Export Report
        </button>

        <button
          onClick={() => handleAction("Share Insights")}
          className="flex items-center gap-2 rounded-xl border border-[#c4d8e7] bg-white px-3 py-2 text-[11px] font-semibold text-[#2d526f] shadow-sm hover:bg-[#c4d8e7]/30"
        >
          <Share2 size={16} />
          Share Insights
        </button>

        <button
          onClick={() => handleAction("Schedule Report")}
          className="flex items-center gap-2 rounded-xl border border-[#c4d8e7] bg-white px-3 py-2 text-[11px] font-semibold text-[#2d526f] shadow-sm hover:bg-[#c4d8e7]/30"
        >
          <CalendarDays size={16} />
          Schedule Report
        </button>
      </div>
    </div>
  );
}

// MAIN PAGE

export default function AIReportsRecommendations() {
  const [period, setPeriod] = useState("Last 6 Months");

  return (
    <AdminLayout>
      <div className="min-h-screen  p-3 sm:p-4 lg:p-5">
        <div className="mx-auto max-w-[1650px] space-y-4">
          {/* PAGE HEADER */}

          <div className="flex min-h-[105px] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-5">
              <div className="hidden h-[112px] w-[112px] shrink-0 items-center justify-center rounded-full border-[7px] border-white bg-[#c4d8e7]/60 shadow-sm sm:flex">
                <div className="relative">
                  <FileText
                    size={55}
                    className="text-[#2d526f]"
                    strokeWidth={1.8}
                  />

                  <Sparkles
                    size={25}
                    className="absolute -bottom-2 -right-4 text-[#A68868]"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-[16px] font-semibold text-[#5f839b]">
                  AI Intelligence Center
                </p>

                <h1 className="text-2xl font-extrabold leading-tight text-[#263F52] sm:text-[36px]">
                  AI Reports & Recommendations
                </h1>

                <p className="mt-2 text-sm text-[#2d526f] sm:text-[18px]">
                  Get AI-powered insights and actionable recommendations to
                  improve education outcomes
                </p>
              </div>
            </div>

            <div className="relative hidden shrink-0 sm:block">
              <CalendarDays
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2d526f]"
              />

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="appearance-none rounded-xl border border-[#c4d8e7] bg-white py-3 pl-10 pr-9 text-sm font-semibold text-[#263F52] shadow-sm outline-none"
              >
                <option>Last 6 Months</option>
                <option>Last 3 Months</option>
                <option>Last Year</option>
                <option>All Time</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#2d526f]"
              />
            </div>
          </div>

          {/* STATISTICS */}

          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {stats.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>

          {/* INSIGHTS + TOP RECOMMENDATIONS */}

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[46%_54%]">
            <div className="min-w-0">
              <KeyInsights />
            </div>

            <div className="min-w-0">
              <TopRecommendations />
            </div>
          </div>

          {/* REPORT + DETAILS */}

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[46%_54%]">
            <div className="min-w-0">
              <DetailedReport />
            </div>

            <div className="min-w-0">
              <RecommendationDetails />
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex items-center justify-between py-2 text-xs text-[#5f839b]">
            <span>EduSphere · AI Reports & Recommendations</span>
            <span>AI-Powered Education Analytics</span>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
