import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import {
  loadCourses,
  saveCourses,
} from "../../components/admin/courses/courseStorage";
import {
  COURSE_USERS_KEY,
  ENROLLMENT_REQUESTS_KEY,
  DEFAULT_REQUESTS,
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

// Only approved enrollment requests are displayed as course users.
const buildApprovedUsers = (requests, storedUsers, courses) => {
  return requests
    .filter((request) => request.status === "Approved")
    .map((request) => {
      const matchedCourse =
        courses.find(
          (course) => String(course.id) === String(request.courseId),
        ) || courses.find((course) => course.title === request.course);

      const existingUser = storedUsers.find(
        (user) =>
          user.email?.toLowerCase() === request.email?.toLowerCase() &&
          (String(user.courseId) === String(matchedCourse?.id) ||
            user.course === request.course),
      );

      const publishedExams = (() => {
        try {
          const saved = JSON.parse(
            localStorage.getItem("edusphere_exams_v1") || "[]",
          );
          return Array.isArray(saved)
            ? saved.filter(
                (exam) =>
                  exam.status === "Published" &&
                  (String(exam.courseId) === String(matchedCourse?.id) ||
                    String(exam.category || exam.course || "") ===
                      String(matchedCourse?.title || request.course)),
              )
            : [];
        } catch {
          return [];
        }
      })();
      const gradeResults = (() => {
        try {
          const saved = JSON.parse(
            localStorage.getItem("edusphere_grade_results_v2") || "[]",
          );
          return Array.isArray(saved) ? saved : [];
        } catch {
          return [];
        }
      })();
      const completedExamIds = new Set(
        gradeResults
          .filter(
            (result) =>
              (String(result.studentId) ===
                String(existingUser?.id ?? request.id) ||
                String(result.student || "")
                  .trim()
                  .toLowerCase() ===
                  String(request.name || "")
                    .trim()
                    .toLowerCase()) &&
              publishedExams.some(
                (exam) => String(exam.id) === String(result.examId),
              ),
          )
          .map((result) => String(result.examId)),
      );
      const calculatedProgress = publishedExams.length
        ? Math.round((completedExamIds.size / publishedExams.length) * 100)
        : 0;

      return {
        ...request,
        id: existingUser?.id ?? request.id,
        requestId: request.id,
        instructor: matchedCourse?.instructor || "",
        name: request.name,
        email: request.email,
        course: matchedCourse?.title || request.course,
        courseId: matchedCourse?.id ?? request.courseId ?? null,
        role: request.role || "Student",
        enrollmentDate:
          existingUser?.enrollmentDate || request.requestDate || "",
        status: "Active",
        progress: calculatedProgress,
      };
    });
};

const CourseUsers = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState(loadCourses);

  const [requests, setRequests] = useState(() =>
    getStoredList(ENROLLMENT_REQUESTS_KEY, DEFAULT_REQUESTS),
  );

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [profileUser, setProfileUser] = useState(null);
  const [rowMenuId, setRowMenuId] = useState(null);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationUserId, setNotificationUserId] = useState("selected");
  const [notificationText, setNotificationText] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [page, setPage] = useState(1);

  // Load only approved requests and synchronize the course users storage.
  useEffect(() => {
    const refreshData = () => {
      const latestCourses = loadCourses();
      const latestRequests = getStoredList(
        ENROLLMENT_REQUESTS_KEY,
        DEFAULT_REQUESTS,
      );
      const storedUsers = getStoredList(COURSE_USERS_KEY, []);

      const approvedUsers = buildApprovedUsers(
        latestRequests,
        storedUsers,
        latestCourses,
      );

      setCourses(latestCourses);
      setRequests(latestRequests);
      setUsers(approvedUsers);

      // Keep COURSE_USERS_KEY synchronized with approved enrollment requests.
      if (JSON.stringify(storedUsers) !== JSON.stringify(approvedUsers)) {
        setStoredList(COURSE_USERS_KEY, approvedUsers);
      }
    };

    refreshData();

    window.addEventListener("edusphere-data-updated", refreshData);
    window.addEventListener("storage", refreshData);

    return () => {
      window.removeEventListener("edusphere-data-updated", refreshData);
      window.removeEventListener("storage", refreshData);
    };
  }, []);

  // Keep the active user synchronized with the current approved users.
  useEffect(() => {
    if (!users.length) {
      setActiveUser(null);
      return;
    }

    setActiveUser((current) => {
      if (!current) return users[0];

      return users.find((user) => user.id === current.id) || users[0];
    });
  }, [users]);

  const filtered = users.filter((user) => {
    const q = search.trim().toLowerCase();

    const matchText =
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q);

    return (
      matchText &&
      (courseFilter === "All" || user.course === courseFilter) &&
      (roleFilter === "All" ||
        (roleFilter === "Instructor"
          ? Boolean(user.instructor)
          : user.role === roleFilter))
    );
  });

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);

  const activeUsersCount = users.filter(
    (user) => user.status === "Active",
  ).length;

  const instructorsCount = new Set(
    users
      .map(
        (user) =>
          courses.find((course) => String(course.id) === String(user.courseId))
            ?.instructor,
      )
      .filter(Boolean),
  ).size;

  const coursesWithUsers = new Set(
    users.map((user) => user.courseId ?? user.course),
  ).size;

  const currentCourse =
    courses.find(
      (course) => String(course.id) === String(activeUser?.courseId),
    ) || courses.find((course) => course.title === activeUser?.course);

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? rows.map((row) => row.id) : []);
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  // Removing a user from this list changes the related request to Rejected.
  const removeSelected = (idsOverride) => {
    const targets =
      idsOverride ||
      (selectedIds.length ? selectedIds : activeUser ? [activeUser.id] : []);

    if (!targets.length) return;

    const targetUsers = users.filter((user) => targets.includes(user.id));

    const targetRequestIds = targetUsers.map((user) => user.requestId);

    const updatedRequests = requests.map((request) =>
      targetRequestIds.includes(request.id)
        ? { ...request, status: "Rejected" }
        : request,
    );

    setStoredList(ENROLLMENT_REQUESTS_KEY, updatedRequests);
    setRequests(updatedRequests);

    const latestCourses = loadCourses();
    const storedUsers = getStoredList(COURSE_USERS_KEY, []);

    const approvedUsers = buildApprovedUsers(
      updatedRequests,
      storedUsers,
      latestCourses,
    );

    setStoredList(COURSE_USERS_KEY, approvedUsers);
    setUsers(approvedUsers);
    setSelectedIds([]);
    setActiveUser(approvedUsers[0] || null);
  };

  const exportCsv = () => {
    const header = "Name,Email,Course,Role,Enrollment Date,Status,Progress\n";

    const body = filtered
      .map(
        (user) =>
          `"${user.name}","${user.email}","${user.course}","${user.role}","${user.enrollmentDate}","${user.status}",${user.progress}%`,
      )
      .join("\n");

    const blob = new Blob([header + body], {
      type: "text/csv",
    });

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
            change="Approved enrollments"
            icon={Users}
            variant={0}
          />

          <AcademicStatCard
            title="Active Users"
            value={activeUsersCount.toLocaleString()}
            change="Approved students"
            icon={UserCheck}
            variant={1}
          />

          <AcademicStatCard
            title="Instructors"
            value={instructorsCount}
            change="Approved users"
            icon={GraduationCap}
            variant={2}
          />

          <AcademicStatCard
            title="Courses with Users"
            value={coursesWithUsers}
            change="Courses with enrollments"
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
            {courses.map((course) => (
              <option key={course.id} value={course.title}>
                {course.title}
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

          <div className="flex items-center gap-1.5 rounded-xl bg-[#EAF0F2] px-4 py-2 text-[12px] font-semibold text-[#345A70]">
            <UserCheck className="h-4 w-4" />
            Approved Users Only
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <Users className="h-4 w-4 text-[#345A70]" />
                Course Users List
              </h2>

              <span className="text-[11px] text-[#71808B]">
                Showing {rows.length} of {filtered.length} users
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
                              style={{
                                width: `${user.progress}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td
                        className="px-2.5 py-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex justify-end gap-2 text-[#71808B]">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveUser(user);
                              setProfileUser(user);
                            }}
                            className="hover:text-[#345A70]"
                            title="View profile"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setRowMenuId(
                                rowMenuId === user.id ? null : user.id,
                              )
                            }
                            className="hover:text-[#345A70]"
                            title="More actions"
                          >
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </button>
                          {rowMenuId === user.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveUser(user);
                                removeSelected([user.id]);
                                setRowMenuId(null);
                              }}
                              className="absolute z-20 mt-8 rounded-lg border bg-white px-3 py-2 text-[11px] text-rose-600 shadow-lg"
                            >
                              Remove / Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {rows.length === 0 && (
                    <tr>
                      <td
                        colSpan="8"
                        className="px-4 py-10 text-center text-[12px] text-[#899198]"
                      >
                        No approved course users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#F0F3F4] pt-3 text-[11px] text-[#71808B]">
              <span>
                Showing {rows.length} of {filtered.length} users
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

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((num) => (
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
                ))}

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
                {currentCourse?.title || "No Course Selected"}
              </h4>

              <p className="text-[11px] text-[#71808B]">
                {currentCourse
                  ? `By ${currentCourse.instructor || "Instructor"}`
                  : "Select an approved user to view course information"}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2 border-y border-[#F0F3F4] py-2.5 text-[11px]">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#345A70]" />
                  <div>
                    <strong className="block text-[#071739]">
                      {users
                        .filter(
                          (user) =>
                            String(user.courseId) === String(currentCourse?.id),
                        )
                        .length.toLocaleString()}
                    </strong>
                    <span className="text-[10px] text-[#71808B]">
                      Approved Users
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-[#A68868]" />
                  <div>
                    <strong className="block text-[#071739]">
                      {currentCourse?.rating || "—"}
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
                onClick={() => {
                  setNotificationUserId(
                    selectedIds.length
                      ? "selected"
                      : activeUser?.id || users[0]?.id || "selected",
                  );
                  setNotificationOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
              >
                <Bell className="h-3.5 w-3.5" />
                Send Notification {targetCount > 0 && `(${targetCount})`}
              </button>

              <button
                type="button"
                onClick={removeSelected}
                disabled={!users.length}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F3E6E6] bg-[#F3E6E6]/40 py-2 text-[11px] font-semibold text-[#A65A5A] hover:bg-[#F3E6E6] disabled:opacity-40"
              >
                <UserMinus className="h-3.5 w-3.5" />
                Remove from Course {targetCount > 0 && `(${targetCount})`}
              </button>
            </div>
          </div>
        </div>
      </div>
      {profileUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setProfileUser(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#071739]">
                Student Profile
              </h2>
              <button type="button" onClick={() => setProfileUser(null)}>
                <X />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Object.entries({
                "Full Name": profileUser.name,
                "First Name": profileUser.firstName,
                "Last Name": profileUser.lastName,
                "Father Name": profileUser.fatherName,
                "Passport Number": profileUser.passportNumber,
                Email: profileUser.email,
                "Educational Level": profileUser.educationalLevel,
                Gender: profileUser.gender,
                "Date of Birth": profileUser.dateOfBirth,
                Course: profileUser.course,
                Payment: profileUser.payment,
                "Enrollment Date": profileUser.enrollmentDate,
              }).map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#F5F8FA] p-3">
                  <p className="text-[10px] text-[#71808B]">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-[#071739]">
                    {value || "—"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {notificationOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setNotificationOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 text-lg font-bold text-[#071739]">
              Send Notification
            </h2>
            <label className="mb-2 block text-xs font-semibold">
              Recipient
            </label>
            <select
              value={notificationUserId}
              onChange={(e) => setNotificationUserId(e.target.value)}
              className="mb-3 w-full rounded-lg border p-2 text-sm"
            >
              {selectedIds.length > 0 && (
                <option value="selected">
                  Selected users ({selectedIds.length})
                </option>
              )}
              {users.map((u) => (
                <option key={u.id} value={String(u.id)}>
                  {u.name} — {u.course}
                </option>
              ))}
            </select>
            <textarea
              value={notificationText}
              onChange={(e) => setNotificationText(e.target.value)}
              placeholder="Write your notification..."
              className="min-h-24 w-full rounded-lg border p-3 text-sm"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNotificationOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!notificationText.trim()}
                onClick={() => {
                  const recipients =
                    notificationUserId === "selected"
                      ? users.filter((u) => selectedIds.includes(u.id))
                      : users.filter(
                          (u) => String(u.id) === String(notificationUserId),
                        );
                  const old = JSON.parse(
                    localStorage.getItem("edusphere_notifications_v1") || "[]",
                  );
                  localStorage.setItem(
                    "edusphere_notifications_v1",
                    JSON.stringify([
                      ...old,
                      ...recipients.map((u) => ({
                        id: Date.now() + Math.random(),
                        userId: u.id,
                        email: u.email,
                        name: u.name,
                        course: u.course,
                        message: notificationText.trim(),
                        createdAt: new Date().toISOString(),
                        read: false,
                      })),
                    ]),
                  );
                  setNotificationOpen(false);
                  setNotificationText("");
                  alert("Notification saved for the selected recipient(s).");
                }}
                className="rounded-lg bg-[#345A70] px-4 py-2 text-sm text-white disabled:opacity-40"
              >
                Send
              </button>
            </div>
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
