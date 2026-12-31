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
  DEFAULT_REQUESTS,
  ENROLLMENT_REQUESTS_KEY,
  getStoredList,
  setStoredList,
} from "../../components/admin/courses/courseUsersData";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Home,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  MoreHorizontal,
  BookOpen,
  Calendar,
  FileText,
  User,
  ListChecks,
} from "lucide-react";

const REJECTED_COUNT_KEY = "smartEducationRejectedRequestsCount";

const statusBadge = {
  Pending: "bg-[#F5EBE0] text-[#A68868]",
  Approved: "bg-[#E3F1E8] text-[#3D7A58]",
};

const findRegisteredUser = (req) => {
  const keys = [
    "smartEducationStudents",
    "smartEducationTeachers",
    "smartEducationAdmins",
    "smartEducationUsers",
  ];
  const email = req.email?.trim().toLowerCase();

  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) continue;

      const match = list.find(
        (u) => u.email?.trim().toLowerCase() === email
      );
      if (match) return match;
    } catch {
      continue;
    }
  }
  return null;
};

const CourseEnrollmentRequests = () => {
  const [courses, setCourses] = useState(loadCourses);
  const [requests, setRequests] = useState(() =>
    getStoredList(ENROLLMENT_REQUESTS_KEY, DEFAULT_REQUESTS).filter(
      (r) => r.status !== "Rejected"
    )
  );
  const [rejectedCount, setRejectedCount] = useState(() => {
    const saved = localStorage.getItem(REJECTED_COUNT_KEY);
    return saved ? Number(saved) : 3;
  });

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [activeReq, setActiveReq] = useState(requests[0] || null);
  const [profileUser, setProfileUser] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setStoredList(ENROLLMENT_REQUESTS_KEY, requests);
  }, [requests]);

  useEffect(() => {
    localStorage.setItem(REJECTED_COUNT_KEY, String(rejectedCount));
  }, [rejectedCount]);

  const filtered = requests.filter((r) => {
    const q = search.trim().toLowerCase();
    const matchText =
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.course.toLowerCase().includes(q);
    return (
      matchText &&
      (courseFilter === "All" || r.course === courseFilter) &&
      (statusFilter === "All" || r.status === statusFilter)
    );
  });

  const perPage = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);

  const pendingCount = requests.filter((r) => r.status === "Pending").length;
  const approvedCount = requests.filter((r) => r.status === "Approved").length;

  const approveRequests = (ids) => {
    const targetIds = Array.isArray(ids) ? ids : [ids];
    if (!targetIds.length) return;

    const currentUsers = getStoredList(COURSE_USERS_KEY, DEFAULT_COURSE_USERS);
    let nextUsers = [...currentUsers];
    let nextCourses = [...courses];

    targetIds.forEach((id) => {
      const req = requests.find((r) => r.id === id);
      if (!req || req.status === "Approved") return;

      const exists = nextUsers.some(
        (u) =>
          u.email.toLowerCase() === req.email.toLowerCase() &&
          u.course === req.course
      );

      if (!exists) {
        nextUsers = [
          {
            id: Date.now() + Math.random(),
            name: req.name,
            email: req.email,
            course: req.course,
            role: req.role || "Student",
            enrollmentDate: req.requestDate,
            status: "Active",
            progress: 0,
          },
          ...nextUsers,
        ];

        nextCourses = nextCourses.map((c) =>
          c.title === req.course
            ? { ...c, studentsCount: c.studentsCount + 1 }
            : c
        );
      }
    });

    const updated = requests.map((r) =>
      targetIds.includes(r.id) ? { ...r, status: "Approved" } : r
    );

    setRequests(updated);
    setStoredList(COURSE_USERS_KEY, nextUsers);
    setCourses(nextCourses);
    saveCourses(nextCourses);

    if (activeReq && targetIds.includes(activeReq.id)) {
      setActiveReq({ ...activeReq, status: "Approved" });
    }

    setSelectedIds([]);
    setBulkOpen(false);
  };

  const rejectRequests = (ids) => {
    const targetIds = Array.isArray(ids) ? ids : [ids];
    if (!targetIds.length) return;

    const currentUsers = getStoredList(COURSE_USERS_KEY, DEFAULT_COURSE_USERS);
    let nextUsers = [...currentUsers];
    let nextCourses = [...courses];

    targetIds.forEach((id) => {
      const req = requests.find((r) => r.id === id);
      if (!req) return;

      if (req.status === "Approved") {
        nextUsers = nextUsers.filter(
          (u) =>
            !(
              u.email.toLowerCase() === req.email.toLowerCase() &&
              u.course === req.course
            )
        );
        nextCourses = nextCourses.map((c) =>
          c.title === req.course
            ? { ...c, studentsCount: Math.max(0, c.studentsCount - 1) }
            : c
        );
      }
    });

    const remaining = requests.filter((r) => !targetIds.includes(r.id));
    setRequests(remaining);
    setRejectedCount((prev) => prev + targetIds.length);
    setStoredList(COURSE_USERS_KEY, nextUsers);
    setCourses(nextCourses);
    saveCourses(nextCourses);

    if (activeReq && targetIds.includes(activeReq.id)) {
      setActiveReq(remaining[0] || null);
    }

    setSelectedIds([]);
    setBulkOpen(false);
  };

  const openStudentProfile = (req) => {
    const registered = findRegisteredUser(req);
    setProfileUser({
      fullName:
        registered?.fullname ||
        registered?.fullName ||
        registered?.name ||
        req.name,
      email: registered?.email || req.email,
      role: registered?.role || req.role || "Student",
      phone: registered?.phone || registered?.phoneNumber || "Not provided",
      department: registered?.department || registered?.major || "General",
      course: req.course,
      requestDate: req.requestDate,
      requestStatus: req.status,
      reason: req.reason,
      isRegistered: Boolean(registered),
    });
  };

  const toggleAll = (checked) => {
    setSelectedIds(checked ? rows.map((r) => r.id) : []);
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Course Enrollment Requests
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Review and manage pending course enrollment requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#71808B]">
            <Home className="h-3.5 w-3.5 text-[#345A70]" />
            <span>Course Management</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#071739]">
              Course Enrollment Requests
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Requests"
            value={requests.length + rejectedCount}
            change="↑ +8.3%"
            icon={ClipboardList}
            variant={0}
          />
          <AcademicStatCard
            title="Pending"
            value={pendingCount}
            change="↑ +4.2%"
            icon={Clock}
            variant={1}
          />
          <AcademicStatCard
            title="Approved"
            value={approvedCount}
            change="↑ +12.5%"
            icon={CheckCircle2}
            iconBg="bg-[#E3F1E8]"
            iconColor="text-[#3D7A58]"
            trendColor="#5C9479"
            variant={2}
          />
          <AcademicStatCard
            title="Rejected"
            value={rejectedCount}
            change="↓ -6.3%"
            icon={XCircle}
            iconBg="bg-[#F3E6E6]"
            iconColor="text-[#A65A5A]"
            trendColor="#A65A5A"
            variant={3}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 rounded-[17px] border border-[#E9E9E5] bg-white p-3 shadow-sm">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#899198]" />
            <input
              type="text"
              placeholder="Search requests..."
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
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
          </select>

          <div className="relative">
            <button
              type="button"
              onClick={() => setBulkOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#345A70]"
            >
              <ListChecks className="h-4 w-4" />
              Bulk Actions {selectedIds.length > 0 && `(${selectedIds.length})`}
            </button>

            {bulkOpen && (
              <div className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-[#E9E9E5] bg-white p-1.5 text-[11px] shadow-lg">
                <button
                  type="button"
                  disabled={!selectedIds.length}
                  onClick={() => approveRequests(selectedIds)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#3D7A58] hover:bg-[#E3F1E8]/60 disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve Selected
                </button>
                <button
                  type="button"
                  disabled={!selectedIds.length}
                  onClick={() => rejectRequests(selectedIds)}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#A65A5A] hover:bg-[#F3E6E6]/60 disabled:opacity-40"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject & Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={
                          rows.length > 0 && selectedIds.length === rows.length
                        }
                        onChange={(e) => toggleAll(e.target.checked)}
                      />
                    </th>
                    <th className="px-3 py-2.5">Student</th>
                    <th className="px-3 py-2.5">Course</th>
                    <th className="px-3 py-2.5">Request Date</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-[12px] text-[#71808B]"
                      >
                        No enrollment requests found.
                      </td>
                    </tr>
                  ) : (
                    rows.map((req) => (
                      <tr
                        key={req.id}
                        onClick={() => setActiveReq(req)}
                        className={`cursor-pointer transition hover:bg-[#FAFBFA] ${
                          activeReq?.id === req.id ? "bg-[#F5F8FA]" : ""
                        }`}
                      >
                        <td
                          className="px-3 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(req.id)}
                            onChange={() => toggleOne(req.id)}
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DCE8EC] text-[12px] font-bold text-[#345A70]">
                              {req.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-[#071739]">
                                {req.name}
                              </p>
                              <p className="text-[10px] text-[#71808B]">
                                {req.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 font-medium text-[#071739]">
                          <span className="flex items-center gap-1.5">
                            <BookOpen className="h-3.5 w-3.5 text-[#345A70]" />
                            {req.course}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-[11px] text-[#486382]">
                          <span className="block">{req.requestDate}</span>
                          <span className="text-[10px] text-[#899198]">
                            {req.requestTime}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              statusBadge[req.status] ||
                              "bg-[#EAEFF2] text-[#486382]"
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td
                          className="px-3 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              title="Approve"
                              onClick={() => approveRequests(req.id)}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCE8EC] text-[#345A70] hover:bg-[#345A70] hover:text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Reject & Remove"
                              onClick={() => rejectRequests(req.id)}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F3E6E6] text-[#A65A5A] hover:bg-[#A65A5A] hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="View Profile"
                              onClick={() => {
                                setActiveReq(req);
                                openStudentProfile(req);
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[#71808B] hover:bg-[#F0F3F4]"
                            >
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </button>
                          </div>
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
                {(page - 1) * perPage + rows.length} of {filtered.length}{" "}
                requests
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
                  )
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

          {activeReq && (
            <div className="flex flex-col justify-between rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
              <div className="space-y-3.5">
                <h3 className="flex items-center gap-2 border-b border-[#F0F3F4] pb-2.5 text-[15px] font-bold text-[#071739]">
                  <ClipboardList className="h-4 w-4 text-[#345A70]" />
                  Request Details
                </h3>

                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#DCE8EC] text-[16px] font-bold text-[#345A70]">
                    {activeReq.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-serif text-[16px] font-bold text-[#071739]">
                      {activeReq.name}
                    </h4>
                    <p className="text-[11px] text-[#71808B]">
                      {activeReq.email}
                    </p>
                    <span className="mt-1 inline-block rounded-md bg-[#EAF0F2] px-2 py-0.5 text-[10px] font-semibold text-[#345A70]">
                      {activeReq.role}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F5F8FA] p-3 text-[12px]">
                  <p className="flex items-center gap-2 font-bold text-[#071739]">
                    <BookOpen className="h-4 w-4 text-[#345A70]" />
                    {activeReq.course}
                  </p>
                  <p className="mt-0.5 pl-6 text-[11px] text-[#71808B]">
                    {activeReq.courseSubtitle}
                  </p>
                </div>

                <div className="space-y-2.5 text-[11px]">
                  <div>
                    <p className="flex items-center gap-1.5 font-semibold text-[#071739]">
                      <Calendar className="h-3.5 w-3.5 text-[#345A70]" />
                      Request Date
                    </p>
                    <p className="pl-5 text-[#71808B]">
                      {activeReq.requestDate} – {activeReq.requestTime}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-1.5 font-semibold text-[#071739]">
                      <FileText className="h-3.5 w-3.5 text-[#345A70]" />
                      Reason (Optional)
                    </p>
                    <p className="mt-0.5 pl-5 leading-relaxed text-[#486382]">
                      {activeReq.reason}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F0F3F4] pt-3">
                <button
                  type="button"
                  onClick={() => approveRequests(activeReq.id)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#E3F1E8] py-2 text-[11px] font-semibold text-[#3D7A58] hover:bg-[#3D7A58] hover:text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => rejectRequests(activeReq.id)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#F3E6E6] py-2 text-[11px] font-semibold text-[#A65A5A] hover:bg-[#A65A5A] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => openStudentProfile(activeReq)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
                >
                  <User className="h-3.5 w-3.5" />
                  View Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {profileUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Student Registration Profile
              </h3>
              <button type="button" onClick={() => setProfileUser(null)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <div className="mb-4 flex items-center gap-3 rounded-xl bg-[#F5F8FA] p-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#486382] text-[16px] font-bold text-white">
                {profileUser.fullName.charAt(0)}
              </div>
              <div>
                <h4 className="text-[15px] font-bold text-[#071739]">
                  {profileUser.fullName}
                </h4>
                <p className="text-[11px] text-[#71808B]">
                  {profileUser.email}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Role</span>
                <span className="font-semibold capitalize text-[#071739]">
                  {profileUser.role}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Phone Number</span>
                <span className="font-semibold text-[#071739]">
                  {profileUser.phone}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Department / Major</span>
                <span className="font-semibold text-[#071739]">
                  {profileUser.department}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Requested Course</span>
                <span className="font-semibold text-[#071739]">
                  {profileUser.course}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Request Date</span>
                <span className="font-semibold text-[#071739]">
                  {profileUser.requestDate}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#71808B]">Status</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    statusBadge[profileUser.requestStatus] || ""
                  }`}
                >
                  {profileUser.requestStatus}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setProfileUser(null)}
                className="rounded-xl bg-[#486382] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#345A70]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default CourseEnrollmentRequests;