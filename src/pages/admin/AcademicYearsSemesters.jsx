import React, { useState, useEffect } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import StatusBadge from "../../components/admin/academic/StatusBadge";
import {
  STORAGE_KEYS,
  INITIAL_ACADEMIC_YEARS,
  INITIAL_SEMESTERS,
} from "../../components/admin/academic/academicData";
import {
  CalendarDays,
  BookOpen,
  CheckCircle2,
  Users,
  Plus,
  Search,
  Eye,
  Edit3,
  MoreVertical,
  Home,
  ChevronRight,
  BarChart3,
  Clock,
  Info,
  X,
} from "lucide-react";

const AcademicYearsSemesters = () => {
  const [years, setYears] = useState(() => {
    const data = localStorage.getItem(STORAGE_KEYS.academicYears);
    return data ? JSON.parse(data) : INITIAL_ACADEMIC_YEARS;
  });

  const [semesters] = useState(() => {
    const data = localStorage.getItem(STORAGE_KEYS.upcomingSemesters);
    return data ? JSON.parse(data) : INITIAL_SEMESTERS;
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);

  const [yearInput, setYearInput] = useState("");
  const [semCount, setSemCount] = useState(2);
  const [statusInput, setStatusInput] = useState("Active");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.academicYears, JSON.stringify(years));
  }, [years]);

  const totalSemesters = years.reduce(
    (sum, y) => sum + Number(y.semestersCount || 0),
    0,
  );
  const activeYear = years.find((y) => y.status === "Active") || years[0];
  const activePercent = years.length
    ? Math.round(
        (years.filter((y) => y.status === "Active").length / years.length) *
          100,
      )
    : 0;

  const visibleYears = years.filter(
    (y) =>
      y.year.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "All" || y.status === statusFilter),
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!yearInput.trim()) return;

    setYears([
      {
        id: Date.now(),
        year: yearInput.trim(),
        semestersCount: Number(semCount) || 2,
        startDate: "Sep 1, 2026",
        endDate: "Jun 30, 2027",
        status: statusInput,
      },
      ...years,
    ]);
    setYearInput("");
    setShowModal(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[11px] text-[#71808B]">
              <Home className="h-3.5 w-3.5 text-[#345A70]" />
              <span>Academic Management</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-[#071739]">
                Academic Years & Semesters
              </span>
            </div>
            <h1 className="font-serif text-[23px] font-bold text-[#071739]">
              Academic Years & Semesters
            </h1>
            <p className="text-[12px] text-[#71808B]">
              Manage academic years, semesters, and academic calendar.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-xl bg-[#486382] px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-[#345A70]"
          >
            <Plus className="h-4 w-4" /> Add New Academic Year
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Academic Years"
            value={years.length}
            change="↑ +1 this year"
            icon={CalendarDays}
            variant={0}
          />
          <AcademicStatCard
            title="Total Semesters"
            value={totalSemesters}
            change="↑ +2 new"
            icon={BookOpen}
            variant={1}
          />
          <AcademicStatCard
            title="Active Academic Year"
            value={activeYear?.year || "2025 - 2026"}
            change="● Ongoing"
            icon={CheckCircle2}
            iconBg="bg-[#E3F1E8]"
            iconColor="text-[#3D7A58]"
            trendColor="#5C9479"
            variant={2}
          />
          <AcademicStatCard
            title="Total Students"
            value="24,780"
            change="↑ +12.5%"
            icon={Users}
            variant={3}
          />
        </div>

        {/* Middle Section */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {/* Academic Years Table */}
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <CalendarDays className="h-5 w-5 text-[#345A70]" /> Academic
                Years
              </h2>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#899198]" />
                  <input
                    type="text"
                    placeholder="Search academic years..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-44 rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] py-1.5 pl-8 pr-2 text-[11px] outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1.5 text-[11px] text-[#486382]"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Academic Year</th>
                    <th className="px-3 py-2.5 text-center">Semesters</th>
                    <th className="px-3 py-2.5">Start Date</th>
                    <th className="px-3 py-2.5">End Date</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {visibleYears.map((item, i) => (
                    <tr key={item.id} className="hover:bg-[#FAFBFA]">
                      <td className="px-3 py-2.5 text-[#71808B]">{i + 1}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#071739]">
                        {item.year}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {item.semestersCount}
                      </td>
                      <td className="px-3 py-2.5 text-[#486382]">
                        {item.startDate}
                      </td>
                      <td className="px-3 py-2.5 text-[#486382]">
                        {item.endDate}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex justify-end gap-2 text-[#71808B]">
                          <Eye className="h-3.5 w-3.5 cursor-pointer hover:text-[#345A70]" />
                          <Edit3 className="h-3.5 w-3.5 cursor-pointer hover:text-[#345A70]" />
                          <MoreVertical className="h-3.5 w-3.5 cursor-pointer hover:text-[#345A70]" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-col justify-between rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <BarChart3 className="h-4 w-4 text-[#345A70]" /> Quick Stats
              </h3>
              <div className="flex items-center justify-around py-2">
                <div className="relative flex h-28 w-28 items-center justify-center">
                  <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="#E3C39D"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="#345A70"
                      strokeWidth="4.5"
                      strokeDasharray={`${activePercent * 0.88} 100`}
                    />
                  </svg>
                  <span className="absolute text-[15px] font-bold text-[#071739]">
                    {activePercent}%
                  </span>
                </div>
                <div className="space-y-2 text-[11px]">
                  <p className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#345A70]" />{" "}
                    Active ({activePercent}%)
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E3C39D]" />{" "}
                    Completed ({100 - activePercent}%)
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] p-3 text-[11px] text-[#71808B]">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-[#071739]">
                <Info className="h-3.5 w-3.5 text-[#345A70]" /> Academic Year
                Info
              </p>
              <p>
                Current Year: <strong>2025 - 2026</strong>
              </p>
              <p>
                Active Semester: <strong>Fall 2025</strong>
              </p>
              <p>
                Students Enrolled: <strong>24,780</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {/* Upcoming Semesters */}
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#071739]">
              <Clock className="h-4 w-4 text-[#345A70]" /> Upcoming Semesters
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Semester</th>
                    <th className="px-3 py-2.5">Academic Year</th>
                    <th className="px-3 py-2.5">Start Date</th>
                    <th className="px-3 py-2.5">End Date</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {semesters.map((sem, i) => (
                    <tr key={sem.id} className="hover:bg-[#FAFBFA]">
                      <td className="px-3 py-2.5 text-[#71808B]">{i + 1}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#071739]">
                        {sem.semester}
                      </td>
                      <td className="px-3 py-2.5 text-[#486382]">
                        {sem.academicYear}
                      </td>
                      <td className="px-3 py-2.5 text-[#486382]">
                        {sem.startDate}
                      </td>
                      <td className="px-3 py-2.5 text-[#486382]">
                        {sem.endDate}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <StatusBadge status={sem.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Timeline */}
          <div className="flex flex-col justify-between rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#071739]">
              <CalendarDays className="h-4 w-4 text-[#345A70]" /> Academic Year
              Timeline
            </h3>
            <div className="relative my-auto flex items-center justify-between px-2 py-4">
              <div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 bg-[#DCE8EC]" />
              {[
                "2021-2022",
                "2022-2023",
                "2023-2024",
                "2024-2025",
                "2025-2026",
              ].map((label) => {
                const isActive = label === "2025-2026";
                return (
                  <div
                    key={label}
                    className="relative z-10 flex flex-col items-center"
                  >
                    <span
                      className={`mb-2 rounded px-1.5 py-0.5 text-[9px] font-semibold ${isActive ? "bg-[#345A70] text-white" : "bg-[#F0F3F4] text-[#486382]"}`}
                    >
                      {label}
                    </span>
                    <div
                      className={`h-3.5 w-3.5 rounded-full border-2 border-[#345A70] ${isActive ? "bg-[#5C9479]" : "bg-white"}`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-4 border-t border-[#F0F3F4] pt-2.5 text-[10px] text-[#71808B]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#345A70]" /> Completed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#5C9479]" /> Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Add New Academic Year
              </h3>
              <button onClick={() => setShowModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">
                  Academic Year
                </label>
                <input
                  type="text"
                  required
                  placeholder="2026 - 2027"
                  value={yearInput}
                  onChange={(e) => setYearInput(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Semesters</label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={semCount}
                    onChange={(e) => setSemCount(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AcademicYearsSemesters;
