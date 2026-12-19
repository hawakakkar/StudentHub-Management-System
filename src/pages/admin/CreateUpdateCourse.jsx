import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import {
  CATEGORIES,
  LEVELS,
  INSTRUCTORS,
  loadCourses,
  saveCourses,
} from "../../components/admin/courses/courseStorage";
import {
  BookOpen,
  Home,
  ChevronRight,
  Eye,
  Settings,
  Users,
  BarChart2,
  Clock,
  Star,
  RotateCcw,
  Save,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

const emptyForm = {
  title: "",
  category: "",
  instructor: "",
  level: "",
  description: "",
  price: "",
  duration: "",
  thumbnail: "",
  status: "Active",
  featured: true,
  allowEnrollment: true,
  startDate: "",
  endDate: "",
};

const CreateUpdateCourse = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const editingCourse = location.state?.course || null;

  const [form, setForm] = useState(
    editingCourse
      ? {
          title: editingCourse.title,
          category: editingCourse.category,
          instructor: editingCourse.instructor,
          level: editingCourse.level,
          description: editingCourse.description,
          price: editingCourse.price || "",
          duration: editingCourse.duration,
          thumbnail: editingCourse.thumbnail || "",
          status: editingCourse.status,
          featured: editingCourse.featured,
          allowEnrollment: editingCourse.allowEnrollment,
          startDate: editingCourse.startDate || "",
          endDate: editingCourse.endDate || "",
        }
      : emptyForm,
  );

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const processImageFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      updateField("thumbnail", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e) => {
    processImageFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    processImageFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.category || !form.instructor) return;

    const current = loadCourses();
    const record = {
      id: editingCourse ? editingCourse.id : Date.now(),
      title: form.title.trim(),
      category: form.category,
      instructor: form.instructor,
      level: form.level || "Beginner",
      description: form.description.trim() || "Course overview and lessons",
      price: Number(form.price) || 0,
      duration: form.duration.trim() || "8 weeks",
      thumbnail: form.thumbnail,
      status: form.status,
      featured: form.featured,
      allowEnrollment: form.allowEnrollment,
      startDate: form.startDate,
      endDate: form.endDate,
      studentsCount: editingCourse ? editingCourse.studentsCount : 0,
      rating: editingCourse ? editingCourse.rating : 4.8,
    };

    const next = editingCourse
      ? current.map((item) => (item.id === editingCourse.id ? record : item))
      : [record, ...current];

    saveCourses(next);
    navigate("/pages/admin/courses");
  };

  return (
    <AdminLayout>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Create / Update Course
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Add a new course or update existing course information
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#71808B]">
            <Home className="h-3.5 w-3.5 text-[#345A70]" />
            <span>Course Management</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#071739]">
              {editingCourse ? "Update Course" : "Create Course"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="space-y-4 rounded-[17px] border border-[#E9E9E5] bg-white p-5 shadow-sm xl:col-span-2">
            <h2 className="text-[15px] font-bold text-[#071739]">
              Course Information
            </h2>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter course title"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                  Category *
                </label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[12px] outline-none"
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                  Instructor *
                </label>
                <select
                  required
                  value={form.instructor}
                  onChange={(e) => updateField("instructor", e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[12px] outline-none"
                >
                  <option value="">Select instructor</option>
                  {INSTRUCTORS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                  Level
                </label>
                <select
                  value={form.level}
                  onChange={(e) => updateField("level", e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[12px] outline-none"
                >
                  <option value="">Select level</option>
                  {LEVELS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                Description
              </label>
              <textarea
                rows={4}
                placeholder="Enter course description..."
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] p-3 text-[12px] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                  Price ($)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Enter price (optional)"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                  Duration
                </label>
                <input
                  type="text"
                  placeholder="e.g. 8 weeks"
                  value={form.duration}
                  onChange={(e) => updateField("duration", e.target.value)}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-2 text-[12px] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#071739]">
                Course Thumbnail *
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#AFCBDD] bg-[#FAFBFA] p-4 text-center transition hover:border-[#345A70] hover:bg-[#F3F8FC]"
                >
                  <Upload className="h-5 w-5 text-[#486382]" />
                  <span className="text-[11px] font-semibold text-[#345A70]">
                    Click or drag image here
                  </span>
                  <span className="text-[10px] text-[#899198]">
                    PNG, JPG or WEBP (max 2MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl border border-[#E9E9E5] bg-[#EAF0F2] text-[11px] text-[#71808B]">
                  {form.thumbnail ? (
                    <>
                      <img
                        src={form.thumbnail}
                        alt="Thumbnail preview"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => updateField("thumbnail", "")}
                        className="absolute right-1.5 top-1.5 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#A65A5A] shadow-sm hover:bg-white"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <ImageIcon className="h-5 w-5 text-[#486382]" />
                      <span>Thumbnail preview</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <Eye className="h-4 w-4 text-[#345A70]" />
                Course Preview
              </h3>

              <div className="relative flex h-36 flex-col justify-end overflow-hidden rounded-xl bg-[#345A70] p-4 text-white">
                {form.thumbnail && (
                  <img
                    src={form.thumbnail}
                    alt="Preview"
                    className="absolute inset-0 h-full w-full object-cover opacity-60"
                  />
                )}
                <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-[#E3F1E8] px-2.5 py-0.5 text-[10px] font-semibold text-[#3D7A58]">
                  {form.status}
                </span>
                <div className="relative z-10">
                  <p className="font-serif text-[17px] font-bold">
                    {form.title || "Course Title"}
                  </p>
                  <p className="text-[11px] opacity-90">
                    By {form.instructor || "Instructor Name"}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[10px] text-[#71808B]">
                <div>
                  <Users className="mx-auto mb-0.5 h-3.5 w-3.5 text-[#345A70]" />
                  <strong className="block text-[#071739]">
                    {editingCourse ? editingCourse.studentsCount : 0}
                  </strong>
                  Students
                </div>
                <div>
                  <BarChart2 className="mx-auto mb-0.5 h-3.5 w-3.5 text-[#345A70]" />
                  <strong className="block text-[#071739]">
                    {form.level || "Beginner"}
                  </strong>
                  Level
                </div>
                <div>
                  <Clock className="mx-auto mb-0.5 h-3.5 w-3.5 text-[#345A70]" />
                  <strong className="block text-[#071739]">
                    {form.duration || "8 Weeks"}
                  </strong>
                  Duration
                </div>
                <div>
                  <Star className="mx-auto mb-0.5 h-3.5 w-3.5 text-[#A68868]" />
                  <strong className="block text-[#071739]">4.8</strong>
                  Rating
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-[17px] border border-[#E9E9E5] bg-white p-4 text-[12px] shadow-sm">
              <h3 className="flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <Settings className="h-4 w-4 text-[#345A70]" />
                Additional Settings
              </h3>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#486382]">Status</span>
                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-1.5 text-[11px] outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <label className="flex items-center justify-between text-[#486382]">
                <span>Featured Course</span>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => updateField("featured", e.target.checked)}
                />
              </label>

              <label className="flex items-center justify-between text-[#486382]">
                <span>Allow Enrollment</span>
                <input
                  type="checkbox"
                  checked={form.allowEnrollment}
                  onChange={(e) =>
                    updateField("allowEnrollment", e.target.checked)
                  }
                />
              </label>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#486382]">Start Date</span>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => updateField("startDate", e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1 text-[11px] outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[#486382]">End Date</span>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => updateField("endDate", e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1 text-[11px] outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setForm(emptyForm)}
                className="flex items-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-white px-4 py-2 text-[12px] font-semibold text-[#486382]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Form
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#345A70]"
              >
                <Save className="h-3.5 w-3.5" />
                {editingCourse ? "Update Course" : "Save Course"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
};

export default CreateUpdateCourse;
