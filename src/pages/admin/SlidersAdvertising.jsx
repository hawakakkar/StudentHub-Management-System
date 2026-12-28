import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import {
  ADS_KEY,
  DEFAULT_ADS,
  DEFAULT_SLIDERS,
  SLIDERS_KEY,
  TRASH_KEY,
  loadItems,
  saveItems,
} from "../../components/admin/website/slidersStorage";
import {
  Image as ImageIcon,
  Megaphone,
  Eye,
  MousePointerClick,
  Plus,
  BarChart2,
  Edit3,
  Trash2,
  Zap,
  FileBarChart2,
  Sliders,
  ArrowRight,
  Upload,
  X,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";

const CHART_6M = [
  { label: "Jan", sliders: 3, ads: 1 },
  { label: "Feb", sliders: 3.6, ads: 2 },
  { label: "Mar", sliders: 4.1, ads: 1.9 },
  { label: "Apr", sliders: 4.3, ads: 2.6 },
  { label: "May", sliders: 4.5, ads: 3.1 },
  { label: "Jun", sliders: 5, ads: 3.3 },
];

const CHART_12M = [
  { label: "Jul", sliders: 1, ads: 1 },
  { label: "Sep", sliders: 2, ads: 1.5 },
  { label: "Nov", sliders: 2.8, ads: 2.1 },
  { label: "Jan", sliders: 3.5, ads: 2.4 },
  { label: "Mar", sliders: 4.2, ads: 2.9 },
  { label: "Jun", sliders: 5, ads: 3.3 },
];

const SlidersAdvertising = () => {
  const navigate = useNavigate();

  const [sliders, setSliders] = useState(() =>
    loadItems(SLIDERS_KEY, DEFAULT_SLIDERS),
  );
  const [ads, setAds] = useState(() => loadItems(ADS_KEY, DEFAULT_ADS));
  const [trash, setTrash] = useState(() => loadItems(TRASH_KEY, []));

  const [range, setRange] = useState("6m");
  const [showAllSliders, setShowAllSliders] = useState(false);
  const [previewSlider, setPreviewSlider] = useState(
    sliders.find((s) => s.status === "Active") || sliders[0],
  );

  const [openSliderModal, setOpenSliderModal] = useState(false);
  const [editSliderId, setEditSliderId] = useState(null);
  const [sliderForm, setSliderForm] = useState({
    title: "",
    subtitle: "",
    buttonText: "Get Started",
    buttonLink: "/pages/signup",
    displayOrder: 1,
    status: "Active",
    image: "",
  });

  const [openAdModal, setOpenAdModal] = useState(false);
  const [adForm, setAdForm] = useState({
    title: "",
    type: "Banner Ads",
    status: "Active",
  });

  const [openCampaignsModal, setOpenCampaignsModal] = useState(false);
  const [openReportsModal, setOpenReportsModal] = useState(false);
  const [openTrashModal, setOpenTrashModal] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);

  useEffect(() => {
    saveItems(SLIDERS_KEY, sliders);
  }, [sliders]);

  useEffect(() => {
    saveItems(ADS_KEY, ads);
  }, [ads]);

  useEffect(() => {
    saveItems(TRASH_KEY, trash);
  }, [trash]);

  const sortedSliders = [...sliders].sort(
    (a, b) => Number(a.displayOrder) - Number(b.displayOrder),
  );
  const visibleSliders = showAllSliders
    ? sortedSliders
    : sortedSliders.slice(0, 3);

  const activeSlidersCount = sliders.filter(
    (s) => s.status === "Active",
  ).length;
  const activeAdsCount = ads.filter((a) => a.status === "Active").length;
  const activeItemsTotal = activeSlidersCount + activeAdsCount;

  const totalClicks = ads.reduce((sum, a) => sum + Number(a.clicks || 0), 0);
  const totalViews = ads.reduce((sum, a) => sum + Number(a.views || 0), 0);
  const clickRate = totalViews
    ? ((totalClicks / totalViews) * 100).toFixed(1)
    : "0.0";
  const bannerClicks = ads
    .filter((a) => a.type === "Banner Ads")
    .reduce((sum, a) => sum + Number(a.clicks || 0), 0);
  const sidebarClicks = ads
    .filter((a) => a.type === "Sidebar Ads")
    .reduce((sum, a) => sum + Number(a.clicks || 0), 0);
  const popupClicks = ads
    .filter((a) => a.type === "Popup Ads")
    .reduce((sum, a) => sum + Number(a.clicks || 0), 0);

  const shareBase = bannerClicks + sidebarClicks + popupClicks;
  const bannerPct = shareBase
    ? Number(((bannerClicks / shareBase) * 100).toFixed(1))
    : 0;
  const sidebarPct = shareBase
    ? Number(((sidebarClicks / shareBase) * 100).toFixed(1))
    : 0;
  const popupPct = shareBase
    ? Number(Math.max(0, 100 - bannerPct - sidebarPct).toFixed(1))
    : 0;

  const circumference = 2 * Math.PI * 14;
  const bannerDash = (bannerPct / 100) * circumference;
  const sidebarDash = ((bannerPct + sidebarPct) / 100) * circumference;

  const currentPreview =
    sliders.find((s) => s.id === previewSlider?.id) ||
    sortedSliders.find((s) => s.status === "Active") ||
    sortedSliders[0];

  const openAddSlider = () => {
    setEditSliderId(null);
    setSliderForm({
      title: "",
      subtitle: "",
      buttonText: "Get Started",
      buttonLink: "/pages/signup",
      displayOrder: sliders.length + 1,
      status: "Active",
      image: "",
    });
    setOpenSliderModal(true);
  };

  const openEditSlider = (item) => {
    setEditSliderId(item.id);
    setSliderForm({
      title: item.title,
      subtitle: item.subtitle,
      buttonText: item.buttonText || "Get Started",
      buttonLink: item.buttonLink || "/",
      displayOrder: item.displayOrder,
      status: item.status,
      image: item.image || "",
    });
    setOpenSliderModal(true);
  };

  const handleSliderImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Image size must be less than 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setSliderForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSlider = (e) => {
    e.preventDefault();
    if (!sliderForm.title.trim()) return;

    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    if (editSliderId) {
      setSliders(
        sliders.map((s) =>
          s.id === editSliderId
            ? {
                ...s,
                title: sliderForm.title.trim(),
                subtitle: sliderForm.subtitle.trim(),
                buttonText: sliderForm.buttonText.trim() || "Get Started",
                buttonLink: sliderForm.buttonLink.trim() || "/",
                displayOrder: Number(sliderForm.displayOrder) || 1,
                status: sliderForm.status,
                image: sliderForm.image,
              }
            : s,
        ),
      );
    } else {
      const created = {
        id: Date.now(),
        title: sliderForm.title.trim(),
        subtitle: sliderForm.subtitle.trim() || "Learn. Practice. Grow.",
        buttonText: sliderForm.buttonText.trim() || "Get Started",
        buttonLink: sliderForm.buttonLink.trim() || "/",
        displayOrder: Number(sliderForm.displayOrder) || sliders.length + 1,
        status: sliderForm.status,
        createdAt: today,
        image: sliderForm.image,
      };
      setSliders([created, ...sliders]);
      setPreviewSlider(created);
    }

    setEditSliderId(null);
    setOpenSliderModal(false);
  };

  const toggleSliderStatus = (id) => {
    setSliders(
      sliders.map((s) =>
        s.id === id
          ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
          : s,
      ),
    );
  };

  const confirmAndMoveToTrash = () => {
    if (!confirmDeleteItem) return;
    const { itemType, data } = confirmDeleteItem;
    const deletedAt = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    setTrash([{ trashId: Date.now(), itemType, data, deletedAt }, ...trash]);

    if (itemType === "slider") {
      const remaining = sliders.filter((s) => s.id !== data.id);
      setSliders(remaining);
      if (previewSlider?.id === data.id) {
        setPreviewSlider(remaining[0] || null);
      }
    } else {
      setAds(ads.filter((a) => a.id !== data.id));
    }

    setConfirmDeleteItem(null);
  };

  const restoreFromTrash = (trashEntry) => {
    if (trashEntry.itemType === "slider") {
      setSliders([trashEntry.data, ...sliders]);
    } else {
      setAds([trashEntry.data, ...ads]);
    }
    setTrash(trash.filter((t) => t.trashId !== trashEntry.trashId));
  };

  const removeForever = (trashId) => {
    setTrash(trash.filter((t) => t.trashId !== trashId));
  };

  const handleCreateAd = (e) => {
    e.preventDefault();
    if (!adForm.title.trim()) return;

    const created = {
      id: Date.now(),
      title: adForm.title.trim(),
      type: adForm.type,
      clicks: 45,
      views: 1200,
      status: adForm.status,
    };
    setAds([created, ...ads]);
    setAdForm({ title: "", type: "Banner Ads", status: "Active" });
    setOpenAdModal(false);
  };

  const toggleAdStatus = (id) => {
    setAds(
      ads.map((a) =>
        a.id === id
          ? { ...a, status: a.status === "Active" ? "Inactive" : "Active" }
          : a,
      ),
    );
  };

  const recordAdClick = (id) => {
    setAds(
      ads.map((a) =>
        a.id === id
          ? {
              ...a,
              clicks: Number(a.clicks) + 15,
              views: Number(a.views) + 100,
            }
          : a,
      ),
    );
  };

  const baseData = range === "6m" ? CHART_6M : CHART_12M;
  const chartData = baseData.map((pt, idx) =>
    idx === baseData.length - 1
      ? {
          ...pt,
          sliders: Math.min(5, sliders.length),
          ads: Math.min(5, Number((ads.length / 2.4).toFixed(1))),
        }
      : pt,
  );

  const sliderCoords = chartData.map((d, i) => ({
    x: 35 + i * 95,
    y: 135 - (d.sliders / 5) * 105,
    label: d.label,
  }));
  const adCoords = chartData.map((d, i) => ({
    x: 35 + i * 95,
    y: 135 - (d.ads / 5) * 105,
  }));

  const sliderLine = sliderCoords.map((p) => `${p.x},${p.y}`).join(" ");
  const adLine = adCoords.map((p) => `${p.x},${p.y}`).join(" ");
  const sliderArea = `35,135 ${sliderLine} ${
    sliderCoords[sliderCoords.length - 1].x
  },135`;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <ImageIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#71808B]">
                Website Management
              </p>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Sliders & Advertising
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Manage homepage sliders and advertisements
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddSlider}
            className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm hover:bg-[#345A70]"
          >
            <Plus className="h-4 w-4" />
            Add New Slider
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Sliders"
            value={sliders.length}
            change="↑ +0%"
            icon={ImageIcon}
            variant={0}
          />
          <AcademicStatCard
            title="Total Ads"
            value={ads.length}
            change="↑ +14%"
            icon={Megaphone}
            iconBg="bg-[#F5EBE0]"
            iconColor="text-[#A68868]"
            trendColor="#E3C39D"
            variant={1}
          />
          <AcademicStatCard
            title="Active Items"
            value={activeItemsTotal}
            change="↑ +9%"
            icon={Eye}
            iconBg="bg-[#E3F1E8]"
            iconColor="text-[#3D7A58]"
            trendColor="#5C9479"
            variant={2}
          />
          <AcademicStatCard
            title="Click Rate"
            value={`${clickRate}%`}
            change="↑ +0.3%"
            icon={MousePointerClick}
            variant={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <BarChart2 className="h-4 w-4 text-[#345A70]" />
                Sliders Overview
              </h2>

              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1.5 text-[#486382]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#486382]" />
                  Sliders
                </span>
                <span className="flex items-center gap-1.5 text-[#486382]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E3C39D]" />
                  Ads
                </span>
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1 text-[11px] font-medium text-[#486382] outline-none"
                >
                  <option value="6m">Last 6 Months</option>
                  <option value="12m">Last 12 Months</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 540 165" className="h-44 w-full">
                <defs>
                  <linearGradient
                    id="sliderChartFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#729DB2" stopOpacity="0.25" />
                    <stop
                      offset="100%"
                      stopColor="#729DB2"
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                </defs>

                {[0, 1, 2, 3, 4, 5].map((tick) => {
                  const y = 135 - (tick / 5) * 105;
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

                <polygon points={sliderArea} fill="url(#sliderChartFill)" />
                <polyline
                  fill="none"
                  stroke="#486382"
                  strokeWidth="2.2"
                  points={sliderLine}
                />
                <polyline
                  fill="none"
                  stroke="#E3C39D"
                  strokeWidth="2.2"
                  points={adLine}
                />

                {sliderCoords.map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.5"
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

                {adCoords.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r="3.5"
                    fill="#FFFFFF"
                    stroke="#E3C39D"
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#071739]">
              <Eye className="h-4 w-4 text-[#345A70]" />
              Active Slider Preview
            </h2>

            {currentPreview ? (
              <div className="relative flex h-40 items-center overflow-hidden rounded-2xl bg-gradient-to-r from-[#DCEAF5] via-[#EAF3F8] to-[#C5DCEB] p-4">
                {currentPreview.image && (
                  <img
                    src={currentPreview.image}
                    alt={currentPreview.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}

                <div className="relative z-10 max-w-[68%]">
                  <h3 className="font-serif text-[16px] font-bold leading-snug text-[#071739]">
                    {currentPreview.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#486382]">
                    {currentPreview.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const link = currentPreview.buttonLink || "/";
                      if (link.startsWith("/#") || link.startsWith("#")) {
                        window.location.href = link.startsWith("/")
                          ? link
                          : `/${link}`;
                      } else {
                        navigate(link);
                      }
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#486382] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#345A70]"
                  >
                    {currentPreview.buttonText || "Get Started"}
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {!currentPreview.image && (
                  <div className="relative z-10 ml-auto flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-white/70 text-[#345A70] shadow-sm">
                    <ImageIcon className="h-9 w-9" />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-40 items-center justify-center rounded-2xl bg-[#FAFBFA] text-[12px] text-[#71808B]">
                No sliders available
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <ImageIcon className="h-4 w-4 text-[#345A70]" />
                Recent Sliders
              </h2>
              <button
                type="button"
                onClick={() => setShowAllSliders((prev) => !prev)}
                className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
              >
                {showAllSliders ? "Show Recent" : "View All →"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">Image</th>
                    <th className="px-3 py-2.5">Title</th>
                    <th className="px-3 py-2.5 text-center">Status</th>
                    <th className="px-3 py-2.5 text-center">Display Order</th>
                    <th className="px-3 py-2.5">Created</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {visibleSliders.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setPreviewSlider(item)}
                      className={`cursor-pointer transition hover:bg-[#FAFBFA] ${
                        currentPreview?.id === item.id ? "bg-[#F5F8FA]" : ""
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <div className="flex h-9 w-14 items-center justify-center overflow-hidden rounded-lg border border-[#E9E9E5] bg-[#EAF0F2]">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-[#486382]" />
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-[#071739]">
                        {item.title}
                      </td>
                      <td
                        className="px-3 py-2.5 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSliderStatus(item.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            item.status === "Active"
                              ? "bg-[#E3F1E8] text-[#3D7A58]"
                              : "bg-[#EAEFF2] text-[#5B7083]"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {item.status}
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-center font-medium text-[#486382]">
                        {item.displayOrder}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-[#71808B]">
                        {item.createdAt}
                      </td>
                      <td
                        className="px-3 py-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex justify-end gap-2 text-[#71808B]">
                          <button
                            type="button"
                            title="Preview Slider"
                            onClick={() => setPreviewSlider(item)}
                            className="hover:text-[#345A70]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Edit Slider"
                            onClick={() => openEditSlider(item)}
                            className="hover:text-[#345A70]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete Slider"
                            onClick={() =>
                              setConfirmDeleteItem({
                                itemType: "slider",
                                data: item,
                              })
                            }
                            className="hover:text-[#A65A5A]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <BarChart2 className="h-4 w-4 text-[#345A70]" />
                Advertising Performance
              </h3>

              <div className="flex items-center justify-around gap-3 py-1">
                <div className="relative flex h-24 w-24 items-center justify-center">
                  <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke={shareBase ? "#E3C39D" : "#E9E9E5"}
                      strokeWidth="4.5"
                    />
                    {shareBase > 0 && (
                      <>
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#A9C7D4"
                          strokeWidth="4.5"
                          strokeDasharray={`${sidebarDash} ${circumference}`}
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#345A70"
                          strokeWidth="4.5"
                          strokeDasharray={`${bannerDash} ${circumference}`}
                        />
                      </>
                    )}
                  </svg>
                  <div className="absolute text-center">
                    <span className="block text-[14px] font-bold text-[#071739]">
                      {clickRate}%
                    </span>
                    <span className="block text-[8px] text-[#71808B]">
                      Click Rate
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-[#486382]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#345A70]" />
                      Banner Ads
                    </span>
                    <strong className="text-[#071739]">{bannerPct}%</strong>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-[#486382]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#A9C7D4]" />
                      Sidebar Ads
                    </span>
                    <strong className="text-[#071739]">{sidebarPct}%</strong>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-[#486382]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E3C39D]" />
                      Popup Ads
                    </span>
                    <strong className="text-[#071739]">{popupPct}%</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
              <h3 className="mb-2 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <Zap className="h-4 w-4 text-[#345A70]" />
                Quick Actions
              </h3>

              <button
                type="button"
                onClick={openAddSlider}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Add New Slider
              </button>

              <button
                type="button"
                onClick={() => setOpenAdModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
              >
                <Megaphone className="h-3.5 w-3.5" />
                Create Ad
              </button>

              <button
                type="button"
                onClick={() => setOpenCampaignsModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
              >
                <Sliders className="h-3.5 w-3.5" />
                Manage Campaigns
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOpenReportsModal(true)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-2 text-[11px] font-semibold text-[#345A70] hover:bg-[#EAF0F2]"
                >
                  <FileBarChart2 className="h-3.5 w-3.5" />
                  Reports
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
      </div>

      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/45 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center gap-2.5 text-[#A65A5A]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3E6E6]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#071739]">
                  Confirm Deletion
                </h3>
                <p className="text-[11px] text-[#71808B]">
                  Are you sure you want to delete this item?
                </p>
              </div>
            </div>

            <p className="rounded-xl bg-[#FAFBFA] p-3 text-[12px] text-[#486382]">
              <strong className="text-[#071739]">
                {confirmDeleteItem.data.title}
              </strong>{" "}
              will be moved to Trash. You can restore it anytime.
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
                onClick={confirmAndMoveToTrash}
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
                Deleted Items (Trash - {trash.length})
              </h3>
              <button type="button" onClick={() => setOpenTrashModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            {trash.length === 0 ? (
              <p className="py-8 text-center text-[12px] text-[#71808B]">
                Trash is empty. Deleted sliders and ads will appear here.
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
                        {entry.data.title}
                      </p>
                      <p className="text-[10px] text-[#71808B]">
                        {entry.itemType === "slider" ? "Slider" : "Ad Campaign"}{" "}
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
                        onClick={() => removeForever(entry.trashId)}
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

      {openSliderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                {editSliderId ? "Update Slider" : "Add New Slider"}
              </h3>
              <button type="button" onClick={() => setOpenSliderModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={handleSaveSlider} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">Slider Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Welcome to EduSphere"
                  value={sliderForm.title}
                  onChange={(e) =>
                    setSliderForm({ ...sliderForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g. Learn. Practice. Grow."
                  value={sliderForm.subtitle}
                  onChange={(e) =>
                    setSliderForm({ ...sliderForm, subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={sliderForm.buttonText}
                    onChange={(e) =>
                      setSliderForm({
                        ...sliderForm,
                        buttonText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={sliderForm.displayOrder}
                    onChange={(e) =>
                      setSliderForm({
                        ...sliderForm,
                        displayOrder: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Slider Image</label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#AFCBDD] bg-[#FAFBFA] p-3 text-[11px] font-semibold text-[#345A70]">
                  <Upload className="h-4 w-4" />
                  {sliderForm.image ? "Change Image" : "Upload Slider Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSliderImage}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenSliderModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  {editSliderId ? "Update Slider" : "Save Slider"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openAdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Create Advertisement
              </h3>
              <button type="button" onClick={() => setOpenAdModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={handleCreateAd} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New Semester Promo"
                  value={adForm.title}
                  onChange={(e) =>
                    setAdForm({ ...adForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Ad Type</label>
                  <select
                    value={adForm.type}
                    onChange={(e) =>
                      setAdForm({ ...adForm, type: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    <option value="Banner Ads">Banner Ads</option>
                    <option value="Sidebar Ads">Sidebar Ads</option>
                    <option value="Popup Ads">Popup Ads</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={adForm.status}
                    onChange={(e) =>
                      setAdForm({ ...adForm, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenAdModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Create Ad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openCampaignsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Manage Ad Campaigns ({ads.length})
              </h3>
              <button
                type="button"
                onClick={() => setOpenCampaignsModal(false)}
              >
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <div className="max-h-80 space-y-2 overflow-y-auto text-[12px]">
              {ads.map((ad) => (
                <div
                  key={ad.id}
                  className="flex items-center justify-between rounded-xl border border-[#F0F3F4] px-3 py-2"
                >
                  <div>
                    <p className="font-semibold text-[#071739]">{ad.title}</p>
                    <p className="text-[10px] text-[#71808B]">
                      {ad.type} • {ad.clicks} clicks / {ad.views} views
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="Simulate Clicks"
                      onClick={() => recordAdClick(ad.id)}
                      className="rounded-lg bg-[#EAF0F2] px-2 py-1 text-[10px] font-semibold text-[#345A70]"
                    >
                      +15 Clicks
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAdStatus(ad.id)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        ad.status === "Active"
                          ? "bg-[#E3F1E8] text-[#3D7A58]"
                          : "bg-[#EAEFF2] text-[#5B7083]"
                      }`}
                    >
                      {ad.status}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDeleteItem({ itemType: "ad", data: ad })
                      }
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

      {openReportsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Sliders & Advertising Report
              </h3>
              <button type="button" onClick={() => setOpenReportsModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Total Sliders</span>
                <strong className="text-[#071739]">{sliders.length}</strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Active Sliders</span>
                <strong className="text-[#3D7A58]">{activeSlidersCount}</strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Total Ad Campaigns</span>
                <strong className="text-[#071739]">{ads.length}</strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Total Ad Impressions</span>
                <strong className="text-[#071739]">
                  {totalViews.toLocaleString()}
                </strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Total Ad Clicks</span>
                <strong className="text-[#071739]">
                  {totalClicks.toLocaleString()}
                </strong>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#71808B]">Overall Click Rate</span>
                <strong className="text-[#345A70]">{clickRate}%</strong>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setOpenReportsModal(false)}
                className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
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

export default SlidersAdvertising;
