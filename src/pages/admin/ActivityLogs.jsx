
import { useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  FaSearch,
  FaDownload,
  FaCalendarAlt,
  FaUsers,
  FaSignInAlt,
  FaCogs,
  FaShieldAlt,
  FaFilter,
  FaEye,
  FaChevronLeft,
  FaChevronRight,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaClipboardList,
  FaRedo,
} from "react-icons/fa";

const STORAGE_KEY = "lms_activity_logs";

const createSampleLogs = () => {
  const now = new Date();

  const samples = [
    ["Sarah Johnson", "Login", "User logged into the system", "192.168.1.10", "Success"],
    ["Ahmed Khan", "Course", "Created a new course", "192.168.1.15", "Success"],
    ["Admin User", "Security", "Changed security settings", "192.168.1.20", "Warning"],
    ["Mary Smith", "Login", "Failed login attempt", "192.168.1.25", "Failed"],
    ["John Doe", "User", "Updated profile information", "192.168.1.30", "Success"],
    ["Admin User", "System", "Updated system configuration", "192.168.1.35", "Success"],
    ["David Wilson", "Course", "Enrolled in a course", "192.168.1.40", "Success"],
    ["Emma Brown", "Security", "Password reset requested", "192.168.1.45", "Warning"],
    ["Admin User", "User", "Created a new student account", "192.168.1.50", "Success"],
    ["Michael Lee", "Login", "Logged out of the system", "192.168.1.55", "Success"],
    ["Sophia Taylor", "Payment", "Payment completed", "192.168.1.60", "Success"],
    ["Unknown User", "Security", "Unauthorized access attempt", "192.168.1.65", "Failed"],
  ];

  return samples.map((item, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(index / 2));
    date.setHours(9 + (index % 8), (index * 7) % 60, 0, 0);

    return {
      id: index + 1,
      user: item[0],
      type: item[1],
      description: item[2],
      ip: item[3],
      status: item[4],
      date: date.toISOString(),
    };
  });
};

const getInitialLogs = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.error("Could not read activity logs:", error);
  }

  const initialLogs = createSampleLogs();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialLogs));
  return initialLogs;
};

const typeColors = {
  Login: "bg-blue-100 text-blue-700",
  Course: "bg-purple-100 text-purple-700",
  Security: "bg-red-100 text-red-700",
  User: "bg-cyan-100 text-cyan-700",
  System: "bg-amber-100 text-amber-700",
  Payment: "bg-green-100 text-green-700",
};

const statusStyles = {
  Success: "bg-green-100 text-green-700",
  Warning: "bg-amber-100 text-amber-700",
  Failed: "bg-red-100 text-red-700",
};

function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E3EBF0] p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[#71808B]">{title}</p>
          <h2 className="text-3xl font-bold text-[#071739] mt-2">
            {value}
          </h2>
          <p className="text-xs text-[#8A9AA5] mt-2">{subtitle}</p>
        </div>

        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="bg-white border border-[#E3EBF0] rounded-2xl p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-bold text-[#071739] text-lg">{title}</h2>
        {subtitle && (
          <p className="text-sm text-[#8A9AA5] mt-1">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function ActivityChart({ logs }) {
  const chartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const dayLogs = logs.filter((log) => {
        const logDate = new Date(log.date);
        return logDate.toDateString() === date.toDateString();
      });

      return {
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        login: dayLogs.filter((log) => log.type === "Login").length,
        actions: dayLogs.filter(
          (log) => ["User", "Course", "Payment", "System"].includes(log.type)
        ).length,
        security: dayLogs.filter((log) => log.type === "Security").length,
      };
    });
  }, [logs]);

  const maxValue = Math.max(
    4,
    ...chartData.map((item) =>
      Math.max(item.login, item.actions, item.security)
    )
  );

  const getPoints = (key) =>
    chartData
      .map((item, index) => {
        const x = 35 + index * 75;
        const y = 145 - (item[key] / maxValue) * 115;
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <Panel title="Activity Overview" subtitle="Activity during the last 7 days">
      <div className="flex flex-wrap gap-5 mb-4 text-xs text-[#71808B]">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#4C8EB5]" />
          Login Events
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#43A78A]" />
          System Actions
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#E4A34D]" />
          Security Events
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox="0 0 500 180" className="w-full" role="img" aria-label="Activity chart">
          {[30, 70, 110, 150].map((y) => (
            <line
              key={y}
              x1="25"
              y1={y}
              x2="480"
              y2={y}
              stroke="#E8EEF2"
              strokeDasharray="4 4"
            />
          ))}

          <polyline
            points={getPoints("login")}
            fill="none"
            stroke="#4C8EB5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={getPoints("actions")}
            fill="none"
            stroke="#43A78A"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={getPoints("security")}
            fill="none"
            stroke="#E4A34D"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {chartData.map((item, index) => (
            <text
              key={item.label}
              x={35 + index * 75}
              y="173"
              textAnchor="middle"
              fill="#71808B"
              fontSize="11"
            >
              {item.label}
            </text>
          ))}
        </svg>
      </div>
    </Panel>
  );
}

function ActivityByType({ logs }) {
  const types = ["Login", "Course", "Security", "User", "System", "Payment"];
  const colors = ["#4C8EB5", "#9875C5", "#E47777", "#50AFC0", "#E4A34D", "#43A78A"];

  const total = logs.length || 1;

  const values = types.map((type, index) => ({
    type,
    count: logs.filter((log) => log.type === type).length,
    color: colors[index],
  }));

  let current = 0;
  const gradient = values
    .map((item) => {
      const start = current;
      current += (item.count / total) * 100;
      return `${item.color} ${start}% ${current}%`;
    })
    .join(", ");

  return (
    <Panel title="Activity by Type" subtitle="Distribution of recorded activities">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div
          className="w-40 h-40 rounded-full shrink-0 relative"
          style={{
            background: `conic-gradient(${gradient})`,
          }}
        >
          <div className="absolute inset-5 bg-white rounded-full flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-[#071739]">{logs.length}</span>
            <span className="text-xs text-[#8A9AA5]">Activities</span>
          </div>
        </div>

        <div className="w-full space-y-3">
          {values.map((item) => (
            <div key={item.type} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-[#526575]">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.type}
              </span>
              <span className="font-semibold text-[#071739]">
                {item.count} ({Math.round((item.count / total) * 100)}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function ActivityLogs() {
  const [logs, setLogs] = useState(getInitialLogs);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [period, setPeriod] = useState("7");
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);

  const pageSize = 6;

  const filteredLogs = useMemo(() => {
    const now = new Date();

    return logs
      .filter((log) => {
        const logDate = new Date(log.date);
        const matchesPeriod =
          period === "All" ||
          (now - logDate) / (1000 * 60 * 60 * 24) <= Number(period);

        const matchesSearch = [
          log.user,
          log.type,
          log.description,
          log.ip,
        ].some((value) =>
          String(value || "").toLowerCase().includes(search.toLowerCase())
        );

        const matchesType = typeFilter === "All" || log.type === typeFilter;
        const matchesStatus =
          statusFilter === "All" || log.status === statusFilter;

        return (
          matchesPeriod &&
          matchesSearch &&
          matchesType &&
          matchesStatus
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [logs, search, typeFilter, statusFilter, period]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const visibleLogs = filteredLogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const loginCount = logs.filter((log) => log.type === "Login").length;
  const systemCount = logs.filter((log) =>
    ["User", "Course", "System", "Payment"].includes(log.type)
  ).length;
  const securityCount = logs.filter((log) => log.type === "Security").length;
  const successCount = logs.filter((log) => log.status === "Success").length;

  const saveLogs = (updatedLogs) => {
    setLogs(updatedLogs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLogs));
  };

  const exportCSV = () => {
    const headers = ["ID", "User", "Type", "Description", "IP Address", "Status", "Date"];

    const rows = filteredLogs.map((log) => [
      log.id,
      log.user,
      log.type,
      log.description,
      log.ip,
      log.status,
      new Date(log.date).toLocaleString(),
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
    link.download = "activity-logs.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setStatusFilter("All");
    setPeriod("7");
    setPage(1);
  };

  const addDemoLog = () => {
    const newLog = {
      id: Date.now(),
      user: "Admin User",
      type: "System",
      description: "Viewed the Activity Logs page",
      ip: "192.168.1.100",
      status: "Success",
      date: new Date().toISOString(),
    };

    saveLogs([newLog, ...logs]);
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <AdminLayout>
      <div className="space-y-6 pb-8">

        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#071739]">
              Activity Logs
            </h1>
            <p className="text-sm text-[#71808B] mt-2">
              Monitor and manage all system activities and security events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-[#CFDDE5] rounded-xl px-3 py-2">
              <FaCalendarAlt className="text-[#71808B]" />
              <select
                value={period}
                onChange={(e) => {
                  setPeriod(e.target.value);
                  setPage(1);
                }}
                className="outline-none text-sm text-[#071739] bg-transparent"
              >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
                <option value="All">All Time</option>
              </select>
            </div>

            <button
              onClick={exportCSV}
              className="flex items-center gap-2 bg-[#345A70] text-white px-4 py-2.5 rounded-xl hover:bg-[#29495D] transition text-sm"
            >
              <FaDownload />
              Export CSV
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total Activities"
            value={logs.length}
            subtitle="All recorded events"
            icon={<FaClipboardList className="text-xl" />}
            color="bg-blue-100 text-blue-700"
          />
          <StatCard
            title="Login Events"
            value={loginCount}
            subtitle="Login and logout records"
            icon={<FaSignInAlt className="text-xl" />}
            color="bg-cyan-100 text-cyan-700"
          />
          <StatCard
            title="System Actions"
            value={systemCount}
            subtitle="User and system operations"
            icon={<FaCogs className="text-xl" />}
            color="bg-purple-100 text-purple-700"
          />
          <StatCard
            title="Security Events"
            value={securityCount}
            subtitle="Security-related records"
            icon={<FaShieldAlt className="text-xl" />}
            color="bg-amber-100 text-amber-700"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ActivityChart logs={logs} />
          <ActivityByType logs={logs} />
        </div>

        {/* Activity Table */}
        <Panel
          title="Recent Activity Logs"
          subtitle="Search, filter and review recorded system events"
        >
          {/* Filters */}
          <div className="flex flex-col xl:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9AAAB5]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search user, activity, description or IP..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DCE5EB] outline-none focus:border-[#345A70] text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="border border-[#DCE5EB] rounded-xl px-3 py-3 text-sm text-[#526575] outline-none"
              >
                <option value="All">All Types</option>
                <option value="Login">Login</option>
                <option value="Course">Course</option>
                <option value="Security">Security</option>
                <option value="User">User</option>
                <option value="System">System</option>
                <option value="Payment">Payment</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="border border-[#DCE5EB] rounded-xl px-3 py-3 text-sm text-[#526575] outline-none"
              >
                <option value="All">All Status</option>
                <option value="Success">Success</option>
                <option value="Warning">Warning</option>
                <option value="Failed">Failed</option>
              </select>

              <button
                onClick={resetFilters}
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-[#DCE5EB] text-sm text-[#526575] hover:bg-gray-50"
              >
                <FaRedo />
                Reset
              </button>
            </div>
          </div>

          {/* Results info */}
          <div className="flex items-center justify-between mb-3 text-xs text-[#8A9AA5]">
            <span>
              <FaFilter className="inline mr-1" />
              {filteredLogs.length} results found
            </span>
            <span>Showing {visibleLogs.length} records</span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-[#F3F8FC] text-[#71808B] text-xs uppercase">
                  <th className="px-4 py-4 rounded-l-lg">User</th>
                  <th className="px-4 py-4">Activity Type</th>
                  <th className="px-4 py-4">Description</th>
                  <th className="px-4 py-4">IP Address</th>
                  <th className="px-4 py-4">Date & Time</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4 rounded-r-lg">Action</th>
                </tr>
              </thead>

              <tbody>
                {visibleLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-[#EDF1F4] hover:bg-[#F8FBFD] transition"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#E4EEF5] text-[#345A70] flex items-center justify-center font-bold text-sm">
                          {log.user?.charAt(0) || "?"}
                        </div>
                        <span className="text-sm font-semibold text-[#071739]">
                          {log.user}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${typeColors[log.type] || "bg-gray-100 text-gray-700"}`}>
                        {log.type}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm text-[#526575] max-w-[230px]">
                      {log.description}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#71808B]">
                      {log.ip}
                    </td>

                    <td className="px-4 py-4 text-xs text-[#71808B] whitespace-nowrap">
                      {formatDate(log.date)}
                    </td>

                    <td className="px-4 py-4">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${statusStyles[log.status] || "bg-gray-100 text-gray-700"}`}>
                        {log.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => setSelectedLog(log)}
                        title="View details"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#345A70] hover:bg-[#E8F1F7]"
                      >
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))}

                {visibleLogs.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-12 text-[#8A9AA5]">
                      <FaClipboardList className="text-3xl mx-auto mb-3 opacity-40" />
                      No activity logs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-5 pt-4 border-t border-[#EDF1F4]">
            <p className="text-xs text-[#8A9AA5]">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-9 h-9 rounded-lg border border-[#DCE5EB] flex items-center justify-center disabled:opacity-40"
              >
                <FaChevronLeft />
              </button>

              <span className="text-sm text-[#526575] px-2">
                {currentPage} / {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-9 h-9 rounded-lg border border-[#DCE5EB] flex items-center justify-center disabled:opacity-40"
              >
                <FaChevronRight />
              </button>
            </div>
          </div>
        </Panel>

        {/* Quick Actions */}
        <Panel title="Quick Actions" subtitle="Useful activity log operations">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={exportCSV}
              className="flex items-center gap-3 p-4 border border-[#E3EBF0] rounded-xl hover:bg-[#F3F8FC] text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                <FaDownload />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#071739]">Export Reports</p>
                <p className="text-xs text-[#8A9AA5] mt-1">Download filtered CSV</p>
              </div>
            </button>

            <button
              onClick={addDemoLog}
              className="flex items-center gap-3 p-4 border border-[#E3EBF0] rounded-xl hover:bg-[#F3F8FC] text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-green-100 text-green-700 flex items-center justify-center">
                <FaCheckCircle />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#071739]">Add Demo Log</p>
                <p className="text-xs text-[#8A9AA5] mt-1">Add a sample activity</p>
              </div>
            </button>

            <button
              onClick={() => {
                if (window.confirm("Restore the original demo activity logs?")) {
                  saveLogs(createSampleLogs());
                  resetFilters();
                }
              }}
              className="flex items-center gap-3 p-4 border border-[#E3EBF0] rounded-xl hover:bg-[#F3F8FC] text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <FaRedo />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#071739]">Reset Demo Data</p>
                <p className="text-xs text-[#8A9AA5] mt-1">Restore sample records</p>
              </div>
            </button>
          </div>
        </Panel>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3">
            <FaCheckCircle className="text-green-600 text-xl" />
            <div>
              <p className="text-xs text-green-700">Successful Events</p>
              <p className="font-bold text-green-800">{successCount}</p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-center gap-3">
            <FaExclamationTriangle className="text-amber-600 text-xl" />
            <div>
              <p className="text-xs text-amber-700">Warnings</p>
              <p className="font-bold text-amber-800">
                {logs.filter((log) => log.status === "Warning").length}
              </p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3">
            <FaTimesCircle className="text-red-600 text-xl" />
            <div>
              <p className="text-xs text-red-700">Failed Events</p>
              <p className="font-bold text-red-800">
                {logs.filter((log) => log.status === "Failed").length}
              </p>
            </div>
          </div>
        </div>

        {/* Details Modal */}
        {selectedLog && (
          <div
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
            onClick={() => setSelectedLog(null)}
          >
            <div
              className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-[#071739]">
                  Activity Details
                </h2>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-gray-400 hover:text-gray-700 text-xl"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-[#8A9AA5]">User</p>
                  <p className="font-semibold text-[#071739] mt-1">{selectedLog.user}</p>
                </div>
                <div>
                  <p className="text-xs text-[#8A9AA5]">Activity Type</p>
                  <p className="font-semibold text-[#071739] mt-1">{selectedLog.type}</p>
                </div>
                <div>
                  <p className="text-xs text-[#8A9AA5]">Description</p>
                  <p className="text-[#526575] mt-1">{selectedLog.description}</p>
                </div>
                <div>
                  <p className="text-xs text-[#8A9AA5]">IP Address</p>
                  <p className="font-semibold text-[#071739] mt-1">{selectedLog.ip}</p>
                </div>
                <div>
                  <p className="text-xs text-[#8A9AA5]">Date & Time</p>
                  <p className="font-semibold text-[#071739] mt-1">
                    {formatDate(selectedLog.date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#8A9AA5]">Status</p>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs ${statusStyles[selectedLog.status] || "bg-gray-100 text-gray-700"}`}>
                    {selectedLog.status}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="w-full mt-6 bg-[#345A70] text-white rounded-xl py-3 hover:bg-[#29495D]"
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

export default ActivityLogs;
