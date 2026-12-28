import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import {
  DEFAULT_MENUS,
  DEFAULT_PAGES,
  DEFAULT_SITE_SETTINGS,
  MENUS_KEY,
  PAGES_KEY,
  PAGES_TRASH_KEY,
  SITE_SETTINGS_KEY,
  readWebsiteData,
  writeWebsiteData,
} from "../../components/admin/website/websiteStorage";
import {
  FileText,
  List,
  Eye,
  Edit3,
  Plus,
  Search,
  BarChart2,
  ChevronRight,
  ChevronDown,
  Zap,
  Settings,
  ExternalLink,
  MoreVertical,
  X,
  Trash2,
  RefreshCw,
  FolderOpen,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";

const MenusPages = () => {
  const navigate = useNavigate();

  const [pages, setPages] = useState(() =>
    readWebsiteData(PAGES_KEY, DEFAULT_PAGES),
  );
  const [menus, setMenus] = useState(() =>
    readWebsiteData(MENUS_KEY, DEFAULT_MENUS),
  );
  const [settings, setSettings] = useState(() =>
    readWebsiteData(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS),
  );
  const [trash, setTrash] = useState(() =>
    readWebsiteData(PAGES_TRASH_KEY, []),
  );

  const [range, setRange] = useState("6m");
  const [expandedMenus, setExpandedMenus] = useState({ "Main Menu": true });
  const [showAllMenus, setShowAllMenus] = useState(false);
  const [showAllPages, setShowAllPages] = useState(false);
  const [pageSearch, setPageSearch] = useState("");
  const [rowMenuId, setRowMenuId] = useState(null);

  const [viewPageModal, setViewPageModal] = useState(null);
  const [openPageModal, setOpenPageModal] = useState(false);
  const [editPageId, setEditPageId] = useState(null);
  const [pageForm, setPageForm] = useState({
    title: "",
    url: "",
    menu: "Main Menu",
    status: "Published",
    content: "",
  });

  const [openMenuModal, setOpenMenuModal] = useState(false);
  const [newMenuName, setNewMenuName] = useState("");
  const [newMenuLocation, setNewMenuLocation] = useState("Header");

  const [openSettingsModal, setOpenSettingsModal] = useState(false);
  const [openTrashModal, setOpenTrashModal] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);

  useEffect(() => {
    writeWebsiteData(PAGES_KEY, pages);
  }, [pages]);

  useEffect(() => {
    writeWebsiteData(MENUS_KEY, menus);
  }, [menus]);

  useEffect(() => {
    writeWebsiteData(SITE_SETTINGS_KEY, settings);
  }, [settings]);

  useEffect(() => {
    writeWebsiteData(PAGES_TRASH_KEY, trash);
  }, [trash]);

  const publishedCount = pages.filter((p) => p.status === "Published").length;
  const draftCount = pages.filter((p) => p.status === "Draft").length;

  const currentTotal = pages.length;
  const chartPoints =
    range === "6m"
      ? [
          { label: "Jan", value: Math.max(2, currentTotal - 5) },
          { label: "Feb", value: Math.max(3, currentTotal - 4) },
          { label: "Mar", value: Math.max(4, currentTotal - 2) },
          { label: "Apr", value: Math.max(4, currentTotal - 2) },
          { label: "May", value: Math.max(5, currentTotal - 1) },
          { label: "Jun", value: currentTotal },
        ]
      : [
          { label: "Jul", value: Math.max(1, currentTotal - 7) },
          { label: "Sep", value: Math.max(2, currentTotal - 6) },
          { label: "Nov", value: Math.max(3, currentTotal - 4) },
          { label: "Jan", value: Math.max(4, currentTotal - 3) },
          { label: "Mar", value: Math.max(5, currentTotal - 1) },
          { label: "Jun", value: currentTotal },
        ];

  const filteredPages = pages.filter(
    (p) =>
      p.title.toLowerCase().includes(pageSearch.toLowerCase()) ||
      p.url.toLowerCase().includes(pageSearch.toLowerCase()),
  );
  const visiblePages = showAllPages ? filteredPages : filteredPages.slice(0, 5);
  const visibleMenus = showAllMenus ? menus : menus.slice(0, 2);

  const openCreatePage = () => {
    setEditPageId(null);
    setPageForm({
      title: "",
      url: "",
      menu: menus[0]?.name || "Main Menu",
      status: "Published",
      content: "",
    });
    setOpenPageModal(true);
  };

  const openEditPage = (item) => {
    setEditPageId(item.id);
    setPageForm({
      title: item.title,
      url: item.url,
      menu: item.menu,
      status: item.status,
      content: item.content || "",
    });
    setRowMenuId(null);
    setOpenPageModal(true);
  };

  const handleSavePage = (e) => {
    e.preventDefault();
    if (!pageForm.title.trim() || !pageForm.url.trim()) return;

    const formattedUrl =
      pageForm.url.startsWith("/") || pageForm.url.startsWith("#")
        ? pageForm.url.trim()
        : `/${pageForm.url.trim()}`;

    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    if (editPageId) {
      setPages(
        pages.map((p) =>
          p.id === editPageId
            ? {
                ...p,
                title: pageForm.title.trim(),
                url: formattedUrl,
                menu: pageForm.menu,
                status: pageForm.status,
                content: pageForm.content,
                lastUpdated: today,
              }
            : p,
        ),
      );
    } else {
      setPages([
        {
          id: Date.now(),
          title: pageForm.title.trim(),
          url: formattedUrl,
          menu: pageForm.menu,
          status: pageForm.status,
          content:
            pageForm.content.trim() ||
            `Content for ${pageForm.title.trim()} page.`,
          lastUpdated: today,
        },
        ...pages,
      ]);
    }

    setOpenPageModal(false);
    setEditPageId(null);
  };

  const togglePageStatus = (id) => {
    setPages(
      pages.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "Published" ? "Draft" : "Published" }
          : p,
      ),
    );
    setRowMenuId(null);
  };

  const askDeletePage = (pageItem) => {
    setRowMenuId(null);
    setConfirmDeleteItem({ itemType: "page", data: pageItem });
  };

  const askDeleteMenu = (menuItem) => {
    setConfirmDeleteItem({ itemType: "menu", data: menuItem });
  };

  const confirmMoveToTrash = () => {
    if (!confirmDeleteItem) return;
    const { itemType, data } = confirmDeleteItem;
    const deletedAt = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    setTrash([{ trashId: Date.now(), itemType, data, deletedAt }, ...trash]);

    if (itemType === "page") {
      setPages(pages.filter((p) => p.id !== data.id));
    } else {
      setMenus(menus.filter((m) => m.id !== data.id));
    }

    setConfirmDeleteItem(null);
  };

  const restoreFromTrash = (entry) => {
    if (entry.itemType === "page") {
      setPages([entry.data, ...pages]);
    } else {
      setMenus([...menus, entry.data]);
    }
    setTrash(trash.filter((t) => t.trashId !== entry.trashId));
  };

  const deleteForever = (trashId) => {
    setTrash(trash.filter((t) => t.trashId !== trashId));
  };

  const handleAddMenu = (e) => {
    e.preventDefault();
    if (!newMenuName.trim()) return;
    setMenus([
      ...menus,
      {
        id: Date.now(),
        name: newMenuName.trim(),
        location: newMenuLocation,
        status: "Active",
      },
    ]);
    setNewMenuName("");
  };

  const toggleMenuStatus = (id) => {
    setMenus(
      menus.map((m) =>
        m.id === id
          ? { ...m, status: m.status === "Active" ? "Inactive" : "Active" }
          : m,
      ),
    );
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    writeWebsiteData(SITE_SETTINGS_KEY, settings);
    setOpenSettingsModal(false);
  };

  const maxChartVal = Math.max(...chartPoints.map((p) => p.value), 15);
  const step = Math.ceil(maxChartVal / 5);
  const yTicks = [0, step, step * 2, step * 3, step * 4, step * 5];
  const topAxisVal = step * 5;

  const svgCoords = chartPoints.map((pt, i) => {
    const x = 35 + i * 95;
    const y = 135 - (pt.value / topAxisVal) * 105;
    return { ...pt, x, y };
  });
  const polylinePoints = svgCoords.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = `35,135 ${polylinePoints} ${
    svgCoords[svgCoords.length - 1].x
  },135`;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#71808B]">
                Website Management
              </p>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Menus & Pages
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Manage your website menus and pages
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreatePage}
            className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm hover:bg-[#345A70]"
          >
            <Plus className="h-4 w-4" />
            Add New Page
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Pages"
            value={pages.length}
            change="↑ +7%"
            icon={FileText}
            variant={0}
          />
          <AcademicStatCard
            title="Total Menus"
            value={menus.length}
            change="↑ 0%"
            icon={List}
            variant={1}
          />
          <AcademicStatCard
            title="Published Pages"
            value={publishedCount}
            change="↑ +6%"
            icon={Eye}
            iconBg="bg-[#E3F1E8]"
            iconColor="text-[#3D7A58]"
            trendColor="#5C9479"
            variant={2}
          />
          <AcademicStatCard
            title="Draft Pages"
            value={draftCount}
            change="↓ -20%"
            icon={Edit3}
            iconBg="bg-[#F3E6E6]"
            iconColor="text-[#A65A5A]"
            trendColor="#A65A5A"
            variant={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <BarChart2 className="h-4 w-4 text-[#345A70]" />
                Pages Overview
              </h2>

              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1 text-[11px] font-medium text-[#486382] outline-none"
              >
                <option value="6m">Last 6 Months</option>
                <option value="12m">Last 12 Months</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 540 165" className="h-44 w-full">
                <defs>
                  <linearGradient
                    id="pagesChartFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#729DB2" stopOpacity="0.28" />
                    <stop
                      offset="100%"
                      stopColor="#729DB2"
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                </defs>

                {yTicks.map((tick) => {
                  const y = 135 - (tick / topAxisVal) * 105;
                  return (
                    <g key={tick}>
                      <line
                        x1="30"
                        y1={y}
                        x2="515"
                        y2={y}
                        stroke="#F0F3F4"
                        strokeWidth="1"
                      />
                      <text
                        x="18"
                        y={y + 3}
                        textAnchor="end"
                        className="fill-[#899198] text-[9px]"
                      >
                        {tick}
                      </text>
                    </g>
                  );
                })}

                <polygon points={areaPoints} fill="url(#pagesChartFill)" />
                <polyline
                  fill="none"
                  stroke="#486382"
                  strokeWidth="2.2"
                  points={polylinePoints}
                />

                {svgCoords.map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.8"
                      fill="#FFFFFF"
                      stroke="#486382"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y="153"
                      textAnchor="middle"
                      className="fill-[#71808B] text-[10px]"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <List className="h-4 w-4 text-[#345A70]" />
                Menu Structure
              </h2>
              <button
                type="button"
                onClick={() => setShowAllMenus((prev) => !prev)}
                className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
              >
                {showAllMenus ? "Show Less" : "View All Menus →"}
              </button>
            </div>

            <div className="space-y-2 text-[12px]">
              {visibleMenus.map((menu) => {
                const isOpen = !!expandedMenus[menu.name];
                const childPages = pages.filter((p) => p.menu === menu.name);

                return (
                  <div
                    key={menu.id}
                    className="rounded-xl border border-[#F0F3F4] bg-[#FAFBFA] p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMenus((prev) => ({
                            ...prev,
                            [menu.name]: !prev[menu.name],
                          }))
                        }
                        className="flex items-center gap-1.5 font-semibold text-[#071739]"
                      >
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 text-[#345A70]" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-[#345A70]" />
                        )}
                        <FolderOpen className="h-3.5 w-3.5 text-[#486382]" />
                        {menu.name}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleMenuStatus(menu.id)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          menu.status === "Active"
                            ? "bg-[#E3F1E8] text-[#3D7A58]"
                            : "bg-[#EAEFF2] text-[#5B7083]"
                        }`}
                      >
                        {menu.status}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="mt-2 space-y-1.5 border-l border-[#DCE8EC] pl-4">
                        {childPages.length === 0 ? (
                          <p className="text-[11px] text-[#899198]">
                            No pages assigned
                          </p>
                        ) : (
                          childPages.map((cp) => (
                            <div
                              key={cp.id}
                              className="flex items-center justify-between text-[11px]"
                            >
                              <span className="flex items-center gap-1.5 text-[#486382]">
                                <FileText className="h-3 w-3 text-[#71808B]" />
                                {cp.title}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                                  cp.status === "Published"
                                    ? "bg-[#E3F1E8] text-[#3D7A58]"
                                    : "bg-[#F5EBE0] text-[#A68868]"
                                }`}
                              >
                                {cp.status === "Published" ? "Active" : "Draft"}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <FileText className="h-4 w-4 text-[#345A70]" />
                Recent Pages
              </h2>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#899198]" />
                  <input
                    type="text"
                    placeholder="Search pages..."
                    value={pageSearch}
                    onChange={(e) => setPageSearch(e.target.value)}
                    className="w-36 rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] py-1 pl-8 pr-2 text-[11px] outline-none sm:w-44"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllPages((prev) => !prev)}
                  className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
                >
                  {showAllPages ? "Show Recent" : "View All Pages →"}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">Title</th>
                    <th className="px-3 py-2.5">URL</th>
                    <th className="px-3 py-2.5">Menu</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5">Last Updated</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {visiblePages.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAFBFA]">
                      <td className="px-3 py-2.5 font-semibold text-[#071739]">
                        <span className="flex items-center gap-2">
                          <FileText className="h-3.5 w-3.5 text-[#345A70]" />
                          {item.title}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[#486382]">{item.url}</td>
                      <td className="px-3 py-2.5 text-[#486382]">
                        {item.menu}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            item.status === "Published"
                              ? "bg-[#E3F1E8] text-[#3D7A58]"
                              : "bg-[#F5EBE0] text-[#A68868]"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-[#71808B]">
                        {item.lastUpdated}
                      </td>
                      <td className="relative px-3 py-2.5">
                        <div className="flex justify-end gap-2 text-[#71808B]">
                          <button
                            type="button"
                            title="Preview Page"
                            onClick={() => setViewPageModal(item)}
                            className="hover:text-[#345A70]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Edit Page"
                            onClick={() => openEditPage(item)}
                            className="hover:text-[#345A70]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="More"
                            onClick={() =>
                              setRowMenuId(
                                rowMenuId === item.id ? null : item.id,
                              )
                            }
                            className="hover:text-[#345A70]"
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {rowMenuId === item.id && (
                          <div className="absolute right-2 top-8 z-30 w-40 rounded-xl border border-[#E9E9E5] bg-white p-1.5 text-left text-[11px] shadow-lg">
                            <button
                              type="button"
                              onClick={() => togglePageStatus(item.id)}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#071739] hover:bg-[#F5F8FA]"
                            >
                              <RefreshCw className="h-3 w-3 text-[#345A70]" />
                              {item.status === "Published"
                                ? "Move to Draft"
                                : "Publish Page"}
                            </button>
                            <button
                              type="button"
                              onClick={() => askDeletePage(item)}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[#A65A5A] hover:bg-[#F3E6E6]/60"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete Page
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2.5 rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-[15px] font-bold text-[#071739]">
              <Zap className="h-4 w-4 text-[#345A70]" />
              Quick Actions
            </h2>

            <button
              type="button"
              onClick={openCreatePage}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[12px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
            >
              <Plus className="h-4 w-4" />
              Add New Page
            </button>

            <button
              type="button"
              onClick={() => setOpenMenuModal(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[12px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
            >
              <List className="h-4 w-4" />
              Manage Menus
            </button>

            <button
              type="button"
              onClick={() => setOpenSettingsModal(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[12px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
            >
              <Settings className="h-4 w-4" />
              Edit Website Settings
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Site
              </button>

              <button
                type="button"
                onClick={() => setOpenTrashModal(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#F3E6E6] bg-[#F3E6E6]/40 py-2 text-[11px] font-semibold text-[#A65A5A] hover:bg-[#F3E6E6]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Trash ({trash.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/45 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3E6E6] text-[#A65A5A]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#071739]">
                  Confirm Deletion
                </h3>
                <p className="text-[11px] text-[#71808B]">
                  Are you sure you want to delete this{" "}
                  {confirmDeleteItem.itemType}?
                </p>
              </div>
            </div>

            <p className="rounded-xl bg-[#FAFBFA] p-3 text-[12px] text-[#486382]">
              <strong className="text-[#071739]">
                {confirmDeleteItem.itemType === "page"
                  ? confirmDeleteItem.data.title
                  : confirmDeleteItem.data.name}
              </strong>{" "}
              will be moved to Trash and removed from the live website until
              restored.
            </p>

            <div className="mt-4 flex justify-end gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="rounded-xl border border-[#E9E9E5] px-4 py-2 font-semibold text-[#486382]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmMoveToTrash}
                className="rounded-xl bg-[#A65A5A] px-4 py-2 font-semibold text-white hover:opacity-90"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {openTrashModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#071739]">
                <Trash2 className="h-4 w-4 text-[#A65A5A]" />
                Deleted Pages & Menus ({trash.length})
              </h3>
              <button type="button" onClick={() => setOpenTrashModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            {trash.length === 0 ? (
              <p className="py-8 text-center text-[12px] text-[#71808B]">
                Trash is empty. Deleted pages and menus will appear here.
              </p>
            ) : (
              <div className="max-h-80 space-y-2 overflow-y-auto text-[12px]">
                {trash.map((entry) => (
                  <div
                    key={entry.trashId}
                    className="flex items-center justify-between rounded-xl border border-[#F0F3F4] px-3 py-2.5"
                  >
                    <div>
                      <p className="font-semibold text-[#071739]">
                        {entry.itemType === "page"
                          ? entry.data.title
                          : entry.data.name}
                      </p>
                      <p className="text-[10px] text-[#71808B]">
                        {entry.itemType === "page"
                          ? `Page (${entry.data.url})`
                          : `Menu (${entry.data.location})`}{" "}
                        • Deleted on {entry.deletedAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => restoreFromTrash(entry)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E3F1E8] px-2.5 py-1 text-[11px] font-semibold text-[#3D7A58] hover:bg-[#3D7A58] hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteForever(entry.trashId)}
                        className="rounded-lg bg-[#F3E6E6] px-2.5 py-1 text-[11px] font-semibold text-[#A65A5A] hover:bg-[#A65A5A] hover:text-white"
                      >
                        Delete Forever
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {openPageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                {editPageId ? "Update Page" : "Add New Page"}
              </h3>
              <button type="button" onClick={() => setOpenPageModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={handleSavePage} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">Page Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Admissions"
                  value={pageForm.title}
                  onChange={(e) =>
                    setPageForm({ ...pageForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  URL Path (or #section)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. /admissions or #about"
                  value={pageForm.url}
                  onChange={(e) =>
                    setPageForm({ ...pageForm, url: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Menu</label>
                  <select
                    value={pageForm.menu}
                    onChange={(e) =>
                      setPageForm({ ...pageForm, menu: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    {menus.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={pageForm.status}
                    onChange={(e) =>
                      setPageForm({ ...pageForm, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Page Content</label>
                <textarea
                  rows={3}
                  placeholder="Page summary or content..."
                  value={pageForm.content}
                  onChange={(e) =>
                    setPageForm({ ...pageForm, content: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] p-3 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenPageModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  {editPageId ? "Update" : "Save Page"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewPageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                {viewPageModal.title}
              </h3>
              <button type="button" onClick={() => setViewPageModal(null)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <div className="space-y-2 text-[12px]">
              <p className="text-[#71808B]">
                URL:{" "}
                <strong className="text-[#071739]">{viewPageModal.url}</strong>
              </p>
              <p className="text-[#71808B]">
                Menu:{" "}
                <strong className="text-[#071739]">{viewPageModal.menu}</strong>
              </p>
              <p className="rounded-xl bg-[#F5F8FA] p-3 text-[#486382]">
                {viewPageModal.content || "No description provided."}
              </p>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setViewPageModal(null)}
                className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {openMenuModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Manage Website Menus
              </h3>
              <button type="button" onClick={() => setOpenMenuModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <form
              onSubmit={handleAddMenu}
              className="mb-4 flex gap-2 text-[12px]"
            >
              <input
                type="text"
                required
                placeholder="New menu name..."
                value={newMenuName}
                onChange={(e) => setNewMenuName(e.target.value)}
                className="flex-1 rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
              />
              <select
                value={newMenuLocation}
                onChange={(e) => setNewMenuLocation(e.target.value)}
                className="rounded-xl border border-[#E9E9E5] px-2.5 py-2 outline-none"
              >
                <option value="Header">Header</option>
                <option value="Footer">Footer</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-[#486382] px-3.5 py-2 font-semibold text-white"
              >
                Add
              </button>
            </form>

            <div className="space-y-2 text-[12px]">
              {menus.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-[#F0F3F4] px-3 py-2"
                >
                  <div>
                    <p className="font-semibold text-[#071739]">{m.name}</p>
                    <p className="text-[10px] text-[#71808B]">{m.location}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleMenuStatus(m.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        m.status === "Active"
                          ? "bg-[#E3F1E8] text-[#3D7A58]"
                          : "bg-[#EAEFF2] text-[#5B7083]"
                      }`}
                    >
                      {m.status}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenuModal(false);
                        askDeleteMenu(m);
                      }}
                      className="text-[#A65A5A] hover:opacity-75"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {openSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Website Settings
              </h3>
              <button type="button" onClick={() => setOpenSettingsModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form
              onSubmit={handleSaveSettings}
              className="space-y-3 text-[12px]"
            >
              <div>
                <label className="mb-1 block font-semibold">Website Name</label>
                <input
                  type="text"
                  value={settings.siteTitle}
                  onChange={(e) =>
                    setSettings({ ...settings, siteTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Tagline</label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) =>
                    setSettings({ ...settings, tagline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, contactEmail: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenSettingsModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default MenusPages;
