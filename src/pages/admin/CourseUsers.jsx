import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import {
  loadCourses,
  saveCourses,
} from "../../components/admin/courses/courseStorage";
import {
  COURSE_USERS_KEY,
  DEFAULT_COURSE_USERS,
  getStoredList,
  setStoredList,
} from "../../components/admin/courses/courseUsersData";
import {
  Users,
  UserCheck,
  GraduationCap,
  BookOpen,
  Search,
  Home,
  ChevronRight,
  ChevronLeft,
  Eye,
  MoreHorizontal,
  BarChart2,
  Star,
  Zap,
  Download,
  Bell,
  UserMinus,
  ArrowRight,
  UserPlus,
  X,
  RefreshCw,
  Trash2,
  Send,
} from "lucide-react";

const NOTIFICATIONS_KEY = "smartEducationNotifications";

const statusStyle = {
  Active: "bg-[#E3F1E8] text-[#3D7A58]",
  Pending: "bg-[#F5EBE0] text-[#A68868]",
  Rejected: "bg-[#F3E6E6] text-[#A65A5A]",
};

const getRegisteredDetails = (email) => {
  const keys = [
    "smartEducationStudents",
    "smartEducationTeachers",
    "smartEducationAdmins",
    "smartEducationUsers",
  ];
  const target = email?.trim().toLowerCase();

  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) continue;
      const found = list.find((u) => u.email?.trim().toLowerCase() === target);
      if (found) return found;
    } catch {
      continue;
    }
  }
  return null;
};

const CourseUsers = () => {
  const [courses, setCourses] = useState(loadCourses);
  const [users, setUsers] = useState(() =>
    getStoredList(COURSE_USERS_KEY, DEFAULT_COURSE_USERS),
  );
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeUser, setActiveUser] = useState(users[0] || null);
  const [menuUserId, setMenuUserId] = useState(null);
  const [page, setPage] = useState(1);

  const [viewUserModal, setViewUserModal] = useState(null);
  const [progressInput, setProgressInput] = useState(0);
  const [viewCourseModal, setViewCourseModal] = useState(null);

  const [openAddModal, setOpenAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCourse, setNewCourse] = useState(
    courses[0]?.title || "Python Programming",
  );
  const [newRole, setNewRole] = useState("Student");

  const [openNotifyModal, setOpenNotifyModal] = useState(false);
  const [notifyTitle, setNotifyTitle] = useState("");
  const [notifyMessage, setNotifyMessage] = useState("");

  useEffect(() => {
    setStoredList(COURSE_USERS_KEY, users);
  }, [users]);

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchText =
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    return (
      matchText &&
      (courseFilter === "All" || u.course === courseFilter) &&
      (roleFilter === "All" || u.role === roleFilter) &&
      (statusFilter === "All" || u.status === statusFilter)
    );
  });

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);

  const activeUsersCount = users.filter((u) => u.status === "Active").length;
  const instructorsCount = users.filter((u) => u.role === "Instructor").length;
  const coursesWithUsers = new Set(users.map((u) => u.course)).size;

  const currentCourse =
    courses.find((c) => c.title === activeUser?.course) || courses[0];

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? rows.map((r) => r.id) : []);
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const openUserProfile = (user) => {
    const reg = getRegisteredDetails(user.email);
    setProgressInput(user.progress);
    setViewUserModal({
      ...user,
      phone: reg?.phone || reg?.phoneNumber || "Not provided",
      department: reg?.department || reg?.major || "General",
    });
    setMenuUserId(null);
  };

  const saveUserProgress = (e) => {
    e.preventDefault();
    if (!viewUserModal) return;

    const cleanProgress = Math.min(
      100,
      Math.max(0, Number(progressInput) || 0),
    );
    const nextUsers = users.map((u) =>
      u.id === viewUserModal.id ? { ...u, progress: cleanProgress } : u,
    );
    setUsers(nextUsers);
    if (activeUser?.id === viewUserModal.id) {
      setActiveUser({ ...activeUser, progress: cleanProgress });
    }
    setViewUserModal(null);
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const added = {
      id: Date.now(),
      name: newName.trim(),
      email: newEmail.trim(),
      course: newCourse,
      role: newRole,
      enrollmentDate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      status: "Active",
      progress: 0,
    };

    const nextCourses = courses.map((c) =>
      c.title === newCourse ? { ...c, studentsCount: c.studentsCount + 1 } : c,
    );

    setUsers([added, ...users]);
    setCourses(nextCourses);
    saveCourses(nextCourses);
    setActiveUser(added);
    setNewName("");
    setNewEmail("");
    setOpenAddModal(false);
  };

  const removeUsersByIds = (ids) => {
    if (!ids.length) return;
    const removedList = users.filter((u) => ids.includes(u.id));
    const nextUsers = users.filter((u) => !ids.includes(u.id));

    const nextCourses = courses.map((c) => {
      const removedCount = removedList.filter(
        (u) => u.course === c.title,
      ).length;
      return removedCount
        ? { ...c, studentsCount: Math.max(0, c.studentsCount - removedCount) }
        : c;
    });

    setUsers(nextUsers);
    setCourses(nextCourses);
    saveCourses(nextCourses);
    setSelectedIds([]);
    setMenuUserId(null);
    if (activeUser && ids.includes(activeUser.id)) {
      setActiveUser(nextUsers[0] || null);
    }
  };

  const toggleStatus = (id) => {
    const nextUsers = users.map((u) =>
      u.id === id
        ? { ...u, status: u.status === "Active" ? "Pending" : "Active" }
        : u,
    );
    setUsers(nextUsers);
    if (activeUser?.id === id) {
      setActiveUser({
        ...activeUser,
        status: activeUser.status === "Active" ? "Pending" : "Active",
      });
    }
    setMenuUserId(null);
  };

  const handleSendNotification = (e) => {
    e.preventDefault();
    if (!notifyTitle.trim() || !notifyMessage.trim()) return;

    const recipients = selectedIds.length
      ? users.filter((u) => selectedIds.includes(u.id))
      : activeUser
        ? [activeUser]
        : [];

    if (!recipients.length) return;

    const existing = getStoredList(NOTIFICATIONS_KEY, []);
    const created = recipients.map((u, idx) => ({
      id: Date.now() + idx,
      recipientEmail: u.email,
      recipientName: u.name,
      course: u.course,
      title: notifyTitle.trim(),
      message: notifyMessage.trim(),
      sentAt: new Date().toISOString(),
    }));

    setStoredList(NOTIFICATIONS_KEY, [...created, ...existing]);
    setNotifyTitle("");
    setNotifyMessage("");
    setSelectedIds([]);
    setOpenNotifyModal(false);
  };

  const exportCsv = () => {
    const header = "Name,Email,Course,Role,Enrollment Date,Status,Progress\n";
    const body = filtered
      .map(
        (u) =>
          `"${u.name}","${u.email}","${u.course}","${u.role}","${u.enrollmentDate}","${u.status}",${u.progress}%`,
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "course-users.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const targetCount = selectedIds.length || (activeUser ? 1 : 0);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Course Users
              </h1>
              <p className="text-[12px] text-[#71808B]">
                View and manage users enrolled in courses
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#71808B]">
            <Home className="h-3.5 w-3.5 text-[#345A70]" />
            <span>Course Management</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#071739]">Course Users</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Course Users"
            value={users.length.toLocaleString()}
            change="↑ +12.3%"
            icon={Users}
            variant={0}
          />
          <AcademicStatCard
            title="Active Users"
            value={activeUsersCount.toLocaleString()}
            change="↑ +11.8%"
            icon={UserCheck}
            variant={1}
          />
          <AcademicStatCard
            title="Instructors"
            value={instructorsCount}
            change="↑ +5.2%"
            icon={GraduationCap}
            variant={2}
          />
          <AcademicStatCard
            title="Courses with Users"
            value={coursesWithUsers}
            change="↑ +3.1%"
            icon={BookOpen}
            trendColor="#5C9479"
            variant={3}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 rounded-[17px] border border-[#E9E9E5] bg-white p-3 shadow-sm">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#899198]" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 pl-9 pr-3 text-[12px] outline-none"
            />
          </div>

          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.title}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Roles</option>
            <option value="Student">Student</option>
            <option value="Instructor">Instructor</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>

          <button
            type="button"
            onClick={() => setOpenAddModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#345A70]"
          >
            <UserPlus className="h-4 w-4" />
            Manage Users
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <Users className="h-4 w-4 text-[#345A70]" />
                Course Users List
              </h2>
              <span className="text-[11px] text-[#71808B]">
                Showing {rows.length ? (page - 1) * perPage + 1 : 0}–
                {(page - 1) * perPage + rows.length} of {filtered.length} users
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-2.5 py-2.5">
                      <input
                        type="checkbox"
                        checked={
                          rows.length > 0 && selectedIds.length === rows.length
                        }
                        onChange={(e) => toggleSelectAll(e.target.checked)}
                      />
                    </th>
                    <th className="px-2.5 py-2.5">User</th>
                    <th className="px-2.5 py-2.5">Course</th>
                    <th className="px-2.5 py-2.5 text-center">Role</th>
                    <th className="px-2.5 py-2.5">Enrollment Date</th>
                    <th className="px-2.5 py-2.5 text-center">Status</th>
                    <th className="px-2.5 py-2.5">Progress</th>
                    <th className="px-2.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-8 text-center text-[12px] text-[#71808B]"
                      >
                        No users found for the selected filters.
                      </td>
                    </tr>
                  ) : (
                    rows.map((user) => (
                      <tr
                        key={user.id}
                        onClick={() => setActiveUser(user)}
                        className={`cursor-pointer transition hover:bg-[#FAFBFA] ${
                          activeUser?.id === user.id ? "bg-[#F5F8FA]" : ""
                        }`}
                      >
                        <td
                          className="px-2.5 py-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(user.id)}
                            onChange={() => toggleSelectOne(user.id)}
                          />
                        </td>
                        <td className="px-2.5 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DCE8EC] text-[11px] font-bold text-[#345A70]">
                              {user.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#071739]">
                                {user.name}
                              </p>
                              <p className="truncate text-[10px] text-[#71808B]">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-2.5 py-2.5 font-medium text-[#071739]">
                          {user.course}
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <span className="rounded-md bg-[#EAF0F2] px-2 py-0.5 text-[10px] font-semibold text-[#345A70]">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5 text-[11px] text-[#486382]">
                          {user.enrollmentDate}
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              statusStyle[user.status] ||
                              "bg-[#EAEFF2] text-[#486382]"
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="w-7 text-[11px] font-semibold text-[#071739]">
                              {user.progress}%
                            </span>
                            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#E9E9E5]">
                              <div
                                className="h-full rounded-full bg-[#486382]"
                                style={{ width: `${user.progress}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td
                          className="relative px-2.5 py-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-end gap-2 text-[#71808B]">
                            <button
                              type="button"
                              title="View User Details"
                              onClick={() => openUserProfile(user)}
                              className="hover:text-[#345A70]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="More Actions"
                              onClick={() =>
                                setMenuUserId(
                                  menuUserId === user.id ? null : user.id,
                                )
                              }
                              className="hover:text-[#345A70]"
                            >
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {menuUserId === user.id && (
                            <div className="absolute right-2 top-8 z-30 w-40 rounded-xl border border-[#E9E9E5] bg-white p-1.5 text-left text-[11px] shadow-lg">
                              <button
                                type="button"
                                onClick={() => openUserProfile(user)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#071739] hover:bg-[#F5F8FA]"
                              >
                                <Eye className="h-3 w-3 text-[#345A70]" />
                                View Details
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleStatus(user.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#071739] hover:bg-[#F5F8FA]"
                              >
                                <RefreshCw className="h-3 w-3 text-[#345A70]" />
                                Toggle Status
                              </button>
                              <button
                                type="button"
                                onClick={() => removeUsersByIds([user.id])}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#A65A5A] hover:bg-[#F3E6E6]/60"
                              >
                                <Trash2 className="h-3 w-3" />
                                Remove User
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#F0F3F4] pt-3 text-[11px] text-[#71808B]">
              <span>
                Showing {rows.length ? (page - 1) * perPage + 1 : 0}–
                {(page - 1) * perPage + rows.length} of {filtered.length} users
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E9E9E5] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`flex h-6 w-6 items-center justify-center rounded-full font-semibold ${
                        page === num
                          ? "bg-[#486382] text-white"
                          : "border border-[#E9E9E5]"
                      }`}
                    >
                      {num}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E9E9E5] disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <BarChart2 className="h-4 w-4 text-[#345A70]" />
                Course Information
              </h3>

              <div className="relative mb-3 flex h-28 items-center justify-center overflow-hidden rounded-xl bg-[#EAF0F2]">
                {currentCourse?.thumbnail ? (
                  <img
                    src={currentCourse.thumbnail}
                    alt={currentCourse.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <BookOpen className="h-7 w-7 text-[#486382]" />
                )}
                <span className="absolute right-2 top-2 rounded-full bg-[#E3F1E8] px-2.5 py-0.5 text-[10px] font-semibold text-[#3D7A58]">
                  {currentCourse?.status || "Active"}
                </span>
              </div>

              <h4 className="font-serif text-[16px] font-bold text-[#071739]">
                {currentCourse?.title || "Python Programming"}
              </h4>
              <p className="text-[11px] text-[#71808B]">
                By {currentCourse?.instructor || "Sara Ahmadi"}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2 border-y border-[#F0F3F4] py-2.5 text-[11px]">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#345A70]" />
                  <div>
                    <strong className="block text-[#071739]">
                      {(currentCourse?.studentsCount || 0).toLocaleString()}
                    </strong>
                    <span className="text-[10px] text-[#71808B]">
                      Enrolled Users
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-[#A68868]" />
                  <div>
                    <strong className="block text-[#071739]">
                      {currentCourse?.rating || 4.8}
                    </strong>
                    <span className="text-[10px] text-[#71808B]">Rating</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  currentCourse && setViewCourseModal(currentCourse)
                }
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EAF0F2] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#DCE8EC]"
              >
                View Course Details
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2 rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
              <h3 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <Zap className="h-4 w-4 text-[#345A70]" />
                Quick Actions
              </h3>

              <button
                type="button"
                onClick={exportCsv}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
              >
                <Download className="h-3.5 w-3.5" />
                Export Users
              </button>

              <button
                type="button"
                disabled={!targetCount}
                onClick={() => setOpenNotifyModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2] disabled:opacity-40"
              >
                <Bell className="h-3.5 w-3.5" />
                Send Notification {targetCount > 0 && `(${targetCount})`}
              </button>

              <button
                type="button"
                disabled={!targetCount}
                onClick={() =>
                  removeUsersByIds(
                    selectedIds.length
                      ? selectedIds
                      : activeUser
                        ? [activeUser.id]
                        : [],
                  )
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F3E6E6] bg-[#F3E6E6]/40 py-2 text-[11px] font-semibold text-[#A65A5A] hover:bg-[#F3E6E6] disabled:opacity-40"
              >
                <UserMinus className="h-3.5 w-3.5" />
                Remove from Course {targetCount > 0 && `(${targetCount})`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                User Profile & Course Progress
              </h3>
              <button type="button" onClick={() => setViewUserModal(null)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <form onSubmit={saveUserProgress} className="space-y-2 text-[12px]">
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Full Name</span>
                <span className="font-semibold text-[#071739]">
                  {viewUserModal.name}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Email</span>
                <span className="font-semibold text-[#071739]">
                  {viewUserModal.email}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Phone</span>
                <span className="font-semibold text-[#071739]">
                  {viewUserModal.phone}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Department</span>
                <span className="font-semibold text-[#071739]">
                  {viewUserModal.department}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Enrolled Course</span>
                <span className="font-semibold text-[#071739]">
                  {viewUserModal.course} ({viewUserModal.role})
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#71808B]">Progress (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={progressInput}
                  onChange={(e) => setProgressInput(e.target.value)}
                  className="w-24 rounded-lg border border-[#E9E9E5] px-2.5 py-1 text-right font-semibold text-[#071739] outline-none"
                />
              </div>

              <div className="mt-4 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setViewUserModal(null)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-1.5 text-[11px] font-semibold text-[#71808B]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
                >
                  Save Progress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                {viewCourseModal.title}
              </h3>
              <button type="button" onClick={() => setViewCourseModal(null)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <p className="mb-3 text-[12px] text-[#486382]">
              {viewCourseModal.description}
            </p>
            <div className="space-y-1.5 text-[12px]">
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Instructor</span>
                <span className="font-semibold text-[#071739]">
                  {viewCourseModal.instructor}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Category</span>
                <span className="font-semibold text-[#071739]">
                  {viewCourseModal.category}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Duration</span>
                <span className="font-semibold text-[#071739]">
                  {viewCourseModal.duration}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#71808B]">Enrolled Students</span>
                <span className="font-semibold text-[#071739]">
                  {viewCourseModal.studentsCount.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setViewCourseModal(null)}
                className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {openAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Enroll User in Course
              </h3>
              <button type="button" onClick={() => setOpenAddModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Course</label>
                  <select
                    value={newCourse}
                    onChange={(e) => setNewCourse(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    <option value="Student">Student</option>
                    <option value="Instructor">Instructor</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenAddModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openNotifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Send Notification ({targetCount})
              </h3>
              <button type="button" onClick={() => setOpenNotifyModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form
              onSubmit={handleSendNotification}
              className="space-y-3 text-[12px]"
            >
              <div>
                <label className="mb-1 block font-semibold">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Course Schedule Update"
                  value={notifyTitle}
                  onChange={(e) => setNotifyTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Message</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Write your message..."
                  value={notifyMessage}
                  onChange={(e) => setNotifyMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] p-3 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenNotifyModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default CourseUsers;
