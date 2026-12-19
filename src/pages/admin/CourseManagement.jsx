import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import {
  CATEGORIES,
  LEVELS,
  loadCourses,
  saveCourses,
} from "../../components/admin/courses/courseStorage";
import {
  BookOpen,
  PlayCircle,
  LayoutGrid,
  Users,
  Search,
  Plus,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
} from "lucide-react";

const badgeColors = {
  Active: "bg-[#E3F1E8] text-[#3D7A58]",
  Pending: "bg-[#F5EBE0] text-[#A68868]",
  Inactive: "bg-[#EAEFF2] text-[#5B7083]",
};

const CourseManagement = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState(loadCourses);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  const filtered = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchText =
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q);
    return (
      matchText &&
      (category === "All" || c.category === category) &&
      (level === "All" || c.level === level) &&
      (status === "All" || c.status === status)
    );
  });

  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentItems = filtered.slice((page - 1) * perPage, page * perPage);

  const activeCount = courses.filter((c) => c.status === "Active").length;
  const categoryCount = new Set(courses.map((c) => c.category)).size;
  const totalEnrollments = courses.reduce((sum, c) => sum + c.studentsCount, 0);

  const deleteCourse = (id) => {
    setCourses(courses.filter((c) => c.id !== id));
    setSelected(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Course Management
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Manage and organize all courses on the platform
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E9E9E5] bg-white px-3.5 py-2 text-[11px] font-medium text-[#486382] shadow-sm">
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Courses"
            value={courses.length}
            change="↑ +5.2%"
            icon={BookOpen}
            variant={0}
          />
          <AcademicStatCard
            title="Active Courses"
            value={activeCount}
            change="↑ +4.8%"
            icon={PlayCircle}
            variant={1}
          />
          <AcademicStatCard
            title="Categories"
            value={categoryCount}
            change="↑ +9.1%"
            icon={LayoutGrid}
            variant={2}
          />
          <AcademicStatCard
            title="Total Enrollments"
            value={totalEnrollments.toLocaleString()}
            change="↑ +12.3%"
            icon={Users}
            trendColor="#5C9479"
            variant={3}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 rounded-[17px] border border-[#E9E9E5] bg-white p-3 shadow-sm">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#899198]" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 pl-9 pr-3 text-[12px] text-[#071739] outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Levels</option>
            {LEVELS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[11px] font-medium text-[#486382] outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            type="button"
            onClick={() => navigate("/pages/admin/manage-courses")}
            className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#345A70]"
          >
            <Plus className="h-4 w-4" />
            Add New Course
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {currentItems.map((course) => (
            <div
              key={course.id}
              className="flex flex-col overflow-hidden rounded-[17px] border border-[#E9E9E5] bg-white shadow-sm transition hover:-translate-y-0.5"
            >
              <div className="relative flex h-32 items-center justify-center bg-[#EAF0F2] text-[#71808B]">
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[10px]">
                    <ImageIcon className="h-6 w-6 text-[#486382]" />
                    <span>Course image</span>
                  </div>
                )}

                <span
                  className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    badgeColors[course.status] || "bg-[#EAEFF2] text-[#486382]"
                  }`}
                >
                  {course.status}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="truncate text-[13px] font-bold text-[#071739]">
                  {course.title}
                </h3>
                <p className="mt-0.5 truncate text-[11px] text-[#71808B]">
                  {course.description}
                </p>

                <div className="mt-2.5 flex items-center gap-3 text-[10px] text-[#71808B]">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3 text-[#486382]" />
                    {course.studentsCount.toLocaleString()} students
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#486382]" />
                    {course.duration}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#F0F3F4] pt-2.5">
                  <span className="rounded-md bg-[#F5EBE0] px-2 py-0.5 text-[10px] font-semibold text-[#A68868]">
                    {course.category}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelected(course)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#345A70] hover:text-[#A68868]"
                  >
                    View Details
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#71808B]">
          <span>
            Showing {currentItems.length ? (page - 1) * perPage + 1 : 0}–
            {(page - 1) * perPage + currentItems.length} of {filtered.length}{" "}
            courses
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E9E9E5] bg-white disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setPage(num)}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ${
                  page === num
                    ? "bg-[#486382] text-white"
                    : "border border-[#E9E9E5] bg-white text-[#486382]"
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E9E9E5] bg-white disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                {selected.title}
              </h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <div className="mb-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-[#EAF0F2] text-[11px] text-[#71808B]">
              {selected.thumbnail ? (
                <img
                  src={selected.thumbnail}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>Thumbnail image path goes here</span>
              )}
            </div>

            <p className="mb-3 text-[12px] text-[#486382]">
              {selected.description}
            </p>

            <div className="space-y-1.5 text-[12px]">
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Instructor</span>
                <span className="font-semibold text-[#071739]">
                  {selected.instructor}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Category</span>
                <span className="font-semibold text-[#071739]">
                  {selected.category}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Level</span>
                <span className="font-semibold text-[#071739]">
                  {selected.level}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Duration</span>
                <span className="font-semibold text-[#071739]">
                  {selected.duration}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Price</span>
                <span className="font-semibold text-[#071739]">
                  {selected.price > 0 ? `$${selected.price}` : "Free"}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1">
                <span className="text-[#71808B]">Students</span>
                <span className="font-semibold text-[#071739]">
                  {selected.studentsCount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#71808B]">Status</span>
                <span className="font-semibold text-[#071739]">
                  {selected.status}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => deleteCourse(selected.id)}
                className="rounded-xl border border-[#E9E9E5] px-3.5 py-2 text-[11px] font-semibold text-[#A65A5A]"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate("/pages/admin/manage-courses", {
                    state: { course: selected },
                  })
                }
                className="rounded-xl bg-[#486382] px-4 py-2 text-[11px] font-semibold text-white"
              >
                Edit Course
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default CourseManagement;
