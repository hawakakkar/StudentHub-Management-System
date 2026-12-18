import React, { useEffect, useMemo, useState } from "react";
import {
  FaBookOpen,
  FaFolder,
  FaFilePdf,
  FaVideo,
  FaHeadphones,
  FaFilePowerpoint,
  FaFileAlt,
  FaDownload,
  FaEye,
  FaPlus,
  FaSearch,
  FaFilter,
  FaCheckCircle,
  FaFileUpload,
  FaTimes,
  FaEdit,
  FaTrash,
  FaEllipsisV,
  FaChartBar,
  FaArrowRight,
  FaClock,
  FaCloudUploadAlt,
} from "react-icons/fa";

import AdminLayout from "../../layouts/AdminLayout";

/* =========================
   LOCAL STORAGE
========================= */

const STORAGE_KEY = "smartEducationLearningResources";

const DEFAULT_RESOURCES = [
  {
    id: "resource-1",
    title: "Introduction to Mathematics",
    description:
      "A collection of fundamental mathematics concepts and formulas.",
    type: "PDF",
    category: "Mathematics",
    size: "12.5 MB",
    uploadedBy: "Administrator",
    date: "2026-12-10",
    status: "Published",
    downloads: 2400,
    views: 2400,
    url: "",
  },
  {
    id: "resource-2",
    title: "Web Development Basics",
    description: "Learn HTML, CSS and JavaScript from the beginning.",
    type: "Video",
    category: "Programming",
    size: "245 MB",
    uploadedBy: "Administrator",
    date: "2026-12-08",
    status: "Published",
    downloads: 1800,
    views: 1800,
    url: "",
  },
  {
    id: "resource-3",
    title: "English Listening Practice",
    description: "Improve listening and pronunciation skills.",
    type: "Audio",
    category: "Languages",
    size: "28 MB",
    uploadedBy: "Administrator",
    date: "2026-12-05",
    status: "Draft",
    downloads: 1200,
    views: 1200,
    url: "",
  },
  {
    id: "resource-4",
    title: "Data Analysis Overview",
    description: "An introduction to data analysis and visualization.",
    type: "PPT",
    category: "Information Tech",
    size: "3.1 MB",
    uploadedBy: "Administrator",
    date: "2026-12-02",
    status: "Published",
    downloads: 980,
    views: 980,
    url: "",
  },
];

const readResources = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_RESOURCES));

      return DEFAULT_RESOURCES;
    }

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Error reading resources:", error);
    return [];
  }
};

const saveResources = (resources) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));
    window.dispatchEvent(new Event("learningResourcesChanged"));
  } catch (error) {
    console.error("Error saving resources:", error);
    alert("Unable to save resources. LocalStorage may be full.");
  }
};

const createId = () => {
  return `resource-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

/* =========================
   HELPERS
========================= */

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatNumber = (number) => {
  return Number(number || 0).toLocaleString();
};

const formatDownloads = (number) => {
  const value = Number(number || 0);

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }

  return value.toString();
};

const getTypeIcon = (type) => {
  switch (String(type || "").toLowerCase()) {
    case "pdf":
    case "document":
      return FaFilePdf;

    case "video":
      return FaVideo;

    case "audio":
      return FaHeadphones;

    case "ppt":
    case "presentation":
      return FaFilePowerpoint;

    default:
      return FaFileAlt;
  }
};

const getTypeColor = (type) => {
  switch (String(type || "").toLowerCase()) {
    case "pdf":
    case "document":
      return "bg-blue-50 text-blue-600";

    case "video":
      return "bg-sky-50 text-sky-600";

    case "audio":
      return "bg-teal-50 text-teal-600";

    case "ppt":
    case "presentation":
      return "bg-orange-50 text-orange-600";

    default:
      return "bg-gray-100 text-gray-600";
  }
};

/* =========================
   MAIN COMPONENT
========================= */

const LearningResources = () => {
  const [resources, setResources] = useState(readResources);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [showModal, setShowModal] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [viewResource, setViewResource] = useState(null);
  const [menuResource, setMenuResource] = useState(null);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "PDF",
    category: "Mathematics",
    size: "",
    url: "",
    status: "Draft",
  });

  /* =========================
     REFRESH LOCAL STORAGE
  ========================= */

  useEffect(() => {
    const refreshResources = () => {
      setResources(readResources());
    };

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        refreshResources();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("learningResourcesChanged", refreshResources);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("learningResourcesChanged", refreshResources);
    };
  }, []);

  /* =========================
     STATISTICS
  ========================= */

  const totalResources = resources.length;

  const publishedResources = resources.filter(
    (item) => item.status === "Published",
  ).length;

  const draftResources = resources.filter(
    (item) => item.status === "Draft",
  ).length;

  const totalDownloads = resources.reduce(
    (sum, item) => sum + Number(item.downloads || 0),
    0,
  );

  /* =========================
     CATEGORIES
  ========================= */

  const categories = useMemo(() => {
    return [...new Set(resources.map((item) => item.category).filter(Boolean))];
  }, [resources]);

  /* =========================
     FILTERING
  ========================= */

  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        item.title?.toLowerCase().includes(searchText) ||
        item.description?.toLowerCase().includes(searchText) ||
        item.category?.toLowerCase().includes(searchText);

      const matchesType =
        typeFilter === "All Types" || item.type === typeFilter;

      const matchesCategory =
        categoryFilter === "All Categories" || item.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All Status" || item.status === statusFilter;

      return matchesSearch && matchesType && matchesCategory && matchesStatus;
    });
  }, [resources, search, typeFilter, categoryFilter, statusFilter]);

  /* =========================
     RECENT RESOURCES
  ========================= */

  const recentResources = useMemo(() => {
    return [...resources]
      .sort((a, b) => {
        return (
          new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
        );
      })
      .slice(0, 5);
  }, [resources]);

  /* =========================
     FORM HANDLERS
  ========================= */

  const openAddModal = () => {
    setEditingResource(null);

    setFormData({
      title: "",
      description: "",
      type: "PDF",
      category: "Mathematics",
      size: "",
      url: "",
      status: "Draft",
    });

    setShowModal(true);
  };

  const openEditModal = (resource) => {
    setEditingResource(resource);

    setFormData({
      title: resource.title || "",
      description: resource.description || "",
      type: resource.type || "PDF",
      category: resource.category || "Mathematics",
      size: resource.size || "",
      url: resource.url || "",
      status: resource.status || "Draft",
    });

    setShowModal(true);
    setMenuResource(null);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveResource = (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      alert("Please enter the resource title.");
      return;
    }

    const currentDate = new Date().toISOString().slice(0, 10);

    let updatedResources;

    if (editingResource) {
      updatedResources = resources.map((item) =>
        item.id === editingResource.id
          ? {
              ...item,
              ...formData,
              title: formData.title.trim(),
              description: formData.description.trim(),
              updatedAt: currentDate,
            }
          : item,
      );
    } else {
      const newResource = {
        id: createId(),
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        uploadedBy: "Administrator",
        date: currentDate,
        downloads: 0,
        views: 0,
        createdAt: new Date().toISOString(),
      };

      updatedResources = [newResource, ...resources];
    }

    setResources(updatedResources);
    saveResources(updatedResources);
    setShowModal(false);
    setEditingResource(null);
  };

  /* =========================
     DELETE RESOURCE
  ========================= */

  const handleDeleteResource = (resource) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${resource.title}"?`,
    );

    if (!confirmed) return;

    const updatedResources = resources.filter(
      (item) => item.id !== resource.id,
    );

    setResources(updatedResources);
    saveResources(updatedResources);
    setMenuResource(null);

    if (viewResource?.id === resource.id) {
      setViewResource(null);
    }
  };

  /* =========================
     VIEW RESOURCE
  ========================= */

  const handleViewResource = (resource) => {
    const updatedResources = resources.map((item) =>
      item.id === resource.id
        ? {
            ...item,
            views: Number(item.views || 0) + 1,
          }
        : item,
    );

    setResources(updatedResources);
    saveResources(updatedResources);

    const updatedResource = updatedResources.find(
      (item) => item.id === resource.id,
    );

    setViewResource(updatedResource);
    setMenuResource(null);
  };

  /* =========================
     DOWNLOAD RESOURCE
  ========================= */

  const handleDownload = (resource) => {
    if (!resource.url) {
      alert(
        "This resource does not have a download URL yet. Edit the resource and add its URL.",
      );
      return;
    }

    const updatedResources = resources.map((item) =>
      item.id === resource.id
        ? {
            ...item,
            downloads: Number(item.downloads || 0) + 1,
          }
        : item,
    );

    setResources(updatedResources);
    saveResources(updatedResources);

    const link = document.createElement("a");
    link.href = resource.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.download = "";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* =========================
   RESOURCE CATEGORIES
========================= */

  const categorySummary = useMemo(() => {
    const colors = [
      "bg-[#5f839b]",
      "bg-[#2d526f]",
      "bg-[#A68868]",
      "bg-[#7bbfae]",
      "bg-[#8ca9c1]",
    ];

    const icons = [
      FaFilePdf,
      FaVideo,
      FaHeadphones,
      FaFilePowerpoint,
      FaFileAlt,
    ];

    return categories.map((category, index) => {
      const count = resources.filter(
        (item) => item.category === category,
      ).length;

      return {
        name: category,
        count,
        color: colors[index % colors.length],
        icon: icons[index % icons.length],
      };
    });
  }, [categories, resources]);

  /* =========================
     CARD DATA
  ========================= */

  const statistics = [
    {
      title: "Total Resources",
      value: formatNumber(totalResources),
      change: "All learning resources",
      icon: FaFolder,
      iconBg: "bg-[#e5f0f7]",
      iconColor: "text-[#5f839b]",
      trend: "+12%",
      trendColor: "text-emerald-600",
    },
    {
      title: "Published",
      value: formatNumber(publishedResources),
      change: "Available resources",
      icon: FaCheckCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
      trend: "+14%",
      trendColor: "text-emerald-600",
    },
    {
      title: "Draft",
      value: formatNumber(draftResources),
      change: "Not yet published",
      icon: FaFileAlt,
      iconBg: "bg-orange-50",
      iconColor: "text-[#A68868]",
      trend: "+0%",
      trendColor: "text-[#A68868]",
    },
    {
      title: "Downloads",
      value: formatDownloads(totalDownloads),
      change: "Total resource downloads",
      icon: FaDownload,
      iconBg: "bg-[#e5f0f7]",
      iconColor: "text-[#2d526f]",
      trend: "+23%",
      trendColor: "text-emerald-600",
    },
  ];

  /* =========================
     RENDER
  ========================= */

  return (
    <AdminLayout>
      <div className="min-h-screen  px-4 py-5 sm:px-6 lg:px-7">
        {/* PAGE HEADING */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-white shadow-lg shadow-[#5f839b]/20">
              <FaBookOpen className="text-4xl" />
            </div>

            <div>
              <p className="mb-1 text-sm font-semibold text-[#5f839b]">
                Content Management
              </p>

              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                Learning Resources
              </h1>

              <p className="mt-1 text-sm text-[#5f839b] sm:text-base">
                Manage and organize educational resources
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5f839b] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#2d526f]/15 transition hover:bg-[#2d526f]"
          >
            <FaPlus />
            Add Resource
          </button>
        </div>

        {/* STATISTICS */}

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-[0_3px_12px_rgba(38,63,82,0.04)]"
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${stat.iconBg}`}
                >
                  <Icon className={`text-2xl ${stat.iconColor}`} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#5f839b]">
                    {stat.title}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-[#263F52]">
                    {stat.value}
                  </h2>

                  <p
                    className={`mt-1 text-xs font-semibold ${stat.trendColor}`}
                  >
                    {stat.trend}{" "}
                    <span className="font-normal text-[#91a6b5]">
                      {stat.change}
                    </span>
                  </p>
                </div>

                <div className="hidden h-12 w-20 items-end gap-1 sm:flex">
                  {[15, 22, 18, 30, 24, 38, 32, 45].map((height, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t-md bg-[#c4d8e7]"
                      style={{ height: `${height}px` }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* SEARCH AND FILTERS */}

        <section className="mb-5 rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-[0_3px_12px_rgba(38,63,82,0.04)]">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#5f839b]" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search resources..."
                className="h-11 w-full rounded-xl border border-[#dce7ef] bg-white pl-11 pr-4 text-sm text-[#263F52] outline-none transition placeholder:text-[#91a6b5] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
            >
              <option>All Types</option>
              <option>PDF</option>
              <option>Video</option>
              <option>Audio</option>
              <option>PPT</option>
              <option>Other</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
            >
              <option>All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-11 rounded-xl border border-[#dce7ef] bg-white px-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
            >
              <option>All Status</option>
              <option>Published</option>
              <option>Draft</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTypeFilter("All Types");
                setCategoryFilter("All Categories");
                setStatusFilter("All Status");
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#dce7ef] bg-[#f5f9fc] px-5 text-sm font-semibold text-[#2d526f] transition hover:bg-[#e8f1f7]"
            >
              <FaFilter />
              Clear
            </button>
          </div>
        </section>

        {/* RESOURCE LIBRARY + CATEGORY PANEL */}

        <div className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)]">
          {/* RESOURCE LIBRARY */}

          <section className="min-w-0 rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-[0_3px_12px_rgba(38,63,82,0.04)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FaFolder className="text-xl text-[#5f839b]" />

                <h2 className="text-base font-bold text-[#263F52]">
                  Resources Library
                </h2>
              </div>

              <span className="text-xs font-semibold text-[#5f839b]">
                {filteredResources.length} Resources
              </span>
            </div>

            {filteredResources.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {filteredResources.map((resource) => {
                  const TypeIcon = getTypeIcon(resource.type);

                  return (
                    <article
                      key={resource.id}
                      className="group relative z-0 min-w-0 rounded-2xl border border-[#e4edf3] bg-white transition duration-200 hover:z-20 hover:-translate-y-1 hover:border-[#c4d8e7] hover:shadow-lg"
                    >
                      {/* RESOURCE IMAGE AREA */}

                      <div className="relative flex h-28 items-center justify-center overflow-hidden bg-gradient-to-br from-[#e8f2f8] to-[#c4d8e7]">
                        <div className="absolute -right-5 -top-8 h-28 w-28 rounded-full bg-white/30" />

                        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 shadow-sm">
                          <TypeIcon className="text-3xl text-[#2d526f]" />
                        </div>

                        <span
                          className={`absolute bottom-2 left-2 rounded-md px-2 py-1 text-[10px] font-bold ${getTypeColor(resource.type)}`}
                        >
                          {resource.type}
                        </span>

                        <span
                          className={`absolute right-2 top-2 rounded-full px-2 py-1 text-[10px] font-semibold ${
                            resource.status === "Published"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-orange-100 text-[#A68868]"
                          }`}
                        >
                          {resource.status}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleViewResource(resource)}
                          className="absolute inset-0 flex items-center justify-center bg-[#263F52]/40 opacity-0 transition group-hover:opacity-100"
                          aria-label={`Preview ${resource.title}`}
                        >
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#2d526f]">
                            <FaEye />
                          </span>
                        </button>
                      </div>

                      {/* RESOURCE DETAILS */}

                      <div className="p-3">
                        <span className="inline-block max-w-full truncate rounded-full bg-[#eaf2f7] px-2.5 py-1 text-[10px] font-semibold text-[#2d526f]">
                          {resource.category}
                        </span>

                        <h3 className="mt-2 min-h-[40px] text-sm font-bold leading-5 text-[#263F52]">
                          {resource.title}
                        </h3>

                        <p className="mt-1 line-clamp-2 min-h-[32px] text-xs leading-4 text-[#7893a6]">
                          {resource.description || "No description provided."}
                        </p>

                        <div className="mt-3 flex items-center justify-between border-t border-[#edf2f6] pt-3 text-[10px] text-[#7893a6]">
                          <span className="flex items-center gap-1">
                            <FaFileAlt />
                            {resource.size || "Size unknown"}
                          </span>

                          <span className="flex items-center gap-1">
                            <FaEye />
                            {formatDownloads(resource.views)} views
                          </span>
                        </div>

                        {/* ACTIONS */}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleDownload(resource)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2d526f] transition hover:text-[#5f839b]"
                          >
                            <FaDownload />
                            Download
                          </button>

                          <button
                            type="button"
                            onClick={() => handleViewResource(resource)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5f839b] transition hover:text-[#2d526f]"
                          >
                            <FaEye />
                            Preview
                          </button>

                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setMenuResource(
                                  menuResource === resource.id
                                    ? null
                                    : resource.id,
                                )
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#7893a6] transition hover:bg-[#edf4f8]"
                              aria-label="Resource actions"
                            >
                              <FaEllipsisV />
                            </button>

                            {menuResource === resource.id && (
                              <div className="absolute right-0 top-8 z-30 w-36 overflow-hidden rounded-xl border border-[#e3edf4] bg-white py-1 shadow-xl">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(resource)}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-[#2d526f] hover:bg-[#f0f6fa]"
                                >
                                  <FaEdit />
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteResource(resource)}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                                >
                                  <FaTrash />
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-[280px] flex-col items-center justify-center text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#edf5fa] text-[#5f839b]">
                  <FaFolder className="text-3xl" />
                </div>

                <h3 className="font-bold text-[#263F52]">No resources found</h3>

                <p className="mt-1 text-sm text-[#7893a6]">
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={openAddModal}
                  className="mt-4 rounded-xl bg-[#2d526f] px-4 py-2 text-xs font-bold text-white hover:bg-[#5f839b]"
                >
                  Add First Resource
                </button>
              </div>
            )}
          </section>

          {/* RESOURCE CATEGORIES */}

          <aside className="min-w-0 rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-[0_3px_12px_rgba(38,63,82,0.04)]">
            <div className="mb-5 flex items-center gap-3">
              <FaChartBar className="text-xl text-[#5f839b]" />

              <h2 className="text-base font-bold text-[#263F52]">
                Resource Categories
              </h2>
            </div>

            <div className="space-y-2">
              {(showAllCategories
                ? categorySummary
                : categorySummary.slice(0, 8)
              ).map((category) => {
                const Icon = category.icon;

                return (
                  <button
                    key={category.name}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(category.name);
                      setStatusFilter("All Status");
                      setTypeFilter("All Types");
                    }}
                    className={`flex w-full items-center justify-between rounded-xl p-3 text-left transition ${
                      categoryFilter === category.name
                        ? "bg-[#e8f1f7]"
                        : "bg-[#f7fafc] hover:bg-[#edf4f8]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${category.color}`}
                      >
                        <Icon />
                      </span>

                      <span className="truncate text-xs font-semibold text-[#263F52]">
                        {category.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#5f839b]">
                        {category.count}
                      </span>

                      <FaArrowRight className="text-[10px] text-[#91a6b5]" />
                    </div>
                  </button>
                );
              })}

              {categorySummary.length === 0 && (
                <p className="py-8 text-center text-xs text-[#7893a6]">
                  No categories available.
                </p>
              )}
            </div>

            {categorySummary.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="mt-4 w-full rounded-xl border border-[#dce7ef] py-2.5 text-xs font-bold text-[#2d526f] transition hover:bg-[#edf4f8]"
              >
                {showAllCategories ? "Show Less" : "View All Categories"}
              </button>
            )}
          </aside>
        </div>

        {/* RECENT RESOURCES + ORGANIZE CARD */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)]">
          {/* RECENT RESOURCES */}

          <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e3edf4] bg-white p-4 shadow-[0_3px_12px_rgba(38,63,82,0.04)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FaClock className="text-xl text-[#5f839b]" />

                <h2 className="text-base font-bold text-[#263F52]">
                  Recent Resources
                </h2>
              </div>

              <span className="text-xs font-semibold text-[#5f839b]">
                Latest uploads
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="bg-[#edf4f8] text-xs font-bold text-[#263F52]">
                    <th className="rounded-l-lg px-3 py-3">Title</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Uploaded By</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="rounded-r-lg px-3 py-3 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentResources.map((resource) => {
                    const Icon = getTypeIcon(resource.type);

                    return (
                      <tr
                        key={resource.id}
                        className="border-b border-[#edf2f6] text-xs transition hover:bg-[#f7fafc]"
                      >
                        <td className="max-w-[180px] truncate px-3 py-3 font-semibold text-[#263F52]">
                          {resource.title}
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold ${getTypeColor(resource.type)}`}
                          >
                            <Icon />
                            {resource.type}
                          </span>
                        </td>

                        <td className="px-3 py-3 text-[#5f839b]">
                          {resource.category}
                        </td>

                        <td className="px-3 py-3 text-[#5f839b]">
                          {resource.uploadedBy || "Administrator"}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-[#5f839b]">
                          {formatDate(resource.date)}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditModal(resource)}
                              className="text-[#5f839b] transition hover:text-[#2d526f]"
                              title="Edit"
                            >
                              <FaEdit />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteResource(resource)}
                              className="text-rose-500 transition hover:text-rose-700"
                              title="Delete"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {recentResources.length === 0 && (
                <p className="py-8 text-center text-sm text-[#7893a6]">
                  No recent resources.
                </p>
              )}
            </div>
          </section>

          {/* ORGANIZE RESOURCES CARD */}

          <aside className="relative flex min-h-[230px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#dce9f1] bg-gradient-to-br from-[#e9f3f9] via-[#f5f9fc] to-[#dceaf3] p-5 text-center shadow-[0_3px_12px_rgba(38,63,82,0.04)]">
            <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-[#c4d8e7]/50" />

            <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-[#5f839b]/10" />

            <div className="relative z-10 mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#2d526f] shadow-md">
              <FaFolder className="text-4xl" />
            </div>

            <h3 className="relative z-10 text-base font-bold text-[#263F52]">
              Organize Your Resources
            </h3>

            <p className="relative z-10 mt-2 max-w-[240px] text-xs leading-5 text-[#5f839b]">
              Keep all learning materials in one place for easy access and
              better learning.
            </p>

            <button
              type="button"
              onClick={openAddModal}
              className="relative z-10 mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2d526f] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#5f839b]"
            >
              Add New Resource
              <FaArrowRight />
            </button>
          </aside>
        </div>

        {/* =========================
            ADD / EDIT RESOURCE MODAL
        ========================= */}

        {showModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setShowModal(false);
              }
            }}
          >
            <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between bg-[#2d526f] px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                    {editingResource ? <FaEdit /> : <FaPlus />}
                  </span>

                  <div>
                    <h2 className="font-bold">
                      {editingResource ? "Edit Resource" : "Add New Resource"}
                    </h2>

                    <p className="mt-1 text-xs text-white/75">
                      Manage your educational resource details
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-white/15"
                  aria-label="Close modal"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSaveResource} className="space-y-4 p-5">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Resource Title *
                  </label>

                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter resource title"
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Write a short description..."
                    className="w-full resize-none rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Resource Type
                    </label>

                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    >
                      <option>PDF</option>
                      <option>Video</option>
                      <option>Audio</option>
                      <option>PPT</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Category
                    </label>

                    <input
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      list="resource-categories"
                      placeholder="Enter category"
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />

                    <datalist id="resource-categories">
                      {[
                        "Mathematics",
                        "Programming",
                        "Languages",
                        "Science",
                        "Information Tech",
                      ].map((category) => (
                        <option key={category} value={category} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      File Size
                    </label>

                    <input
                      name="size"
                      value={formData.size}
                      onChange={handleInputChange}
                      placeholder="Example: 12.5 MB"
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                      Status
                    </label>

                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-[#dce7ef] px-3 py-3 text-sm outline-none focus:border-[#5f839b]"
                    >
                      <option>Draft</option>
                      <option>Published</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#263F52]">
                    Resource URL
                  </label>

                  <input
                    name="url"
                    type="url"
                    value={formData.url}
                    onChange={handleInputChange}
                    placeholder="https://example.com/resource.pdf"
                    className="w-full rounded-xl border border-[#dce7ef] px-4 py-3 text-sm outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]"
                  />

                  <p className="mt-1.5 text-[11px] text-[#91a6b5]">
                    Enter a direct URL for downloading or opening the resource.
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf2f6] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="rounded-xl border border-[#dce7ef] px-5 py-2.5 text-sm font-semibold text-[#5f839b] transition hover:bg-[#f5f9fc]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2d526f] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5f839b]"
                  >
                    <FaCheckCircle />
                    {editingResource ? "Save Changes" : "Add Resource"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =========================
            RESOURCE PREVIEW MODAL
        ========================= */}

        {viewResource && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#263F52]/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setViewResource(null);
              }
            }}
          >
            <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between bg-[#2d526f] px-5 py-4 text-white">
                <div className="flex items-center gap-2">
                  <FaBookOpen className="text-xl" />

                  <h2 className="font-bold">Resource Preview</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setViewResource(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15"
                  aria-label="Close preview"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="p-6">
                <div className="mb-5 flex h-32 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e8f2f8] to-[#c4d8e7]">
                  {React.createElement(getTypeIcon(viewResource.type), {
                    className: "text-6xl text-[#2d526f]",
                  })}
                </div>

                <div className="mb-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${getTypeColor(viewResource.type)}`}
                  >
                    {viewResource.type}
                  </span>

                  <span className="rounded-full bg-[#eaf2f7] px-3 py-1 text-xs font-bold text-[#2d526f]">
                    {viewResource.category}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      viewResource.status === "Published"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-orange-50 text-[#A68868]"
                    }`}
                  >
                    {viewResource.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#263F52]">
                  {viewResource.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#5f839b]">
                  {viewResource.description || "No description provided."}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">File Size</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {viewResource.size || "Unknown"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Uploaded</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {formatDate(viewResource.date)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Downloads</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {formatNumber(viewResource.downloads)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f3f7fa] p-3">
                    <p className="text-xs text-[#7893a6]">Views</p>
                    <p className="mt-1 text-sm font-bold text-[#263F52]">
                      {formatNumber(viewResource.views)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setViewResource(null);
                      openEditModal(viewResource);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#dce7ef] px-4 py-2.5 text-sm font-semibold text-[#2d526f] hover:bg-[#f3f7fa]"
                  >
                    <FaEdit />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownload(viewResource)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2d526f] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#5f839b]"
                  >
                    <FaDownload />
                    Download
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

export default LearningResources;
