import React, { useState, useEffect } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import StatusBadge from "../../components/admin/academic/StatusBadge";
import RowActions from "../../components/admin/academic/RowActions";
import {
  STORAGE_KEYS,
  INITIAL_DEPARTMENTS,
  INITIAL_PROGRAMS,
  INITIAL_ACTIVITIES,
} from "../../components/admin/academic/academicData";
import {
  Building2,
  BookOpen,
  Users,
  CheckCircle2,
  Plus,
  Search,
  Home,
  ChevronRight,
  BarChart3,
  Clock,
  Sparkles,
  ArrowRight,
  X,
  GraduationCap,
} from "lucide-react";

const DepartmentsPrograms = () => {
  const [departments, setDepartments] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.departments);
    return saved ? JSON.parse(saved) : INITIAL_DEPARTMENTS;
  });

  const [programs, setPrograms] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.programs);
    return saved ? JSON.parse(saved) : INITIAL_PROGRAMS;
  });

  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.activities);
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [deptSearch, setDeptSearch] = useState("");
  const [deptStatus, setDeptStatus] = useState("All");
  const [progSearch, setProgSearch] = useState("");
  const [progDept, setProgDept] = useState("All");

  const [openDeptModal, setOpenDeptModal] = useState(false);
  const [editDeptId, setEditDeptId] = useState(null);
  const [name, setName] = useState("");
  const [progCount, setProgCount] = useState(1);
  const [studentCount, setStudentCount] = useState(150);

  const [openProgModal, setOpenProgModal] = useState(false);
  const [editProgId, setEditProgId] = useState(null);
  const [progName, setProgName] = useState("");
  const [progDepartment, setProgDepartment] = useState("Computer Science");
  const [progStudents, setProgStudents] = useState(100);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.departments, JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.programs, JSON.stringify(programs));
  }, [programs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
  }, [activities]);

  const activeDepts = departments.filter((d) => d.status === "Active").length;

  const filteredList = departments.filter(
    (d) =>
      d.name.toLowerCase().includes(deptSearch.toLowerCase()) &&
      (deptStatus === "All" || d.status === deptStatus),
  );

  const filteredProgs = programs.filter(
    (p) =>
      p.name.toLowerCase().includes(progSearch.toLowerCase()) &&
      (progDept === "All" || p.department === progDept),
  );

  const saveDept = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editDeptId) {
      setDepartments(
        departments.map((d) =>
          d.id === editDeptId
            ? {
                ...d,
                name: name.trim(),
                programs: Number(progCount) || 1,
                students: Number(studentCount) || 0,
              }
            : d,
        ),
      );
      setActivities([
        {
          id: Date.now(),
          text: `Department updated: ${name.trim()}`,
          time: "Just now",
        },
        ...activities,
      ]);
    } else {
      const newItem = {
        id: Date.now(),
        name: name.trim(),
        programs: Number(progCount) || 1,
        students: Number(studentCount) || 0,
        status: "Active",
      };
      setDepartments([newItem, ...departments]);
      setActivities([
        {
          id: Date.now(),
          text: `New department created: ${newItem.name}`,
          time: "Just now",
        },
        ...activities,
      ]);
    }

    setEditDeptId(null);
    setName("");
    setOpenDeptModal(false);
  };

  const editDept = (item) => {
    setEditDeptId(item.id);
    setName(item.name);
    setProgCount(item.programs);
    setStudentCount(item.students);
    setOpenDeptModal(true);
  };

  const changeDeptStatus = (id) => {
    setDepartments(
      departments.map((d) =>
        d.id === id
          ? { ...d, status: d.status === "Active" ? "Inactive" : "Active" }
          : d,
      ),
    );
  };

  const removeDept = (id) => {
    setDepartments(departments.filter((d) => d.id !== id));
  };

  const editProg = (item) => {
    setEditProgId(item.id);
    setProgName(item.name);
    setProgDepartment(item.department);
    setProgStudents(item.students);
    setOpenProgModal(true);
  };

  const saveProg = (e) => {
    e.preventDefault();
    if (!progName.trim()) return;

    setPrograms(
      programs.map((p) =>
        p.id === editProgId
          ? {
              ...p,
              name: progName.trim(),
              department: progDepartment,
              students: Number(progStudents) || 0,
            }
          : p,
      ),
    );
    setEditProgId(null);
    setOpenProgModal(false);
  };

  const changeProgStatus = (id) => {
    setPrograms(
      programs.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "Active" ? "Inactive" : "Active" }
          : p,
      ),
    );
  };

  const removeProg = (id) => {
    setPrograms(programs.filter((p) => p.id !== id));
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[11px] text-[#71808B]">
              <Home className="h-3.5 w-3.5 text-[#345A70]" />
              <span>Academic Management</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-[#071739]">
                Departments & Programs
              </span>
            </div>
            <h1 className="font-serif text-[23px] font-bold text-[#071739]">
              Departments & Programs
            </h1>
            <p className="text-[12px] text-[#71808B]">
              Manage academic departments and their programs.
            </p>
          </div>

          <button
            onClick={() => {
              setEditDeptId(null);
              setName("");
              setProgCount(1);
              setStudentCount(150);
              setOpenDeptModal(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#486382] px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-[#345A70]"
          >
            <Plus className="h-4 w-4" /> Add Department
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Departments"
            value={departments.length}
            change="↑ +1 new"
            icon={Building2}
            variant={0}
          />
          <AcademicStatCard
            title="Total Programs"
            value="24"
            change="↑ +2 new"
            icon={BookOpen}
            variant={1}
          />
          <AcademicStatCard
            title="Total Students"
            value="24,780"
            change="↑ +12.5%"
            icon={Users}
            variant={2}
          />
          <AcademicStatCard
            title="Active Departments"
            value={`${activeDepts} / ${departments.length}`}
            change="↑ 87.5%"
            icon={CheckCircle2}
            trendColor="#5C9479"
            variant={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <Building2 className="h-5 w-5 text-[#345A70]" /> Departments
              </h2>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#899198]" />
                  <input
                    type="text"
                    placeholder="Search departments..."
                    value={deptSearch}
                    onChange={(e) => setDeptSearch(e.target.value)}
                    className="w-40 rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] py-1.5 pl-8 pr-2 text-[11px] outline-none"
                  />
                </div>
                <select
                  value={deptStatus}
                  onChange={(e) => setDeptStatus(e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1.5 text-[11px] text-[#486382]"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5 text-center">Programs</th>
                    <th className="px-3 py-2.5 text-center">Students</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {filteredList.slice(0, 5).map((dept, i) => (
                    <tr key={dept.id} className="hover:bg-[#FAFBFA]">
                      <td className="px-3 py-2.5 text-[#71808B]">{i + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-[#071739]">
                        {dept.name}
                      </td>
                      <td className="px-3 py-2.5 text-center text-[#486382]">
                        {dept.programs}
                      </td>
                      <td className="px-3 py-2.5 text-center font-medium">
                        {dept.students.toLocaleString()}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <StatusBadge status={dept.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        <RowActions
                          item={dept}
                          title="Department Details"
                          onEdit={editDept}
                          onToggleStatus={changeDeptStatus}
                          onDelete={removeDept}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <BookOpen className="h-5 w-5 text-[#345A70]" /> Programs
              </h2>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#899198]" />
                  <input
                    type="text"
                    placeholder="Search programs..."
                    value={progSearch}
                    onChange={(e) => setProgSearch(e.target.value)}
                    className="w-40 rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] py-1.5 pl-8 pr-2 text-[11px] outline-none"
                  />
                </div>
                <select
                  value={progDept}
                  onChange={(e) => setProgDept(e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1.5 text-[11px] text-[#486382]"
                >
                  <option value="All">All Department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Business Administration">
                    Business Administration
                  </option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Program</th>
                    <th className="px-3 py-2.5">Department</th>
                    <th className="px-3 py-2.5 text-center">Students</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {filteredProgs.map((prog, i) => (
                    <tr key={prog.id} className="hover:bg-[#FAFBFA]">
                      <td className="px-3 py-2.5 text-[#71808B]">{i + 1}</td>
                      <td className="flex items-center gap-2 px-3 py-2.5 font-medium text-[#071739]">
                        <GraduationCap className="h-4 w-4 text-[#345A70]" />{" "}
                        {prog.name}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-[#71808B]">
                        {prog.department}
                      </td>
                      <td className="px-3 py-2.5 text-center font-medium">
                        {prog.students.toLocaleString()}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <StatusBadge status={prog.status} />
                      </td>
                      <td className="px-3 py-2.5">
                        <RowActions
                          item={prog}
                          title="Program Details"
                          onEdit={editProg}
                          onToggleStatus={changeProgStatus}
                          onDelete={removeProg}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
              <BarChart3 className="h-4 w-4 text-[#345A70]" /> Department
              Statistics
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
                    stroke="#A9C7D4"
                    strokeWidth="4.5"
                    strokeDasharray="63 100"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#345A70"
                    strokeWidth="4.5"
                    strokeDasharray="35 100"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="block text-[15px] font-bold text-[#071739]">
                    40%
                  </span>
                  <span className="text-[8px] text-[#71808B]">CS Dept</span>
                </div>
              </div>
              <div className="space-y-2 text-[11px]">
                <p className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#345A70]" />{" "}
                  Computer Science (40%)
                </p>
                <p className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#A9C7D4]" />{" "}
                  Business Admin (32%)
                </p>
                <p className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E3C39D]" />{" "}
                  Mathematics (28%)
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
              <Clock className="h-4 w-4 text-[#345A70]" /> Recent Activities
            </h3>
            <div className="space-y-2.5">
              {activities.slice(0, 4).map((act, i) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between border-b border-[#F0F3F4] pb-2 text-[11px] last:border-none"
                >
                  <span className="font-medium text-[#071739]">
                    {i + 1}. {act.text}
                  </span>
                  <span className="text-[10px] text-[#899198]">{act.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                  <Sparkles className="h-4 w-4 text-[#345A70]" /> AI Insights
                </h3>
                <span className="rounded-full bg-[#F5EBE0] px-2.5 py-0.5 text-[10px] font-semibold text-[#A68868]">
                  Beta
                </span>
              </div>
              <p className="rounded-xl bg-[#F5F8FA] p-3.5 text-[12px] text-[#486382]">
                <strong className="text-[#071739]">
                  Computer Science department
                </strong>{" "}
                showed a <strong className="text-[#345A70]">25% growth</strong>{" "}
                in student enrollment this semester.
              </p>
            </div>
            <button className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#EAF0F2] px-3 py-1.5 text-[11px] font-semibold text-[#345A70]">
              View Insights <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {openDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                {editDeptId ? "Update Department" : "Add New Department"}
              </h3>
              <button onClick={() => setOpenDeptModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={saveDept} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">
                  Department Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Programs</label>
                  <input
                    type="number"
                    min="1"
                    value={progCount}
                    onChange={(e) => setProgCount(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Students</label>
                  <input
                    type="number"
                    min="0"
                    value={studentCount}
                    onChange={(e) => setStudentCount(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenDeptModal(false)}
                  className="rounded-xl border px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  {editDeptId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openProgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Update Program
              </h3>
              <button onClick={() => setOpenProgModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={saveProg} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">Program Name</label>
                <input
                  type="text"
                  required
                  value={progName}
                  onChange={(e) => setProgName(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Department</label>
                  <input
                    type="text"
                    required
                    value={progDepartment}
                    onChange={(e) => setProgDepartment(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Students</label>
                  <input
                    type="number"
                    min="0"
                    value={progStudents}
                    onChange={(e) => setProgStudents(e.target.value)}
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenProgModal(false)}
                  className="rounded-xl border px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default DepartmentsPrograms;
