import AdminDashboardLayout from "../../layouts/AdminLayout";
import {
  Users,
  BookOpen,
  GraduationCap,
  CreditCard,
  UserPlus,
  FilePlus,
  CheckCircle,
  Activity,
  BarChart3,
  Eye,
  Pencil,
  Trash2,
  Plus,
  ArrowRight,
} from "lucide-react";

const PRIMARY = "#0953CB";
const DARK = "#082050";

const stats = [
  {
    title: "Total Users",
    value: "8,450",
    change: "12.5%",
    icon: Users,
  },
  {
    title: "Total Courses",
    value: "256",
    change: "8.2%",
    icon: BookOpen,
  },
  {
    title: "Active Students",
    value: "3,210",
    change: "14.8%",
    icon: GraduationCap,
  },
  {
    title: "Total Revenue",
    value: "$24,580",
    change: "18.1%",
    icon: CreditCard,
  },
];

const activities = [
  {
    title: "New user registered",
    description: "Julia Thompson",
    time: "2 min ago",
    icon: UserPlus,
    color: "blue",
  },
  {
    title: "New course added",
    description: "Machine Learning Basics",
    time: "12 min ago",
    icon: BookOpen,
    color: "purple",
  },
  {
    title: "Payment received",
    description: "$120.00 from John Doe",
    time: "1 hour ago",
    icon: CreditCard,
    color: "green",
  },
  {
    title: "New report generated",
    description: "Daily Statistics Report",
    time: "2 hours ago",
    icon: FilePlus,
    color: "blue",
  },
  {
    title: "Role updated",
    description: "User role changed to Instructor",
    time: "3 hours ago",
    icon: Users,
    color: "purple",
  },
];

const courses = [
  {
    id: 1,
    title: "Business Mathematics",
    category: "Mathematics",
    instructor: "Dr. Robert Wilson",
    status: "Published",
    students: "2,450",
    progress: 78,
  },
  {
    id: 2,
    title: "Web Development",
    category: "Programming",
    instructor: "Sarah Johnson",
    status: "Published",
    students: "1,980",
    progress: 72,
  },
  {
    id: 3,
    title: "Data Science Basics",
    category: "Data Science",
    instructor: "Michael Chen",
    status: "Draft",
    students: "1,250",
    progress: 0,
  },
];

const activityColors = {
  blue: "bg-blue-50 text-[#0953CB]",
  purple: "bg-purple-50 text-purple-600",
  green: "bg-emerald-50 text-emerald-600",
};

function Heading({ icon: Icon, children, action }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 whitespace-nowrap text-[16px] font-bold text-[#082050]">
        <Icon size={19} className="shrink-0 text-[#0953CB]" />
        {children}
      </h2>
      {action}
    </div>
  );
}

function AnalyticsChart() {
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const waves = [
    {
      name: "Users",
      color: "#0953CB",
      id: "users",
      path: "M55 112 C90 108 105 70 145 88 S195 115 225 78 S270 55 300 82 S350 100 375 65 S420 42 455 67 S500 83 525 48 S590 27 630 39",
    },
    {
      name: "Courses",
      color: "#082050",
      id: "courses",
      path: "M55 143 C90 130 110 155 145 126 S190 105 225 132 S270 145 300 119 S350 94 375 119 S420 140 455 108 S500 94 525 115 S585 82 630 86",
    },
    {
      name: "Revenue",
      color: "#0953CB",
      id: "revenue",
      path: "M55 174 C90 157 110 181 145 163 S190 137 225 165 S270 180 300 151 S350 128 375 153 S420 173 455 145 S500 123 525 146 S585 112 630 110",
    },
  ];

  return (
    <div className="mt-4 w-full">
      <div className="mb-3 flex items-center justify-center gap-5 text-[11px] font-medium text-[#082050]">
        {waves.map((wave) => (
          <span key={wave.id} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: wave.color }}
            />
            {wave.name}
          </span>
        ))}
      </div>

      <svg
        viewBox="0 0 650 245"
        className="h-auto w-full"
        role="img"
        aria-label="Animated platform analytics chart"
      >
        <defs>
          {waves.map((wave) => (
            <linearGradient
              key={wave.id}
              id={`${wave.id}-area`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={wave.color} stopOpacity=".22" />
              <stop offset="100%" stopColor={wave.color} stopOpacity="0" />
            </linearGradient>
          ))}

          <filter id="waveGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid */}
        {[35, 75, 115, 155, 195].map((y) => (
          <line
            key={y}
            x1="55"
            y1={y}
            x2="635"
            y2={y}
            stroke="#E8EEF8"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
        ))}

        {[55, 170, 285, 400, 515, 630].map((x) => (
          <line
            key={x}
            x1={x}
            y1="35"
            x2={x}
            y2="195"
            stroke="#F1F5FA"
            strokeWidth="1"
          />
        ))}

        {/* Y-axis labels */}
        {["10K", "8K", "6K", "4K", "2K"].map((label, i) => (
          <text
            key={label}
            x="42"
            y={39 + i * 40}
            textAnchor="end"
            fontSize="12"
            fill="#64748B"
          >
            {label}
          </text>
        ))}

        {waves.map((wave, index) => (
          <g key={wave.id}>
            {/* Soft area under wave */}
            <path
              d={`${wave.path} L630 195 L55 195 Z`}
              fill={`url(#${wave.id}-area)`}
            />

            {/* Subtle full wave */}
            <path
              d={wave.path}
              fill="none"
              stroke={wave.color}
              strokeWidth="2"
              opacity=".18"
            />

            {/* Wave color progressively reveals */}
            <path
              d={wave.path}
              fill="none"
              stroke={wave.color}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="900"
              strokeDashoffset="900"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="900"
                to="0"
                dur={`${7 + index * 1.5}s`}
                repeatCount="indefinite"
              />
            </path>

            {/* Moving vertical guide and marker */}
            <g>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="195"
                stroke={wave.color}
                strokeWidth="1"
                strokeDasharray="3 4"
                opacity=".35"
              />

              <circle cx="0" cy="0" r="9" fill={wave.color} opacity=".13" />

              <circle
                cx="0"
                cy="0"
                r="5"
                fill="white"
                stroke={wave.color}
                strokeWidth="3"
                filter="url(#waveGlow)"
              />

              <animateMotion
                dur={`${7 + index * 1.5}s`}
                repeatCount="indefinite"
                path={wave.path}
                rotate="0"
              />
            </g>
          </g>
        ))}

        {/* X-axis */}
        {months.map((month, i) => (
          <text
            key={month}
            x={55 + i * 115}
            y="225"
            textAnchor="middle"
            fontSize="12"
            fill="#475569"
          >
            {month}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminDashboardLayout>
      <main className="min-h-screen w-full space-y-4 bg-[#F4F7FC] p-3 sm:p-4 lg:p-5">
        {/* Welcome Banner */}
        <section className="relative flex h-[142px] items-center overflow-hidden rounded-xl bg-gradient-to-r from-[#082050] via-[#0953CB] to-[#377FCB] px-6 text-white shadow-sm sm:px-7">
          <div className="absolute -right-8 -top-20 h-64 w-64 rounded-full border-[25px] border-white/[0.08]" />

          <div className="absolute right-32 top-0 h-full w-40 -skew-x-12 bg-white/[0.06]" />

          <div className="relative z-10">
            <p className="text-[18px] font-medium text-blue-100">
              Welcome back,
            </p>

            <h1 className="mt-0.5 text-[27px] font-extrabold leading-tight">
              Admin Dashboard 👑
            </h1>

            <p className="mt-2 text-[13px] text-blue-100">
              Here's what's happening with your platform today.
            </p>
          </div>
        </section>

        {/* Statistics Cards */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex h-[110px] items-center gap-4 rounded-xl border border-[#E8EEF8] bg-white px-4 shadow-[0_2px_10px_rgba(8,32,80,0.04)] transition hover:shadow-md"
              >
                <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-[#0953CB]">
                  <Icon size={27} strokeWidth={2.2} />
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h3 className="mt-0.5 text-[25px] font-extrabold leading-tight text-[#082050]">
                    {item.value}
                  </h3>

                  <p className="mt-1 whitespace-nowrap text-[11px] text-slate-400">
                    <span className="font-bold text-emerald-600">
                      ↑ {item.change}
                    </span>{" "}
                    vs last month
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Analytics, Activities and Health */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.8fr_1.05fr_0.85fr]">
          {/* Platform Analytics */}
          <div className="h-[328px] min-w-0 rounded-xl border border-[#E8EEF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,32,80,0.04)]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EEF8] pb-3">
              {/* Title */}
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#0953CB] ring-1 ring-[#0953CB]/10">
                  <BarChart3 size={21} strokeWidth={2.2} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-[15px] font-extrabold tracking-tight text-[#082050]">
                    Platform Analytics
                  </h2>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Overview of platform performance
                  </p>
                </div>
              </div>

              {/* Time Filters */}
              <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[#E8EEF8] bg-[#F7F9FD] p-1">
                {["1M", "3M", "6M", "1Y"].map((period, i) => (
                  <button
                    key={period}
                    className={`min-w-[35px] rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition-all duration-200 ${
                      i === 0
                        ? "bg-[#0953CB] text-white shadow-[0_2px_6px_rgba(9,83,203,0.25)]"
                        : "text-[#082050] hover:bg-white hover:text-[#0953CB]"
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            <AnalyticsChart />
          </div>

          {/* Recent Activities */}
          <div className="h-[328px] min-w-0 rounded-xl border border-[#E8EEF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,32,80,0.04)]">
            <Heading
              icon={Activity}
              action={
                <button className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#0953CB] hover:text-[#082050]">
                  View All
                  <ArrowRight size={13} />
                </button>
              }
            >
              Recent Activities
            </Heading>

            <div className="mt-5 space-y-[17px]">
              {activities.map((activity) => {
                const Icon = activity.icon;

                return (
                  <div
                    key={activity.title}
                    className="flex min-w-0 items-center gap-2.5"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${activityColors[activity.color]}`}
                    >
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-[#082050]">
                        {activity.title}
                      </p>

                      <p className="truncate text-[10px] text-slate-500">
                        {activity.description}
                      </p>
                    </div>

                    <span className="shrink-0 text-[9px] text-slate-400">
                      {activity.time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* System Health */}
          <div className="h-[328px] min-w-0 rounded-xl border border-[#E8EEF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,32,80,0.04)]">
            <Heading icon={GraduationCap}>System Health</Heading>

            <div className="flex flex-col items-center pt-8">
              <div
                className="relative flex h-[160px] w-[160px] items-center justify-center rounded-full"
                style={{
                  background:
                    "conic-gradient(#14B8A6 0% 98%, #E8EEF8 98% 100%)",
                }}
              >
                <div className="flex h-[132px] w-[132px] items-center justify-center rounded-full bg-white">
                  <span className="text-[35px] font-extrabold text-[#082050]">
                    98%
                  </span>
                </div>
              </div>

              <p className="mt-5 flex max-w-[180px] items-center justify-center gap-2 text-center text-[12px] font-semibold text-[#082050]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#14B8A6]" />
                All systems running smoothly
              </p>
            </div>
          </div>
        </section>

        {/* Courses Management */}
        <section className="rounded-xl border border-[#E8EEF8] bg-white p-4 shadow-[0_2px_10px_rgba(8,32,80,0.04)]">
          <Heading
            icon={GraduationCap}
            action={
              <button className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0953CB] px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#082050]">
                <Plus size={15} />
                Add Course
              </button>
            }
          >
            Courses Management
          </Heading>

          <p className="mt-1 text-[11px] text-slate-500">
            Manage your courses and track progress.
          </p>

          {/* Course Statistics */}
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                value: "120",
                label: "Total Courses",
                icon: BookOpen,
              },
              {
                value: "98",
                label: "Published",
                icon: CheckCircle,
              },
              {
                value: "22",
                label: "Draft",
                icon: FilePlus,
              },
              {
                value: "15",
                label: "Pending",
                icon: Activity,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl border border-[#E8EEF8] bg-[#FAFBFE] px-3 py-2.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0953CB]">
                    <Icon size={19} />
                  </div>

                  <div>
                    <p className="text-[19px] font-extrabold leading-tight text-[#082050]">
                      {item.value}
                    </p>

                    <p className="text-[11px] text-slate-500">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Courses Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E8EEF8] text-[11px] font-bold text-[#082050]">
                  {[
                    "#",
                    "Course Title",
                    "Category",
                    "Instructor",
                    "Status",
                    "Students",
                    "Progress",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="px-2.5 py-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {courses.map((course) => (
                  <tr
                    key={course.id}
                    className="border-b border-slate-100 text-[11px] transition hover:bg-[#F6F9FF]"
                  >
                    <td className="px-2.5 py-3 text-slate-500">{course.id}</td>

                    <td className="px-2.5 py-3 font-semibold text-[#082050]">
                      {course.title}
                    </td>

                    <td className="px-2.5 py-3 text-slate-600">
                      {course.category}
                    </td>

                    <td className="px-2.5 py-3 text-slate-600">
                      {course.instructor}
                    </td>

                    <td className="px-2.5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          course.status === "Published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>

                    <td className="px-2.5 py-3 text-slate-600">
                      {course.students}
                    </td>

                    <td className="px-2.5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-600">
                          {course.progress}%
                        </span>

                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-[#0953CB]"
                            style={{
                              width: `${course.progress}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-2.5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          aria-label="View course"
                          className="text-[#0953CB] hover:text-[#082050]"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          aria-label="Edit course"
                          className="text-[#0953CB] hover:text-[#082050]"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          aria-label="Delete course"
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AdminDashboardLayout>
  );
}
