import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import AcademicStatCard from "../../components/admin/academic/AcademicStatCard";
import { logSecurityEvent } from "../../components/admin/security/securityStorage";
import { getLiveSystemActivity } from "../../components/admin/integrations/integrationsStorage";

import {
  API_ACTIVITY_KEY,
  DEFAULT_API_ACTIVITY,
  DEFAULT_SERVICES,
  DEFAULT_WEBHOOKS,
  SERVICES_KEY,
  WEBHOOKS_KEY,
  loadIntegrationData,
  saveIntegrationData,
} from "../../components/admin/integrations/integrationsStorage";
import {
  Share2,
  Plug,
  CheckCircle2,
  RefreshCw,
  Clock,
  Calendar,
  BarChart2,
  Zap,
  BookOpen,
  Play,
  Webhook,
  FileText,
  MoreVertical,
  Plus,
  X,
  Trash2,
  Send,
  KeyRound,
} from "lucide-react";

const toneDot = {
  blue: "bg-[#486382]",
  green: "bg-[#5C9479]",
  amber: "bg-[#E3C39D]",
};

const ApiConnectedServices = () => {
  const [services, setServices] = useState(() =>
    loadIntegrationData(SERVICES_KEY, DEFAULT_SERVICES),
  );
  const [webhooks, setWebhooks] = useState(() =>
    loadIntegrationData(WEBHOOKS_KEY, DEFAULT_WEBHOOKS),
  );
  const [activities, setActivities] = useState(() =>
    loadIntegrationData(API_ACTIVITY_KEY, DEFAULT_API_ACTIVITY),
  );

  const [headerRange, setHeaderRange] = useState("6m");
  const [chartTab, setChartTab] = useState("30D");
  const [showAllServices, setShowAllServices] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [showAllWebhooks, setShowAllWebhooks] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testToast, setTestToast] = useState("");

  const [selectedServiceModal, setSelectedServiceModal] = useState(null);
  const [openAddServiceModal, setOpenAddServiceModal] = useState(false);
  const [newServiceForm, setNewServiceForm] = useState({
    name: "",
    description: "",
    endpoint: "",
    apiKey: "",
  });

  const [openWebhooksModal, setOpenWebhooksModal] = useState(false);
  const [newWebhookEndpoint, setNewWebhookEndpoint] = useState("");
  const [openDocsModal, setOpenDocsModal] = useState(false);
  const [openLogsModal, setOpenLogsModal] = useState(false);

  useEffect(() => {
    saveIntegrationData(SERVICES_KEY, services);
  }, [services]);

  useEffect(() => {
    saveIntegrationData(WEBHOOKS_KEY, webhooks);
  }, [webhooks]);

  useEffect(() => {
    saveIntegrationData(API_ACTIVITY_KEY, activities);
  }, [activities]);

  const pushActivity = (text, tone = "blue") => {
    setActivities((prev) => [
      { id: Date.now() + Math.random(), text, timeAgo: "Just now", tone },
      ...prev.slice(0, 30),
    ]);
    logSecurityEvent(
      "API Integration",
      text,
      tone === "amber" ? "Warning" : "Info",
    );
  };

  const activeServices = services.filter((s) => s.active);
  const avgResponse = activeServices.length
    ? Math.round(
        activeServices.reduce(
          (sum, s) => sum + Number(s.responseTime || 240),
          0,
        ) / activeServices.length,
      )
    : 0;

  const baseRequestsByTab = {
    "7D": { total: "64K", success: "99.5%", points: [35, 42, 48, 52, 58, 64] },
    "30D": {
      total: "248K",
      success: "99.2%",
      points: [65, 88, 86, 108, 128, 146],
    },
    "90D": {
      total: "712K",
      success: "99.0%",
      points: [55, 78, 95, 112, 130, 142],
    },
    "1Y": {
      total: "2.8M",
      success: "99.4%",
      points: [40, 68, 90, 115, 134, 148],
    },
  };

  const currentStats = baseRequestsByTab[chartTab] || baseRequestsByTab["30D"];

  const getChartLabels = () => {
    const now = new Date();
    const stepDays =
      chartTab === "7D"
        ? 1
        : chartTab === "30D"
          ? 6
          : chartTab === "90D"
            ? 18
            : 60;
    return Array.from({ length: 6 }, (_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (5 - idx) * stepDays);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    });
  };

  const chartLabels = getChartLabels();
  const scaleFactor = services.length
    ? activeServices.length / services.length
    : 1;

  const totalCoords = currentStats.points.map((val, i) => {
    const adjusted = Math.max(15, val * (0.75 + 0.25 * scaleFactor));
    return {
      x: 35 + i * 95,
      y: 135 - (adjusted / 150) * 105,
      label: chartLabels[i],
    };
  });

  const successCoords = currentStats.points.map((val, i) => {
    const adjusted = Math.max(12, val * 0.92 * (0.75 + 0.25 * scaleFactor));
    return {
      x: 35 + i * 95,
      y: 135 - (adjusted / 150) * 105,
    };
  });

  const totalLine = totalCoords.map((p) => `${p.x},${p.y}`).join(" ");
  const successLine = successCoords.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints = `35,135 ${totalLine} ${
    totalCoords[totalCoords.length - 1].x
  },135`;

  const toggleService = (service) => {
    const nextState = !service.active;
    setServices(
      services.map((s) =>
        s.id === service.id ? { ...s, active: nextState } : s,
      ),
    );
    pushActivity(
      `${service.name} ${nextState ? "enabled" : "paused"} by Admin`,
      nextState ? "green" : "amber",
    );
  };

  const handleAddService = (e) => {
    e.preventDefault();
    if (!newServiceForm.name.trim()) return;

    const initials = newServiceForm.name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const created = {
      id: Date.now(),
      name: newServiceForm.name.trim(),
      description:
        newServiceForm.description.trim() || "External API Integration",
      category: "Custom",
      iconText: initials || "AP",
      iconBg: "bg-[#DCE8EC]",
      iconColor: "text-[#345A70]",
      endpoint: newServiceForm.endpoint.trim() || "https://service.com",
      apiKey: newServiceForm.apiKey.trim() || "key_live_••••••••••••1024",
      responseTime: 225,
      active: true,
    };

    setServices([created, ...services]);
    pushActivity(`Service connected: ${created.name}`, "green");
    setNewServiceForm({ name: "", description: "", endpoint: "", apiKey: "" });
    setOpenAddServiceModal(false);
  };

  const handleSaveServiceConfig = (e) => {
    e.preventDefault();
    if (!selectedServiceModal) return;

    setServices(
      services.map((s) =>
        s.id === selectedServiceModal.id ? selectedServiceModal : s,
      ),
    );
    pushActivity(
      `Updated configuration for ${selectedServiceModal.name}`,
      "blue",
    );
    setSelectedServiceModal(null);
  };

  const handleDeleteService = (id, name) => {
    setServices(services.filter((s) => s.id !== id));
    pushActivity(`Removed integration: ${name}`, "amber");
    setSelectedServiceModal(null);
  };

  const handleTestAllConnections = () => {
    setIsTesting(true);
    setTimeout(() => {
      const updated = services.map((s) =>
        s.active
          ? {
              ...s,
              responseTime: Math.floor(195 + Math.random() * 85),
            }
          : s,
      );
      setServices(updated);
      const newAvg = updated.filter((s) => s.active).length
        ? Math.round(
            updated
              .filter((s) => s.active)
              .reduce((sum, s) => sum + s.responseTime, 0) /
              updated.filter((s) => s.active).length,
          )
        : 0;

      pushActivity(
        `Connection test passed (${updated.filter((s) => s.active).length} active • ${newAvg}ms)`,
        "green",
      );
      setIsTesting(false);
      setTestToast(
        `All ${updated.filter((s) => s.active).length} active services responded in avg ${newAvg}ms`,
      );
      setTimeout(() => setTestToast(""), 3500);
    }, 500);
  };

  const handleAddWebhook = (e) => {
    e.preventDefault();
    if (!newWebhookEndpoint.trim()) return;
    const formatted = newWebhookEndpoint.trim().startsWith("POST")
      ? newWebhookEndpoint.trim()
      : `POST ${newWebhookEndpoint.trim()}`;

    setWebhooks([
      {
        id: Date.now(),
        endpoint: formatted,
        code: 200,
        timeAgo: "Just now",
        active: true,
      },
      ...webhooks,
    ]);
    pushActivity(`Webhook registered: ${formatted}`, "amber");
    setNewWebhookEndpoint("");
  };

  const triggerWebhook = (wh) => {
    setWebhooks(
      webhooks.map((item) =>
        item.id === wh.id ? { ...item, code: 200, timeAgo: "Just now" } : item,
      ),
    );
    pushActivity(`Webhook triggered: ${wh.endpoint}`, "amber");
  };

  const deleteWebhook = (id) => {
    setWebhooks(webhooks.filter((w) => w.id !== id));
  };

  const visibleServices = showAllServices ? services : services.slice(0, 4);
  const visibleActivity = showAllActivity ? activities : activities.slice(0, 4);
  const visibleWebhooks = showAllWebhooks ? webhooks : webhooks.slice(0, 4);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE8EC] text-[#345A70]">
              <Share2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#71808B]">
                API & Integrations
              </p>
              <h1 className="font-serif text-[23px] font-bold text-[#071739]">
                API and Connected Services
              </h1>
              <p className="text-[12px] text-[#71808B]">
                Manage your API connections and connected services
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#E9E9E5] bg-white px-3 py-2 text-[11px] font-medium text-[#486382] shadow-sm">
            <Calendar className="h-3.5 w-3.5 text-[#345A70]" />
            <select
              value={headerRange}
              onChange={(e) => setHeaderRange(e.target.value)}
              className="bg-transparent outline-none"
            >
              <option value="6m">Last 6 Months</option>
              <option value="12m">Last 12 Months</option>
            </select>
          </div>
        </div>

        {testToast && (
          <div className="rounded-xl border border-[#BFE0CC] bg-[#E3F1E8] px-4 py-2.5 text-[12px] font-semibold text-[#3D7A58]">
            {testToast}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <AcademicStatCard
            title="Total Integrations"
            value={services.length}
            change={headerRange === "6m" ? "↑ 14%" : "↑ 28%"}
            icon={Plug}
            variant={0}
          />
          <AcademicStatCard
            title="Active Services"
            value={activeServices.length}
            change="↑ 12%"
            icon={CheckCircle2}
            iconBg="bg-[#F5EBE0]"
            iconColor="text-[#A68868]"
            trendColor="#5C9479"
            variant={1}
          />
          <AcademicStatCard
            title="API Requests"
            value={currentStats.total}
            change="↑ 28%"
            icon={RefreshCw}
            variant={2}
          />
          <AcademicStatCard
            title="Avg. Response Time"
            value={`${avgResponse}ms`}
            change="↓ 19%"
            icon={Clock}
            trendColor="#5C9479"
            variant={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <Plug className="h-4 w-4 text-[#345A70]" />
                Connected Services
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenAddServiceModal(true)}
                  title="Add Service"
                  className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#EAF0F2] text-[#345A70] hover:bg-[#486382] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllServices((prev) => !prev)}
                  className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
                >
                  {showAllServices ? "Show Less" : "Manage All →"}
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#F0F3F4]">
              {visibleServices.map((srv) => (
                <div
                  key={srv.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[12px] font-bold ${srv.iconBg} ${srv.iconColor}`}
                    >
                      {srv.iconText}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-bold text-[#071739]">
                        {srv.name}
                      </p>
                      <p className="truncate text-[10px] text-[#71808B]">
                        {srv.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        srv.active
                          ? "bg-[#E3F1E8] text-[#3D7A58]"
                          : "bg-[#EAEFF2] text-[#5B7083]"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {srv.active ? "Active" : "Paused"}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleService(srv)}
                      aria-label={`Toggle ${srv.name}`}
                      className={`relative h-5 w-9 rounded-full transition ${
                        srv.active ? "bg-[#263F52]" : "bg-[#CFD8DC]"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
                          srv.active ? "left-4" : "left-0.5"
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      title="Configure API"
                      onClick={() => setSelectedServiceModal(srv)}
                      className="text-[#71808B] hover:text-[#071739]"
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm xl:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#071739]">
                <BarChart2 className="h-4 w-4 text-[#345A70]" />
                API Usage Analytics
              </h2>

              <div className="flex items-center gap-1 rounded-lg bg-[#F5F8FA] p-1 text-[10px] font-semibold">
                {["7D", "30D", "90D", "1Y"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setChartTab(tab)}
                    className={`rounded-md px-2.5 py-1 transition ${
                      chartTab === tab
                        ? "bg-[#345A70] text-white"
                        : "text-[#71808B] hover:text-[#071739]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-1 flex justify-center gap-5 text-[10px] text-[#486382]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#345A70]" />
                API Requests
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#A68868]" />
                Successful Requests
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 540 160" className="h-40 w-full">
                <defs>
                  <linearGradient id="apiUsageFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#729DB2" stopOpacity="0.25" />
                    <stop
                      offset="100%"
                      stopColor="#729DB2"
                      stopOpacity="0.02"
                    />
                  </linearGradient>
                </defs>

                {[0, 50, 100, 150].map((tick) => {
                  const y = 135 - (tick / 150) * 105;
                  return (
                    <g key={tick}>
                      <line
                        x1="35"
                        y1={y}
                        x2="515"
                        y2={y}
                        stroke="#F0F3F4"
                        strokeWidth="1"
                      />
                      <text
                        x="26"
                        y={y + 3}
                        textAnchor="end"
                        className="fill-[#899198] text-[9px]"
                      >
                        {tick}K
                      </text>
                    </g>
                  );
                })}

                <polygon points={areaPoints} fill="url(#apiUsageFill)" />
                <polyline
                  fill="none"
                  stroke="#345A70"
                  strokeWidth="2.2"
                  points={totalLine}
                />
                <polyline
                  fill="none"
                  stroke="#A68868"
                  strokeWidth="1.8"
                  points={successLine}
                />

                {totalCoords.map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.2"
                      fill="#FFFFFF"
                      stroke="#345A70"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y="152"
                      textAnchor="middle"
                      className="fill-[#71808B] text-[9px]"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[#F0F3F4] pt-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE8EC] text-[#345A70]">
                  <BarChart2 className="h-4 w-4" />
                </div>
                <div>
                  <strong className="block text-[14px] font-bold text-[#071739]">
                    {currentStats.total}
                  </strong>
                  <span className="text-[10px] text-[#71808B]">
                    Total Requests
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE8EC] text-[#345A70]">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <strong className="block text-[14px] font-bold text-[#071739]">
                    {currentStats.success}
                  </strong>
                  <span className="text-[10px] text-[#71808B]">
                    Success Rate
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCE8EC] text-[#345A70]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <strong className="block text-[14px] font-bold text-[#071739]">
                    {avgResponse}ms
                  </strong>
                  <span className="text-[10px] text-[#71808B]">
                    Avg. Response
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <Clock className="h-4 w-4 text-[#345A70]" />
                Recent Activity
              </h2>
              <button
                type="button"
                onClick={() => setShowAllActivity((prev) => !prev)}
                className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
              >
                {showAllActivity ? "Show Less" : "View All →"}
              </button>
            </div>

            <div className="space-y-3 text-[11px]">
              {visibleActivity.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-2 font-medium text-[#071739]">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        toneDot[act.tone] || "bg-[#486382]"
                      }`}
                    />
                    {act.text}
                  </span>
                  <span className="shrink-0 text-[10px] text-[#899198]">
                    {act.timeAgo}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[14px] font-bold text-[#071739]">
                <Webhook className="h-4 w-4 text-[#345A70]" />
                Webhook Logs
              </h2>
              <button
                type="button"
                onClick={() => setShowAllWebhooks((prev) => !prev)}
                className="text-[11px] font-semibold text-[#486382] hover:text-[#A68868]"
              >
                {showAllWebhooks ? "Show Less" : "View All →"}
              </button>
            </div>

            <div className="space-y-2.5 text-[11px]">
              {visibleWebhooks.map((wh) => (
                <div
                  key={wh.id}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex min-w-0 items-center gap-2 truncate font-medium text-[#071739]">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#5C9479]" />
                    <span className="truncate">{wh.endpoint}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full bg-[#E3F1E8] px-2 py-0.5 text-[10px] font-semibold text-[#3D7A58]">
                      {wh.code}
                    </span>
                    <span className="text-[10px] text-[#899198]">
                      {wh.timeAgo}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[17px] border border-[#E9E9E5] bg-white p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-[#071739]">
              <Zap className="h-4 w-4 text-[#345A70]" />
              Quick Actions
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setOpenDocsModal(true)}
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] p-3 text-[11px] font-semibold text-[#071739] hover:bg-[#EAF0F2]"
              >
                <BookOpen className="h-5 w-5 text-[#345A70]" />
                View API Docs
              </button>

              <button
                type="button"
                disabled={isTesting}
                onClick={handleTestAllConnections}
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] p-3 text-[11px] font-semibold text-[#071739] hover:bg-[#EAF0F2] disabled:opacity-50"
              >
                <Play className="h-5 w-5 text-[#345A70]" />
                {isTesting ? "Testing..." : "Test Connection"}
              </button>

              <button
                type="button"
                onClick={() => setOpenWebhooksModal(true)}
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] p-3 text-[11px] font-semibold text-[#071739] hover:bg-[#EAF0F2]"
              >
                <Webhook className="h-5 w-5 text-[#345A70]" />
                Manage Webhooks
              </button>

              <button
                type="button"
                onClick={() => setOpenLogsModal(true)}
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E9E9E5] bg-[#FAFBFA] p-3 text-[11px] font-semibold text-[#071739] hover:bg-[#EAF0F2]"
              >
                <FileText className="h-5 w-5 text-[#345A70]" />
                View Logs
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="flex items-center gap-2 text-[16px] font-bold text-[#071739]">
                <KeyRound className="h-4 w-4 text-[#345A70]" />
                Configure {selectedServiceModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedServiceModal(null)}
              >
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <form
              onSubmit={handleSaveServiceConfig}
              className="space-y-3 text-[12px]"
            >
              <div>
                <label className="mb-1 block font-semibold">
                  Service Description
                </label>
                <input
                  type="text"
                  value={selectedServiceModal.description}
                  onChange={(e) =>
                    setSelectedServiceModal({
                      ...selectedServiceModal,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">API Endpoint</label>
                <input
                  type="text"
                  value={selectedServiceModal.endpoint}
                  onChange={(e) =>
                    setSelectedServiceModal({
                      ...selectedServiceModal,
                      endpoint: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">API Key</label>
                <input
                  type="text"
                  value={selectedServiceModal.apiKey}
                  onChange={(e) =>
                    setSelectedServiceModal({
                      ...selectedServiceModal,
                      apiKey: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 font-mono text-[11px] outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteService(
                      selectedServiceModal.id,
                      selectedServiceModal.name,
                    )
                  }
                  className="flex items-center gap-1 rounded-xl bg-[#F3E6E6] px-3 py-2 text-[11px] font-semibold text-[#A65A5A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Disconnect
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedServiceModal(null)}
                    className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {openAddServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Connect New API Service
              </h3>
              <button
                type="button"
                onClick={() => setOpenAddServiceModal(false)}
              >
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <form onSubmit={handleAddService} className="space-y-3 text-[12px]">
              <div>
                <label className="mb-1 block font-semibold">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Claude AI or Mailgun"
                  value={newServiceForm.name}
                  onChange={(e) =>
                    setNewServiceForm({
                      ...newServiceForm,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Purpose</label>
                <input
                  type="text"
                  placeholder="e.g. Automated Grading Assistant"
                  value={newServiceForm.description}
                  onChange={(e) =>
                    setNewServiceForm({
                      ...newServiceForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">API Key</label>
                <input
                  type="text"
                  placeholder="sk-live-..."
                  value={newServiceForm.apiKey}
                  onChange={(e) =>
                    setNewServiceForm({
                      ...newServiceForm,
                      apiKey: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenAddServiceModal(false)}
                  className="rounded-xl border border-[#E9E9E5] px-4 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#486382] px-4 py-2 text-white"
                >
                  Connect Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {openWebhooksModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E9E9E5] pb-3">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Manage Webhooks ({webhooks.length})
              </h3>
              <button type="button" onClick={() => setOpenWebhooksModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>

            <form
              onSubmit={handleAddWebhook}
              className="mb-4 flex gap-2 text-[12px]"
            >
              <input
                type="text"
                required
                placeholder="/webhook/exam-submitted"
                value={newWebhookEndpoint}
                onChange={(e) => setNewWebhookEndpoint(e.target.value)}
                className="flex-1 rounded-xl border border-[#E9E9E5] px-3 py-2 outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#486382] px-4 py-2 font-semibold text-white"
              >
                Add
              </button>
            </form>

            <div className="max-h-72 space-y-2 overflow-y-auto text-[12px]">
              {webhooks.map((wh) => (
                <div
                  key={wh.id}
                  className="flex items-center justify-between rounded-xl border border-[#F0F3F4] px-3 py-2"
                >
                  <div>
                    <p className="font-semibold text-[#071739]">
                      {wh.endpoint}
                    </p>
                    <p className="text-[10px] text-[#71808B]">
                      Last status: {wh.code} • {wh.timeAgo}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerWebhook(wh)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#EAF0F2] px-2.5 py-1 text-[10px] font-semibold text-[#345A70]"
                    >
                      <Send className="h-3 w-3" />
                      Trigger
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWebhook(wh.id)}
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

      {openDocsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                EduSphere REST API Documentation
              </h3>
              <button type="button" onClick={() => setOpenDocsModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <div className="space-y-2.5 text-[12px] text-[#486382]">
              <p>
                Authenticate requests using your Bearer API key in the{" "}
                <code className="rounded bg-[#F5F8FA] px-1.5 py-0.5 text-[#071739]">
                  Authorization
                </code>{" "}
                header.
              </p>
              <div className="rounded-xl bg-[#071739] p-3 font-mono text-[11px] text-[#DCE8EC]">
                <p>GET /api/v1/students</p>
                <p>POST /api/v1/ai/generate-questions</p>
                <p>POST /api/v1/payments/verify</p>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setOpenDocsModal(false)}
                className="rounded-xl bg-[#486382] px-4 py-1.5 text-[11px] font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {openLogsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071739]/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#E9E9E5] pb-2.5">
              <h3 className="text-[16px] font-bold text-[#071739]">
                Full API & Webhook Logs ({activities.length})
              </h3>
              <button type="button" onClick={() => setOpenLogsModal(false)}>
                <X className="h-4 w-4 text-[#71808B]" />
              </button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto text-[11px]">
              {activities.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-[#F0F3F4] px-3 py-2"
                >
                  <span className="font-medium text-[#071739]">{a.text}</span>
                  <span className="text-[10px] text-[#899198]">
                    {a.timeAgo}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default ApiConnectedServices;
