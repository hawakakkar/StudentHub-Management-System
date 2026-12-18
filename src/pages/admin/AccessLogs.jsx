import React, { useEffect, useMemo, useState } from "react";
import {
  FaLock,
  FaUsers,
  FaClock,
  FaLaptop,
  FaShieldAlt,
  FaChartLine,
  FaFilter,
  FaArrowRight,
  FaArrowLeft,
  FaMobileAlt,
  FaDesktop,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaCalendarAlt,
  FaRedo,
} from "react-icons/fa";

import AdminLayout from "../../layouts/AdminLayout";
import { ADMIN_ACCOUNT } from "../../config/adminConfig";

const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  admins: "smartEducationAdmins",
  mainAdmin: "smartEducationAdmin",
  session: "smartEducationSession",
  loginHistory: "smartEducationLoginHistory",
  activeSessions: "smartEducationActiveSessions",
};

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const normalizeEmail = (email = "") => String(email).trim().toLowerCase();

const getUserRole = (email) => {
  const normalized = normalizeEmail(email);

  if (normalized === normalizeEmail(ADMIN_ACCOUNT.email)) {
    return "Admin";
  }

  const collections = [
    { key: STORAGE_KEYS.students, role: "Student" },
    { key: STORAGE_KEYS.teachers, role: "Teacher" },
    { key: STORAGE_KEYS.admins, role: "Admin" },
  ];

  for (const collection of collections) {
    const users = readJSON(collection.key, []);

    if (!Array.isArray(users)) continue;

    const found = users.find(
      (user) => normalizeEmail(user.email || user.emailAddress) === normalized,
    );

    if (found) {
      return found.role
        ? found.role.charAt(0).toUpperCase() + found.role.slice(1)
        : collection.role;
    }
  }

  return "Unknown";
};

const getUserName = (email) => {
  const normalized = normalizeEmail(email);

  if (normalized === normalizeEmail(ADMIN_ACCOUNT.email)) {
    return ADMIN_ACCOUNT.fullName || ADMIN_ACCOUNT.name || "Administrator";
  }

  const collections = [
    STORAGE_KEYS.students,
    STORAGE_KEYS.teachers,
    STORAGE_KEYS.admins,
  ];

  for (const key of collections) {
    const users = readJSON(key, []);

    if (!Array.isArray(users)) continue;

    const found = users.find(
      (user) => normalizeEmail(user.email || user.emailAddress) === normalized,
    );

    if (found) {
      return found.fullName || found.name || found.username || "Unknown User";
    }
  }

  return "Unknown User";
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "U";

  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
};

const getHistory = () => {
  const history = readJSON(STORAGE_KEYS.loginHistory, []);
  return Array.isArray(history) ? history : [];
};

const getActiveSessions = () => {
  const sessions = readJSON(STORAGE_KEYS.activeSessions, []);
  return Array.isArray(sessions) ? sessions : [];
};

const getDateValue = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDateTime = (value) => {
  const date = getDateValue(value);

  if (!date) return "Unknown";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const isToday = (value) => {
  const date = getDateValue(value);

  if (!date) return false;

  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const getDeviceIcon = (device = "") => {
  const value = device.toLowerCase();

  if (
    value.includes("iphone") ||
    value.includes("android") ||
    value.includes("mobile") ||
    value.includes("ipad") ||
    value.includes("tablet")
  ) {
    return FaMobileAlt;
  }

  return FaDesktop;
};

const getDeviceName = (event) => {
  if (event.device) return event.device;

  const userAgent = event.userAgent || "";

  if (/iphone/i.test(userAgent)) return "iPhone";
  if (/ipad/i.test(userAgent)) return "iPad";
  if (/android/i.test(userAgent)) return "Android";
  if (/windows/i.test(userAgent)) return "Windows";
  if (/macintosh|mac os/i.test(userAgent)) return "Mac";
  if (/linux/i.test(userAgent)) return "Linux";

  return "Unknown Device";
};

const getBrowserName = (event) => {
  if (event.browser) return event.browser;

  const userAgent = event.userAgent || "";

  if (/edg/i.test(userAgent)) return "Edge";
  if (/opr|opera/i.test(userAgent)) return "Opera";
  if (/chrome/i.test(userAgent) && !/edg/i.test(userAgent)) {
    return "Chrome";
  }
  if (/firefox/i.test(userAgent)) return "Firefox";
  if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) {
    return "Safari";
  }

  return "Unknown Browser";
};

const getEventStatus = (event) => {
  const status = String(event.status || "").toLowerCase();

  if (
    status === "failed" ||
    status === "failure" ||
    status === "blocked" ||
    event.success === false
  ) {
    return "Failed";
  }

  if (event.suspicious === true) return "Suspicious";

  return "Success";
};

const getRoleClass = (role = "") => {
  switch (role.toLowerCase()) {
    case "admin":
      return "bg-[#e2eff9] text-[#2d668c]";
    case "teacher":
      return "bg-[#f8ead8] text-[#98744e]";
    case "student":
      return "bg-[#e8f1fa] text-[#477ca4]";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const getRangeStart = (range) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);

  if (range === "7") {
    date.setDate(date.getDate() - 6);
  } else if (range === "30") {
    date.setDate(date.getDate() - 29);
  } else if (range === "90") {
    date.setDate(date.getDate() - 89);
  }

  return date;
};

const AccessLogs = () => {
  const [history, setHistory] = useState(getHistory);
  const [activeSessions, setActiveSessions] = useState(getActiveSessions);

  const [range, setRange] = useState("7");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const rowsPerPage = 6;

  const session = readJSON(STORAGE_KEYS.session, {});

  const isPrimaryAdmin =
    session.isAuthenticated === true &&
    session.role?.toLowerCase() === "admin" &&
    normalizeEmail(session.email) === normalizeEmail(ADMIN_ACCOUNT.email);

  useEffect(() => {
    const refreshData = () => {
      setHistory(getHistory());
      setActiveSessions(getActiveSessions());
    };

    const handleStorage = (event) => {
      if (
        !event.key ||
        event.key === STORAGE_KEYS.loginHistory ||
        event.key === STORAGE_KEYS.activeSessions
      ) {
        refreshData();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("smartEducationAuthChanged", refreshData);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("smartEducationAuthChanged", refreshData);
    };
  }, []);

  const filteredHistory = useMemo(() => {
    const now = new Date();

    let startDate = null;
    let endDate = new Date(now);

    endDate.setHours(23, 59, 59, 999);

    if (range === "custom") {
      if (!customStart || !customEnd) return [];

      startDate = new Date(`${customStart}T00:00:00`);
      endDate = new Date(`${customEnd}T23:59:59.999`);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        startDate > endDate
      ) {
        return [];
      }
    } else {
      startDate = getRangeStart(range);
    }

    return history
      .filter((event) => {
        const date = getDateValue(event.timestamp || event.loginAt);
        return date && date >= startDate && date <= endDate;
      })
      .sort((a, b) => {
        const dateA = getDateValue(a.timestamp || a.loginAt);
        const dateB = getDateValue(b.timestamp || b.loginAt);

        return dateB.getTime() - dateA.getTime();
      });
  }, [history, range, customStart, customEnd]);

  const successfulLogins = history.filter(
    (event) => getEventStatus(event) === "Success",
  );

  const totalLogins = successfulLogins.length;

  const todayLogins = successfulLogins.filter((event) =>
    isToday(event.timestamp || event.loginAt),
  ).length;

  const suspiciousActivities = history.filter((event) => {
    const status = getEventStatus(event);
    return status === "Failed" || status === "Suspicious";
  }).length;

  const activeSessionCount = activeSessions.filter((item) => {
    if (item.isActive !== true) return false;

    const expiresAt = getDateValue(item.expiresAt);

    if (expiresAt && expiresAt < new Date()) {
      return false;
    }

    return true;
  }).length;

  const activityData = useMemo(() => {
    const successfulEvents = filteredHistory.filter(
      (event) => getEventStatus(event) === "Success",
    );

    if (range === "custom") {
      if (!customStart || !customEnd) return [];

      const start = new Date(`${customStart}T00:00:00`);
      const end = new Date(`${customEnd}T00:00:00`);

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        start > end
      ) {
        return [];
      }

      const days = [];
      const cursor = new Date(start);

      while (cursor <= end) {
        const dayStart = new Date(cursor);
        const dayEnd = new Date(cursor);

        dayEnd.setHours(23, 59, 59, 999);

        const count = successfulEvents.filter((event) => {
          const eventDate = getDateValue(event.timestamp || event.loginAt);
          return eventDate && eventDate >= dayStart && eventDate <= dayEnd;
        }).length;

        days.push({
          label: cursor.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }),
          count,
        });

        cursor.setDate(cursor.getDate() + 1);
      }

      return days;
    }

    const daysToShow = range === "7" ? 7 : range === "30" ? 30 : 90;

    const days = [];

    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date();

      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const count = successfulEvents.filter((event) => {
        const eventDate = getDateValue(event.timestamp || event.loginAt);
        return eventDate && eventDate >= date && eventDate < nextDate;
      }).length;

      days.push({
        label:
          daysToShow === 7
            ? date.toLocaleDateString(undefined, {
                weekday: "short",
              })
            : date.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              }),
        count,
      });
    }

    if (daysToShow === 90) {
      const grouped = [];

      for (let i = 0; i < days.length; i += 3) {
        const group = days.slice(i, i + 3);

        grouped.push({
          label: group[0].label,
          count: group.reduce((sum, item) => sum + item.count, 0),
        });
      }

      return grouped;
    }

    return days;
  }, [filteredHistory, range, customStart, customEnd]);

  const maxChartValue = Math.max(1, ...activityData.map((item) => item.count));

  const chartAxisValues = [4, 3, 2, 1, 0].map((item) =>
    Math.ceil((maxChartValue * item) / 4),
  );

  const paginatedHistory = showAll
    ? filteredHistory
    : filteredHistory.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage,
      );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredHistory.length / rowsPerPage),
  );

  const handleRangeChange = (value) => {
    setRange(value);
    setCurrentPage(1);
    setShowAll(false);
  };

  const handleViewAll = () => {
    setShowAll(true);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    setShowAll(false);
  };

  const handleRefresh = () => {
    setHistory(getHistory());
    setActiveSessions(getActiveSessions());
  };

  const firstRecord =
    filteredHistory.length === 0
      ? 0
      : showAll
        ? 1
        : (currentPage - 1) * rowsPerPage + 1;

  const lastRecord = showAll
    ? filteredHistory.length
    : Math.min(currentPage * rowsPerPage, filteredHistory.length);

  return (
    <AdminLayout>
      <div className="min-h-screen px-4 py-5 sm:px-6 lg:px-7">
        {/* Heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#e8f2f8] text-[#2d526f]">
              <FaLock className="text-3xl" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Login & Access History
              </h1>

              <p className="mt-1 text-sm text-[#5f839b] sm:text-base">
                Monitor user login activity and access logs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#dce8f0] bg-white px-4 py-3 text-sm text-[#5f839b] shadow-[0_2px_8px_rgba(38,63,82,0.04)]">
            <FaCalendarAlt className="text-[#2d526f]" />

            {new Date().toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Logins",
              value: totalLogins,
              icon: FaUsers,
              change: "All successful logins",
            },
            {
              title: "Today's Logins",
              value: todayLogins,
              icon: FaClock,
              change: "Successful logins today",
            },
            {
              title: "Active Sessions",
              value: activeSessionCount,
              icon: FaLaptop,
              change: "Currently active sessions",
            },
            {
              title: "Suspicious Activity",
              value: suspiciousActivities,
              icon: FaShieldAlt,
              change: "Failed or flagged attempts",
              warning: suspiciousActivities > 0,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="flex min-h-[104px] items-center gap-3 rounded-2xl border border-[#e5edf3] bg-white p-4 shadow-[0_2px_10px_rgba(38,63,82,0.04)]"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#edf5fa]">
                  <Icon className="text-3xl text-[#4d86a7]" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#496d85]">
                    {stat.title}
                  </p>

                  <h2 className="mt-1 text-3xl font-bold leading-none text-[#174b75]">
                    {stat.value.toLocaleString()}
                  </h2>

                  <p
                    className={`mt-2 text-xs font-medium ${
                      stat.warning ? "text-rose-500" : "text-[#5f839b]"
                    }`}
                  >
                    {stat.warning ? "Review required" : stat.change}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Area */}
        <div className="grid grid-cols-1 gap-5">
          {/* Recent Login Activity */}
          <section className="overflow-hidden rounded-2xl border border-[#e2ebf2] bg-white shadow-[0_2px_12px_rgba(38,63,82,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <FaClock className="text-2xl text-[#5f839b]" />

                <h2 className="text-lg font-bold text-[#263F52]">
                  Recent Login Activity
                </h2>
              </div>

              <button
                type="button"
                onClick={handleViewAll}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#3e789d] transition hover:text-[#2d526f]"
              >
                View All
                <FaArrowRight />
              </button>
            </div>

            <div className="overflow-x-auto px-3 sm:px-5">
              <table className="w-full min-w-[850px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="bg-[#edf5fb] text-xs font-bold text-[#263F52]">
                    <th className="rounded-l-xl px-3 py-3">User</th>
                    <th className="px-3 py-3">Role</th>
                    <th className="px-3 py-3">Login Time</th>
                    <th className="px-3 py-3">IP Address</th>
                    <th className="px-3 py-3">Device</th>
                    <th className="rounded-r-xl px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedHistory.map((event, index) => {
                    const email = event.email || "";

                    const name =
                      event.name || event.fullName || getUserName(email);

                    const role = event.role || getUserRole(email);

                    const DeviceIcon = getDeviceIcon(
                      `${event.device || ""} ${event.userAgent || ""}`,
                    );

                    const status = getEventStatus(event);

                    return (
                      <tr
                        key={event.id || `${email}-${event.timestamp}-${index}`}
                        className="border-b border-[#edf2f6] transition-colors last:border-0 hover:bg-[#f5f9fc]"
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#c4d8e7] to-[#5f839b] text-xs font-bold text-white">
                              {getInitials(name)}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[150px] truncate text-sm font-bold text-[#263F52]">
                                {name}
                              </p>

                              <p className="max-w-[170px] truncate text-xs text-[#6f8da2]">
                                {email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getRoleClass(role)}`}
                          >
                            {role}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-xs font-medium text-[#49677d]">
                          {formatDateTime(event.timestamp || event.loginAt)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-xs text-[#49677d]">
                          {event.ipAddress || event.ip || "Not recorded"}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-start gap-2 text-[#49677d]">
                            <DeviceIcon className="mt-0.5 shrink-0 text-base text-[#5f839b]" />

                            <div>
                              <p className="text-xs font-semibold">
                                {getBrowserName(event)}
                              </p>

                              <p className="text-[11px]">
                                {getDeviceName(event)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${
                              status === "Success"
                                ? "text-emerald-600"
                                : status === "Failed"
                                  ? "text-rose-600"
                                  : "text-amber-600"
                            }`}
                          >
                            {status === "Success" ? (
                              <FaCheckCircle />
                            ) : status === "Failed" ? (
                              <FaTimesCircle />
                            ) : (
                              <FaExclamationTriangle />
                            )}

                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {paginatedHistory.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#eef5fa] text-[#5f839b]">
                    <FaLock className="text-2xl" />
                  </div>

                  <h3 className="font-bold text-[#263F52]">
                    No login records found
                  </h3>

                  <p className="mt-1 text-sm text-[#7893a6]">
                    Login activity will appear here after users sign in.
                  </p>
                </div>
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
              <p className="text-xs font-medium text-[#496d85]">
                Showing {firstRecord}–{lastRecord} of {filteredHistory.length}{" "}
                records
              </p>

              {!showAll && totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d5e2eb] text-[#496d85] transition hover:bg-[#eef5fa] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FaArrowLeft />
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1)
                    .slice(0, 5)
                    .map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-[#39799d] text-white"
                            : "border border-[#e1ebf2] bg-[#f4f8fb] text-[#496d85] hover:bg-[#e6f0f6]"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                  {totalPages > 5 && (
                    <span className="px-1 text-sm text-[#7893a6]">...</span>
                  )}

                  {totalPages > 5 && (
                    <button
                      type="button"
                      onClick={() => handlePageChange(totalPages)}
                      className="h-9 min-w-9 rounded-lg border border-[#e1ebf2] bg-[#f4f8fb] px-3 text-sm font-semibold text-[#496d85]"
                    >
                      {totalPages}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d5e2eb] text-[#496d85] transition hover:bg-[#eef5fa] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FaArrowRight />
                  </button>
                </div>
              )}

              {showAll && filteredHistory.length > rowsPerPage && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAll(false);
                    setCurrentPage(1);
                  }}
                  className="text-xs font-semibold text-[#39799d] hover:underline"
                >
                  Show pages
                </button>
              )}
            </div>
          </section>

          {/* Three Cards in One Row */}
          <aside className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
            {/* User Activity Overview */}
            <section className="min-w-0 rounded-2xl border border-[#e2ebf2] bg-white p-4 shadow-[0_2px_10px_rgba(38,63,82,0.04)]">
              <div className="mb-5 flex items-center gap-3">
                <FaChartLine className="text-xl text-[#5f839b]" />

                <h2 className="text-base font-bold text-[#263F52]">
                  User Activity Overview
                </h2>
              </div>

              {activityData.length > 0 ? (
                <div className="relative pl-8">
                  {/* Y Axis */}
                  <div className="absolute left-0 top-0 flex h-full flex-col justify-between pb-7 text-xs text-[#496d85]">
                    {chartAxisValues.map((item, index) => (
                      <span key={index}>{item}</span>
                    ))}
                  </div>

                  {/* Chart */}
                  <div className="relative h-48">
                    {/* Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pb-7">
                      {[0, 1, 2, 3, 4].map((item) => (
                        <div
                          key={item}
                          className="w-full border-t border-dashed border-[#e2ebf1]"
                        />
                      ))}
                    </div>

                    {/* SVG - only one SVG element */}
                    <svg
                      viewBox="0 0 350 180"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-[calc(100%-28px)] w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient
                          id="activityGradient"
                          x1="0"
                          x2="0"
                          y1="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#A68868"
                            stopOpacity="0.25"
                          />

                          <stop
                            offset="100%"
                            stopColor="#A68868"
                            stopOpacity="0.02"
                          />
                        </linearGradient>
                      </defs>

                      {(() => {
                        const points = activityData.map((item, index) => {
                          const x =
                            activityData.length === 1
                              ? 175
                              : 10 + index * (330 / (activityData.length - 1));

                          const y = 150 - (item.count / maxChartValue) * 130;

                          return {
                            x,
                            y,
                            ...item,
                          };
                        });

                        const line = points
                          .map((point, index) => {
                            if (index === 0) {
                              return `M ${point.x} ${point.y}`;
                            }

                            const previous = points[index - 1];
                            const controlX = (previous.x + point.x) / 2;

                            return `C ${controlX} ${previous.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`;
                          })
                          .join(" ");

                        const firstX = points[0].x;
                        const lastX = points[points.length - 1].x;

                        const area = `${line} L ${lastX} 155 L ${firstX} 155 Z`;

                        const lastPoint = points[points.length - 1];

                        const labelX = Math.max(
                          0,
                          Math.min(302, lastPoint.x - 24),
                        );

                        const labelY = Math.max(0, lastPoint.y - 35);

                        return (
                          <>
                            {/* Background Area */}
                            <path d={area} fill="url(#activityGradient)" />

                            {/* Activity Line */}
                            <path
                              d={line}
                              fill="none"
                              stroke="#A68868"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />

                            {/* Data Points */}
                            {points.map((point, index) => (
                              <circle
                                key={`${point.label}-${index}`}
                                cx={point.x}
                                cy={point.y}
                                r="4"
                                fill="#A68868"
                                stroke="white"
                                strokeWidth="2"
                              />
                            ))}

                            {/* Latest Value */}
                            <rect
                              x={labelX}
                              y={labelY}
                              width="48"
                              height="25"
                              rx="9"
                              fill="#A68868"
                            />

                            <text
                              x={labelX + 24}
                              y={labelY + 17}
                              fill="white"
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="bold"
                            >
                              {lastPoint.count}
                            </text>
                          </>
                        );
                      })()}
                    </svg>

                    {/* X Axis Labels */}
                    <div className="absolute bottom-0 left-0 flex w-full justify-between gap-1 text-[10px] font-medium text-[#496d85]">
                      {activityData.map((item, index) => (
                        <span
                          key={`${item.label}-${index}`}
                          className="min-w-0 truncate text-center"
                        >
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-48 flex-col items-center justify-center text-center">
                  <FaChartLine className="mb-3 text-3xl text-[#a9c1d2]" />

                  <p className="text-sm font-semibold text-[#496d85]">
                    No activity data
                  </p>

                  <p className="mt-1 text-xs text-[#8aa2b3]">
                    Select a date range with login records.
                  </p>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-[#edf2f6] pt-3">
                <span className="text-xs text-[#7893a6]">
                  Successful logins in selected range
                </span>

                <span className="text-sm font-bold text-[#2d526f]">
                  {activityData.reduce((sum, item) => sum + item.count, 0)}
                </span>
              </div>
            </section>

            {/* Quick Filters */}
            <section className="min-w-0 rounded-2xl border border-[#e2ebf2] bg-white p-4 shadow-[0_2px_10px_rgba(38,63,82,0.04)]">
              <div className="mb-4 flex items-center gap-3">
                <FaFilter className="text-lg text-[#5f839b]" />

                <h2 className="text-base font-bold text-[#263F52]">
                  Quick Filters
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "7", label: "7 Days" },
                  { value: "30", label: "30 Days" },
                  { value: "90", label: "90 Days" },
                  { value: "custom", label: "Custom" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleRangeChange(item.value)}
                    className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                      range === item.value
                        ? "bg-[#39799d] text-white shadow-sm"
                        : "bg-[#eff5fa] text-[#496d85] hover:bg-[#e1edf5]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {range === "custom" && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#496d85]">
                      From
                    </label>

                    <input
                      type="date"
                      value={customStart}
                      max={customEnd || undefined}
                      onChange={(event) => {
                        setCustomStart(event.target.value);
                        setCurrentPage(1);
                        setShowAll(false);
                      }}
                      className="w-full rounded-lg border border-[#d5e2eb] px-2 py-2 text-xs text-[#263F52] outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#496d85]">
                      To
                    </label>

                    <input
                      type="date"
                      value={customEnd}
                      min={customStart || undefined}
                      onChange={(event) => {
                        setCustomEnd(event.target.value);
                        setCurrentPage(1);
                        setShowAll(false);
                      }}
                      className="w-full rounded-lg border border-[#d5e2eb] px-2 py-2 text-xs text-[#263F52] outline-none focus:border-[#5f839b]"
                    />
                  </div>
                </div>
              )}

              <div className="mt-4 rounded-xl bg-[#f3f7fa] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#69869b]">
                    Matching records
                  </span>

                  <span className="text-sm font-bold text-[#2d526f]">
                    {filteredHistory.length}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#39799d] transition hover:text-[#2d526f]"
              >
                <FaRedo />
                Refresh activity
              </button>
            </section>

            {/* Security Status */}
            <section
              className={`relative min-w-0 overflow-hidden rounded-2xl border p-5 shadow-[0_4px_16px_rgba(38,63,82,0.07)] ${
                suspiciousActivities === 0
                  ? "border-[#c9dfe9] bg-gradient-to-br from-[#eaf4f9] via-[#f3f8fb] to-[#dcebf4]"
                  : "border-[#ead8bd] bg-gradient-to-br from-[#fff5e9] via-[#fffaf3] to-[#f7e8d5]"
              }`}
            >
              {/* Decorative Background Shapes */}
              <div
                className={`absolute -right-10 -top-10 h-36 w-36 rounded-full ${
                  suspiciousActivities === 0
                    ? "bg-[#c4d8e7]/50"
                    : "bg-[#e9d1ae]/40"
                }`}
              />

              <div
                className={`absolute -bottom-14 -left-10 h-36 w-36 rounded-full ${
                  suspiciousActivities === 0
                    ? "bg-[#5f839b]/10"
                    : "bg-[#c49b68]/10"
                }`}
              />

              <div className="relative z-10 flex h-full flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                        suspiciousActivities === 0
                          ? "bg-[#2d526f] text-white"
                          : "bg-[#a68868] text-white"
                      }`}
                    >
                      <FaShieldAlt className="text-xl" />
                    </span>

                    <h2 className="text-lg font-bold text-[#263F52]">
                      Security Status
                    </h2>
                  </div>

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-4 border-white shadow-sm ${
                      suspiciousActivities === 0
                        ? "bg-emerald-500 text-white"
                        : "bg-amber-500 text-white"
                    }`}
                  >
                    {suspiciousActivities === 0 ? (
                      <FaCheckCircle className="text-xl" />
                    ) : (
                      <FaExclamationTriangle className="text-lg" />
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <p
                    className={`text-sm font-bold ${
                      suspiciousActivities === 0
                        ? "text-[#2d526f]"
                        : "text-[#8a663c]"
                    }`}
                  >
                    {suspiciousActivities === 0
                      ? "Your login activity looks clear"
                      : "Security attention required"}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-[#5f839b]">
                    {suspiciousActivities === 0
                      ? "No failed or flagged login attempts have been recorded."
                      : `${suspiciousActivities} failed or flagged login attempts have been recorded. Review the activity logs.`}
                  </p>
                </div>

                <div
                  className={`mt-5 flex items-center justify-between rounded-xl border px-3 py-3 ${
                    suspiciousActivities === 0
                      ? "border-[#d2e4ed] bg-white/70"
                      : "border-[#ead8bd] bg-white/70"
                  }`}
                >
                  <span className="text-xs font-semibold text-[#496d85]">
                    {suspiciousActivities === 0
                      ? "Security checks"
                      : "Flagged attempts"}
                  </span>

                  <span
                    className={`text-lg font-bold ${
                      suspiciousActivities === 0
                        ? "text-[#2d526f]"
                        : "text-[#a47743]"
                    }`}
                  >
                    {suspiciousActivities}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {!isPrimaryAdmin && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            You are viewing login and access history. Only the primary
            administrator should have access to sensitive security records.
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AccessLogs;
