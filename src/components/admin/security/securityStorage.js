export const BLACKLIST_KEY = "smartEducationBlacklist";
export const SECURITY_EVENTS_KEY = "smartEducationSecurityEvents";
export const SECURITY_SETTINGS_KEY = "smartEducationSecuritySettings";
export const SECURITY_TRASH_KEY = "smartEducationSecurityTrash";
export const FAILED_ATTEMPTS_KEY = "smartEducationFailedLogins";

export const DEFAULT_SECURITY_SETTINGS = {
  twoFactorAdmin: false,
  blockFailedLogins: true,
  autoLogoutInactivity: false,
  logAllActivities: true,
};

export const DEFAULT_BLACKLIST = [
  {
    id: 1,
    target: "student123",
    type: "User",
    reason: "Suspicious activity",
    addedOn: "Dec 28, 2026 • 14:20",
    status: "Blocked",
    notes: "Unusual API requests detected from account.",
  },
  {
    id: 2,
    target: "baduser@test.com",
    type: "Email",
    reason: "Spam attempts",
    addedOn: "Dec 27, 2026 • 09:15",
    status: "Blocked",
    notes: "Repeated unsolicited messages in course Q&A.",
  },
  {
    id: 3,
    target: "192.168.1.105",
    type: "IP Address",
    reason: "Multiple failed logins",
    addedOn: "Dec 26, 2026 • 22:10",
    status: "Blocked",
    notes: "Exceeded 5 consecutive failed password attempts.",
  },
];

export const DEFAULT_SECURITY_EVENTS = [
  {
    id: 1,
    time: "Dec 28, 2026 • 15:10",
    event: "Failed Login",
    details: "Invalid password (student@test.com)",
    status: "Warning",
  },
  {
    id: 2,
    time: "Dec 28, 2026 • 14:45",
    event: "Blocked IP",
    details: "192.168.1.105",
    status: "Blocked",
  },
  {
    id: 3,
    time: "Dec 28, 2026 • 13:20",
    event: "New Login",
    details: "Admin from Chrome",
    status: "Success",
  },
];

export const formatEventTimestamp = (dateObj = new Date()) => {
  const datePart = dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const timePart = dateObj.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${datePart} • ${timePart}`;
};

export const readSecurityData = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) ? parsed : fallback;
    }
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const writeSecurityData = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("securityDataChange"));
};

export const logSecurityEvent = (event, details, status = "Info") => {
  const settings = readSecurityData(
    SECURITY_SETTINGS_KEY,
    DEFAULT_SECURITY_SETTINGS,
  );
  if (!settings.logAllActivities && status === "Info") return;

  const current = readSecurityData(
    SECURITY_EVENTS_KEY,
    DEFAULT_SECURITY_EVENTS,
  );

  const entry = {
    id: Date.now() + Math.random(),
    time: formatEventTimestamp(),
    event,
    details,
    status,
  };

  writeSecurityData(SECURITY_EVENTS_KEY, [entry, ...current].slice(0, 150));
};

export const isTargetBlacklisted = (emailOrName) => {
  const clean = emailOrName?.trim().toLowerCase();
  if (!clean) return false;
  const list = readSecurityData(BLACKLIST_KEY, DEFAULT_BLACKLIST);
  return list.some(
    (item) =>
      item.status === "Blocked" && item.target.trim().toLowerCase() === clean,
  );
};

export const recordFailedLoginAttempt = (email) => {
  const cleanEmail = email?.trim().toLowerCase();
  if (!cleanEmail) return 0;

  const settings = readSecurityData(
    SECURITY_SETTINGS_KEY,
    DEFAULT_SECURITY_SETTINGS,
  );
  logSecurityEvent(
    "Failed Login",
    `Invalid password (${cleanEmail})`,
    "Warning",
  );

  if (!settings.blockFailedLogins) return 0;

  const attemptsMap = readSecurityData(FAILED_ATTEMPTS_KEY, {});
  const nextCount = (attemptsMap[cleanEmail] || 0) + 1;
  attemptsMap[cleanEmail] = nextCount;
  localStorage.setItem(FAILED_ATTEMPTS_KEY, JSON.stringify(attemptsMap));

  if (nextCount >= 5 && !isTargetBlacklisted(cleanEmail)) {
    const currentList = readSecurityData(BLACKLIST_KEY, DEFAULT_BLACKLIST);
    const blockedEntry = {
      id: Date.now(),
      target: cleanEmail,
      type: cleanEmail.includes("@") ? "Email" : "User",
      reason: "Multiple failed logins",
      addedOn: formatEventTimestamp(),
      status: "Blocked",
      notes: "Automatically blocked after 5 failed login attempts.",
    };
    writeSecurityData(BLACKLIST_KEY, [blockedEntry, ...currentList]);
    logSecurityEvent(
      "Auto Blocked",
      `${cleanEmail} (5 failed attempts)`,
      "Blocked",
    );
  }

  return nextCount;
};

export const clearFailedAttempts = (email) => {
  const cleanEmail = email?.trim().toLowerCase();
  if (!cleanEmail) return;
  const attemptsMap = readSecurityData(FAILED_ATTEMPTS_KEY, {});
  delete attemptsMap[cleanEmail];
  localStorage.setItem(FAILED_ATTEMPTS_KEY, JSON.stringify(attemptsMap));
};
