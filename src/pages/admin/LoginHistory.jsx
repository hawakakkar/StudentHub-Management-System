import { useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  FaShieldAlt,
  FaUsers,
  FaCheckCircle,
  FaExclamationTriangle,
  FaClock,
  FaCalendarAlt,
  FaChartBar,
  FaDesktop,
  FaMobileAlt,
  FaTabletAlt,
  FaSearch,
  FaDownload,
  FaListUl,
  FaMapMarkerAlt,
  FaChevronDown,
} from "react-icons/fa";

const STORAGE_KEY = "lms_login_history";

const initialLogins = [
  {
    id: 1,
    date: "2025-06-30T14:32:00",
    user: "Ahmad Rahimi",
    role: "Student",
    device: "Chrome on Windows",
    deviceType: "Desktop",
    ip: "192.168.1.105",
    location: "Tehran, IR",
    status: "Success",
  },
  {
    id: 2,
    date: "2025-06-30T14:20:00",
    user: "Sara Mohammadi",
    role: "Student",
    device: "Mobile App",
    deviceType: "Mobile",
    ip: "192.168.1.120",
    location: "Tehran, IR",
    status: "Success",
  },
  {
    id: 3,
    date: "2025-06-30T13:50:00",
    user: "Ali Rezaei",
    role: "Instructor",
    device: "Chrome on Mac",
    deviceType: "Desktop",
    ip: "192.168.1.98",
    location: "Tehran, IR",
    status: "Success",
  },
  {
    id: 4,
    date: "2025-06-30T13:45:00",
    user: "Fatemeh Karimi",
    role: "Admin",
    device: "Edge on Windows",
    deviceType: "Desktop",
    ip: "192.168.1.110",
    location: "Tehran, IR",
    status: "Success",
  },
  {
    id: 5,
    date: "2025-06-30T12:30:00",
    user: "Admin",
    role: "Admin",
    device: "Chrome on Windows",
    deviceType: "Desktop",
    ip: "192.168.1.101",
    location: "Tehran, IR",
    status: "Failed",
  },
  {
    id: 6,
    date: "2025-06-29T16:20:00",
    user: "Maryam Ahmadi",
    role: "Student",
    device: "Safari on iPhone",
    deviceType: "Mobile",
    ip: "192.168.1.115",
    location: "Kabul, AF",
    status: "Success",
  },
  {
    id: 7,
    date: "2025-06-29T11:10:00",
    user: "Omid Hassan",
    role: "Instructor",
    device: "Chrome on Windows",
    deviceType: "Desktop",
    ip: "192.168.1.130",
    location: "Kabul, AF",
    status: "Success",
  },
  {
    id: 8,
    date: "2025-06-28T09:40:00",
    user: "Unknown User",
    role: "Student",
    device: "Firefox on Linux",
    deviceType: "Desktop",
    ip: "192.168.1.150",
    location: "Unknown",
    status: "Failed",
  },
];

const getInitialLogins = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.error("Could not read login history:", error);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialLogins));
  return initialLogins;
};

function StatCard({ title, value, change, icon, color, trend }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E5EDF3] p-5 shadow-sm min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[#71808B]">{title}</p>

          <div className="flex items-center gap-2 mt-2">
            <h2 className="text-2xl font-bold text-[#173B65]">
              {value.toLocaleString()}
            </h2>

            <span
              className={`text-xs font-semibold ${
                trend === "down" ? "text-red-500" : "text-green-600"
              }`}
            >
              {trend === "down" ? "↓" : "↑"} {change}
            </span>
          </div>
        </div>

        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-4 h-7 flex items-end gap-1">
        {[20, 35, 25, 45, 32, 50, 38, 65, 48, 75, 58, 90].map(
          (height, index) => (
            <div
              key={index}
              className="flex-1 rounded-t"
              style={{
                height: `${height}%`,
                backgroundColor: color.includes("blue")
                  ? "#83B8D7"
                  : color.includes("green")
                  ? "#78C8AD"
                  : color.includes("orange")
                  ? "#F0B46F"
                  : "#B99BD8",
              }}
            />
          )
        )}
      </div>
    </div>
  );
}

function Panel({ title, icon, children }) {
  return (
    <section className="bg-white rounded-2xl border border-[#E5EDF3] shadow-sm p-5 min-w-0">
      <div className="flex items-center gap-2 mb-5">
        <span className="text-[#2879A9]">{icon}</span>
        <h2 className="font-bold text-[#173B65] text-lg">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function LoginTrendChart() {
  const successful = [480, 520, 620, 580, 550, 630, 750, 590, 720, 610, 680, 850, 740];
  const failed = [120, 110, 145, 130, 90, 110, 115, 130, 150, 135, 160, 140, 150];

  const makePoints = (values) =>
    values
      .map((value, index) => {
        const x = 35 + index * 44;
        const y = 165 - (value / 1000) * 145;
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <Panel
      title="Login Activity Trend"
      icon={<FaChartBar />}
    >
      <div className="flex items-center gap-5 mb-4 text-xs text-[#64788A]">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#398FC8]" />
          Successful
        </span>

        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#E8A04F]" />
          Failed
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 570 215"
          className="w-full min-w-[450px]"
          role="img"
          aria-label="Login activity trend chart"
        >
          {[20, 55, 90, 125, 165].map((y, index) => (
            <g key={y}>
              <line
                x1="35"
                y1={y}
                x2="555"
                y2={y}
                stroke="#E8EEF3"
                strokeDasharray="4 4"
              />
              <text
                x="27"
                y={y + 4}
                textAnchor="end"
                fill="#7B8C99"
                fontSize="10"
              >
                {[1000, 750, 500, 250, 0][index]}
              </text>
            </g>
          ))}

          <polygon
            points={`35,165 ${makePoints(successful)} 563,165`}
            fill="#D9EDF9"
            opacity="0.7"
          />

          <polyline
            points={makePoints(successful)}
            fill="none"
            stroke="#398FC8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={makePoints(failed)}
            fill="none"
            stroke="#E8A04F"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {successful.map((value, index) => (
            <circle
              key={index}
              cx={35 + index * 44}
              cy={165 - (value / 1000) * 145}
              r="3"
              fill="#398FC8"
            />
          ))}

          {["Jun 01", "Jun 07", "Jun 13", "Jun 19", "Jun 25", "Jun 30"].map(
            (label, index) => (
              <text
                key={label}
                x={35 + index * 104}
                y="193"
                textAnchor="middle"
                fill="#71808B"
                fontSize="10"
              >
                {label}
              </text>
            )
          )}
        </svg>
      </div>
    </Panel>
  );
}

function LoginDevices({ logs }) {
  const total = logs.length || 1;

  const desktop = logs.filter((log) => log.deviceType === "Desktop").length;
  const mobile = logs.filter((log) => log.deviceType === "Mobile").length;
  const tablet = logs.filter((log) => log.deviceType === "Tablet").length;

  const desktopPercent = Math.round((desktop / total) * 100);
  const mobilePercent = Math.round((mobile / total) * 100);
  const tabletPercent = Math.max(0, 100 - desktopPercent - mobilePercent);

  return (
    <Panel title="Login Devices" icon={<FaDesktop />}>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-7">
        <div
          className="w-40 h-40 rounded-full flex items-center justify-center shrink-0"
          style={{
            background: `conic-gradient(
              #398FC8 0% ${desktopPercent}%,
              #58BFA2 ${desktopPercent}% ${desktopPercent + mobilePercent}%,
              #A77ACB ${desktopPercent + mobilePercent}% 100%
            )`,
          }}
        >
          <div className="w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-[#173B65]">
              {logs.length.toLocaleString()}
            </span>
            <span className="text-xs text-[#71808B]">Total</span>
          </div>
        </div>

        <div className="w-full space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="flex items-center gap-2 text-[#526575]">
              <FaDesktop className="text-[#398FC8]" />
              Desktop
            </span>
            <strong className="text-[#173B65]">{desktopPercent}%</strong>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="flex items-center gap-2 text-[#526575]">
              <FaMobileAlt className="text-[#58BFA2]" />
              Mobile
            </span>
            <strong className="text-[#173B65]">{mobilePercent}%</strong>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="flex items-center gap-2 text-[#526575]">
              <FaTabletAlt className="text-[#A77ACB]" />
              Tablet
            </span>
            <strong className="text-[#173B65]">{tabletPercent}%</strong>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function LoginHistory() {
  const [logs, setLogs] = useState(getInitialLogins);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [period, setPeriod] = useState("30");
  const [statusFilter, setStatusFilter] = useState("All");

  const saveLogs = (updatedLogs) => {
    setLogs(updatedLogs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLogs));
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch = [
        log.user,
        log.role,
        log.device,
        log.ip,
        log.location,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search.toLowerCase())
      );

      const matchesRole =
        roleFilter === "All" || log.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || log.status === statusFilter;

      const age = (Date.now() - new Date(log.date).getTime()) / 86400000;

      const matchesPeriod =
        period === "All" || (age >= 0 && age <= Number(period));

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus &&
        matchesPeriod
      );
    });
  }, [logs, search, roleFilter, statusFilter, period]);

  const successfulCount = logs.filter(
    (log) => log.status === "Success"
  ).length;

  const failedCount = logs.filter(
    (log) => log.status === "Failed"
  ).length;

  const uniqueUsers = new Set(logs.map((log) => log.user)).size;

  const exportCSV = () => {
    const headers = [
      "Date & Time",
      "User",
      "Role",
      "Device",
      "IP Address",
      "Location",
      "Status",
    ];

    const rows = filteredLogs.map((log) => [
      new Date(log.date).toLocaleString(),
      log.user,
      log.role,
      log.device,
      log.ip,
      log.location,
      log.status,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "login-history.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <AdminLayout>
      <div className="space-y-6 pb-8">

        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-[#45A5D1] text-white flex items-center justify-center shadow-md">
              <FaShieldAlt className="text-4xl" />
            </div>

            <div>
              <p className="text-sm text-[#3985A9] font-medium">
                Security & Logs
              </p>

              <h1 className="text-3xl font-bold text-[#174D82] mt-1">
                Login History
              </h1>

              <p className="text-sm text-[#71808B] mt-1">
                Track and monitor all login activities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#DCE7EF] rounded-xl px-4 py-3">
            <FaCalendarAlt className="text-[#54758D]" />

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-transparent outline-none text-sm text-[#173B65]"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="All">All Time</option>
            </select>

            <FaChevronDown className="text-xs text-[#71808B]" />
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Logins"
            value={logs.length}
            change="12%"
            trend="up"
            icon={<FaUsers className="text-2xl" />}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            title="Successful Logins"
            value={successfulCount}
            change="13%"
            trend="up"
            icon={<FaCheckCircle className="text-2xl" />}
            color="bg-green-100 text-green-600"
          />

          <StatCard
            title="Failed Logins"
            value={failedCount}
            change="5%"
            trend="down"
            icon={<FaExclamationTriangle className="text-2xl" />}
            color="bg-orange-100 text-orange-600"
          />

          <StatCard
            title="Unique Users"
            value={uniqueUsers}
            change="10%"
            trend="up"
            icon={<FaClock className="text-2xl" />}
            color="bg-purple-100 text-purple-600"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
          <div className="xl:col-span-3">
            <LoginTrendChart />
          </div>

          <div className="xl:col-span-2">
            <LoginDevices logs={logs} />
          </div>
        </div>

        {/* Recent Login Activity */}
        <Panel title="Recent Login Activity" icon={<FaListUl />}>
          {/* Filters */}
          <div className="flex flex-col lg:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A2AE]" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by user, device, IP or location..."
                className="w-full border border-[#DCE6ED] rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-[#398FC8]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="border border-[#DCE6ED] rounded-xl px-4 py-3 text-sm text-[#526575] outline-none"
            >
              <option value="All">All Roles</option>
              <option value="Student">Student</option>
              <option value="Instructor">Instructor</option>
              <option value="Admin">Admin</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-[#DCE6ED] rounded-xl px-4 py-3 text-sm text-[#526575] outline-none"
            >
              <option value="All">All Status</option>
              <option value="Success">Success</option>
              <option value="Failed">Failed</option>
            </select>

            <button
              onClick={exportCSV}
              className="flex items-center justify-center gap-2 bg-[#345A70] text-white px-5 py-3 rounded-xl text-sm hover:bg-[#29495D]"
            >
              <FaDownload />
              Export CSV
            </button>
          </div>

          <div className="flex justify-between items-center mb-3 text-xs text-[#8495A1]">
            <span>{filteredLogs.length} records found</span>
            <span>Showing {filteredLogs.length} records</span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="bg-[#EDF5FA] text-[#536B80] text-xs">
                  <th className="px-4 py-4 rounded-l-lg">Date & Time</th>
                  <th className="px-4 py-4">User</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Device</th>
                  <th className="px-4 py-4">IP Address</th>
                  <th className="px-4 py-4">Location</th>
                  <th className="px-4 py-4 rounded-r-lg">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-[#EDF1F4] hover:bg-[#F7FAFC] transition"
                  >
                    <td className="px-4 py-4 text-xs text-[#526575] whitespace-nowrap">
                      {formatDate(log.date)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#DCECF5] text-[#345A70] flex items-center justify-center font-bold text-xs">
                          {log.user.charAt(0)}
                        </div>

                        <span className="text-sm font-medium text-[#173B65] whitespace-nowrap">
                          {log.user}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          log.role === "Admin"
                            ? "bg-purple-100 text-purple-700"
                            : log.role === "Instructor"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-cyan-100 text-cyan-700"
                        }`}
                      >
                        {log.role}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#526575] whitespace-nowrap">
                      <span className="flex items-center gap-2">
                        {log.deviceType === "Mobile" ? (
                          <FaMobileAlt />
                        ) : log.deviceType === "Tablet" ? (
                          <FaTabletAlt />
                        ) : (
                          <FaDesktop />
                        )}
                        {log.device}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#526575]">
                      {log.ip}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#526575] whitespace-nowrap">
                      <span className="flex items-center gap-2">
                        <FaMapMarkerAlt className="text-[#7D9AAF]" />
                        {log.location}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
                          log.status === "Success"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            log.status === "Success"
                              ? "bg-green-500"
                              : "bg-red-500"
                          }`}
                        />
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredLogs.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center py-12 text-[#8A9AA5]"
                    >
                      No login records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Footer Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3">
            <FaCheckCircle className="text-green-600 text-xl" />
            <div>
              <p className="text-xs text-green-700">Successful Logins</p>
              <p className="font-bold text-green-800">{successfulCount}</p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3">
            <FaExclamationTriangle className="text-red-600 text-xl" />
            <div>
              <p className="text-xs text-red-700">Failed Logins</p>
              <p className="font-bold text-red-800">{failedCount}</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
            <FaUsers className="text-blue-600 text-xl" />
            <div>
              <p className="text-xs text-blue-700">Unique Users</p>
              <p className="font-bold text-blue-800">{uniqueUsers}</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default LoginHistory;