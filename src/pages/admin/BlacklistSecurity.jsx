import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import {
  BLACKLIST_KEY,
  DEFAULT_BLACKLIST,
  DEFAULT_SECURITY_EVENTS,
  DEFAULT_SECURITY_SETTINGS,
  SECURITY_EVENTS_KEY,
  SECURITY_SETTINGS_KEY,
  SECURITY_TRASH_KEY,
  formatEventTimestamp,
  logSecurityEvent,
  readSecurityData,
  writeSecurityData,
} from "../../components/admin/security/securityStorage";
import {
  Shield,
  Users,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Plus,
  Search,
  Eye,
  Unlock,
  Trash2,
  Settings,
  KeyRound,
  Clock,
  FileText,
  Save,
  BarChart2,
  List,
  ChevronLeft,
  ChevronRight,
  X,
  RotateCcw,
  Ban,
} from "lucide-react";

const REASONS = [
  "Suspicious activity",
  "Spam attempts",
  "Multiple failed logins",
  "Policy violation",
  "Spam content",
];

const eventBadge = {
  Warning: "bg-[#F5EBE0] text-[#A68868]",
  Blocked: "bg-[#F3E6E6] text-[#A65A5A]",
  Success: "bg-[#E3F1E8] text-[#3D7A58]",
  Info: "bg-[#DCE8EC] text-[#345A70]",
};

const BlacklistSecurity = () => {
  const [blacklist, setBlacklist] = useState(() =>
    readSecurityData(BLACKLIST_KEY, DEFAULT_BLACKLIST),
  );
  const [events, setEvents] = useState(() =>
    readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS),
  );
  const [settings, setSettings] = useState(() =>
    readSecurityData(SECURITY_SETTINGS_KEY, DEFAULT_SECURITY_SETTINGS),
  );
  const [trash, setTrash] = useState(() =>
    readSecurityData(SECURITY_TRASH_KEY, []),
  );

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [reasonFilter, setReasonFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [chartRange, setChartRange] = useState("7d");
  const [showAllEvents, setShowAllEvents] = useState(false);

  const [openAddModal, setOpenAddModal] = useState(false);
  const [newEntry, setNewEntry] = useState({
    target: "",
    type: "User",
    reason: REASONS[0],
    notes: "",
  });

  const [viewItemModal, setViewItemModal] = useState(null);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);
  const [openTrashModal, setOpenTrashModal] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);
  const [blacklistBannerMsg, setBlacklistBannerMsg] = useState("");

  useEffect(() => {
    writeSecurityData(BLACKLIST_KEY, blacklist);
  }, [blacklist]);

  useEffect(() => {
    writeSecurityData(SECURITY_TRASH_KEY, trash);
  }, [trash]);

  useEffect(() => {
    const syncEvents = () => {
      setEvents(readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS));
      setBlacklist(readSecurityData(BLACKLIST_KEY, DEFAULT_BLACKLIST));
    };
    window.addEventListener("securityDataChange", syncEvents);
    window.addEventListener("storage", syncEvents);
    return () => {
      window.removeEventListener("securityDataChange", syncEvents);
      window.removeEventListener("storage", syncEvents);
    };
  }, []);

  const filteredList = blacklist.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchText =
      item.target.toLowerCase().includes(q) ||
      item.reason.toLowerCase().includes(q);
    return (
      matchText &&
      (typeFilter === "All" || item.type === typeFilter) &&
      (reasonFilter === "All" || item.reason === reasonFilter)
    );
  });

  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(filteredList.length / perPage));
  const rows = filteredList.slice((page - 1) * perPage, page * perPage);

  const blockedCount = blacklist.filter((b) => b.status === "Blocked").length;
  const suspiciousCount = events.filter(
    (e) => e.status === "Warning" || e.status === "Blocked",
  ).length;

  const enabledSettingsCount = Object.values(settings).filter(Boolean).length;
  const securityScore = (82 + enabledSettingsCount * 4.125).toFixed(1);

  const handleAddBlacklist = (e) => {
    e.preventDefault();
    if (!newEntry.target.trim()) return;

    const created = {
      id: Date.now(),
      target: newEntry.target.trim(),
      type: newEntry.type,
      reason: newEntry.reason,
      addedOn: formatEventTimestamp(),
      status: "Blocked",
      notes: newEntry.notes.trim() || "Manually added by administrator.",
    };

    const updatedList = [created, ...blacklist];
    writeSecurityData(BLACKLIST_KEY, updatedList);
    setBlacklist(updatedList);
    setPage(1);

    logSecurityEvent(
      `Blocked ${newEntry.type}`,
      newEntry.target.trim(),
      "Blocked",
    );
    setEvents(readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS));

    setBlacklistBannerMsg(
      `"${created.target}" has been successfully added to the blacklist.`,
    );
    setTimeout(() => setBlacklistBannerMsg(""), 3500);

    setNewEntry({ target: "", type: "User", reason: REASONS[0], notes: "" });
    setOpenAddModal(false);
  };

  const toggleBlockStatus = (item) => {
    const nextStatus = item.status === "Blocked" ? "Unblocked" : "Blocked";
    setBlacklist(
      blacklist.map((b) =>
        b.id === item.id ? { ...b, status: nextStatus } : b,
      ),
    );
    logSecurityEvent(
      nextStatus === "Blocked" ? "Re-blocked" : "Unblocked",
      item.target,
      nextStatus === "Blocked" ? "Blocked" : "Success",
    );
    setEvents(readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS));
  };

  const confirmDelete = () => {
    if (!confirmDeleteItem) return;
    setTrash([
      {
        trashId: Date.now(),
        data: confirmDeleteItem,
        deletedAt: formatEventTimestamp(),
      },
      ...trash,
    ]);
    setBlacklist(blacklist.filter((b) => b.id !== confirmDeleteItem.id));
    logSecurityEvent("Removed Blacklist", confirmDeleteItem.target, "Info");
    setEvents(readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS));
    setConfirmDeleteItem(null);
  };

  const restoreFromTrash = (entry) => {
    setBlacklist([entry.data, ...blacklist]);
    setTrash(trash.filter((t) => t.trashId !== entry.trashId));
    logSecurityEvent("Restored Blacklist", entry.data.target, "Warning");
    setEvents(readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS));
  };

  const deleteForever = (trashId) => {
    setTrash(trash.filter((t) => t.trashId !== trashId));
  };

  const handleSaveSettings = () => {
    writeSecurityData(SECURITY_SETTINGS_KEY, settings);
    logSecurityEvent(
      "Security Settings",
      "Updated system security rules",
      "Info",
    );
    setEvents(readSecurityData(SECURITY_EVENTS_KEY, DEFAULT_SECURITY_EVENTS));
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 2500);
  };

  const getRecentDays = (count) => {
    const now = new Date();
    return Array.from({ length: count }, (_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (count - 1 - idx));
      return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
    });
  };

  const dayLabels = getRecentDays(7);
  const baseBars =
    chartRange === "7d" ? [32, 48, 42, 62, 48, 36] : [45, 58, 52, 70, 61, 54];
  const barData = dayLabels.slice(0, 6).map((label, i) => ({
    label,
    value:
      i === 5 ? Math.min(75, Math.max(25, events.length * 8)) : baseBars[i],
  }));

  const visibleEvents = showAllEvents ? events : events.slice(0, 4);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#71808B]">
                Security & Logs
              </p>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                Blacklist & Security
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Manage blocked users and security settings
              </p>
            </div>
          </div>

          {trash.length > 0 && (
            <button
              type="button"
              onClick={() => setOpenTrashModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-[#F3E6E6] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#A65A5A] shadow-sm hover:bg-[#F3E6E6]/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Trash ({trash.length})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Blocked Users"
            value={blockedCount}
            change="↓ 8%"
            icon={Users}
            variant={0}
          />
          <AcademicStatCard
            title="Security Events"
            value={events.length}
            change="↑ 12%"
            icon={ShieldCheck}
            iconBg="bg-[#E3F1E8]"
            iconColor="text-[#3D7A58]"
            trendColor="#5C9479"
            variant={1}
          />
          <AcademicStatCard
            title="Suspicious Activity"
            value={suspiciousCount}
            change="↑ 40%"
            icon={AlertTriangle}
            iconBg="bg-[#F5EBE0]"
            iconColor="text-[#A68868]"
            trendColor="#E3C39D"
            variant={2}
          />
          <AcademicStatCard
            title="Security Score"
            value={`${securityScore}%`}
            change="↑ 0.2%"
            icon={Lock}
            variant={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <Ban className="h-4 w-4 text-[#345A70]" />
                Blacklist Management
              </h2>

              <button
                type="button"
                onClick={() => setOpenAddModal(true)}
                className="flex items-center gap-1.5 rounded-xl bg-[#486382] px-3.5 py-2 text-[11px] font-semibold text-white hover:bg-[#345A70]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add to Blacklist
              </button>
            </div>

            {blacklistBannerMsg && (
              <div className="mb-3 rounded-xl border border-[#BFE0CC] bg-[#E3F1E8] px-3 py-2 text-[11px] font-semibold text-[#3D7A58]">
                {blacklistBannerMsg}
              </div>
            )}

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] flex-1">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#899198]" />
                <input
                  type="text"
                  placeholder="Search by user, email or IP..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] py-1.5 pl-8 pr-3 text-[11px] outline-none"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-1.5 text-[11px] font-medium text-[#486382] outline-none"
              >
                <option value="All">All Types</option>
                <option value="User">User</option>
                <option value="Email">Email</option>
                <option value="IP Address">IP Address</option>
              </select>

              <select
                value={reasonFilter}
                onChange={(e) => {
                  setReasonFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] px-3 py-1.5 text-[11px] font-medium text-[#486382] outline-none"
              >
                <option value="All">All Reasons</option>
                {REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-3 py-2.5">User / IP</th>
                    <th className="px-3 py-2.5">Type</th>
                    <th className="px-3 py-2.5">Reason</th>
                    <th className="px-3 py-2.5">Added On</th>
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
                        No blocked entries found.
                      </td>
                    </tr>
                  ) : (
                    rows.map((item) => (
                      <tr key={item.id} className="hover:bg-[#FAFBFA]">
                        <td className="px-3 py-2.5 font-semibold text-[#071739]">
                          {item.target}
                        </td>
                        <td className="px-3 py-2.5 text-[#486382]">
                          {item.type}
                        </td>
                        <td className="px-3 py-2.5 text-[#486382]">
                          {item.reason}
                        </td>
                        <td className="px-3 py-2.5 text-[11px] text-[#71808B]">
                          {item.addedOn}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              item.status === "Blocked"
                                ? "bg-[#F3E6E6] text-[#A65A5A]"
                                : "bg-[#E3F1E8] text-[#3D7A58]"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {item.status}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex justify-end gap-2 text-[#71808B]">
                            <button
                              type="button"
                              title="View Details"
                              onClick={() => setViewItemModal(item)}
                              className="hover:text-[#345A70]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title={
                                item.status === "Blocked"
                                  ? "Unblock"
                                  : "Block Again"
                              }
                              onClick={() => toggleBlockStatus(item)}
                              className="hover:text-[#3D7A58]"
                            >
                              <Unlock className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete"
                              onClick={() => setConfirmDeleteItem(item)}
                              className="hover:text-[#A65A5A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                {(page - 1) * perPage + rows.length} of {filteredList.length}{" "}
                blocked items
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
                  ),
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

          <div className="flex flex-col justify-between rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <Settings className="h-4 w-4 text-[#345A70]" />
                Security Settings
              </h2>

              <div className="space-y-3.5 text-[12px]">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#071739]">
                    <KeyRound className="h-4 w-4 text-[#345A70]" />
                    Enable two-factor authentication (2FA) for admins
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.twoFactorAdmin}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        twoFactorAdmin: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#486382]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#071739]">
                    <Lock className="h-4 w-4 text-[#345A70]" />
                    Block multiple failed login attempts (5 attempts)
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.blockFailedLogins}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        blockFailedLogins: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#486382]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#071739]">
                    <Clock className="h-4 w-4 text-[#345A70]" />
                    Auto-logout after inactivity (30 minutes)
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.autoLogoutInactivity}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        autoLogoutInactivity: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#486382]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-[#071739]">
                    <FileText className="h-4 w-4 text-[#345A70]" />
                    Log all user activities
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.logAllActivities}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        logAllActivities: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#486382]"
                  />
                </label>
              </div>
            </div>

            <div className="mt-4 pt-3">
              {settingsSavedMsg && (
                <p className="mb-2 text-center text-[11px] font-semibold text-[#3D7A58]">
                  Security settings saved successfully!
                </p>
              )}
              <button
                type="button"
                onClick={handleSaveSettings}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DCE8EC] py-2.5 text-[12px] font-semibold text-[#345A70] hover:bg-[#486382] hover:text-white"
              >
                <Save className="h-4 w-4" />
                Save Settings
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <BarChart2 className="h-4 w-4 text-[#345A70]" />
                Security Events
              </h2>

              <select
                value={chartRange}
                onChange={(e) => setChartRange(e.target.value)}
                className="rounded-lg border border-[#E9E9E5] bg-[#FAFBFA] px-2.5 py-1 text-[11px] font-medium text-[#486382] outline-none"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>

            <div className="flex h-44 items-end justify-around gap-3 border-b border-[#E9E9E5] px-4 pt-6">
              {barData.map((bar) => (
                <div
                  key={bar.label}
                  className="flex flex-1 flex-col items-center gap-1.5"
                >
                  <div
                    className="w-7 rounded-t-md bg-[#486382] transition-all duration-300"
                    style={{ height: `${(bar.value / 75) * 120}px` }}
                    title={`${bar.label}: ${bar.value} events`}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-around px-4 text-[10px] text-[#71808B]">
              {barData.map((bar) => (
                <span key={bar.label}>{bar.label}</span>
              ))}
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <List className="h-4 w-4 text-[#345A70]" />
                Recent Security Events
              </h2>

              <button
                type="button"
                onClick={() => setShowAllEvents((prev) => !prev)}
                className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
              >
                {showAllEvents ? "Show Less" : "View All →"}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#E9E9E5] bg-[#F5F8FA] text-[11px] text-[#71808B]">
                  <tr>
                    <th className="px-2.5 py-2">Time</th>
                    <th className="px-2.5 py-2">Event</th>
                    <th className="px-2.5 py-2">Details</th>
                    <th className="px-2.5 py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F4]">
                  {visibleEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#FAFBFA]">
                      <td className="px-2.5 py-2 text-[11px] text-[#71808B]">
                        {ev.time}
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-[#071739]">
                        {ev.event}
                      </td>
                      <td className="px-2.5 py-2 text-[11px] text-[#486382]">
                        {ev.details}
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            eventBadge[ev.status] ||
                            "bg-[#DCE8EC] text-[#345A70]"
                          }`}
                        >
                          {ev.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {openAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Add to Blacklist
              </h3>
              <button type="button" onClick={() => setOpenAddModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form
              onSubmit={handleAddBlacklist}
              className="space-y-3 text-[12px]"
            >
              <div>
                <label className="mb-1 block font-semibold">
                  User, Email, or IP Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. user@example.com or 192.168.1.50"
                  value={newEntry.target}
                  onChange={(e) =>
                    setNewEntry({ ...newEntry, target: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold">Type</label>
                  <select
                    value={newEntry.type}
                    onChange={(e) =>
                      setNewEntry({ ...newEntry, type: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    <option value="User">User</option>
                    <option value="Email">Email</option>
                    <option value="IP Address">IP Address</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Reason</label>
                  <select
                    value={newEntry.reason}
                    onChange={(e) =>
                      setNewEntry({ ...newEntry, reason: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                  >
                    {REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Notes</label>
                <textarea
                  rows={2}
                  placeholder="Optional details..."
                  value={newEntry.notes}
                  onChange={(e) =>
                    setNewEntry({ ...newEntry, notes: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] p-2.5 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenAddModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Block Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Blacklist Details
              </h3>
              <button type="button" onClick={() => setViewItemModal(null)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <div className="space-y-2 text-[12px]">
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Target</span>
                <strong className="text-[#071739]">
                  {viewItemModal.target}
                </strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Type</span>
                <strong className="text-[#071739]">{viewItemModal.type}</strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Reason</span>
                <strong className="text-[#071739]">
                  {viewItemModal.reason}
                </strong>
              </div>
              <div className="flex justify-between border-b border-[#F0F3F4] py-1.5">
                <span className="text-[#71808B]">Added On</span>
                <strong className="text-[#071739]">
                  {viewItemModal.addedOn}
                </strong>
              </div>
              <p className="rounded-xl bg-[#F5F8FA] p-3 text-[#486382]">
                {viewItemModal.notes}
              </p>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setViewItemModal(null)}
                className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
                  Move this blacklist entry to Trash?
                </p>
              </div>
            </div>
            <p className="rounded-xl bg-[#FAFBFA] p-3 text-[12px] text-[#486382]">
              <strong className="text-[#071739]">
                {confirmDeleteItem.target}
              </strong>{" "}
              will be removed from the active blacklist and moved to Trash.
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
                onClick={confirmDelete}
                className="rounded-xl bg-[#A65A5A] px-4 py-2 font-semibold text-white"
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
              <h3 className="text-[16px] font-bold text-[#071739]">
                Deleted Blacklist Items ({trash.length})
              </h3>
              <button type="button" onClick={() => setOpenTrashModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto text-[12px]">
              {trash.map((entry) => (
                <div
                  key={entry.trashId}
                  className="flex items-center justify-between rounded-xl border border-[#F0F3F4] px-3 py-2"
                >
                  <div>
                    <p className="font-semibold text-[#071739]">
                      {entry.data.target}
                    </p>
                    <p className="text-[10px] text-[#71808B]">
                      {entry.data.type} • Deleted {entry.deletedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => restoreFromTrash(entry)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#E3F1E8] px-2.5 py-1 text-[11px] font-semibold text-[#3D7A58]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteForever(entry.trashId)}
                      className="rounded-lg bg-[#F3E6E6] px-2.5 py-1 text-[11px] font-semibold text-[#A65A5A]"
                    >
                      Delete Forever
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default BlacklistSecurity;
