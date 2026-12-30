import React, { useEffect, useMemo, useState } from "react";
import AdminDashboardLayout from "../../layouts/AdminLayout";
import {
  FaUsers,
  FaBookOpen,
  FaWallet,
  FaCheckCircle,
  FaChartLine,
  FaGraduationCap,
  FaUserTie,
  FaRobot,
  FaDownload,
  FaCalendarAlt,
  FaArrowUp,
  FaArrowRight,
  FaChartPie,
  FaMoneyBillWave,
  FaLightbulb,
} from "react-icons/fa";
const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  courses: "smartEducationCourses",
  payments: "smartEducationPayments",
  grades: "smartEducationGrades",
  exams: "smartEducationExams",
  activities: "smartEducationActivities",
};
const COLORS = {
  navy: "#071739",
  blue: "#486382",
  darkBlue: "#345A70",
  beige: "#A68868",
  paleBlue: "#DCE8EC",
  lightBlue: "#A9C7D4",
  border: "#E9E9E5",
  muted: "#71808B",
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
const numberFormat = (value) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);
const moneyFormat = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
const getCourseName = (course, index) =>
  course.title || course.name || course.courseName || `Course ${index + 1}`;
const getDate = (record) => {
  const value =
    record.createdAt ||
    record.date ||
    record.paymentDate ||
    record.enrolledAt ||
    record.updatedAt;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
const getAmount = (payment) =>
  Number(
    payment.amount ?? payment.total ?? payment.price ?? payment.paidAmount ?? 0,
  ) || 0;
const isPaid = (payment) =>
  ["paid", "completed", "success", "successful"].includes(
    String(payment.status || "").toLowerCase(),
  );
function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#E9E9E5] bg-white p-4 shadow-sm sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}
function PanelTitle({ icon: Icon, title, action, onAction }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <Icon className="text-lg text-[#345A70]" />
        <h2 className="text-[14px] font-bold text-[#071739]">{title}</h2>
      </div>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-2 text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
        >
          {action}
          <FaArrowRight />
        </button>
      )}
    </div>
  );
}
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
  subtitle,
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
          {subtitle}
        </p>
      </div>

      <div className="hidden shrink-0 md:block">
        <MiniTrend color={trendColor} variant={variant} />
      </div>
    </div>
  );
}
function EmptyChart({ message }) {
  return (
    <div className="flex min-h-[210px] flex-col items-center justify-center text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF0F2] text-[#486382]">
        <FaChartLine className="text-xl" />
      </div>
      <p className="text-[12px] font-semibold text-[#071739]">
        No data available yet
      </p>
      <p className="mt-1 max-w-xs text-[10px] leading-5 text-[#899198]">
        {message}
      </p>
    </div>
  );
}
function LineChart({ datasets, labels, emptyMessage }) {
  const hasData = datasets.some((set) => set.values.some((value) => value > 0));
  if (!hasData) return <EmptyChart message={emptyMessage} />;
  const width = 700;
  const height = 245;
  const left = 45;
  const right = 12;
  const top = 15;
  const bottom = 35;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const allValues = datasets.flatMap((set) => set.values);
  const maxValue = Math.max(...allValues, 1);
  const roundedMax = Math.ceil(maxValue / 5) * 5 || 5;
  const getX = (index) =>
    left + (index * chartWidth) / Math.max(labels.length - 1, 1);
  const getY = (value) =>
    top + chartHeight - (value / roundedMax) * chartHeight;
  return (
    <div className="w-full overflow-hidden">
      <div className="mb-3 flex flex-wrap justify-end gap-4">
        {datasets.map((set) => (
          <span
            key={set.name}
            className="flex items-center gap-1.5 text-[10px] text-[#71808B]"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: set.color }}
            />
            {set.name}
          </span>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Platform growth line chart"
      >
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
                stroke="#E9EDEF"
                strokeWidth="1"
              />
              <text
                x={left - 9}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#71808B"
              >
                {numberFormat(value)}
              </text>
            </g>
          );
        })}
        {datasets.map((set) => {
          const points = set.values
            .map((value, index) => `${getX(index)},${getY(value)}`)
            .join(" ");
          const areaPoints = [
            `${getX(0)},${getY(0)}`,
            points,
            `${getX(set.values.length - 1)},${getY(0)}`,
          ].join(" ");
          return (
            <g key={set.name}>
              <polygon points={areaPoints} fill={set.color} opacity="0.07" />
              <polyline
                points={points}
                fill="none"
                stroke={set.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="chart-line"
              />
              {set.values.map((value, index) => (
                <circle
                  key={index}
                  cx={getX(index)}
                  cy={getY(value)}
                  r="4"
                  fill={set.color}
                  stroke="white"
                  strokeWidth="1.5"
                >
                  <title>
                    {labels[index]}: {numberFormat(value)}
                  </title>
                </circle>
              ))}
            </g>
          );
        })}
        {labels.map((label, index) => (
          <text
            key={label}
            x={getX(index)}
            y={height - 9}
            textAnchor="middle"
            fontSize="10"
            fill="#71808B"
          >
            {label}
          </text>
        ))}
      </svg>
    </div>
  );
}
function DonutChart({ students, teachers, admins, total }) {
  const values = [
    { name: "Students", value: students, color: "#345A70" },
    { name: "Teachers", value: teachers, color: "#A9C7D4" },
    { name: "Admins", value: admins, color: "#DCC3A5" },
  ];
  const circumference = 2 * Math.PI * 43;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center justify-center gap-5 py-3">
      <div className="relative h-[165px] w-[165px] shrink-0">
        <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
          <circle
            cx="55"
            cy="55"
            r="43"
            fill="none"
            stroke="#EDF0F0"
            strokeWidth="13"
          />
          {total > 0 &&
            values.map((item) => {
              const length = (item.value / total) * circumference;
              const circle = (
                <circle
                  key={item.name}
                  cx="55"
                  cy="55"
                  r="43"
                  fill="none"
                  stroke={item.color}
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
          <strong className="text-[21px] text-[#071739]">
            {numberFormat(total)}
          </strong>
          <span className="text-[9px] text-[#71808B]">Total Users</span>
        </div>
      </div>
      <div className="flex min-w-[120px] flex-1 flex-col gap-4">
        {values.map((item) => {
          const percentage = total ? (item.value / total) * 100 : 0;
          return (
            <div key={item.name} className="flex items-start gap-2">
              <span
                className="mt-1 h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <div>
                <p className="text-[10px] text-[#71808B]">{item.name}</p>
                <strong className="text-[13px] text-[#071739]">
                  {percentage.toFixed(1)}%
                </strong>
                <span className="ml-1 text-[9px] text-[#899198]">
                  ({numberFormat(item.value)})
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
function BarChart({ items }) {
  const hasData = items.some((item) => item.value > 0);
  if (!hasData) {
    return (
      <EmptyChart message="Course performance will appear after grades and exam results are recorded." />
    );
  }
  const max = Math.max(...items.map((item) => item.value), 100);
  return (
    <div className="flex h-[230px] items-end justify-around gap-3 border-b border-[#E9EDEF] px-1 pb-1">
      {items.map((item) => {
        const height = Math.max((item.value / max) * 170, 3);
        return (
          <div
            key={item.name}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
          >
            <span className="mb-2 text-[10px] font-bold text-[#526575]">
              {item.value.toFixed(1)}%
            </span>
            <div
              className="w-full max-w-[48px] rounded-t-lg transition-all duration-700"
              style={{
                height: `${height}px`,
                backgroundColor: item.color,
              }}
              title={`${item.name}: ${item.value.toFixed(1)}%`}
            />
            <span className="mt-2 w-full truncate text-center text-[9px] text-[#71808B]">
              {item.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
function RevenueChart({ payments }) {
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return {
      month: date.toLocaleString("en-US", { month: "short" }),
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      value: 0,
    };
  });
  payments.filter(isPaid).forEach((payment) => {
    const date = getDate(payment);
    if (!date) return;
    const month = monthly.find(
      (item) =>
        item.monthIndex === date.getMonth() && item.year === date.getFullYear(),
    );
    if (month) month.value += getAmount(payment);
  });
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[10px] text-[#71808B]">
          Paid revenue · Last 6 months
        </span>
        <strong className="text-[12px] text-[#071739]">
          {moneyFormat(monthly.reduce((sum, item) => sum + item.value, 0))}
        </strong>
      </div>
      <LineChart
        labels={monthly.map((item) => item.month)}
        datasets={[
          {
            name: "Revenue",
            color: "#486382",
            values: monthly.map((item) => item.value),
          },
        ]}
        emptyMessage="Paid payment records with an amount and date will appear here."
      />
    </div>
  );
}
export default function SystemAnalytics() {
  const [data, setData] = useState({
    students: [],
    teachers: [],
    courses: [],
    payments: [],
    grades: [],
    exams: [],
  });
  const [period, setPeriod] = useState("12");
  const refreshData = () => {
    setData({
      students: readStorage(STORAGE_KEYS.students),
      teachers: readStorage(STORAGE_KEYS.teachers),
      courses: readStorage(STORAGE_KEYS.courses),
      payments: readStorage(STORAGE_KEYS.payments),
      grades: readStorage(STORAGE_KEYS.grades),
      exams: readStorage(STORAGE_KEYS.exams),
    });
  };
  useEffect(() => {
    refreshData();
    const handleStorage = () => refreshData();
    window.addEventListener("storage", handleStorage);
    // Also refresh when returning to this browser tab.
    window.addEventListener("focus", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleStorage);
    };
  }, []);
  const { students, teachers, courses, payments, grades } = data;
  const activeCourses = useMemo(
    () => courses.filter((course) => course.status !== "inactive"),
    [courses],
  );
  const paidPayments = useMemo(() => payments.filter(isPaid), [payments]);
  const totalRevenue = useMemo(
    () => paidPayments.reduce((sum, payment) => sum + getAmount(payment), 0),
    [paidPayments],
  );
  const totalUsers = students.length + teachers.length;
  const adminCount = [
    ...readStorage("smartEducationAdmins"),
    ...readStorage("smartEducationAdmin"),
  ].length;
  const growthData = useMemo(() => {
    const count = Number(period);
    const months = Array.from({ length: count }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (count - 1 - index));
      return {
        label: date.toLocaleString("en-US", { month: "short" }),
        month: date.getMonth(),
        year: date.getFullYear(),
        students: 0,
        courses: 0,
        revenue: 0,
      };
    });
    students.forEach((student) => {
      const date = getDate(student);
      if (!date) return;
      const item = months.find(
        (month) =>
          month.month === date.getMonth() && month.year === date.getFullYear(),
      );
      if (item) item.students += 1;
    });
    courses.forEach((course) => {
      const date = getDate(course);
      if (!date) return;
      const item = months.find(
        (month) =>
          month.month === date.getMonth() && month.year === date.getFullYear(),
      );
      if (item) item.courses += 1;
    });
    paidPayments.forEach((payment) => {
      const date = getDate(payment);
      if (!date) return;
      const item = months.find(
        (month) =>
          month.month === date.getMonth() && month.year === date.getFullYear(),
      );
      if (item) item.revenue += getAmount(payment);
    });
    return months;
  }, [students, courses, paidPayments, period]);
  const coursePerformance = useMemo(() => {
    return activeCourses.slice(0, 5).map((course, index) => {
      const courseId = String(course.id ?? course.courseId ?? "");
      const courseGrades = grades.filter((grade) => {
        const gradeCourseId = String(
          grade.courseId ?? grade.course_id ?? grade.course?.id ?? "",
        );
        return courseId && gradeCourseId === courseId;
      });
      const scores = courseGrades
        .map((grade) =>
          Number(
            grade.score ??
              grade.marks ??
              grade.obtainedMarks ??
              grade.percentage,
          ),
        )
        .filter((score) => Number.isFinite(score) && score >= 0);
      const average = scores.length
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;
      const colors = ["#A9C7D4", "#BBD3DC", "#DCE8EC", "#DCC3A5", "#C7B096"];
      return {
        name: getCourseName(course, index),
        value: Math.min(100, average),
        color: colors[index % colors.length],
        hasGrades: scores.length > 0,
      };
    });
  }, [activeCourses, grades]);
  const topCourses = useMemo(() => {
    return [...activeCourses]
      .sort((a, b) => {
        const aCount = Number(
          a.studentsCount ?? a.enrolledStudents ?? a.enrollmentCount ?? 0,
        );
        const bCount = Number(
          b.studentsCount ?? b.enrolledStudents ?? b.enrollmentCount ?? 0,
        );
        return bCount - aCount;
      })
      .slice(0, 5);
  }, [activeCourses]);
  const completionRate = useMemo(() => {
    const completed = courses.filter((course) =>
      ["completed", "complete"].includes(
        String(course.status || "").toLowerCase(),
      ),
    ).length;
    return courses.length ? (completed / courses.length) * 100 : 0;
  }, [courses]);
  const exportReport = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total Students", students.length],
      ["Total Teachers", teachers.length],
      ["Total Courses", courses.length],
      ["Active Courses", activeCourses.length],
      ["Total Revenue", totalRevenue],
      ["Paid Payments", paidPayments.length],
      ["Total Users", totalUsers],
      ["Completion Rate", `${completionRate.toFixed(1)}%`],
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "edusphere-system-analytics.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  const today = new Date();
  return (
    <AdminDashboardLayout>
      <div className="min-h-screen w-full  p-3 font-sans sm:p-4 xl:p-5">
        {/* Page heading */}
        <div className="relative mb-6 overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-20 h-48 w-48 rounded-full blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] text-[#71808B]">
                <span>Dashboard</span>
                <FaArrowRight className="text-[8px]" />
                <span className="font-semibold text-[#345A70]">
                  System Analytics
                </span>
              </div>
              <h1 className="font-serif text-[27px] font-bold text-[#071739] sm:text-[32px]">
                System Analytics
              </h1>
              <p className="mt-1 text-[11px] text-[#486382] sm:text-[13px]">
                In-depth insights into your EduSphere platform performance.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-[#E9E9E5] bg-white px-3 py-2 text-[10px] text-[#526575] shadow-sm">
                <FaCalendarAlt className="text-[#486382]" />
                {today.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
              <button
                type="button"
                onClick={exportReport}
                className="flex items-center gap-2 rounded-xl bg-[#345A70] px-4 py-2.5 text-[10px] font-bold text-white shadow-sm transition hover:bg-[#263F52]"
              >
                <FaDownload />
                Export Report
              </button>
            </div>
          </div>
        </div>
        {/* Statistics */}
        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            title="Total Users"
            value={numberFormat(totalUsers + adminCount)}
            subtitle={`${numberFormat(students.length)} students · ${numberFormat(teachers.length)} teachers`}
            icon={FaUsers}
            iconStyle="bg-[#EAF0F2] text-[#345A70]"
            trendColor="#729DB2"
            variant={0}
            positive={totalUsers + adminCount > 0}
          />

          <StatCard
            title="Total Courses"
            value={numberFormat(courses.length)}
            subtitle={`${numberFormat(activeCourses.length)} active courses`}
            icon={FaGraduationCap}
            iconStyle="bg-[#EAF0F2] text-[#486382]"
            trendColor="#729DB2"
            variant={1}
            positive={courses.length > 0}
          />

          <StatCard
            title="Total Revenue"
            value={moneyFormat(totalRevenue)}
            subtitle={`${numberFormat(paidPayments.length)} paid payment records`}
            icon={FaWallet}
            iconStyle="bg-[#F1E8DD] text-[#A68868]"
            trendColor="#DCC3A5"
            variant={2}
            positive={totalRevenue > 0}
          />

          <StatCard
            title="Completion Rate"
            value={`${completionRate.toFixed(1)}%`}
            subtitle="Based on course status records"
            icon={FaCheckCircle}
            iconStyle="bg-[#E8F1EC] text-[#5C9479]"
            trendColor="#A9C7D4"
            variant={3}
            positive={completionRate > 0}
          />
        </div>
        {/* Main charts */}
        <div className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Panel className="xl:col-span-6">
            <PanelTitle icon={FaChartLine} title="Platform Growth" />
            <div className="mb-4 flex justify-end gap-1">
              {[
                ["6", "6M"],
                ["12", "1Y"],
                ["24", "2Y"],
                ["all", "All"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    if (value === "all") {
                      setPeriod("12");
                    } else {
                      setPeriod(value);
                    }
                  }}
                  className={`rounded-md px-2.5 py-1 text-[9px] font-bold transition ${
                    period === value
                      ? "bg-[#DCE8EC] text-[#345A70]"
                      : "text-[#71808B] hover:bg-[#F1F5F6]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <LineChart
              labels={growthData.map((item) => item.label)}
              datasets={[
                {
                  name: "Students",
                  color: "#345A70",
                  values: growthData.map((item) => item.students),
                },
                {
                  name: "Courses",
                  color: "#A9C7D4",
                  values: growthData.map((item) => item.courses),
                },
                {
                  name: "Revenue",
                  color: "#DCC3A5",
                  values: growthData.map((item) => item.revenue),
                },
              ]}
              emptyMessage="New student, course and paid payment records will appear here over time."
            />
          </Panel>
          <Panel className="xl:col-span-3">
            <PanelTitle icon={FaChartPie} title="User Distribution" />
            <DonutChart
              students={students.length}
              teachers={teachers.length}
              admins={adminCount}
              total={totalUsers + adminCount}
            />
            <p className="mt-2 text-center text-[9px] text-[#899198]">
              Calculated from saved user records.
            </p>
          </Panel>
          <Panel className="xl:col-span-3">
            <PanelTitle icon={FaGraduationCap} title="Course Performance" />
            <BarChart items={coursePerformance} />
            <p className="mt-3 text-[9px] leading-5 text-[#899198]">
              Average scores are calculated from the Grades records linked to
              each course. Courses without grades are not represented as
              completed performance data.
            </p>
          </Panel>
        </div>
        {/* Bottom panels */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Panel className="xl:col-span-4">
            <PanelTitle icon={FaMoneyBillWave} title="Revenue Analytics" />
            <RevenueChart payments={payments} />
          </Panel>
          <Panel className="xl:col-span-4">
            <PanelTitle icon={FaBookOpen} title="Top Courses" />
            {topCourses.length === 0 ? (
              <EmptyChart message="Create courses to see the most enrolled courses here." />
            ) : (
              <div className="space-y-4">
                {topCourses.map((course, index) => {
                  const enrollment = Number(
                    course.studentsCount ??
                      course.enrolledStudents ??
                      course.enrollmentCount ??
                      0,
                  );
                  return (
                    <div
                      key={course.id || index}
                      className="flex items-center gap-3"
                    >
                      <span className="w-5 text-center text-[11px] font-bold text-[#345A70]">
                        {index + 1}
                      </span>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EAF0F2] text-[10px] font-bold text-[#486382]">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold text-[#071739]">
                          {getCourseName(course, index)}
                        </p>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EDF0F0]">
                          <div
                            className="h-full rounded-full bg-[#A9C7D4]"
                            style={{
                              width: `${
                                topCourses[0]
                                  ? Math.min(
                                      100,
                                      (enrollment /
                                        Math.max(
                                          Number(
                                            topCourses[0].studentsCount ??
                                              topCourses[0].enrolledStudents ??
                                              topCourses[0].enrollmentCount ??
                                              0,
                                          ),
                                          1,
                                        )) *
                                        100,
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                      <strong className="text-[10px] text-[#071739]">
                        {numberFormat(enrollment)}
                      </strong>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="mt-4 text-[9px] text-[#899198]">
              Ranked by enrollment counts stored in course records.
            </p>
          </Panel>
          <Panel className="ai-insights-card relative overflow-hidden bg-gradient-to-br from-[#F4F7F7] to-[#E7EFF1] xl:col-span-4">
            <div className="pointer-events-none absolute -bottom-10 -right-8 h-36 w-36 rounded-full bg-white/60 blur-2xl" />
            <div className="relative">
              <div className="mb-5 flex items-center gap-2">
                <FaRobot className="text-xl text-[#345A70]" />
                <h2 className="text-[14px] font-bold text-[#071739]">
                  AI Insights
                </h2>
                <span className="ml-auto rounded-full bg-[#DCC3A5] px-2 py-1 text-[9px] font-bold text-white">
                  Beta
                </span>
              </div>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[#486382] shadow-sm">
                  <FaLightbulb className="text-2xl" />
                </div>
                <div>
                  <p className="text-[12px] font-bold text-[#071739]">
                    Platform Overview
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-[#526575]">
                    Your platform has {numberFormat(totalUsers + adminCount)}{" "}
                    recorded users and {numberFormat(activeCourses.length)}{" "}
                    active courses.
                  </p>
                </div>
              </div>
              <div className="space-y-2 rounded-xl bg-white/70 p-3">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#71808B]">Students</span>
                  <strong className="text-[#071739]">
                    {numberFormat(students.length)}
                  </strong>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#71808B]">Teachers</span>
                  <strong className="text-[#071739]">
                    {numberFormat(teachers.length)}
                  </strong>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#71808B]">Paid Revenue</span>
                  <strong className="text-[#071739]">
                    {moneyFormat(totalRevenue)}
                  </strong>
                </div>
              </div>
              <p className="mt-3 text-[9px] leading-5 text-[#899198]">
                These are data-based summaries, not AI-generated predictions.
                Predictive insights can be connected later.
              </p>
            </div>
          </Panel>
        </div>
      </div>
      <style>{`
        .chart-line {
          stroke-dasharray: 1200;
          stroke-dashoffset: 1200;
          animation: drawChartLine 1.4s ease forwards;
        }
        @keyframes drawChartLine {
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </AdminDashboardLayout>
  );
}
