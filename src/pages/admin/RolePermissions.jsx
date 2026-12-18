import React, { useEffect, useMemo, useState } from "react";
import {
  FaUsers,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaShieldAlt,
  FaChartBar,
  FaBookOpen,
  FaPlay,
  FaUserCog,
  FaEnvelope,
  FaCheckCircle,
  FaTimesCircle,
  FaRedo,
  FaSave,
  FaLock,
  FaGraduationCap,
  FaFileAlt,
  FaClipboardList,
  FaBell,
  FaRobot,
  FaEye,
  FaPen,
  FaDownload,
  FaComments,
} from "react-icons/fa";

import AdminLayout from "../../layouts/AdminLayout";
import { ADMIN_ACCOUNT } from "../../config/adminConfig";

const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  admins: "smartEducationAdmins",
  mainAdmin: "smartEducationAdmin",
  session: "smartEducationSession",
  permissions: "smartEducationRolePermissions",
};

const PERMISSION_GROUPS = [
  {
    id: "dashboard",
    title: "Dashboard Access",
    icon: FaChartBar,
    permissions: [
      { id: "viewDashboard", label: "View Dashboard", icon: FaEye },
      { id: "viewAnalytics", label: "View Analytics", icon: FaChartBar },
      { id: "viewReports", label: "View Reports", icon: FaFileAlt },
    ],
  },
  {
    id: "courses",
    title: "Course Management",
    icon: FaBookOpen,
    permissions: [
      { id: "browseCourses", label: "Browse Courses", icon: FaBookOpen },
      {
        id: "enrollCourses",
        label: "Enroll in Courses",
        icon: FaGraduationCap,
      },
      { id: "viewCourseContent", label: "View Course Content", icon: FaEye },
      {
        id: "downloadMaterials",
        label: "Download Materials",
        icon: FaDownload,
      },
    ],
  },
  {
    id: "learning",
    title: "Learning Features",
    icon: FaPlay,
    permissions: [
      { id: "takeExams", label: "Take Exams", icon: FaClipboardList },
      { id: "viewGrades", label: "View Grades", icon: FaFileAlt },
      { id: "trackProgress", label: "Track Progress", icon: FaChartBar },
    ],
  },
  {
    id: "account",
    title: "Account Management",
    icon: FaUserCog,
    permissions: [
      { id: "editProfile", label: "Edit Profile", icon: FaPen },
      { id: "changePassword", label: "Change Password", icon: FaLock },
      { id: "updatePreferences", label: "Update Preferences", icon: FaUserCog },
    ],
  },
  {
    id: "communication",
    title: "Communication",
    icon: FaEnvelope,
    permissions: [
      { id: "sendMessages", label: "Send Messages", icon: FaEnvelope },
      { id: "joinDiscussions", label: "Join Discussions", icon: FaComments },
      {
        id: "receiveNotifications",
        label: "Receive Notifications",
        icon: FaBell,
      },
    ],
  },
  {
    id: "other",
    title: "Other Permissions",
    icon: FaShieldAlt,
    permissions: [
      { id: "accessAIFeatures", label: "Access to AI Features", icon: FaRobot },
      { id: "viewFinancialInfo", label: "View Financial Info", icon: FaEye },
      { id: "manageContent", label: "Manage Content", icon: FaBookOpen },
    ],
  },
];

const ALL_PERMISSION_IDS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => permission.id),
);

const createPermissionSet = (enabledIds = []) => {
  return ALL_PERMISSION_IDS.reduce((result, id) => {
    result[id] = enabledIds.includes(id);
    return result;
  }, {});
};

const DEFAULT_PERMISSIONS = {
  student: createPermissionSet([
    "viewDashboard",
    "browseCourses",
    "enrollCourses",
    "viewCourseContent",
    "takeExams",
    "viewGrades",
    "trackProgress",
    "editProfile",
    "changePassword",
    "updatePreferences",
    "sendMessages",
    "joinDiscussions",
    "receiveNotifications",
  ]),

  teacher: createPermissionSet([
    "viewDashboard",
    "viewAnalytics",
    "viewReports",
    "browseCourses",
    "viewCourseContent",
    "downloadMaterials",
    "takeExams",
    "viewGrades",
    "trackProgress",
    "editProfile",
    "changePassword",
    "updatePreferences",
    "sendMessages",
    "joinDiscussions",
    "receiveNotifications",
    "manageContent",
  ]),

  admin: createPermissionSet(ALL_PERMISSION_IDS),
};

const ROLE_DETAILS = {
  student: {
    title: "Student",
    description: "Access to courses and basic features",
    access: "Limited Access",
    icon: FaGraduationCap,
    color: "blue",
    defaultLabel: true,
  },
  teacher: {
    title: "Teacher",
    description: "Manage courses and students",
    access: "Extended Access",
    icon: FaChalkboardTeacher,
    color: "amber",
    defaultLabel: false,
  },
  admin: {
    title: "Admin",
    description: "Full access to all features",
    access: "All Permissions",
    icon: FaShieldAlt,
    color: "slate",
    defaultLabel: false,
  },
};

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeJSON = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const normalizeEmail = (email = "") => email.trim().toLowerCase();

const getRoleCount = () => {
  const students = readJSON(STORAGE_KEYS.students, []);
  const teachers = readJSON(STORAGE_KEYS.teachers, []);
  const admins = readJSON(STORAGE_KEYS.admins, []);
  const mainAdmin = readJSON(STORAGE_KEYS.mainAdmin, null);

  return {
    student: Array.isArray(students) ? students.length : 0,
    teacher: Array.isArray(teachers) ? teachers.length : 0,
    admin: (Array.isArray(admins) ? admins.length : 0) + (mainAdmin ? 1 : 0),
  };
};

const getSavedPermissions = () => {
  const saved = readJSON(STORAGE_KEYS.permissions, null);

  if (!saved || typeof saved !== "object") {
    return DEFAULT_PERMISSIONS;
  }

  return Object.keys(DEFAULT_PERMISSIONS).reduce((result, role) => {
    result[role] = {
      ...DEFAULT_PERMISSIONS[role],
      ...(saved[role] || {}),
    };

    return result;
  }, {});
};

const RolePermissions = () => {
  const [selectedRole, setSelectedRole] = useState("student");
  const [permissions, setPermissions] = useState(getSavedPermissions);
  const [savedPermissions, setSavedPermissions] = useState(getSavedPermissions);
  const [roleCounts, setRoleCounts] = useState(getRoleCount);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const session = readJSON(STORAGE_KEYS.session, {});

  const isPrimaryAdmin =
    session.isAuthenticated === true &&
    session.role?.toLowerCase() === "admin" &&
    normalizeEmail(session.email) === normalizeEmail(ADMIN_ACCOUNT.email);

  useEffect(() => {
    setRoleCounts(getRoleCount());

    const handleStorageChange = (event) => {
      if (
        !event.key ||
        [
          STORAGE_KEYS.students,
          STORAGE_KEYS.teachers,
          STORAGE_KEYS.admins,
          STORAGE_KEYS.mainAdmin,
          STORAGE_KEYS.permissions,
        ].includes(event.key)
      ) {
        setRoleCounts(getRoleCount());

        if (event.key === STORAGE_KEYS.permissions) {
          const updated = getSavedPermissions();
          setPermissions(updated);
          setSavedPermissions(updated);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const currentRolePermissions = permissions[selectedRole];

  const enabledCount = useMemo(() => {
    return ALL_PERMISSION_IDS.filter(
      (id) => currentRolePermissions?.[id] === true,
    ).length;
  }, [currentRolePermissions]);

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(permissions) !== JSON.stringify(savedPermissions);
  }, [permissions, savedPermissions]);

  const handleToggle = (permissionId) => {
    if (!isPrimaryAdmin) return;

    setPermissions((previous) => ({
      ...previous,
      [selectedRole]: {
        ...previous[selectedRole],
        [permissionId]: !previous[selectedRole][permissionId],
      },
    }));

    setMessage("");
  };

  const handleReset = () => {
    if (!isPrimaryAdmin) return;

    const confirmed = window.confirm(
      `Reset ${ROLE_DETAILS[selectedRole].title} permissions to default?`,
    );

    if (!confirmed) return;

    setPermissions((previous) => ({
      ...previous,
      [selectedRole]: {
        ...DEFAULT_PERMISSIONS[selectedRole],
      },
    }));

    setMessage("Default permissions restored. Save to apply changes.");
  };

  const handleSave = () => {
    if (!isPrimaryAdmin) {
      alert("Only the primary administrator can change permissions.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      writeJSON(STORAGE_KEYS.permissions, permissions);
      setSavedPermissions(permissions);
      setMessage("Permissions saved successfully.");
    } catch (error) {
      console.error("Permission save error:", error);
      setMessage("Unable to save permissions. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setMessage("");
  };

  const selectedRoleDetails = ROLE_DETAILS[selectedRole];

  return (
    <AdminLayout>
      <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#c4d8e7]/50 text-[#2d526f]">
              <FaShieldAlt className="text-3xl" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Role & Permissions
              </h1>

              <p className="mt-1 text-sm text-[#5f839b] sm:text-base">
                Manage roles and control access permissions
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#c4d8e7] bg-white px-4 py-3 text-sm text-[#5f839b] shadow-sm">
            <span className="text-[#2d526f]">Home</span>
            <span className="mx-2">/</span>
            User Management
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#263F52]">
              Role & Permissions
            </span>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.5fr)]">
          {/* Roles Overview */}
          <section className="rounded-3xl border border-[#e1ebf2] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FaUsers className="text-2xl text-[#5f839b]" />
                <h2 className="text-lg font-bold text-[#263F52]">
                  Roles Overview
                </h2>
              </div>

              <span className="text-sm font-semibold text-[#5f839b]">
                Total Roles: 3
              </span>
            </div>

            <div className="space-y-4">
              {Object.entries(ROLE_DETAILS).map(([role, details]) => {
                const RoleIcon = details.icon;
                const isSelected = selectedRole === role;

                const colorClasses = {
                  student: {
                    icon: "bg-[#e4f0fa] text-[#4b7d9c]",
                    selected: "border-[#75a8cc] bg-[#f8fbfe]",
                    badge: "bg-[#e5f1fb] text-[#4b7d9c]",
                  },
                  teacher: {
                    icon: "bg-[#fff0dd] text-[#a68868]",
                    selected: "border-[#d7b78e] bg-[#fffdfa]",
                    badge: "bg-[#f8ead9] text-[#9a7652]",
                  },
                  admin: {
                    icon: "bg-[#e9eff4] text-[#2d526f]",
                    selected: "border-[#7c9eb5] bg-[#f8fafc]",
                    badge: "bg-[#e7eef4] text-[#2d526f]",
                  },
                };

                const colors = colorClasses[role];

                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSelectRole(role)}
                    className={`group w-full rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      isSelected
                        ? `${colors.selected} shadow-sm`
                        : "border-[#e5edf3] bg-white hover:border-[#b9cfdf]"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full ${colors.icon}`}
                      >
                        <RoleIcon className="text-3xl" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-[#263F52]">
                            {details.title}
                          </h3>

                          {details.defaultLabel && (
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${colors.badge}`}
                            >
                              Default
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-[#5f839b]">
                          {details.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <span className="flex items-center gap-2 text-xs font-semibold text-[#5f839b]">
                            <FaUsers />
                            {roleCounts[role].toLocaleString()} Users
                          </span>

                          <span className="hidden h-4 w-px bg-[#dce8f0] sm:block" />

                          <span className="flex items-center gap-2 text-xs font-semibold text-[#5f839b]">
                            <FaShieldAlt />
                            {details.access}
                          </span>
                        </div>
                      </div>

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
                          isSelected
                            ? "bg-[#e5f0f7] text-[#2d526f]"
                            : "bg-[#f3f7fa] text-[#5f839b] group-hover:bg-[#e5f0f7]"
                        }`}
                      >
                        <span className="text-xl">→</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Permissions Management */}
          <section className="rounded-3xl border border-[#e1ebf2] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f1f6] text-[#2d526f]">
                  <FaShieldAlt className="text-xl" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#263F52]">
                    Permissions Management
                  </h2>

                  <p className="mt-1 text-xs text-[#91a8b8]">
                    Configure access for each role
                  </p>
                </div>
              </div>

              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(event) => handleSelectRole(event.target.value)}
                  className="min-w-[160px] appearance-none rounded-xl border border-[#dce8f0] bg-white py-2.5 pl-10 pr-9 text-sm font-semibold text-[#2d526f] outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50"
                >
                  <option value="student">Student Role</option>
                  <option value="teacher">Teacher Role</option>
                  <option value="admin">Admin Role</option>
                </select>

                <FaGraduationCap className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#5f839b]" />

                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5f839b]">
                  ▾
                </span>
              </div>
            </div>

            {/* Selected Role Summary */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f5f9fc] p-3">
              <div>
                <p className="text-sm font-bold text-[#263F52]">
                  {selectedRoleDetails.title} Permissions
                </p>
                <p className="mt-1 text-xs text-[#5f839b]">
                  {enabledCount} of {ALL_PERMISSION_IDS.length} permissions
                  enabled
                </p>
              </div>

              <div className="h-2 w-32 overflow-hidden rounded-full bg-[#dce8f0]">
                <div
                  className="h-full rounded-full bg-[#5f839b] transition-all duration-300"
                  style={{
                    width: `${(enabledCount / ALL_PERMISSION_IDS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Permission Groups */}
            <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
              {PERMISSION_GROUPS.map((group) => {
                const GroupIcon = group.icon;

                return (
                  <div
                    key={group.id}
                    className="overflow-hidden rounded-2xl border border-[#e3edf4] bg-white"
                  >
                    <div className="flex items-center gap-3 bg-[#f1f6fa] px-4 py-3">
                      <GroupIcon className="text-lg text-[#5f839b]" />

                      <h3 className="text-sm font-bold text-[#263F52]">
                        {group.title}
                      </h3>
                    </div>

                    <div className="space-y-1 p-3">
                      {group.permissions.map((permission) => {
                        const PermissionIcon = permission.icon;
                        const enabled =
                          currentRolePermissions?.[permission.id] === true;

                        return (
                          <div
                            key={permission.id}
                            className="flex min-h-10 items-center justify-between gap-3 rounded-lg px-2 py-1.5 transition hover:bg-[#f7fafc]"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0f5f8] text-[#9bb2c3]">
                                <PermissionIcon className="text-xs" />
                              </div>

                              <span className="text-sm text-[#49677d]">
                                {permission.label}
                              </span>
                            </div>

                            <button
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              aria-label={`${permission.label} for ${selectedRoleDetails.title}`}
                              disabled={!isPrimaryAdmin}
                              onClick={() => handleToggle(permission.id)}
                              className={`relative h-6 w-11 shrink-0 rounded-full transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#9bb6c9] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                                enabled ? "bg-[#4b8da8]" : "bg-[#d5e0e7]"
                              }`}
                            >
                              <span
                                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-200 ${
                                  enabled ? "left-[22px]" : "left-0.5"
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Permission Actions */}
            <div className="mt-6 border-t border-[#e3edf4] pt-5">
              {message && (
                <div
                  className={`mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
                    message.includes("successfully")
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {message.includes("successfully") ? (
                    <FaCheckCircle />
                  ) : (
                    <FaShieldAlt />
                  )}

                  {message}
                </div>
              )}

              {!isPrimaryAdmin && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  Only the primary administrator can change and save role
                  permissions. You can view the current settings.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!isPrimaryAdmin}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#9bb6c9] bg-white px-5 py-3 text-sm font-semibold text-[#496d85] transition hover:bg-[#f2f7fa] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaRedo />
                  Reset to Default
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!isPrimaryAdmin || saving || !hasUnsavedChanges}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2d526f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaSave />
                  {saving ? "Saving..." : "Save Permissions"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
};

export default RolePermissions;
