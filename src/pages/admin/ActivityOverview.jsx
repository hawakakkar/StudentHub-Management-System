import React, { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../layouts/AdminLayout";
import {
  FaUsers,
  FaPlay,
  FaCheckSquare,
  FaClock,
  FaChartLine,
  FaChartPie,
  FaGraduationCap,
  FaBookOpen,
  FaWallet,
  FaEnvelope,
  FaCalendarAlt,
  FaStar,
  FaRobot,
  FaArrowRight,
  FaLightbulb,
  FaSyncAlt,
  FaChartBar,
} from "react-icons/fa";

const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  courses: "smartEducationCourses",
  payments: "smartEducationPayments",
  activities: "smartEducationActivities",
  events: "smartEducationEvents",
  exams: "smartEducationExams",
  messages: "smartEducationMessages",
};

const readStorage = (key) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return [];

    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatNumber = (value) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatPercent = (value) => `${(Number(value) || 0).toFixed(1)}%`;

const getDate = (record) => {
  if (!record || typeof record !== "object") return null;

  const value =
    record.createdAt ||
    record.date ||
    record.timestamp ||
    record.updatedAt ||
    record.enrolledAt ||
    record.completedAt ||
    record.paymentDate ||
    record.created_at;

  if (!value) return null;

  const date =
    typeof value === "number" && value < 100000000000
      ? new Date(value * 1000)
      : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getName = (record) =>
  record?.fullName ||
  record?.name ||
  record?.studentName ||
  record?.userName ||
  record?.title ||
  "Unknown";

const getCourseName = (course) =>
  course?.title || course?.name || course?.courseName || "Untitled course";

const getStatus = (record) => String(record?.status || "").toLowerCase();

const isCompleted = (record) =>
  ["completed", "complete", "finished", "success", "successful"].includes(
    getStatus(record),
  );

const isPaid = (record) =>
  ["paid", "completed", "success", "successful"].includes(getStatus(record));

const getAmount = (record) =>
  Number(
    record?.amount ?? record?.total ?? record?.price ?? record?.paidAmount ?? 0,
  ) || 0;

const getActivityType = (activity) =>
  String(
    activity?.type || activity?.action || activity?.activityType || "",
  ).toLowerCase();

const getActivityTitle = (activity) => {
  const type = getActivityType(activity);

  if (type.includes("enroll") || type.includes("register")) {
    return "New student enrolled";
  }

  if (type.includes("complete")) {
    return "Course completed";
  }

  if (type.includes("payment")) {
    return "New payment received";
  }

  if (type.includes("message")) {
    return "New message";
  }

  if (type.includes("exam")) {
    return "Exam activity";
  }

  if (type.includes("view")) {
    return "Course viewed";
  }

  return (
    activity?.title ||
    activity?.description ||
    activity?.message ||
    "Platform activity"
  );
};

const getActivityIcon = (activity) => {
  const type = getActivityType(activity);

  if (type.includes("enroll") || type.includes("register")) {
    return FaGraduationCap;
  }

  if (type.includes("complete")) return FaBookOpen;
  if (type.includes("payment")) return FaWallet;
  if (type.includes("message")) return FaEnvelope;

  return FaSyncAlt;
};

const getRelativeTime = (date) => {
  if (!date) return "Date unavailable";

  const difference = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} days ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const getCurvePath = (points) => {
  if (!points.length) return "";

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];
    const middleX = (current.x + next.x) / 2;

    path += ` Q ${middleX} ${current.y}, ${middleX} ${
      (current.y + next.y) / 2
    }`;
  }

  const last = points[points.length - 1];
  path += ` T ${last.x} ${last.y}`;

  return path;
};

function Panel({ children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-[17px] border border-[#E9E9E5] bg-white p-3 shadow-[0_3px_14px_rgba(7,23,57,0.035)] sm:p-4 ${className}`}
    >
      {children}
    </section>
  );
}

function PanelTitle({ icon: Icon, title, action, onAction }) {
  return (
    <div className="mb-4 flex min-w-0 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="shrink-0 text-[15px] text-[#345A70]" />
        <h2 className="truncate text-[13px] font-bold text-[#071739]">
          {title}
        </h2>
      </div>

      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold text-[#486382] transition hover:text-[#A68868]"
        >
          {action}
          <FaArrowRight className="text-[9px]" />
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------
   Animated SVG mini chart for the four statistic cards
------------------------------------------------------- */

function MiniTrend({ color = "#729DB2", variant = 0 }) {
  const paths = [
    "M2 36 C12 34 14 25 24 27 S39 35 48 23 S62 17 72 20 S88 7 108 3",
    "M2 34 C13 29 17 32 27 24 S42 29 51 19 S65 24 76 14 S95 12 108 3",
    "M2 37 C13 32 19 28 29 30 S42 19 53 21 S69 13 79 17 S96 6 108 3",
    "M2 35 C13 31 17 20 28 25 S42 30 53 19 S66 22 78 13 S96 9 108 3",
  ];

  const path = paths[variant % paths.length];
  const gradientId = `mini-trend-${variant}`;

  return (
    <svg
      viewBox="0 0 110 45"
      className="mini-trend h-[43px] w-[105px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d={`${path} L108 44 L2 44 Z`}
        fill={`url(#${gradientId})`}
        className="mini-area"
      />

      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="100"
        className="mini-line"
      />

      <circle cx="108" cy="3" r="2.8" fill={color} className="mini-dot" />

      <circle
        cx="108"
        cy="3"
        r="5"
        fill={color}
        opacity="0.25"
        className="mini-pulse"
      />
    </svg>
  );
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  iconStyle,
  trendColor,
  variant,
  positive = true,
}) {
  return (
    <div className="stat-card group flex min-h-[96px] min-w-0 items-center gap-2.5 overflow-hidden rounded-[17px] border border-[#E9E9E5] bg-white px-3 py-3 shadow-[0_3px_13px_rgba(7,23,57,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_8px_22px_rgba(7,23,57,0.09)] sm:gap-3 sm:px-3.5">
      <div
        className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full ${iconStyle}`}
      >
        <Icon className="text-[21px]" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[10px] font-medium text-[#71808B] sm:text-[11px]">
          {title}
        </p>

        <h3 className="mt-1 truncate text-[20px] font-bold leading-tight text-[#071739] sm:text-[22px]">
          {value}
        </h3>

        <p
          className={`mt-1 flex items-center gap-1 truncate text-[9px] font-semibold ${
            positive ? "text-[#5C9479]" : "text-[#A68868]"
          }`}
        >
          <span>{positive ? "↑" : "•"}</span>
          {change}
        </p>
      </div>

      <div className="hidden shrink-0 md:block">
        <MiniTrend color={trendColor} variant={variant} />
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[155px] flex-col items-center justify-center px-3 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF0F2] text-[#486382]">
        <FaChartLine className="text-base" />
      </div>

      <p className="text-[11px] font-semibold text-[#071739]">
        No data available yet
      </p>

      <p className="mt-1 max-w-[260px] text-[10px] leading-5 text-[#899198]">
        {message}
      </p>
    </div>
  );
}

/* -------------------------------------------------------
   Activity Trends chart
------------------------------------------------------- */

function ActivityLineChart({ activities, period }) {
  const chartData = useMemo(() => {
    const now = new Date();
    const days = period === "7" ? 7 : 30;

    const points = Array.from({ length: days }, (_, index) => {
      const date = new Date(now);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (days - 1 - index));

      return {
        date,
        label:
          period === "7"
            ? date.toLocaleDateString("en-US", {
                weekday: "short",
              })
            : date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }),
        users: 0,
        newUsers: 0,
      };
    });

    activities.forEach((activity) => {
      const date = getDate(activity);
      if (!date) return;

      const point = points.find(
        (item) => item.date.toDateString() === date.toDateString(),
      );

      if (!point) return;

      const type = getActivityType(activity);

      point.users += 1;

      if (
        type.includes("enroll") ||
        type.includes("register") ||
        type.includes("new_user")
      ) {
        point.newUsers += 1;
      }
    });

    return points;
  }, [activities, period]);

  const hasData = chartData.some((item) => item.users > 0);

  if (!hasData) {
    return (
      <EmptyState message="Activity records with dates will appear here when users interact with the platform." />
    );
  }

  // Chart Dimensions
  const width = 760;
  const height = 285;

  const left = 45;
  const right = 20;
  const top = 25;
  const bottom = 42;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  // Dynamic Scale
  const maxValue = Math.max(
    4,
    ...chartData.map((item) => Math.max(item.users, item.newUsers)),
  );

  const roundedMax = Math.ceil(maxValue / 2) * 2;

  const getX = (index) => left + (index * chartWidth) / (chartData.length - 1);

  const getY = (value) =>
    top + chartHeight - (value / roundedMax) * chartHeight;

  // Smooth Curves
  const createSmoothPath = (key) => {
    const points = chartData.map((item, index) => ({
      x: getX(index),
      y: getY(item[key]),
    }));

    if (points.length < 2) return "";

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
      const previous = points[Math.max(0, i - 1)];
      const current = points[i];
      const next = points[i + 1];
      const following = points[Math.min(points.length - 1, i + 2)];

      const tension = 0.2;

      const cp1x = current.x + (next.x - previous.x) * tension;

      const cp1y = current.y + (next.y - previous.y) * tension;

      const cp2x = next.x - (following.x - current.x) * tension;

      const cp2y = next.y - (following.y - current.y) * tension;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
    }

    return path;
  };

  const usersPath = createSmoothPath("users");
  const newUsersPath = createSmoothPath("newUsers");

  // Area Paths
  const createArea = (path) => {
    return `${path}
      L ${getX(chartData.length - 1)} ${getY(0)}
      L ${getX(0)} ${getY(0)} Z`;
  };

  const usersArea = createArea(usersPath);
  const newUsersArea = createArea(newUsersPath);

  // Latest Values
  const latest = chartData[chartData.length - 1];

  return (
    <div className="w-full rounded-2xl bg-white">
      <style>
        {`
          .activity-chart-dot {
            transition: r 0.2s ease;
          }

          .activity-chart-dot:hover {
            r: 6;
          }

          .activity-chart-line {
            transition: opacity 0.25s ease;
          }

          .activity-chart-line:hover {
            opacity: 0.8;
          }
        `}
      </style>

      {/* Chart Legend */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#426B87]" />
          <span className="text-xs font-semibold text-[#526575]">
            Active Users
          </span>
          <span className="ml-1 text-xs font-bold text-[#263E50]">
            {formatNumber(latest.users)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#D6B58F]" />
          <span className="text-xs font-semibold text-[#A18D77]">
            New Users
          </span>
          <span className="ml-1 text-xs font-bold text-[#A18D77]">
            {formatNumber(latest.newUsers)}
          </span>
        </div>
      </div>

      {/* Chart Area */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label="Activity trends chart"
        >
          <defs>
            {/* Blue Gradient */}
            <linearGradient id="usersAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#426B87" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#426B87" stopOpacity="0.01" />
            </linearGradient>

            {/* Gold Gradient */}
            <linearGradient id="newUsersAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D6B58F" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#D6B58F" stopOpacity="0.01" />
            </linearGradient>

            {/* Line Gradient */}
            <linearGradient id="usersLineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#607F96" />
              <stop offset="100%" stopColor="#294D68" />
            </linearGradient>

            <linearGradient
              id="newUsersLineGradient"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor="#E3CDB2" />
              <stop offset="100%" stopColor="#C49E78" />
            </linearGradient>
          </defs>

          {/* Grid */}
          {[0, 1, 2, 3, 4].map((tick) => {
            const value = (roundedMax / 4) * tick;
            const y = getY(value);

            return (
              <g key={tick}>
                <line
                  x1={left}
                  y1={y}
                  x2={width - right}
                  y2={y}
                  stroke="#EDF1F4"
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />

                <text
                  x={left - 12}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#9AA7B1"
                >
                  {formatNumber(value)}
                </text>
              </g>
            );
          })}

          {/* Area Fills */}
          <path d={usersArea} fill="url(#usersAreaFill)" />

          <path d={newUsersArea} fill="url(#newUsersAreaFill)" />

          {/* Active Users Line */}
          <path
            d={usersPath}
            fill="none"
            stroke="url(#usersLineGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            className="activity-line"
          />

          {/* New Users Line */}
          <path
            d={newUsersPath}
            fill="none"
            stroke="url(#newUsersLineGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="100"
            className="activity-line activity-line-secondary"
          />

          {/* Data Points */}
          {chartData.map((item, index) => (
            <g key={item.label}>
              {/* Active Users */}
              <circle
                cx={getX(index)}
                cy={getY(item.users)}
                r="4"
                fill="#426B87"
                stroke="#FFFFFF"
                strokeWidth="2"
                className="activity-chart-dot"
              >
                <title>{`${item.label}: ${item.users} active users`}</title>
              </circle>

              {/* New Users */}
              <circle
                cx={getX(index)}
                cy={getY(item.newUsers)}
                r="4"
                fill="#D6B58F"
                stroke="#FFFFFF"
                strokeWidth="2"
                className="activity-chart-dot"
              >
                <title>{`${item.label}: ${item.newUsers} new users`}</title>
              </circle>

              {/* X Axis Labels */}
              {(index % (chartData.length > 10 ? 3 : 1) === 0 ||
                index === chartData.length - 1) && (
                <text
                  x={getX(index)}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#929FAA"
                >
                  {item.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Bottom Information */}
      <div className="mt-2 flex items-center justify-between border-t border-[#F0F2F4] pt-3">
        <span className="text-[10px] font-medium text-[#9AA5AE]">
          Platform activity overview
        </span>

        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#71808B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7BA58F]" />
          Live activity data
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Activity by Role donut chart
------------------------------------------------------- */

function ActivityDonut({ students, teachers, admins, total }) {
  const parts = [
    { name: "Students", value: students, color: "#6F9DB4" },
    { name: "Teachers", value: teachers, color: "#BBD3DC" },
    { name: "Admins", value: admins, color: "#DCC3A5" },
  ];

  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-1">
      <div className="relative h-[150px] w-[150px] shrink-0">
        <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="#EDF0F0"
            strokeWidth="13"
          />

          {total > 0 &&
            parts.map((part) => {
              const length = (part.value / total) * circumference;

              const circle = (
                <circle
                  key={part.name}
                  cx="55"
                  cy="55"
                  r={radius}
                  fill="none"
                  stroke={part.color}
                  strokeWidth="13"
                  strokeDasharray={`${length} ${circumference}`}
                  strokeDashoffset={-offset}
                  className="transition-all duration-700"
                />
              );

              offset += length;
              return circle;
            })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <strong className="text-[20px] text-[#071739]">
            {formatNumber(total)}
          </strong>
          <span className="text-[9px] text-[#71808B]">Total Users</span>
        </div>
      </div>

      <div className="flex min-w-[105px] flex-1 flex-col gap-3">
        {parts.map((part) => (
          <div key={part.name} className="flex items-start gap-2">
            <span
              className="mt-1 h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: part.color }}
            />

            <div className="min-w-0">
              <p className="text-[10px] text-[#71808B]">{part.name}</p>

              <strong className="text-[12px] text-[#071739]">
                {formatPercent(total ? (part.value / total) * 100 : 0)}
              </strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Live Activity Feed
------------------------------------------------------- */

function ActivityFeed({ activities }) {
  const recent = [...activities]
    .map((activity) => ({
      ...activity,
      _date: getDate(activity),
    }))
    .sort((a, b) => {
      if (!a._date) return 1;
      if (!b._date) return -1;
      return b._date - a._date;
    })
    .slice(0, 5);

  if (!recent.length) {
    return (
      <EmptyState message="New enrollments, completed courses, payments and messages will appear here." />
    );
  }

  return (
    <div className="relative space-y-4">
      <div className="absolute bottom-4 left-[17px] top-4 w-px bg-[#DCE8EC]" />

      {recent.map((activity, index) => {
        const Icon = getActivityIcon(activity);

        const detail =
          activity?.studentName ||
          activity?.userName ||
          activity?.name ||
          activity?.courseName ||
          activity?.email ||
          activity?.description ||
          "";

        return (
          <div
            key={
              activity.id ||
              activity._id ||
              `${index}-${activity.title || getActivityType(activity)}`
            }
            className="relative flex items-start gap-3"
          >
            <div
              className={`relative z-10 flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full ${
                index % 2 === 0
                  ? "bg-[#EAF0F2] text-[#345A70]"
                  : "bg-[#F1E8DD] text-[#A68868]"
              }`}
            >
              <Icon className="text-[13px]" />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[10px] font-bold text-[#071739]">
                {getActivityTitle(activity)}
              </p>

              <p className="mt-0.5 text-[10px] text-[#71808B]">
                {getRelativeTime(activity._date)}
              </p>

              {detail && (
                <p className="mt-0.5 truncate text-[9px] text-[#899198]">
                  {detail}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------
   Recent Events
------------------------------------------------------- */

function RecentEvents({ events }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = events
    .map((event) => ({
      ...event,
      _date: getDate(event),
    }))
    .filter((event) => event._date && event._date >= today)
    .sort((a, b) => a._date - b._date)
    .slice(0, 4);

  if (!upcoming.length) {
    return (
      <EmptyState message="Upcoming exams, workshops and events will appear here when saved in LocalStorage." />
    );
  }

  return (
    <div className="space-y-4">
      {upcoming.map((event, index) => (
        <div
          key={event.id || event._id || index}
          className="flex items-start gap-3"
        >
          <div className="w-[43px] shrink-0 text-center">
            <p className="text-[10px] text-[#71808B]">
              {event._date.toLocaleDateString("en-US", {
                month: "short",
              })}
            </p>

            <strong className="text-[17px] leading-tight text-[#071739]">
              {event._date.getDate()}
            </strong>
          </div>

          <div className="relative flex min-w-0 flex-1 gap-3 border-l border-[#DCE8EC] pl-3">
            <span className="absolute -left-[5px] top-1 h-[10px] w-[10px] rounded-full border-2 border-[#486382] bg-white" />

            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-[#071739]">
                {event.title ||
                  event.name ||
                  event.eventName ||
                  "Untitled event"}
              </p>

              <p className="mt-1 text-[10px] text-[#71808B]">
                {event.time || event.startTime || "Time not specified"}
              </p>

              {event.description && (
                <p className="mt-1 truncate text-[9px] text-[#899198]">
                  {event.description}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------
   Top Activities
------------------------------------------------------- */

function TopActivities({ activities }) {
  const counts = useMemo(() => {
    const map = new Map();

    activities.forEach((activity) => {
      const title = getActivityTitle(activity);
      map.set(title, (map.get(title) || 0) + 1);
    });

    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [activities]);

  if (!counts.length) {
    return (
      <EmptyState message="Activity rankings will appear after the platform starts recording activity." />
    );
  }

  const max = Math.max(...counts.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      {counts.map((item, index) => (
        <div key={item.name} className="flex items-center gap-2.5">
          <span className="w-4 shrink-0 text-center text-[10px] text-[#71808B]">
            {index + 1}
          </span>

          <p className="w-[105px] shrink-0 truncate text-[10px] font-medium text-[#345A70]">
            {item.name}
          </p>

          <div className="h-[8px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#EDF0F0]">
            <div
              className="top-activity-bar h-full rounded-full bg-[#729DB2]"
              style={{
                width: `${(item.value / max) * 100}%`,
              }}
            />
          </div>

          <strong className="w-10 shrink-0 text-right text-[10px] text-[#071739]">
            {formatNumber(item.value)}
          </strong>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------
   Main Activity Overview page
------------------------------------------------------- */

export default function ActivityOverview() {
  const [data, setData] = useState({
    students: [],
    teachers: [],
    courses: [],
    payments: [],
    activities: [],
    events: [],
    exams: [],
    messages: [],
  });

  const [period, setPeriod] = useState("30");
  const [topPeriod, setTopPeriod] = useState("week");
  const [metric, setMetric] = useState("users");

  const refreshData = () => {
    setData({
      students: readStorage(STORAGE_KEYS.students),
      teachers: readStorage(STORAGE_KEYS.teachers),
      courses: readStorage(STORAGE_KEYS.courses),
      payments: readStorage(STORAGE_KEYS.payments),
      activities: readStorage(STORAGE_KEYS.activities),
      events: readStorage(STORAGE_KEYS.events),
      exams: readStorage(STORAGE_KEYS.exams),
      messages: readStorage(STORAGE_KEYS.messages),
    });
  };

  useEffect(() => {
    refreshData();

    const handleStorage = () => refreshData();
    const handleFocus = () => refreshData();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    const interval = window.setInterval(refreshData, 15000);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      window.clearInterval(interval);
    };
  }, []);

  const {
    students,
    teachers,
    courses,
    payments,
    activities,
    events,
    exams,
    messages,
  } = data;

  const adminRecords = useMemo(
    () => [
      ...readStorage("smartEducationAdmins"),
      ...readStorage("smartEducationAdmin"),
    ],
    [],
  );

  const allActivities = useMemo(() => {
    const generated = [];

    students.forEach((student) => {
      const date = getDate(student);
      if (!date) return;

      generated.push({
        id: `student-${student.id || student.email || getName(student)}`,
        type: "enrollment",
        title: "New student enrolled",
        studentName: getName(student),
        createdAt: date.toISOString(),
      });
    });

    payments.forEach((payment) => {
      const date = getDate(payment);
      if (!date || !isPaid(payment)) return;

      generated.push({
        id: `payment-${payment.id || payment._id || date.getTime()}`,
        type: "payment",
        title: "New payment received",
        description: `${formatNumber(getAmount(payment))}`,
        createdAt: date.toISOString(),
      });
    });

    courses.forEach((course) => {
      const date = getDate(course);
      if (!date || !isCompleted(course)) return;

      generated.push({
        id: `course-${course.id || course._id || date.getTime()}`,
        type: "completed",
        title: "Course completed",
        courseName: getCourseName(course),
        createdAt: date.toISOString(),
      });
    });

    return [...activities, ...generated];
  }, [activities, students, payments, courses]);

  const startDate = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (period === "7" ? 6 : 29));
    return date;
  }, [period]);

  const periodActivities = useMemo(
    () =>
      allActivities.filter((activity) => {
        const date = getDate(activity);
        return date && date >= startDate && date <= new Date();
      }),
    [allActivities, startDate],
  );

  const activeUsers = useMemo(() => {
    const unique = new Set();

    periodActivities.forEach((activity) => {
      const identifier =
        activity.userId ||
        activity.studentId ||
        activity.email ||
        activity.studentEmail ||
        activity.userName ||
        activity.studentName;

      if (identifier) unique.add(String(identifier));
    });

    return unique.size;
  }, [periodActivities]);

  const courseViews = useMemo(
    () =>
      periodActivities.filter((activity) => {
        const type = getActivityType(activity);
        return type.includes("view") || type.includes("open_course");
      }).length,
    [periodActivities],
  );

  const completedCourses = useMemo(
    () =>
      courses.filter((course) => {
        const date = getDate(course);
        return isCompleted(course) && (!date || date >= startDate);
      }).length,
    [courses, startDate],
  );

  const averageSession = useMemo(() => {
    const durations = periodActivities
      .map((activity) =>
        Number(
          activity.durationMinutes ??
            activity.sessionDuration ??
            activity.duration ??
            0,
        ),
      )
      .filter((value) => Number.isFinite(value) && value > 0);

    if (!durations.length) return null;

    const average =
      durations.reduce((sum, value) => sum + value, 0) / durations.length;

    const hours = Math.floor(average / 60);
    const minutes = Math.floor(average % 60);
    const seconds = Math.round((average * 60) % 60);

    return hours ? `${hours}h ${minutes}m` : `${minutes}m ${seconds}s`;
  }, [periodActivities]);

  const roleCounts = useMemo(
    () => ({
      students: students.length,
      teachers: teachers.length,
      admins: adminRecords.length,
      total: students.length + teachers.length + adminRecords.length,
    }),
    [students, teachers, adminRecords],
  );

  const totalActivity = periodActivities.length;

  const activityChange = useMemo(() => {
    const previousStart = new Date(startDate);
    previousStart.setDate(previousStart.getDate() - (period === "7" ? 7 : 30));

    const previousEnd = new Date(startDate);
    previousEnd.setMilliseconds(previousEnd.getMilliseconds() - 1);

    const previous = allActivities.filter((activity) => {
      const date = getDate(activity);
      return date && date >= previousStart && date <= previousEnd;
    }).length;

    if (!previous) {
      return totalActivity ? "New activity" : "No activity yet";
    }

    const change = ((totalActivity - previous) / previous) * 100;

    return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
  }, [allActivities, startDate, period, totalActivity]);

  const topActivities = useMemo(() => {
    const days = topPeriod === "week" ? 7 : topPeriod === "month" ? 30 : 365;

    const start = new Date();
    start.setDate(start.getDate() - days);
    start.setHours(0, 0, 0, 0);

    return allActivities.filter((activity) => {
      const date = getDate(activity);
      return date && date >= start && date <= new Date();
    });
  }, [allActivities, topPeriod]);

  const allEvents = useMemo(() => [...events, ...exams], [events, exams]);

  const insights = useMemo(() => {
    const studentCount = students.length;
    const courseCount = courses.length;
    const activityCount = periodActivities.length;

    if (!studentCount && !courseCount && !activityCount) {
      return {
        title: "Your platform is ready",
        text: "Activity insights will become available when students and teachers begin using the platform.",
      };
    }

    if (activityCount > 0) {
      return {
        title: "Platform engagement",
        text: `${formatNumber(activityCount)} activity records have been recorded during the selected period.`,
      };
    }

    return {
      title: "Activity tracking is ready",
      text: "New activity records will appear here as users interact with courses and platform features.",
    };
  }, [students, courses, periodActivities]);

  const totalRevenue = useMemo(
    () =>
      periodActivities.reduce((sum, activity) => {
        const type = getActivityType(activity);
        if (!type.includes("payment")) return sum;
        return sum + getAmount(activity);
      }, 0),
    [periodActivities],
  );

  return (
    <AdminDashboardLayout>
      <div className="activity-page relative min-h-full w-full overflow-x-hidden px-3 py-4 font-sans sm:px-4 sm:py-5 xl:px-5">
        {/* Heading */}
        <div className="relative mb-4 overflow-hidden">
          <div className="pointer-events-none absolute -right-8 -top-16 h-48 w-48 rounded-full  blur-3xl" />

          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2 text-[10px] text-[#71808B]">
                <span className="text-[#345A70]">⌂</span>
                <span>Dashboard</span>
                <FaArrowRight className="text-[8px]" />
                <span className="font-semibold text-[#345A70]">
                  Activity Overview
                </span>
              </div>

              <h1 className="font-serif text-[27px] font-bold leading-tight text-[#071739] sm:text-[31px]">
                Activity Overview
              </h1>

              <p className="mt-1 text-[11px] text-[#486382] sm:text-[12px]">
                Track and monitor all platform activities in real-time.
              </p>
            </div>

            <div className="flex h-[38px] shrink-0 items-center gap-2 rounded-xl border border-[#E9E9E5] bg-white px-3 shadow-sm">
              <FaCalendarAlt className="text-[13px] text-[#486382]" />

              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="cursor-pointer bg-transparent text-[10px] font-semibold text-[#345A70] outline-none"
                aria-label="Select activity period"
              >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Four statistic cards: one row on desktop */}
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            title="Active Users"
            value={formatNumber(activeUsers)}
            change={activityChange}
            icon={FaUsers}
            iconStyle="bg-[#EAF0F2] text-[#345A70]"
            trendColor="#729DB2"
            variant={0}
            positive={totalActivity > 0}
          />

          <StatCard
            title="Course Views"
            value={formatNumber(courseViews)}
            change={courseViews ? "Recorded views" : "No views yet"}
            icon={FaPlay}
            iconStyle="bg-[#EAF0F2] text-[#486382]"
            trendColor="#729DB2"
            variant={1}
            positive={courseViews > 0}
          />

          <StatCard
            title="Completed Courses"
            value={formatNumber(completedCourses)}
            change={
              completedCourses ? "Recorded completions" : "No completions yet"
            }
            icon={FaCheckSquare}
            iconStyle="bg-[#E8F1EC] text-[#5C9479]"
            trendColor="#A9C7D4"
            variant={2}
            positive={completedCourses > 0}
          />

          <StatCard
            title="Avg. Session Time"
            value={averageSession || "—"}
            change={
              averageSession ? "Based on saved sessions" : "No session data"
            }
            icon={FaClock}
            iconStyle="bg-[#F1E8DD] text-[#A68868]"
            trendColor="#DCC3A5"
            variant={3}
            positive={Boolean(averageSession)}
          />
        </div>

        {/* Middle row: 6 / 3 / 3 columns */}
        <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Activity Trends - 50% */}
          <Panel className="lg:col-span-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FaChartLine className="text-[16px] text-[#345A70]" />
                <h2 className="text-[13px] font-bold text-[#071739]">
                  Activity Trends
                </h2>
              </div>

              <div className="flex items-center gap-1">
                {[
                  ["users", "Users"],
                  ["courses", "Courses"],
                  ["revenue", "Revenue"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMetric(value)}
                    className={`rounded-lg px-2.5 py-1.5 text-[9px] transition ${
                      metric === value
                        ? "bg-[#345A70] font-bold text-white"
                        : "text-[#71808B] hover:bg-[#F1F4F5]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <ActivityLineChart
              activities={periodActivities}
              payments={payments}
              courses={courses}
              period={period}
              metric={metric}
            />
          </Panel>

          {/* Activity by Role - 25% */}
          <Panel className="lg:col-span-3">
            <PanelTitle icon={FaChartPie} title="Activity by Role" />

            <ActivityDonut
              students={roleCounts.students}
              teachers={roleCounts.teachers}
              admins={roleCounts.admins}
              total={roleCounts.total}
            />

            <p className="mt-1 text-center text-[9px] text-[#899198]">
              Distribution based on saved user records.
            </p>
          </Panel>

          {/* Live Activity Feed - 25% */}
          <Panel className="lg:col-span-3">
            <PanelTitle
              icon={FaStar}
              title="Live Activity Feed"
              action="View All"
              onAction={() => {
                window.dispatchEvent(
                  new CustomEvent("edusphere:open-activities"),
                );
              }}
            />

            <ActivityFeed activities={allActivities} />
          </Panel>
        </div>

        {/* Bottom row: three equal columns */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          {/* Recent Events */}
          <Panel className="lg:col-span-4">
            <PanelTitle
              icon={FaCalendarAlt}
              title="Recent Events"
              action="View Calendar"
              onAction={() => {
                window.dispatchEvent(
                  new CustomEvent("edusphere:open-calendar"),
                );
              }}
            />

            <RecentEvents events={allEvents} />
          </Panel>

          {/* Top Activities */}
          <Panel className="lg:col-span-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FaStar className="text-[15px] text-[#345A70]" />
                <h2 className="text-[13px] font-bold text-[#071739]">
                  Top Activities
                </h2>
              </div>

              <div className="flex items-center gap-1">
                {[
                  ["week", "This Week"],
                  ["month", "This Month"],
                  ["year", "This Year"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTopPeriod(value)}
                    className={`rounded-lg px-2 py-1.5 text-[9px] transition ${
                      topPeriod === value
                        ? "bg-[#EAF0F2] font-bold text-[#345A70]"
                        : "text-[#71808B] hover:bg-[#F3F6F6]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <TopActivities activities={topActivities} />
          </Panel>

          {/* AI Insights */}
          <Panel className="ai-insights-card relative overflow-hidden border-[#E5ECEE] bg-gradient-to-br from-[#F4F7F7] to-[#E7EFF1] lg:col-span-4">
            <div className="pointer-events-none absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-white/70 blur-2xl" />

            <div className="relative">
              <div className="mb-5 flex items-center gap-2">
                <FaRobot className="text-xl text-[#345A70]" />

                <h2 className="text-[13px] font-bold text-[#071739]">
                  AI Insights
                </h2>

                <span className="ml-auto rounded-full bg-[#DCC3A5] px-2.5 py-1 text-[9px] font-bold text-white">
                  Beta
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-white/80 text-[#486382] shadow-sm">
                  <FaLightbulb className="text-[32px]" />
                </div>

                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-[#071739]">
                    {insights.title}
                  </p>

                  <p className="mt-2 text-[10px] leading-5 text-[#526575]">
                    {insights.text}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-white/70 p-3">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#71808B]">Total activities</span>
                  <strong className="text-[#071739]">
                    {formatNumber(totalActivity)}
                  </strong>
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="text-[#71808B]">Registered students</span>
                  <strong className="text-[#071739]">
                    {formatNumber(students.length)}
                  </strong>
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="text-[#71808B]">Courses</span>
                  <strong className="text-[#071739]">
                    {formatNumber(courses.length)}
                  </strong>
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="text-[#71808B]">Recorded revenue</span>
                  <strong className="text-[#071739]">
                    {formatNumber(totalRevenue)}
                  </strong>
                </div>
              </div>

              <p className="mt-3 text-[9px] leading-5 text-[#899198]">
                Insights are generated from available LocalStorage records.
                Predictive AI analysis can be connected later.
              </p>
            </div>
          </Panel>
        </div>
      </div>

      <style>{`
        /* Mini charts: continuous moving wave */
        .mini-line {
          stroke-dasharray: 100;
          stroke-dashoffset: 0;
          animation: miniWaveFlow 4s linear infinite;
        }

        .mini-area {
          transform-origin: center;
          animation: miniAreaFlow 4s ease-in-out infinite;
        }

        .mini-dot {
          animation: miniDotMove 2.5s ease-in-out infinite alternate;
        }

        .mini-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: miniPulse 1.8s ease-out infinite;
        }

        @keyframes miniWaveFlow {
          0% {
            stroke-dashoffset: 100;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }

        @keyframes miniAreaFlow {
          0%, 100% {
            opacity: 0.55;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes miniDotMove {
          0% {
            opacity: 0.55;
            r: 2.2;
          }
          100% {
            opacity: 1;
            r: 3.3;
          }
        }

        @keyframes miniPulse {
          0% {
            transform: scale(0.7);
            opacity: 0.35;
          }
          100% {
            transform: scale(2.2);
            opacity: 0;
          }
        }

        /* Main chart line drawing */
        .activity-line {
          stroke-dasharray: 100;
          stroke-dashoffset: 100;
          animation: activityLineDraw 1.8s ease forwards;
        }

        .activity-line-secondary {
          animation-delay: 0.25s;
        }

        @keyframes activityLineDraw {
          to {
            stroke-dashoffset: 0;
          }
        }

        /* Top activities bars */
        .top-activity-bar {
          animation: barGrow 1.1s ease both;
          transform-origin: left;
        }

        @keyframes barGrow {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .mini-line,
          .mini-area,
          .mini-dot,
          .mini-pulse,
          .activity-line,
          .top-activity-bar {
            animation: none !important;
          }
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
