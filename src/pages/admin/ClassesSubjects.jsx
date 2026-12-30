
import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";

import {
  STORAGE_KEYS_CLASSES,
  INITIAL_CLASSES,
  INITIAL_SUBJECTS,
  INITIAL_CLASS_ACTIVITIES,
} from "../../components/admin/academic/academicData";

import {
  BookOpen,
  Users,
  GraduationCap,
  CheckCircle2,
  Plus,
  Search,
  Home,
  ChevronRight,
  X,
  Trash2,
  BarChart3,
  Clock3,
  Brain,
  Eye,
  Pencil,
  ChevronLeft,
  Building2,
  Filter,
  Activity,
} from "lucide-react";

const PAGE_SIZE = 5;
const ACTIVITY_STORAGE_KEY = "lms_class_subject_activities";

function readStorage(key, initialData) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialData;
  } catch {
    return initialData;
  }
}

// Reusable status badge
function Status({ status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
        status === "Active"
          ? "bg-emerald-50 text-emerald-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      {status || "N/A"}
    </span>
  );
}

// Reusable pagination
function Pagination({ page, totalPages, onChange, total }) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-[#71808B]">
        Showing {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to{" "}
        {Math.min(page * PAGE_SIZE, total)} of {total} records
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="rounded-md border p-1.5 text-[#345A70] disabled:opacity-30"
        >
          <ChevronLeft size={16} />
        </button>

        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
          (number) => (
            <button
              type="button"
              key={number}
              onClick={() => onChange(number)}
              className={`h-7 min-w-7 rounded-md px-2 text-xs ${
                page === number
                  ? "bg-[#345A70] text-white"
                  : "border text-[#71808B] hover:bg-slate-50"
              }`}
            >
              {number}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="rounded-md border p-1.5 text-[#345A70] disabled:opacity-30"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

// Reusable filter
function FilterSelect({ value, onChange, children }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
      <Filter size={13} className="text-[#71808B]" />
      <select
        value={value}
        onChange={onChange}
        className="max-w-36 bg-transparent text-xs text-[#345A70] outline-none"
      >
        {children}
      </select>
    </div>
  );
}

// Reusable details modal
function DetailsModal({ title, subtitle, item, fields, onClose }) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <div>
            <h2 className="text-xl font-bold text-[#071739]">{title}</h2>
            <p className="mt-1 text-xs text-[#71808B]">{subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-xl bg-[#345A70]/5 p-4">
            <p className="text-xs text-slate-500">{fields[0].label}</p>
            <h3 className="mt-1 text-lg font-bold text-[#345A70]">
              {item[fields[0].key] ?? "N/A"}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {fields.slice(1).map((field) => (
              <div
                key={field.key}
                className="rounded-xl border border-slate-200 p-4"
              >
                <p className="text-xs text-slate-500">{field.label}</p>
                <div className="mt-2 text-sm font-semibold text-slate-800">
                  {field.key === "status" ? (
                    <Status status={item[field.key]} />
                  ) : (
                    item[field.key] ?? "N/A"
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-200 p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#345A70] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#263F52]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ClassesSubjects() {
  // Main data
  const [classes, setClasses] = useState(() =>
    readStorage(STORAGE_KEYS_CLASSES.classes, INITIAL_CLASSES)
  );

  const [subjects, setSubjects] = useState(() =>
    readStorage(STORAGE_KEYS_CLASSES.subjects, INITIAL_SUBJECTS)
  );

  // Activities: stored permanently in localStorage
  const [activities, setActivities] = useState(() =>
    readStorage(ACTIVITY_STORAGE_KEY, INITIAL_CLASS_ACTIVITIES)
  );

  // Details modals
  const [viewingClass, setViewingClass] = useState(null);
  const [viewingSubject, setViewingSubject] = useState(null);
  const [showAllActivities, setShowAllActivities] = useState(false);

  // Search and filters
  const [classSearch, setClassSearch] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [classDepartment, setClassDepartment] = useState("All Departments");
  const [subjectDepartment, setSubjectDepartment] = useState("All Departments");
  const [classLevel, setClassLevel] = useState("All Levels");

  // Pagination
  const [classPage, setClassPage] = useState(1);
  const [subjectPage, setSubjectPage] = useState(1);

  // Add/edit modals
  const [showClassModal, setShowClassModal] = useState(false);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [editingSubject, setEditingSubject] = useState(null);

  // Forms
  const emptyClassForm = {
    name: "",
    department: "",
    level: "Beginner",
    students: "",
    status: "Active",
  };

  const emptySubjectForm = {
    name: "",
    department: "",
    credits: "3",
    status: "Active",
  };

  const [classForm, setClassForm] = useState(emptyClassForm);
  const [subjectForm, setSubjectForm] = useState(emptySubjectForm);

  // Save data
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS_CLASSES.classes,
      JSON.stringify(classes)
    );
  }, [classes]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS_CLASSES.subjects,
      JSON.stringify(subjects)
    );
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(
      ACTIVITY_STORAGE_KEY,
      JSON.stringify(activities)
    );
  }, [activities]);

  // Add a new activity
  const addActivity = (text) => {
    const newActivity = {
      id: Date.now() + Math.random(),
      text,
      time: new Date().toLocaleString(),
      createdAt: Date.now(),
    };

    setActivities((prev) => [newActivity, ...prev]);
  };

  // Statistics
  const totalStudents = classes.reduce(
    (total, item) => total + Number(item.students || 0),
    0
  );

  const activeClasses = classes.filter(
    (item) => item.status === "Active"
  ).length;

  const departments = [
    ...new Set([
      ...classes.map((item) => item.department),
      ...subjects.map((item) => item.department),
    ]),
  ].filter(Boolean);

  const levels = ["Beginner", "Intermediate", "Advanced"];

  // Filter classes
  const filteredClasses = classes.filter((item) => {
    const matchesSearch = `${item.name} ${item.department} ${item.level}`
      .toLowerCase()
      .includes(classSearch.toLowerCase());

    const matchesDepartment =
      classDepartment === "All Departments" ||
      item.department === classDepartment;

    const matchesLevel =
      classLevel === "All Levels" || item.level === classLevel;

    return matchesSearch && matchesDepartment && matchesLevel;
  });

  // Filter subjects
  const filteredSubjects = subjects.filter((item) => {
    const matchesSearch = `${item.name} ${item.department}`
      .toLowerCase()
      .includes(subjectSearch.toLowerCase());

    const matchesDepartment =
      subjectDepartment === "All Departments" ||
      item.department === subjectDepartment;

    return matchesSearch && matchesDepartment;
  });

  // Pagination
  const totalClassPages = Math.max(
    1,
    Math.ceil(filteredClasses.length / PAGE_SIZE)
  );

  const totalSubjectPages = Math.max(
    1,
    Math.ceil(filteredSubjects.length / PAGE_SIZE)
  );

  const visibleClasses = filteredClasses.slice(
    (classPage - 1) * PAGE_SIZE,
    classPage * PAGE_SIZE
  );

  const visibleSubjects = filteredSubjects.slice(
    (subjectPage - 1) * PAGE_SIZE,
    subjectPage * PAGE_SIZE
  );

  // Class distribution
  const levelCounts = levels.map(
    (level) => classes.filter((item) => item.level === level).length
  );

  const totalLevelClasses = levelCounts.reduce(
    (total, count) => total + count,
    0
  );

  const levelPercentages = levelCounts.map((count) =>
    totalLevelClasses
      ? Math.round((count / totalLevelClasses) * 100)
      : 0
  );

  // Add or edit class
  const handleAddClass = (e) => {
    e.preventDefault();

    const newClass = {
      id: editingClass ? editingClass.id : Date.now(),
      ...classForm,
      students: Number(classForm.students),
    };

    if (editingClass) {
      setClasses((prev) =>
        prev.map((item) =>
          item.id === editingClass.id ? newClass : item
        )
      );
      addActivity(`Class "${newClass.name}" was updated.`);
    } else {
      setClasses((prev) => [...prev, newClass]);
      addActivity(`New class "${newClass.name}" was created.`);
    }

    setClassForm(emptyClassForm);
    setEditingClass(null);
    setShowClassModal(false);
  };

  // Add or edit subject
  const handleAddSubject = (e) => {
    e.preventDefault();

    const newSubject = {
      id: editingSubject ? editingSubject.id : Date.now(),
      ...subjectForm,
      credits: Number(subjectForm.credits),
    };

    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((item) =>
          item.id === editingSubject.id ? newSubject : item
        )
      );
      addActivity(`Subject "${newSubject.name}" was updated.`);
    } else {
      setSubjects((prev) => [...prev, newSubject]);
      addActivity(`New subject "${newSubject.name}" was added.`);
    }

    setSubjectForm(emptySubjectForm);
    setEditingSubject(null);
    setShowSubjectModal(false);
  };

  // Edit handlers
  const openEditClass = (item) => {
    setEditingClass(item);
    setClassForm({
      name: item.name,
      department: item.department,
      level: item.level,
      students: String(item.students),
      status: item.status,
    });
    setShowClassModal(true);
  };

  const openEditSubject = (item) => {
    setEditingSubject(item);
    setSubjectForm({
      name: item.name,
      department: item.department,
      credits: String(item.credits),
      status: item.status,
    });
    setShowSubjectModal(true);
  };

  // Delete handlers
  const deleteClass = (id) => {
    const item = classes.find((classItem) => classItem.id === id);
    if (!item) return;

    if (window.confirm("Are you sure you want to delete this class?")) {
      setClasses((prev) => prev.filter((classItem) => classItem.id !== id));
      addActivity(`Class "${item.name}" was deleted.`);
    }
  };

  const deleteSubject = (id) => {
    const item = subjects.find((subjectItem) => subjectItem.id === id);
    if (!item) return;

    if (window.confirm("Are you sure you want to delete this subject?")) {
      setSubjects((prev) =>
        prev.filter((subjectItem) => subjectItem.id !== id)
      );
      addActivity(`Subject "${item.name}" was deleted.`);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">

        {/* Page Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-1.5 text-[11px] text-[#71808B]">
              <Home size={14} className="text-[#345A70]" />
              <span>Academic Management</span>
              <ChevronRight size={13} />
              <span className="font-semibold text-[#071739]">
                Classes & Subjects
              </span>
            </div>

            <h1 className="font-serif text-2xl font-bold text-[#071739]">
              Classes & Subjects
            </h1>

            <p className="mt-1 text-xs text-[#71808B]">
              Manage classes, subjects and their assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingClass(null);
              setClassForm(emptyClassForm);
              setShowClassModal(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#345A70] px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#263F52]"
          >
            <Plus size={16} />
            Add New Class
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Classes"
            value={classes.length}
            change="Academic classes"
            icon={Users}
          />

          <AcademicStatCard
            title="Total Subjects"
            value={subjects.length}
            change="Available subjects"
            icon={BookOpen}
            variant={1}
          />

          <AcademicStatCard
            title="Total Enrollments"
            value={totalStudents.toLocaleString()}
            change="Across all classes"
            icon={GraduationCap}
            variant={2}
          />

          <AcademicStatCard
            title="Active Classes"
            value={`${activeClasses} / ${classes.length}`}
            change="Active academic classes"
            icon={CheckCircle2}
            variant={3}
          />
        </div>

        {/* Classes and Subjects */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Classes Management */}
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 size={20} className="text-[#345A70]" />
                <h2 className="font-bold text-[#071739]">
                  Classes Management
                </h2>
              </div>

              <span className="text-xs text-[#345A70]">
                {classes.length} Classes
              </span>
            </div>

            {/* Class Filters */}
            <div className="mb-4 flex flex-wrap gap-2">
              <div className="flex min-w-36 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <Search size={15} className="text-slate-400" />
                <input
                  value={classSearch}
                  onChange={(e) => {
                    setClassSearch(e.target.value);
                    setClassPage(1);
                  }}
                  placeholder="Search classes..."
                  className="w-full min-w-0 text-xs outline-none"
                />
              </div>

              <FilterSelect
                value={classDepartment}
                onChange={(e) => {
                  setClassDepartment(e.target.value);
                  setClassPage(1);
                }}
              >
                <option>All Departments</option>
                {departments.map((department) => (
                  <option key={department}>{department}</option>
                ))}
              </FilterSelect>

              <FilterSelect
                value={classLevel}
                onChange={(e) => {
                  setClassLevel(e.target.value);
                  setClassPage(1);
                }}
              >
                <option>All Levels</option>
                {levels.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </FilterSelect>
            </div>

            {/* Class Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="bg-slate-50 text-[#71808B]">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Class Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Level</th>
                    <th className="p-3">Students</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleClasses.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-3 text-slate-400">
                        {(classPage - 1) * PAGE_SIZE + index + 1}
                      </td>

                      <td className="p-3 font-semibold text-[#071739]">
                        {item.name}
                      </td>

                      <td className="p-3 text-[#71808B]">
                        {item.department}
                      </td>

                      <td className="p-3 text-[#71808B]">
                        {item.level}
                      </td>

                      <td className="p-3 font-medium text-[#071739]">
                        {item.students}
                      </td>

                      <td className="p-3">
                        <Status status={item.status} />
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View class"
                            onClick={() => setViewingClass(item)}
                            className="rounded p-1 text-[#345A70] hover:bg-blue-50"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            type="button"
                            title="Edit class"
                            onClick={() => openEditClass(item)}
                            className="rounded p-1 text-[#345A70] hover:bg-blue-50"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            type="button"
                            title="Delete class"
                            onClick={() => deleteClass(item.id)}
                            className="rounded p-1 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {visibleClasses.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-6 text-center text-slate-400">
                        No classes found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              page={classPage}
              totalPages={totalClassPages}
              total={filteredClasses.length}
              onChange={setClassPage}
            />
          </section>

          {/* Subjects Management */}
          <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen size={20} className="text-[#345A70]" />
                <h2 className="font-bold text-[#071739]">
                  Subjects Management
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingSubject(null);
                  setSubjectForm(emptySubjectForm);
                  setShowSubjectModal(true);
                }}
                className="text-xs font-medium text-[#345A70] hover:underline"
              >
                <Plus size={14} className="mr-1 inline" />
                Add Subject
              </button>
            </div>

            {/* Subject Filters */}
            <div className="mb-4 flex flex-wrap gap-2">
              <div className="flex min-w-36 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                <Search size={15} className="text-slate-400" />
                <input
                  value={subjectSearch}
                  onChange={(e) => {
                    setSubjectSearch(e.target.value);
                    setSubjectPage(1);
                  }}
                  placeholder="Search subjects..."
                  className="w-full min-w-0 text-xs outline-none"
                />
              </div>

              <FilterSelect
                value={subjectDepartment}
                onChange={(e) => {
                  setSubjectDepartment(e.target.value);
                  setSubjectPage(1);
                }}
              >
                <option>All Departments</option>
                {departments.map((department) => (
                  <option key={department}>{department}</option>
                ))}
              </FilterSelect>
            </div>

            {/* Subject Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-xs">
                <thead className="bg-slate-50 text-[#71808B]">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Subject Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Credits</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleSubjects.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-3 text-slate-400">
                        {(subjectPage - 1) * PAGE_SIZE + index + 1}
                      </td>

                      <td className="p-3 font-semibold text-[#071739]">
                        {item.name}
                      </td>

                      <td className="p-3 text-[#71808B]">
                        {item.department}
                      </td>

                      <td className="p-3 text-[#071739]">
                        {item.credits}
                      </td>

                      <td className="p-3">
                        <Status status={item.status} />
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View subject"
                            onClick={() => setViewingSubject(item)}
                            className="rounded p-1 text-[#345A70] hover:bg-blue-50"
                          >
                            <Eye size={14} />
                          </button>

                          <button
                            type="button"
                            title="Edit subject"
                            onClick={() => openEditSubject(item)}
                            className="rounded p-1 text-[#345A70] hover:bg-blue-50"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            type="button"
                            title="Delete subject"
                            onClick={() => deleteSubject(item.id)}
                            className="rounded p-1 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {visibleSubjects.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-6 text-center text-slate-400">
                        No subjects found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              page={subjectPage}
              totalPages={totalSubjectPages}
              total={filteredSubjects.length}
              onChange={setSubjectPage}
            />
          </section>
        </div>

        {/* Bottom Dashboard */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

          {/* Class Distribution */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 size={19} className="text-[#345A70]" />
                <h2 className="font-bold text-[#071739]">
                  Class Distribution
                </h2>
              </div>
              <span className="text-xs text-[#71808B]">By Level</span>
            </div>

            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div
                className="flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(
                    #345A70 0% ${levelPercentages[0]}%,
                    #D6B89A ${levelPercentages[0]}% ${levelPercentages[0] + levelPercentages[1]}%,
                    #A9C6D5 ${levelPercentages[0] + levelPercentages[1]}% 100%
                  )`,
                }}
              >
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-2xl font-bold text-[#071739]">
                    {classes.length}
                  </span>
                  <span className="text-xs text-[#71808B]">Classes</span>
                </div>
              </div>

              <div className="w-full space-y-4">
                {levels.map((level, index) => (
                  <div key={level}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[#71808B]">{level}</span>
                      <span className="font-semibold text-[#071739]">
                        {levelPercentages[index]}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${levelPercentages[index]}%`,
                          backgroundColor: [
                            "#345A70",
                            "#D6B89A",
                            "#A9C6D5",
                          ][index],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recent Activities */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock3 size={19} className="text-[#345A70]" />
                <h2 className="font-bold text-[#071739]">
                  Recent Activities
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowAllActivities(true)}
                className="whitespace-nowrap text-xs font-semibold text-[#345A70] hover:underline"
              >
                View All →
              </button>
            </div>

            <div className="space-y-5">
              {activities.slice(0, 4).map((activity, index) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      index % 2 === 0
                        ? "bg-blue-100 text-[#345A70]"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    <CheckCircle2 size={16} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#071739]">
                      {activity.text}
                    </p>
                    <p className="mt-1 text-[11px] text-[#71808B]">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}

              {activities.length === 0 && (
                <p className="py-5 text-center text-xs text-slate-400">
                  No activities yet.
                </p>
              )}
            </div>
          </section>

          {/* AI Insights */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain size={20} className="text-[#345A70]" />
                <h2 className="font-bold text-[#071739]">AI Insights</h2>
              </div>

              <span className="rounded-full bg-orange-100 px-2 py-1 text-xs text-orange-700">
                Beta
              </span>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <Brain size={34} className="text-[#345A70]" />
              </div>

              <h3 className="mb-2 font-semibold text-[#071739]">
                Academic Overview
              </h3>

              <p className="text-sm leading-6 text-[#71808B]">
                You currently have {classes.length} classes and{" "}
                {subjects.length} subjects, with {activeClasses} active
                classes and {totalStudents.toLocaleString()} student
                enrollments.
              </p>

              <div className="mt-4 w-full rounded-lg bg-slate-50 p-3 text-left">
                <p className="text-xs font-semibold text-[#345A70]">
                  Suggestion
                </p>
                <p className="mt-1 text-xs leading-5 text-[#71808B]">
                  Review class levels and student distribution regularly
                  to keep academic planning organized.
                </p>
              </div>

              <span className="mt-4 text-[10px] text-[#71808B]">
                Sample insight based on local project data
              </span>
            </div>
          </section>
        </div>

        {/* Add / Edit Class Modal */}
        {showClassModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#071739]">
                  {editingClass ? "Edit Class" : "Add New Class"}
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setShowClassModal(false);
                    setEditingClass(null);
                    setClassForm(emptyClassForm);
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddClass} className="space-y-4">
                <input
                  required
                  placeholder="Class Name"
                  value={classForm.name}
                  onChange={(e) =>
                    setClassForm({ ...classForm, name: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <input
                  required
                  placeholder="Department"
                  value={classForm.department}
                  onChange={(e) =>
                    setClassForm({
                      ...classForm,
                      department: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <select
                  value={classForm.level}
                  onChange={(e) =>
                    setClassForm({ ...classForm, level: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                >
                  {levels.map((level) => (
                    <option key={level}>{level}</option>
                  ))}
                </select>

                <input
                  required
                  min="0"
                  type="number"
                  placeholder="Number of Students"
                  value={classForm.students}
                  onChange={(e) =>
                    setClassForm({
                      ...classForm,
                      students: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <select
                  value={classForm.status}
                  onChange={(e) =>
                    setClassForm({ ...classForm, status: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#345A70] py-3 text-sm font-semibold text-white hover:bg-[#263F52]"
                >
                  {editingClass ? "Update Class" : "Save Class"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Add / Edit Subject Modal */}
        {showSubjectModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#071739]">
                  {editingSubject ? "Edit Subject" : "Add New Subject"}
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setShowSubjectModal(false);
                    setEditingSubject(null);
                    setSubjectForm(emptySubjectForm);
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddSubject} className="space-y-4">
                <input
                  required
                  placeholder="Subject Name"
                  value={subjectForm.name}
                  onChange={(e) =>
                    setSubjectForm({ ...subjectForm, name: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <input
                  required
                  placeholder="Department"
                  value={subjectForm.department}
                  onChange={(e) =>
                    setSubjectForm({
                      ...subjectForm,
                      department: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <input
                  required
                  min="1"
                  type="number"
                  placeholder="Credits"
                  value={subjectForm.credits}
                  onChange={(e) =>
                    setSubjectForm({
                      ...subjectForm,
                      credits: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />

                <select
                  value={subjectForm.status}
                  onChange={(e) =>
                    setSubjectForm({
                      ...subjectForm,
                      status: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#345A70] py-3 text-sm font-semibold text-white hover:bg-[#263F52]"
                >
                  {editingSubject ? "Update Subject" : "Save Subject"}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* View Class Details */}
        <DetailsModal
          title="Class Details"
          subtitle="Complete information about this class"
          item={viewingClass}
          onClose={() => setViewingClass(null)}
          fields={[
            { key: "name", label: "Class Name" },
            { key: "department", label: "Department" },
            { key: "level", label: "Level" },
            { key: "students", label: "Students" },
            { key: "status", label: "Status" },
          ]}
        />

        {/* View Subject Details */}
        <DetailsModal
          title="Subject Details"
          subtitle="Complete information about this subject"
          item={viewingSubject}
          onClose={() => setViewingSubject(null)}
          fields={[
            { key: "name", label: "Subject Name" },
            { key: "department", label: "Department" },
            { key: "credits", label: "Credits" },
            { key: "status", label: "Status" },
          ]}
        />

        {/* View All Activities */}
        {showAllActivities && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowAllActivities(false)}
          >
            <div
              className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Activity size={21} className="text-[#345A70]" />
                    <h2 className="text-xl font-bold text-[#071739]">
                      All Activities
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#71808B]">
                    Complete history of class and subject activities
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllActivities(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="overflow-y-auto p-5">
                <div className="mb-4 rounded-lg bg-[#345A70]/5 p-3">
                  <p className="text-sm font-semibold text-[#345A70]">
                    {activities.length} Activities Recorded
                  </p>
                </div>

                {activities.length > 0 ? (
                  <div className="space-y-4">
                    {activities.map((activity, index) => (
                      <div
                        key={activity.id ?? index}
                        className="flex items-start gap-3 rounded-xl border border-slate-100 p-4"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#345A70]">
                          <CheckCircle2 size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#071739]">
                            {activity.text}
                          </p>
                          <p className="mt-1 text-xs text-[#71808B]">
                            {activity.time || "Previously recorded"}
                          </p>
                        </div>

                        <span className="text-xs text-slate-400">
                          #{index + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <Activity
                      size={36}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm text-slate-500">
                      No activities have been recorded yet.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end border-t border-slate-200 p-5">
                <button
                  type="button"
                  onClick={() => setShowAllActivities(false)}
                  className="rounded-lg bg-[#345A70] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#263F52]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default ClassesSubjects;
