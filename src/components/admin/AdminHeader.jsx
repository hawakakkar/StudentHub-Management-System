import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  CircleHelp,
  LogOut,
  Globe,
  CheckCheck,
  ShieldAlert,
  UserPlus,
  X,
} from "lucide-react";

const STORAGE = {
  session: "smartEducationSession",
  loggedIn: "isLoggedIn",
  activeSessions: "smartEducationActiveSessions",
  loginHistory: "smartEducationLoginHistory",
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  admins: "smartEducationAdmins",
  mainAdmin: "smartEducationAdmin",
  theme: "theme",
  language: "smartEducationLanguage",
  readNotifications: "smartEducationReadNotifications",
};

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
};

const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key}:`, error);
    return false;
  }
};

const normalizeEmail = (email = "") => String(email).trim().toLowerCase();

const getName = (user = {}) =>
  user.fullName ||
  user.fullname ||
  user.name ||
  user.username ||
  "Administrator";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

const getAllUsers = () => {
  const collections = [
    { key: STORAGE.students, role: "Student" },
    { key: STORAGE.teachers, role: "Teacher" },
    { key: STORAGE.admins, role: "Admin" },
    { key: STORAGE.mainAdmin, role: "Admin" },
  ];

  const users = [];

  collections.forEach(({ key, role }) => {
    const data = readJSON(key, []);
    const list = Array.isArray(data)
      ? data
      : data && typeof data === "object"
        ? [data]
        : [];

    list.forEach((user) => {
      if (user?.email) {
        users.push({
          ...user,
          role: user.role || role,
        });
      }
    });
  });

  const unique = new Map();

  users.forEach((user) => {
    const email = normalizeEmail(user.email);
    if (email && !unique.has(email)) {
      unique.set(email, user);
    }
  });

  return [...unique.values()];
};

const getNotifications = () => {
  const history = readJSON(STORAGE.loginHistory, []);
  const users = getAllUsers();

  const loginAlerts = (Array.isArray(history) ? history : [])
    .filter((event) => {
      const status = String(event.status || "").toLowerCase();

      return (
        event.suspicious === true ||
        event.success === false ||
        ["failed", "failure", "blocked", "suspicious"].includes(status)
      );
    })
    .slice(0, 10)
    .map((event) => ({
      id: event.id || `${event.email}-${event.timestamp}`,
      title: "Security alert",
      description: `${event.email || "Unknown user"} — ${
        event.status || "Suspicious activity"
      }`,
      timestamp: event.timestamp || event.loginAt,
      type: "security",
    }));

  const registrationAlerts = users
    .filter((user) => user.createdAt || user.registeredAt)
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.registeredAt) -
        new Date(a.createdAt || a.registeredAt),
    )
    .slice(0, 5)
    .map((user) => ({
      id: `registration-${normalizeEmail(user.email)}`,
      title: "User registration",
      description: `${getName(user)} has registered.`,
      timestamp: user.createdAt || user.registeredAt,
      type: "registration",
    }));

  return [...loginAlerts, ...registrationAlerts]
    .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
    .slice(0, 10);
};

const formatNotificationDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminHeader = () => {
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const [session, setSession] = useState(() => readJSON(STORAGE.session, {}));

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem(STORAGE.theme) === "dark",
  );

  const [language, setLanguage] = useState(
    () => localStorage.getItem(STORAGE.language) || "English",
  );

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLanguages, setShowLanguages] = useState(false);
  const [search, setSearch] = useState("");

  const [notifications, setNotifications] = useState(getNotifications);

  const [readNotifications, setReadNotifications] = useState(() =>
    readJSON(STORAGE.readNotifications, []),
  );

  const adminName = getName(session);
  const adminEmail = session.email || "";
  const adminRole = session.role || "Admin";

  const avatar =
    session.avatar ||
    session.profileImage ||
    session.photo ||
    session.image ||
    "";

  const unreadCount = notifications.filter(
    (item) => !readNotifications.includes(item.id),
  ).length;

  const refreshHeader = () => {
    setSession(readJSON(STORAGE.session, {}));
    setNotifications(getNotifications());
    setReadNotifications(readJSON(STORAGE.readNotifications, []));
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE.theme);
    const enabled = savedTheme === "dark";

    setDarkMode(enabled);
    document.documentElement.classList.toggle("dark", enabled);
  }, []);

  useEffect(() => {
    const handleStorage = (event) => {
      if (
        !event.key ||
        [
          STORAGE.session,
          STORAGE.activeSessions,
          STORAGE.loginHistory,
          STORAGE.students,
          STORAGE.teachers,
          STORAGE.admins,
          STORAGE.mainAdmin,
          STORAGE.readNotifications,
        ].includes(event.key)
      ) {
        refreshHeader();
      }
    };

    const handleAuthChange = () => refreshHeader();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("authChange", handleAuthChange);
    window.addEventListener("smartEducationAuthChanged", handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("authChange", handleAuthChange);
      window.removeEventListener("smartEducationAuthChanged", handleAuthChange);
    };
  }, []);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape") {
        setShowNotifications(false);
        setShowProfile(false);
        setShowLanguages(false);
        searchRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const toggleTheme = () => {
    const nextMode = !darkMode;

    setDarkMode(nextMode);

    localStorage.setItem(STORAGE.theme, nextMode ? "dark" : "light");

    document.documentElement.classList.toggle("dark", nextMode);
  };

  const handleLanguageChange = (value) => {
    setLanguage(value);
    localStorage.setItem(STORAGE.language, value);
    setShowLanguages(false);

    window.dispatchEvent(
      new CustomEvent("smartEducationLanguageChanged", {
        detail: { language: value },
      }),
    );
  };

  const markNotificationAsRead = (id) => {
    const updated = [...new Set([...readNotifications, id])];

    setReadNotifications(updated);
    writeJSON(STORAGE.readNotifications, updated);
  };

  const markAllAsRead = () => {
    const allIds = notifications.map((item) => item.id);

    setReadNotifications(allIds);
    writeJSON(STORAGE.readNotifications, allIds);
  };

  const handleLogout = () => {
    const currentSession = readJSON(STORAGE.session, {});
    const sessionId = currentSession.sessionId;
    const email = normalizeEmail(currentSession.email);

    if (!currentSession.isAuthenticated) {
      navigate("/pages/login", { replace: true });
      return;
    }

    const logoutTime = new Date().toISOString();

    // Deactivate only the current user's active session.
    const activeSessions = readJSON(STORAGE.activeSessions, []);

    if (Array.isArray(activeSessions)) {
      const updatedSessions = activeSessions.map((item) => {
        const sameSession = sessionId
          ? item.sessionId === sessionId
          : normalizeEmail(item.email) === email && item.isActive === true;

        if (!sameSession) return item;

        return {
          ...item,
          isActive: false,
          logoutTime,
        };
      });

      writeJSON(STORAGE.activeSessions, updatedSessions);
    }

    // Record the logout time on the matching login record.
    const history = readJSON(STORAGE.loginHistory, []);

    if (Array.isArray(history)) {
      const updatedHistory = history.map((event) => {
        const sameSession = sessionId
          ? event.sessionId === sessionId
          : normalizeEmail(event.email) === email && !event.logoutTime;

        if (!sameSession) return event;

        return {
          ...event,
          logoutTime,
        };
      });

      writeJSON(STORAGE.loginHistory, updatedHistory);
    }

    // Clear authentication data.
    localStorage.removeItem(STORAGE.session);
    localStorage.setItem(STORAGE.loggedIn, "false");

    window.dispatchEvent(new Event("authChange"));
    window.dispatchEvent(new Event("smartEducationAuthChanged"));

    setSession({});
    setShowProfile(false);
    setShowNotifications(false);
    setShowLanguages(false);

    navigate("/pages/login", { replace: true });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    window.dispatchEvent(
      new CustomEvent("smartEducationGlobalSearch", {
        detail: { query },
      }),
    );
  };

  const openProfilePage = () => {
    setShowProfile(false);
    navigate("/pages/admin/profile");
  };

  const openSettingsPage = () => {
    setShowProfile(false);
    navigate("/pages/admin/settings");
  };

  const openHelpPage = () => {
    setShowProfile(false);
    navigate("/pages/admin/help");
  };

  return (
    <header className="sticky top-0 z-40 flex h-[74px] w-full items-center justify-between gap-4 rounded-b-[30px] border-b border-white/50 bg-white/75 px-5 shadow-[0_2px_8px_rgba(30,45,55,0.035)] backdrop-blur-xl transition-colors sm:px-7 lg:px-10 dark:border-slate-700 dark:bg-slate-900/85">
      {/* Search */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex h-[46px] w-full max-w-[600px] items-center gap-3 rounded-full bg-[#DCE8F0]/80 px-4 transition-all focus-within:ring-2 focus-within:ring-[#5f839b] dark:bg-slate-800"
      >
        <Search
          size={21}
          strokeWidth={1.9}
          className="shrink-0 text-[#344B5C] dark:text-slate-300"
        />

        <input
          ref={searchRef}
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search anything... (Ctrl + K)"
          className="h-full w-full bg-transparent text-[14px] font-medium text-[#344653] outline-none placeholder:text-[#899198] dark:text-white"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="text-[#7893a6] hover:text-[#263F52]"
          >
            <X size={16} />
          </button>
        )}
      </form>

      {/* Right Actions */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
              setShowLanguages(false);
            }}
            aria-label="Notifications"
            className="relative flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F2F1ED] text-[#344B5C] transition hover:bg-[#E8E5DE] dark:bg-slate-800 dark:text-slate-200"
          >
            <Bell size={23} strokeWidth={1.8} />

            {unreadCount > 0 && (
              <span className="absolute right-[-2px] top-[-3px] flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#B99470] px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-[55px] z-50 w-[310px] max-w-[90vw] overflow-hidden rounded-[16px] border border-[#E5E3DE] bg-white text-[#263F52] shadow-[0_8px_25px_rgba(30,45,55,0.12)] dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              <div className="flex items-center justify-between border-b border-[#EEECE7] px-4 py-3 dark:border-slate-700">
                <h3 className="text-[14px] font-bold">Notifications</h3>

                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="flex items-center gap-1 text-[10px] font-semibold text-[#5f839b] hover:text-[#2d526f]"
                >
                  <CheckCheck size={13} />
                  Mark all read
                </button>
              </div>

              <div className="max-h-[330px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-9 text-center">
                    <Bell className="mx-auto mb-2 text-[#9aafbd]" size={25} />
                    <p className="text-xs font-semibold">No notifications</p>
                    <p className="mt-1 text-[10px] text-[#899198]">
                      New activity will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => {
                    const isRead = readNotifications.includes(item.id);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => markNotificationAsRead(item.id)}
                        className={`flex w-full gap-3 border-b border-[#EEECE7] px-4 py-3 text-left transition hover:bg-[#F6F9FB] dark:border-slate-700 dark:hover:bg-slate-800 ${
                          isRead
                            ? "opacity-60"
                            : "bg-[#F4F8FB] dark:bg-slate-800"
                        }`}
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E7F0F6] text-[#39799d]">
                          {item.type === "security" ? (
                            <ShieldAlert size={16} />
                          ) : (
                            <UserPlus size={16} />
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-bold">
                            {item.title}
                          </span>

                          <span className="mt-1 block text-[11px] leading-4 text-[#899198]">
                            {item.description}
                          </span>

                          <span className="mt-1 block text-[10px] text-[#9aafbd]">
                            {formatNotificationDate(item.timestamp)}
                          </span>
                        </span>

                        {!isRead && (
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#39799d]" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          title={darkMode ? "Light mode" : "Dark mode"}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F2F1ED] text-[#344B5C] transition hover:bg-[#E8E5DE] dark:bg-slate-800 dark:text-slate-200"
        >
          {darkMode ? (
            <Moon size={23} strokeWidth={1.8} />
          ) : (
            <Sun size={23} strokeWidth={1.8} />
          )}
        </button>

        {/* Language */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowLanguages(!showLanguages);
              setShowProfile(false);
              setShowNotifications(false);
            }}
            aria-label="Language"
            title="Language"
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F2F1ED] text-[#344B5C] transition hover:bg-[#E8E5DE] dark:bg-slate-800 dark:text-slate-200"
          >
            <Globe size={23} strokeWidth={1.8} />
          </button>

          {showLanguages && (
            <div className="absolute right-0 top-[55px] z-50 w-[150px] rounded-[14px] border border-[#E5E3DE] bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              {["English", "فارسی", "پښتو"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleLanguageChange(item)}
                  className={`w-full rounded-lg px-3 py-2 text-left text-xs font-semibold transition hover:bg-[#F2F1ED] dark:hover:bg-slate-800 ${
                    language === item
                      ? "bg-[#E8F0F5] text-[#2d526f] dark:bg-slate-800 dark:text-white"
                      : "text-[#526575] dark:text-slate-300"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
              setShowLanguages(false);
            }}
            aria-label="Admin profile"
            className="flex h-[46px] items-center gap-2 rounded-full px-1.5 transition hover:bg-[#EEECE7] dark:hover:bg-slate-800"
          >
            <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#DCE2E4] text-[#405568] shadow-sm dark:border-slate-700 dark:bg-slate-700 dark:text-white">
              {avatar ? (
                <img
                  src={avatar}
                  alt={adminName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold">
                  {getInitials(adminName)}
                </span>
              )}
            </div>

            <ChevronDown
              size={17}
              className={`text-[#344B5C] transition-transform duration-200 dark:text-slate-200 ${
                showProfile ? "rotate-180" : ""
              }`}
            />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-[55px] z-50 w-[240px] overflow-hidden rounded-[16px] border border-[#E5E3DE] bg-white p-2 text-[#344B5C] shadow-[0_8px_25px_rgba(30,45,55,0.12)] dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {/* Profile Information */}
              <div className="flex items-center gap-3 border-b border-[#EEECE7] px-3 py-3 dark:border-slate-700">
                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8EDEF] text-[#405568] dark:bg-slate-700 dark:text-white">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={adminName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-xs font-bold">
                      {getInitials(adminName)}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold">{adminName}</p>

                  <p className="truncate text-[10px] text-[#899198]">
                    {adminEmail}
                  </p>

                  <p className="mt-0.5 text-[10px] font-semibold capitalize text-[#5f839b]">
                    {adminRole}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openProfilePage}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition hover:bg-[#F2F1ED] dark:hover:bg-slate-800"
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                type="button"
                onClick={openSettingsPage}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition hover:bg-[#F2F1ED] dark:hover:bg-slate-800"
              >
                <Settings size={17} />
                Settings
              </button>

              <button
                type="button"
                onClick={openHelpPage}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition hover:bg-[#F2F1ED] dark:hover:bg-slate-800"
              >
                <CircleHelp size={17} />
                Help & Support
              </button>

              <div className="my-1 border-t border-[#EEECE7] dark:border-slate-700" />

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-bold text-[#B94D4D] transition hover:bg-[#FFF1EF] dark:hover:bg-red-950/30"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
