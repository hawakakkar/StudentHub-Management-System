import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { loadCourses } from "../../components/admin/courses/courseStorage";
import {
  FaBookOpen,
  FaPlus,
  FaSearch,
  FaLayerGroup,
  FaBook,
  FaCheckCircle,
  FaEye,
  FaEdit,
  FaTrash,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaGraduationCap,
} from "react-icons/fa";

const STORAGE_KEY = "edusphere:modules";
const SAMPLE_CLEANUP_KEY = "studenthub_sample_data_cleanup_v1";

// Remove the old demo rows once; the user confirmed that no real records exist yet.
const clearLegacySampleData = () => {
  try {
    if (localStorage.getItem(SAMPLE_CLEANUP_KEY) !== "done") {
      localStorage.removeItem("smartEducationAssignments");
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(SAMPLE_CLEANUP_KEY, "done");
    }
  } catch (error) {
    console.error("Could not clear legacy sample data:", error);
  }
};

const emptyForm = {
  title: "",
  courseId: "",
  course: "",
  description: "",
  category: "Computer Science",
  lessons: [],
  students: 0,
  status: "Draft",
};

const readModules = () => {
  clearLegacySampleData();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.map((module) => ({
      id: module.id || `module-${Date.now()}-${Math.random()}`,
      title: module.title || "",
      description: module.description || "",
      category: module.category || module.course || "Other",
      courseId: module.courseId || "",
      course: module.course || module.category || "",
      lessons: Array.isArray(module.lessons) ? module.lessons : [],
      students: Number(module.students) || 0,
      status: module.status || "Draft",
      createdAt: module.createdAt || new Date().toISOString(),
      updatedAt: module.updatedAt || new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Could not read modules from LocalStorage:", error);
    return [];
  }
};

const saveModules = (modules) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
    window.dispatchEvent(new Event("edusphereModulesChanged"));
    return true;
  } catch (error) {
    console.error("Could not save modules:", error);
    return false;
  }
};

const getLessonTitle = (lesson) => {
  if (typeof lesson === "string") return lesson;
  return lesson?.title || "Untitled Lesson";
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

const statusClass = (status) => {
  if (status === "Published") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (status === "Draft") {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-gray-100 text-gray-600";
};

const ModulesLessons = () => {
  const [modules, setModules] = useState(readModules);
  const [courses, setCourses] = useState(loadCourses);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [categoryFilter, setCategoryFilter] = useState("All Courses");

  const [modal, setModal] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [lessonInput, setLessonInput] = useState("");
  const [lessonUrl, setLessonUrl] = useState("");
  const [lessonKind, setLessonKind] = useState("Video");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  useEffect(() => {
    const refresh = () => {
      setModules(readModules());
      setCourses(loadCourses());
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        refresh();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("edusphereModulesChanged", refresh);
    window.addEventListener("edusphere-data-updated", refresh);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("edusphereModulesChanged", refresh);
      window.removeEventListener("edusphere-data-updated", refresh);
    };
  }, []);

  const totalModules = modules.length;

  const totalLessons = modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );

  const publishedModules = modules.filter(
    (module) => module.status === "Published",
  ).length;

  const filteredModules = useMemo(() => {
    const query = search.trim().toLowerCase();

    return modules.filter((module) => {
      const matchesSearch =
        !query ||
        module.title.toLowerCase().includes(query) ||
        module.description.toLowerCase().includes(query) ||
        module.category.toLowerCase().includes(query) ||
        (module.course || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All Status" || module.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All Courses" ||
        String(module.courseId || "") === String(categoryFilter) ||
        (!module.courseId &&
          (module.course || module.category) === categoryFilter);

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [modules, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredModules.length / rowsPerPage),
  );

  const paginatedModules = filteredModules.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddModal = () => {
    setSelectedModule(null);
    setForm({ ...emptyForm });
    setLessonInput("");
    setModal("add");
  };

  const openEditModal = (module) => {
    setSelectedModule(module);

    setForm({
      title: module.title,
      description: module.description,
      category: module.category,
      courseId: module.courseId || "",
      course: module.course || module.category || "",
      lessons: [...module.lessons],
      students: module.students,
      status: module.status,
    });

    setLessonInput("");
    setModal("edit");
  };

  const openViewModal = (module) => {
    setSelectedModule(module);
    setModal("view");
  };

  const closeModal = () => {
    setModal(null);
    setSelectedModule(null);
    setLessonInput("");
  };

  const addLesson = () => {
    const title = lessonInput.trim();

    if (!title) return;

    setForm((previous) => ({
      ...previous,
      lessons: [
        ...previous.lessons,
        {
          title,
          duration: "",
          description: "",
          videoId: "",
          resources: lessonUrl.trim()
            ? [{ type: lessonKind, url: lessonUrl.trim() }]
            : [],
          resourceType: lessonKind,
          resourceUrl: lessonUrl.trim(),
        },
      ],
    }));

    setLessonInput("");
    setLessonUrl("");
  };

  const removeLesson = (index) => {
    setForm((previous) => ({
      ...previous,
      lessons: previous.lessons.filter((_, i) => i !== index),
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      alert("Please enter the module title.");
      return;
    }
    const selectedCourse = courses.find(
      (course) => String(course.id) === String(form.courseId),
    );
    if (!selectedCourse) {
      alert("Please select a course from All Courses.");
      return;
    }

    const now = new Date().toISOString();

    let updatedModules;

    if (modal === "edit" && selectedModule) {
      updatedModules = modules.map((module) =>
        module.id === selectedModule.id
          ? {
              ...module,
              ...form,
              courseId: selectedCourse.id,
              course: selectedCourse.title,
              category: selectedCourse.title,
              title: form.title.trim(),
              description: form.description.trim(),
              updatedAt: now,
            }
          : module,
      );
    } else {
      const newModule = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `module-${Date.now()}`,
        ...form,
        courseId: selectedCourse.id,
        course: selectedCourse.title,
        category: selectedCourse.title,
        title: form.title.trim(),
        description: form.description.trim(),
        createdAt: now,
        updatedAt: now,
      };

      updatedModules = [newModule, ...modules];
    }

    if (!saveModules(updatedModules)) {
      alert("Could not save the module. Please check LocalStorage.");
      return;
    }

    setModules(updatedModules);
    closeModal();
    setCurrentPage(1);
  };

  const handleDelete = (module) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${module.title}"?`,
    );

    if (!confirmed) return;

    const updatedModules = modules.filter((item) => item.id !== module.id);

    if (!saveModules(updatedModules)) {
      alert("Could not delete this module.");
      return;
    }

    setModules(updatedModules);

    if (selectedModule?.id === module.id) {
      closeModal();
    }
  };

  const handleRefresh = () => {
    setModules(readModules());
  };

  const handleFilterChange = (callback, value) => {
    callback(value);
    setCurrentPage(1);
  };

  return (
    <AdminLayout>
      <div className="min-h-screen px-4 py-5 sm:px-6 lg:px-7">
        {/* Page Heading */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-white shadow-md">
              <FaBookOpen className="text-4xl" />
            </div>

            <div>
              <p className="mb-1 text-sm font-medium text-[#5f839b]">
                Content Management
              </p>

              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Modules &amp; Lessons
              </h1>

              <p className="mt-2 text-sm text-[#5f839b] sm:text-base">
                Create and manage educational modules and lessons
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#2d526f]"
          >
            <FaPlus />
            Add New Module
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex items-center justify-between rounded-2xl border border-[#e2edf5] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e4f1fb] text-[#263F52]">
                <FaLayerGroup className="text-2xl" />
              </div>

              <div>
                <p className="text-sm font-medium text-[#5f839b]">
                  Total Modules
                </p>

                <h2 className="mt-1 text-3xl font-bold text-[#263F52]">
                  {totalModules}
                </h2>
              </div>
            </div>

            <span className="text-xs font-semibold text-[#5f839b]">
              Modules
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#e2edf5] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff2e4] text-[#A68868]">
                <FaBook className="text-2xl" />
              </div>

              <div>
                <p className="text-sm font-medium text-[#5f839b]">
                  Total Lessons
                </p>

                <h2 className="mt-1 text-3xl font-bold text-[#263F52]">
                  {totalLessons}
                </h2>
              </div>
            </div>

            <span className="text-xs font-semibold text-[#b18a5d]">
              Lessons
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#e2edf5] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e2f7ef] text-emerald-600">
                <FaCheckCircle className="text-2xl" />
              </div>

              <div>
                <p className="text-sm font-medium text-[#5f839b]">
                  Published Modules
                </p>

                <h2 className="mt-1 text-3xl font-bold text-[#263F52]">
                  {publishedModules}
                </h2>
              </div>
            </div>

            <span className="text-xs font-semibold text-emerald-600">
              Published
            </span>
          </div>
        </div>

        {/* Search and Filters */}
        <section className="mb-5 rounded-2xl border border-[#e2edf5] bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  handleFilterChange(setSearch, event.target.value)
                }
                placeholder="Search modules..."
                className="w-full rounded-xl border border-[#dce8f0] bg-white py-3 pl-11 pr-4 text-sm text-[#263F52] outline-none transition placeholder:text-[#8aa2b3] focus:border-[#5f839b]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                handleFilterChange(setStatusFilter, event.target.value)
              }
              className="w-full rounded-xl border border-[#dce8f0] bg-white px-4 py-3 text-sm text-[#496d85] outline-none focus:border-[#5f839b]"
            >
              <option>All Status</option>
              <option>Published</option>
              <option>Draft</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(event) =>
                handleFilterChange(setCategoryFilter, event.target.value)
              }
              className="w-full rounded-xl border border-[#dce8f0] bg-white px-4 py-3 text-sm text-[#496d85] outline-none focus:border-[#5f839b]"
            >
              <option value="All Courses">All Courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All Status");
                setCategoryFilter("All Courses");
                setCurrentPage(1);
              }}
              className="rounded-xl border border-[#dce8f0] px-5 py-3 text-sm font-semibold text-[#496d85] transition hover:bg-[#edf5fa]"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* Modules Table */}
        <section className="overflow-hidden rounded-2xl border border-[#e2edf5] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="bg-[#edf5fb] text-sm font-bold text-[#263F52]">
                  <th className="px-5 py-4">Module</th>
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Lessons</th>
                  <th className="px-5 py-4">Students</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Updated</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedModules.map((module, index) => (
                  <tr
                    key={module.id}
                    className="border-b border-[#edf2f6] transition hover:bg-[#f7fafc] last:border-0"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            index % 4 === 0
                              ? "bg-[#e4f1fb] text-[#3988bd]"
                              : index % 4 === 1
                                ? "bg-[#eaf3f9] text-[#2d668c]"
                                : index % 4 === 2
                                  ? "bg-[#f8eadb] text-[#a68868]"
                                  : "bg-[#e1f5ef] text-[#4ba88c]"
                          }`}
                        >
                          <FaBookOpen />
                        </div>

                        <span className="max-w-[190px] text-sm font-bold text-[#263F52]">
                          {module.title}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-[230px] px-5 py-4 text-sm text-[#5f839b]">
                      <p className="line-clamp-2">
                        {module.description || "No description provided."}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-[#e5f1fa] px-3 py-1.5 text-xs font-semibold text-[#39799d]">
                        {module.category}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#263F52]">
                      {module.lessons.length}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#263F52]">
                      {module.students}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass(module.status)}`}
                      >
                        <span className="h-2 w-2 rounded-full bg-current" />
                        {module.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-[#496d85]">
                      {formatDate(module.updatedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openViewModal(module)}
                          title="View module"
                          className="flex items-center gap-2 rounded-lg border border-[#dce8f0] px-3 py-2 text-xs font-semibold text-[#39799d] transition hover:bg-[#edf5fa]"
                        >
                          <FaEye />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(module)}
                          title="Edit module"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dce8f0] text-[#5f839b] transition hover:bg-[#edf5fa]"
                        >
                          <FaEdit />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(module)}
                          title="Delete module"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-100 text-rose-500 transition hover:bg-rose-50"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {paginatedModules.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#edf5fa] text-[#5f839b]">
                <FaBookOpen className="text-3xl" />
              </div>

              <h3 className="font-bold text-[#263F52]">No modules found</h3>

              <p className="mt-2 max-w-sm text-sm text-[#7893a6]">
                There are no modules matching your search. Add a new module or
                change the filters.
              </p>

              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#397fae] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2d526f]"
              >
                <FaPlus />
                Add New Module
              </button>
            </div>
          )}

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2f6] px-5 py-4">
            <p className="text-xs font-medium text-[#69869b]">
              Showing{" "}
              {filteredModules.length === 0
                ? 0
                : (currentPage - 1) * rowsPerPage + 1}
              –{Math.min(currentPage * rowsPerPage, filteredModules.length)} of{" "}
              {filteredModules.length} modules
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dce8f0] text-[#496d85] hover:bg-[#edf5fa] disabled:opacity-40"
              >
                <FaChevronLeft />
              </button>

              <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#397fae] px-3 text-sm font-bold text-white">
                {currentPage}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dce8f0] text-[#496d85] hover:bg-[#edf5fa] disabled:opacity-40"
              >
                <FaChevronRight />
              </button>
            </div>
          </div>
        </section>

        {/* Add / Edit Modal */}
        {(modal === "add" || modal === "edit") && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#172f42]/50 p-4">
            <div className="flex max-h-[78vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#e5edf3] px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold text-[#263F52]">
                    {modal === "add" ? "Add New Module" : "Edit Module"}
                  </h2>

                  <p className="mt-1 text-sm text-[#7893a6]">
                    Enter module information and manage its lessons.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#edf5fa] text-[#496d85] hover:bg-[#dceaf3]"
                >
                  <FaTimes />
                </button>
              </div>

              <form
                onSubmit={handleSave}
                className="min-h-0 space-y-5 overflow-y-auto p-6"
              >
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#496d85]">
                    Module Title *
                  </label>

                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(event) =>
                      updateForm("title", event.target.value)
                    }
                    placeholder="Enter module title"
                    className="w-full rounded-xl border border-[#dce8f0] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#496d85]">
                    Description
                  </label>

                  <textarea
                    rows="3"
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Write a short description..."
                    className="w-full resize-none rounded-xl border border-[#dce8f0] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#496d85]">
                      Course *
                    </label>

                    <select
                      value={form.courseId}
                      onChange={(event) => {
                        const selected = courses.find(
                          (course) => String(course.id) === event.target.value,
                        );
                        updateForm("courseId", event.target.value);
                        updateForm("course", selected?.title || "");
                        updateForm("category", selected?.title || "");
                      }}
                      className="w-full rounded-xl border border-[#dce8f0] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    >
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#496d85]">
                      Status
                    </label>

                    <select
                      value={form.status}
                      onChange={(event) =>
                        updateForm("status", event.target.value)
                      }
                      className="w-full rounded-xl border border-[#dce8f0] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Published">Published</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#496d85]">
                    Students
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={form.students}
                    onChange={(event) =>
                      updateForm("students", Number(event.target.value))
                    }
                    className="w-full rounded-xl border border-[#dce8f0] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                  />
                </div>

                {/* Lessons */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#496d85]">
                    Lessons
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={lessonInput}
                      onChange={(event) => setLessonInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addLesson();
                        }
                      }}
                      placeholder="Enter lesson title"
                      className="min-w-0 flex-1 rounded-xl border border-[#dce8f0] px-4 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />

                    <select
                      value={lessonKind}
                      onChange={(event) => setLessonKind(event.target.value)}
                      className="rounded-xl border border-[#dce8f0] px-3 text-sm"
                    >
                      <option value="Video">Video</option>
                      <option value="Document">Document</option>
                    </select>
                    <input
                      type="url"
                      value={lessonUrl}
                      onChange={(event) => setLessonUrl(event.target.value)}
                      placeholder="Video or document URL (optional)"
                      className="min-w-0 flex-1 rounded-xl border border-[#dce8f0] px-3 py-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={addLesson}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#397fae] px-4 text-sm font-bold text-white hover:bg-[#2d526f]"
                    >
                      <FaPlus />
                      Add
                    </button>
                  </div>

                  {form.lessons.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {form.lessons.map((lesson, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#e5edf3] bg-[#f7fafc] px-4 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#e3f0f8] text-xs font-bold text-[#39799d]">
                              {index + 1}
                            </span>

                            <span className="truncate text-sm font-medium text-[#263F52]">
                              {getLessonTitle(lesson)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeLesson(index)}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {form.lessons.length === 0 && (
                    <p className="mt-2 text-xs text-[#8aa2b3]">
                      No lessons added yet.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf2f6] pt-5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-[#dce8f0] px-5 py-3 text-sm font-semibold text-[#496d85] hover:bg-[#f4f8fb]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-[#397fae] px-6 py-3 text-sm font-bold text-white hover:bg-[#2d526f]"
                  >
                    {modal === "add" ? "Create Module" : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Modal */}
        {modal === "view" && selectedModule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172f42]/50 p-4">
            <div className="my-6 w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#e5edf3] px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e5f1fa] text-[#39799d]">
                    <FaGraduationCap className="text-xl" />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#263F52]">
                      Module Details
                    </h2>

                    <p className="text-xs text-[#7893a6]">
                      View module information
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#edf5fa] text-[#496d85]"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="space-y-5 p-6">
                <div>
                  <h3 className="text-xl font-bold text-[#263F52]">
                    {selectedModule.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#5f839b]">
                    {selectedModule.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#f2f7fb] p-4">
                    <p className="text-xs text-[#7893a6]">Category</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {selectedModule.category}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f2f7fb] p-4">
                    <p className="text-xs text-[#7893a6]">Status</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClass(selectedModule.status)}`}
                    >
                      {selectedModule.status}
                    </span>
                  </div>

                  <div className="rounded-xl bg-[#f2f7fb] p-4">
                    <p className="text-xs text-[#7893a6]">Total Lessons</p>
                    <p className="mt-1 text-lg font-bold text-[#263F52]">
                      {selectedModule.lessons.length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f2f7fb] p-4">
                    <p className="text-xs text-[#7893a6]">Students</p>
                    <p className="mt-1 text-lg font-bold text-[#263F52]">
                      {selectedModule.students}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-bold text-[#263F52]">
                    Lessons in this module
                  </h4>

                  {selectedModule.lessons.length > 0 ? (
                    <div className="max-h-56 space-y-2 overflow-y-auto">
                      {selectedModule.lessons.map((lesson, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 rounded-xl border border-[#e5edf3] p-3"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e5f1fa] text-xs font-bold text-[#39799d]">
                            {index + 1}
                          </span>

                          <span className="text-sm font-medium text-[#496d85]">
                            {getLessonTitle(lesson)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-[#f7fafc] p-4 text-sm text-[#7893a6]">
                      No lessons have been added to this module.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf2f6] pt-5">
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedModule)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#397fae] px-5 py-3 text-sm font-bold text-white hover:bg-[#2d526f]"
                  >
                    <FaEdit />
                    Edit Module
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-[#dce8f0] px-5 py-3 text-sm font-semibold text-[#496d85] hover:bg-[#f4f8fb]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ModulesLessons;
