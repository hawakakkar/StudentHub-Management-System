
import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";

import {
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Send,
  Power,
  Save,
  X,
  Search,
  History,
  CalendarClock,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Settings,
  FileText,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";

const TEMPLATE_KEY = "lms_notification_templates";
const HISTORY_KEY = "lms_notification_history";
const SETTINGS_KEY = "lms_notification_settings";

const DEFAULT_TEMPLATES = [
  {
    id: 1,
    name: "New Student Welcome",
    category: "Student",
    channel: "Email",
    subject: "Welcome to EduSphere!",
    message:
      "Hello {{student_name}}, welcome to EduSphere! Your student account has been created successfully. We are happy to have you with us.",
    schedule: "Immediately",
    active: true,
  },
  {
    id: 2,
    name: "Exam Reminder",
    category: "Academic",
    channel: "Push",
    subject: "Upcoming Examination",
    message:
      "Hello {{student_name}}, this is a reminder that your {{exam_name}} examination is scheduled for {{exam_date}}.",
    schedule: "1 day before",
    active: true,
  },
  {
    id: 3,
    name: "Payment Receipt",
    category: "Finance",
    channel: "Email",
    subject: "Payment Confirmation",
    message:
      "Dear {{student_name}}, your payment of {{amount}} has been received successfully. Thank you!",
    schedule: "Immediately",
    active: true,
  },
  {
    id: 4,
    name: "Announcement Alert",
    category: "General",
    channel: "Push",
    subject: "New Announcement",
    message:
      "A new announcement has been published: {{announcement_title}}. Please check your student dashboard.",
    schedule: "Immediately",
    active: true,
  },
  {
    id: 5,
    name: "Support Ticket Response",
    category: "Support",
    channel: "Email",
    subject: "Your Support Request",
    message:
      "Hello {{student_name}}, your support ticket has received a new response. Please log in to view the details.",
    schedule: "Immediately",
    active: true,
  },
  {
    id: 6,
    name: "Discount Notification",
    category: "Finance",
    channel: "SMS",
    subject: "Special Discount",
    message:
      "Congratulations {{student_name}}! You have received a special discount of {{discount}}. Contact administration for details.",
    schedule: "Scheduled",
    active: true,
  },
  {
    id: 7,
    name: "System Maintenance",
    category: "System",
    channel: "Email",
    subject: "Scheduled System Maintenance",
    message:
      "Dear user, EduSphere will undergo scheduled maintenance on {{maintenance_date}}. Thank you for your understanding.",
    schedule: "Scheduled",
    active: true,
  },
  {
    id: 8,
    name: "Course Completion",
    category: "Academic",
    channel: "Push",
    subject: "Course Completed",
    message:
      "Congratulations {{student_name}}! You have successfully completed {{course_name}}.",
    schedule: "Immediately",
    active: true,
  },
];

const DEFAULT_SETTINGS = {
  enabled: true,
  email: true,
  sms: true,
  push: true,
  quietHours: false,
  quietStart: "22:00",
  quietEnd: "07:00",
  dailyLimit: 100,
  retryFailed: true,
};

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const channelIcon = (channel) => {
  if (channel === "Email") return Mail;
  if (channel === "SMS") return MessageSquare;
  return Smartphone;
};

const channelColor = (channel) => {
  if (channel === "Email") return "bg-blue-50 text-blue-600";
  if (channel === "SMS") return "bg-emerald-50 text-emerald-600";
  return "bg-violet-50 text-violet-600";
};

const createId = () =>
  Date.now() + Math.floor(Math.random() * 1000);

export default function NotificationTemplates() {
  const [templates, setTemplates] = useState(() =>
    readStorage(TEMPLATE_KEY, DEFAULT_TEMPLATES)
  );

  const [history, setHistory] = useState(() =>
    readStorage(HISTORY_KEY, [])
  );

  const [settings, setSettings] = useState(() => {
    const saved = readStorage(SETTINGS_KEY, DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...saved };
  });

  const [activeTab, setActiveTab] = useState("templates");
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("All");

  const [modal, setModal] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "General",
    channel: "Email",
    subject: "",
    message: "",
    schedule: "Immediately",
    active: true,
  });

  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [testRecipient, setTestRecipient] = useState("");

  // Save all data locally
  useEffect(() => {
    localStorage.setItem(TEMPLATE_KEY, JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(
      "lms_notifications_enabled",
      String(settings.enabled)
    );

    window.dispatchEvent(
      new Event("lms-notification-status-changed")
    );
  }, [settings]);

  const showNotice = (message, type = "success") => {
    setNotice(message);
    setNoticeType(type);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const updateSettings = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const addHistory = (template, status = "Sent", recipient = "Test User") => {
    const newRecord = {
      id: createId(),
      template: template.name,
      channel: template.channel,
      recipient,
      status,
      date: new Date().toLocaleString(),
    };

    setHistory((previous) => [newRecord, ...previous]);
  };

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(search.toLowerCase()) ||
        template.category.toLowerCase().includes(search.toLowerCase());

      const matchesChannel =
        channelFilter === "All" ||
        template.channel === channelFilter;

      return matchesSearch && matchesChannel;
    });
  }, [templates, search, channelFilter]);

  const emailCount = history.filter(
    (item) => item.channel === "Email" && item.status === "Sent"
  ).length;

  const smsCount = history.filter(
    (item) => item.channel === "SMS" && item.status === "Sent"
  ).length;

  const pushCount = history.filter(
    (item) => item.channel === "Push" && item.status === "Sent"
  ).length;

  const activeCount = templates.filter(
    (item) => item.active
  ).length;

  const openCreateModal = () => {
    setFormData({
      name: "",
      category: "General",
      channel: "Email",
      subject: "",
      message: "",
      schedule: "Immediately",
      active: true,
    });

    setSelectedTemplate(null);
    setModal("editor");
  };

  const openEditModal = (template) => {
    setSelectedTemplate(template);
    setFormData({ ...template });
    setModal("editor");
  };

  const saveTemplate = (event) => {
    event.preventDefault();

    if (!formData.name.trim() || !formData.message.trim()) {
      showNotice("Please complete the template name and message.", "error");
      return;
    }

    if (selectedTemplate) {
      setTemplates((previous) =>
        previous.map((item) =>
          item.id === selectedTemplate.id
            ? { ...formData, id: selectedTemplate.id }
            : item
        )
      );

      showNotice("Template updated successfully!");
    } else {
      setTemplates((previous) => [
        { ...formData, id: createId() },
        ...previous,
      ]);

      showNotice("New template created successfully!");
    }

    setModal(null);
    setSelectedTemplate(null);
  };

  const deleteTemplate = (template) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${template.name}"?`
    );

    if (!confirmed) return;

    setTemplates((previous) =>
      previous.filter((item) => item.id !== template.id)
    );

    showNotice("Template deleted successfully!");
  };

  const toggleTemplate = (template) => {
    setTemplates((previous) =>
      previous.map((item) =>
        item.id === template.id
          ? { ...item, active: !item.active }
          : item
      )
    );

    showNotice(
      template.active
        ? "Template disabled."
        : "Template enabled."
    );
  };

  const openPreview = (template) => {
    setSelectedTemplate(template);
    setModal("preview");
  };

  const sendTest = (template) => {
    if (!settings.enabled) {
      showNotice("Notifications are currently disabled.", "error");
      return;
    }

    if (!template.active) {
      showNotice("Please enable this template first.", "error");
      return;
    }

    const channelEnabled =
      (template.channel === "Email" && settings.email) ||
      (template.channel === "SMS" && settings.sms) ||
      (template.channel === "Push" && settings.push);

    if (!channelEnabled) {
      showNotice(`${template.channel} delivery is disabled.`, "error");
      return;
    }

    addHistory(
      template,
      "Sent",
      testRecipient.trim() || "Test User"
    );

    showNotice("Test notification recorded successfully!");
  };

  const resetHistory = () => {
    if (!window.confirm("Clear all notification history?")) return;

    setHistory([]);
    showNotice("Notification history cleared.");
  };

  const exportHistory = () => {
    const file = new Blob(
      [JSON.stringify(history, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "notification-history.json";
    link.click();

    URL.revokeObjectURL(url);
    showNotice("History exported successfully!");
  };

  const Toggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 border-b border-[#E8EEF2] py-4 last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#263F52]">
          {label}
        </p>
        <p className="mt-1 text-xs text-[#71808B]">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? "bg-[#638BA1]" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const tabs = [
    { id: "templates", label: "Templates", icon: FileText },
    { id: "delivery", label: "Delivery Settings", icon: Settings },
    { id: "history", label: "Notification History", icon: History },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 p-2 text-[#071739]">

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs text-[#71808B]">
              <Settings size={15} />
              <span>Notification Center</span>
              <span>/</span>
              <span>Notifications & Templates</span>
            </div>

            <h1 className="text-2xl font-bold text-[#345A70]">
              Notifications & Templates
            </h1>

            <p className="mt-2 text-sm text-[#71808B]">
              Manage notification templates, delivery channels and message history.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-[#345A70] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#29485A]"
          >
            <Plus size={18} />
            Create Template
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
              noticeType === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {noticeType === "error" ? (
              <AlertTriangle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            {notice}
          </div>
        )}

        {/* Main Status */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5 ${
            settings.enabled
              ? "border-emerald-200 bg-emerald-50"
              : "border-amber-200 bg-amber-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`rounded-xl p-3 ${
                settings.enabled
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              <Bell size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#263F52]">
                Notification System
              </h2>
              <p className="mt-1 text-xs text-[#71808B]">
                {settings.enabled
                  ? "Your notification system is currently active."
                  : "Your notification system is currently disabled."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateSettings("enabled", !settings.enabled)}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold ${
              settings.enabled
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-amber-600 text-white hover:bg-amber-700"
            }`}
          >
            {settings.enabled ? "System Enabled" : "Enable System"}
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Notifications",
              value: history.length,
              subtitle: "Recorded notifications",
              icon: Bell,
              color: "bg-blue-50 text-blue-600",
            },
            {
              title: "Email Sent",
              value: emailCount,
              subtitle: "Email notifications",
              icon: Mail,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              title: "SMS Sent",
              value: smsCount,
              subtitle: "SMS notifications",
              icon: MessageSquare,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              title: "Push Notifications",
              value: pushCount,
              subtitle: "Push notifications",
              icon: Smartphone,
              color: "bg-violet-50 text-violet-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#DCE7EF] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#71808B]">
                      {stat.title}
                    </p>
                    <h3 className="mt-3 text-3xl font-bold text-[#345A70]">
                      {stat.value}
                    </h3>
                    <p className="mt-2 text-xs text-[#9AA7B1]">
                      {stat.subtitle}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <section className="rounded-2xl border border-[#DCE7EF] bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-[#345A70]">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-3 rounded-xl border border-[#E4EBF0] p-3 text-left transition hover:border-[#638BA1] hover:bg-[#F3F8FC]"
            >
              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                <Plus size={19} />
              </div>
              <span className="text-xs font-semibold">Create Template</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("delivery")}
              className="flex items-center gap-3 rounded-xl border border-[#E4EBF0] p-3 text-left transition hover:border-[#638BA1] hover:bg-[#F3F8FC]"
            >
              <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                <Settings size={19} />
              </div>
              <span className="text-xs font-semibold">Manage Settings</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className="flex items-center gap-3 rounded-xl border border-[#E4EBF0] p-3 text-left transition hover:border-[#638BA1] hover:bg-[#F3F8FC]"
            >
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                <History size={19} />
              </div>
              <span className="text-xs font-semibold">View History</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const first = templates.find((item) => item.active);
                if (first) sendTest(first);
                else showNotice("No active template found.", "error");
              }}
              className="flex items-center gap-3 rounded-xl border border-[#E4EBF0] p-3 text-left transition hover:border-[#638BA1] hover:bg-[#F3F8FC]"
            >
              <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                <Send size={19} />
              </div>
              <span className="text-xs font-semibold">Test Notification</span>
            </button>
          </div>
        </section>

        {/* Tabs */}
        <div className="overflow-hidden rounded-2xl border border-[#DCE7EF] bg-white shadow-sm">
          <div className="flex flex-wrap border-b border-[#E8EEF2] px-3 pt-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                    selected
                      ? "border-[#345A70] text-[#345A70]"
                      : "border-transparent text-[#71808B] hover:text-[#345A70]"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5">

            {/* Templates Tab */}
            {activeTab === "templates" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-[#345A70]">
                      Notification Templates
                    </h2>
                    <p className="mt-1 text-xs text-[#71808B]">
                      {activeCount} active templates out of {templates.length}.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="flex items-center gap-2 rounded-lg bg-[#345A70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#29485A]"
                  >
                    <Plus size={16} />
                    New Template
                  </button>
                </div>

                {/* Search and Filter */}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search templates..."
                      className="w-full rounded-xl border border-[#DCE7EF] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#638BA1]"
                    />
                  </div>

                  <select
                    value={channelFilter}
                    onChange={(event) =>
                      setChannelFilter(event.target.value)
                    }
                    className="rounded-xl border border-[#DCE7EF] bg-white px-4 py-3 text-sm outline-none"
                  >
                    <option value="All">All Channels</option>
                    <option value="Email">Email</option>
                    <option value="SMS">SMS</option>
                    <option value="Push">Push</option>
                  </select>
                </div>

                {/* Template Cards */}
                {filteredTemplates.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#DCE7EF] py-12 text-center">
                    <FileText
                      size={35}
                      className="mx-auto mb-3 text-[#9AA7B1]"
                    />
                    <p className="font-semibold text-[#345A70]">
                      No templates found
                    </p>
                    <p className="mt-1 text-xs text-[#71808B]">
                      Try another search or create a new template.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 xl:grid-cols-2">
                    {filteredTemplates.map((template) => {
                      const Icon = channelIcon(template.channel);

                      return (
                        <div
                          key={template.id}
                          className="rounded-2xl border border-[#E1E9EF] bg-white p-5 transition hover:border-[#A9C8DD] hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                className={`rounded-xl p-3 ${channelColor(template.channel)}`}
                              >
                                <Icon size={21} />
                              </div>

                              <div className="min-w-0">
                                <h3 className="truncate font-bold text-[#345A70]">
                                  {template.name}
                                </h3>

                                <p className="mt-1 text-xs text-[#71808B]">
                                  {template.category} · {template.channel}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${
                                template.active
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-gray-100 text-gray-500"
                              }`}
                            >
                              {template.active ? "Active" : "Inactive"}
                            </span>
                          </div>

                          <div className="mt-5 rounded-xl bg-[#F6F9FB] p-4">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-[11px] font-bold text-[#71808B]">
                                MESSAGE PREVIEW
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-[#71808B]">
                                <Clock size={12} />
                                {template.schedule}
                              </span>
                            </div>

                            <p className="mb-2 text-xs font-semibold text-[#345A70]">
                              {template.subject || "No subject"}
                            </p>

                            <p className="line-clamp-3 text-xs leading-6 text-[#71808B]">
                              {template.message}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => toggleTemplate(template)}
                              className={`flex items-center gap-1.5 text-xs font-semibold ${
                                template.active
                                  ? "text-amber-600"
                                  : "text-emerald-600"
                              }`}
                            >
                              <Power size={15} />
                              {template.active ? "Disable" : "Enable"}
                            </button>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openPreview(template)}
                                title="Preview"
                                className="rounded-lg border border-[#DCE7EF] p-2 text-[#638BA1] hover:bg-[#F3F8FC]"
                              >
                                <Eye size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedTemplate(template);
                                  setTestRecipient("");
                                  setModal("test");
                                }}
                                title="Test"
                                className="rounded-lg border border-[#DCE7EF] p-2 text-emerald-600 hover:bg-emerald-50"
                              >
                                <Send size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditModal(template)}
                                title="Edit"
                                className="rounded-lg border border-[#DCE7EF] p-2 text-blue-600 hover:bg-blue-50"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteTemplate(template)}
                                title="Delete"
                                className="rounded-lg border border-[#DCE7EF] p-2 text-red-500 hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Delivery Settings Tab */}
            {activeTab === "delivery" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-bold text-[#345A70]">
                    Delivery Settings
                  </h2>
                  <p className="mt-1 text-xs text-[#71808B]">
                    Configure your notification delivery channels.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E1E9EF] p-5">
                  <h3 className="mb-2 font-bold text-[#345A70]">
                    Delivery Channels
                  </h3>

                  <Toggle
                    label="Email Notifications"
                    description="Allow sending email notifications."
                    checked={settings.email}
                    onChange={(value) => updateSettings("email", value)}
                  />

                  <Toggle
                    label="SMS Notifications"
                    description="Allow sending SMS notifications."
                    checked={settings.sms}
                    onChange={(value) => updateSettings("sms", value)}
                  />

                  <Toggle
                    label="Push Notifications"
                    description="Allow sending push notifications."
                    checked={settings.push}
                    onChange={(value) => updateSettings("push", value)}
                  />
                </div>

                <div className="rounded-xl border border-[#E1E9EF] p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Clock size={20} className="text-[#638BA1]" />
                    <h3 className="font-bold text-[#345A70]">
                      Quiet Hours
                    </h3>
                  </div>

                  <Toggle
                    label="Enable Quiet Hours"
                    description="Pause notifications during selected hours."
                    checked={settings.quietHours}
                    onChange={(value) =>
                      updateSettings("quietHours", value)
                    }
                  />

                  {settings.quietHours && (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-xs font-semibold">
                          Start Time
                        </label>
                        <input
                          type="time"
                          value={settings.quietStart}
                          onChange={(event) =>
                            updateSettings("quietStart", event.target.value)
                          }
                          className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold">
                          End Time
                        </label>
                        <input
                          type="time"
                          value={settings.quietEnd}
                          onChange={(event) =>
                            updateSettings("quietEnd", event.target.value)
                          }
                          className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#E1E9EF] p-5">
                  <h3 className="mb-4 font-bold text-[#345A70]">
                    Advanced Settings
                  </h3>

                  <div className="mb-5">
                    <label className="mb-2 block text-xs font-semibold">
                      Daily Notification Limit
                    </label>

                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={settings.dailyLimit}
                      onChange={(event) =>
                        updateSettings(
                          "dailyLimit",
                          Math.max(1, Number(event.target.value) || 1)
                        )
                      }
                      className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm sm:max-w-xs"
                    />
                  </div>

                  <Toggle
                    label="Retry Failed Notifications"
                    description="Allow retrying failed delivery attempts."
                    checked={settings.retryFailed}
                    onChange={(value) =>
                      updateSettings("retryFailed", value)
                    }
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => showNotice("Delivery settings saved successfully!")}
                    className="flex items-center gap-2 rounded-xl bg-[#345A70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#29485A]"
                  >
                    <Save size={17} />
                    Save Delivery Settings
                  </button>
                </div>
              </div>
            )}

            {/* History Tab */}
            {activeTab === "history" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-[#345A70]">
                      Notification History
                    </h2>
                    <p className="mt-1 text-xs text-[#71808B]">
                      View recorded test and notification activities.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={exportHistory}
                      className="flex items-center gap-2 rounded-lg border border-[#DCE7EF] px-3 py-2 text-xs font-semibold text-[#345A70] hover:bg-[#F3F8FC]"
                    >
                      <Copy size={15} />
                      Export
                    </button>

                    <button
                      type="button"
                      onClick={resetHistory}
                      className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Clear
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#E1E9EF]">
                  <table className="w-full min-w-[700px] text-left text-xs">
                    <thead className="bg-[#F3F8FC] text-[#345A70]">
                      <tr>
                        <th className="p-4 font-bold">Template</th>
                        <th className="p-4 font-bold">Channel</th>
                        <th className="p-4 font-bold">Recipient</th>
                        <th className="p-4 font-bold">Date</th>
                        <th className="p-4 font-bold">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {history.length === 0 ? (
                        <tr>
                          <td
                            colSpan="5"
                            className="p-10 text-center text-[#71808B]"
                          >
                            <History
                              size={30}
                              className="mx-auto mb-3 text-[#A9C8DD]"
                            />
                            No notification history available.
                          </td>
                        </tr>
                      ) : (
                        history.map((item) => (
                          <tr
                            key={item.id}
                            className="border-t border-[#E8EEF2] hover:bg-[#F8FAFC]"
                          >
                            <td className="p-4 font-semibold text-[#345A70]">
                              {item.template}
                            </td>

                            <td className="p-4">{item.channel}</td>

                            <td className="p-4">{item.recipient}</td>

                            <td className="p-4 text-[#71808B]">
                              {item.date}
                            </td>

                            <td className="p-4">
                              <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Schedule Overview */}
        <section className="rounded-2xl border border-[#DCE7EF] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock size={20} className="text-[#638BA1]" />
            <h2 className="font-bold text-[#345A70]">
              Schedule Overview
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label: "Immediately",
                count: templates.filter(
                  (item) => item.schedule === "Immediately"
                ).length,
              },
              {
                label: "1 day before",
                count: templates.filter(
                  (item) => item.schedule === "1 day before"
                ).length,
              },
              {
                label: "Scheduled",
                count: templates.filter(
                  (item) => item.schedule === "Scheduled"
                ).length,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-[#F3F8FC] p-4"
              >
                <p className="text-xs text-[#71808B]">{item.label}</p>
                <p className="mt-2 text-2xl font-bold text-[#345A70]">
                  {item.count}
                </p>
                <p className="mt-1 text-[10px] text-[#9AA7B1]">
                  Templates
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Create / Edit Modal */}
        {modal === "editor" && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071739]/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 flex items-center justify-between border-b border-[#E8EEF2] bg-white p-5">
                <div>
                  <h2 className="font-bold text-[#345A70]">
                    {selectedTemplate ? "Edit Template" : "Create New Template"}
                  </h2>
                  <p className="mt-1 text-xs text-[#71808B]">
                    Configure your notification message.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={saveTemplate} className="space-y-4 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold">
                      Template Name *
                    </label>
                    <input
                      required
                      value={formData.name}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          name: event.target.value,
                        })
                      }
                      placeholder="Enter template name"
                      className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm outline-none focus:border-[#638BA1]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          category: event.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE7EF] bg-white p-3 text-sm"
                    >
                      <option>General</option>
                      <option>Student</option>
                      <option>Academic</option>
                      <option>Finance</option>
                      <option>Support</option>
                      <option>System</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold">
                      Channel
                    </label>
                    <select
                      value={formData.channel}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          channel: event.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE7EF] bg-white p-3 text-sm"
                    >
                      <option>Email</option>
                      <option>SMS</option>
                      <option>Push</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold">
                      Schedule
                    </label>
                    <select
                      value={formData.schedule}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          schedule: event.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE7EF] bg-white p-3 text-sm"
                    >
                      <option>Immediately</option>
                      <option>1 day before</option>
                      <option>Scheduled</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Subject
                  </label>
                  <input
                    value={formData.subject}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        subject: event.target.value,
                      })
                    }
                    placeholder="Notification subject"
                    className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm outline-none focus:border-[#638BA1]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={formData.message}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        message: event.target.value,
                      })
                    }
                    placeholder="Write your notification message..."
                    className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm leading-6 outline-none focus:border-[#638BA1]"
                  />

                  <p className="mt-2 text-[10px] text-[#71808B]">
                    You can use variables such as {"{{student_name}}"},{" "}
                    {"{{course_name}}"} and {"{{exam_date}}"}.
                  </p>
                </div>

                <Toggle
                  label="Activate Template"
                  description="Enable this template after saving."
                  checked={formData.active}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      active: value,
                    })
                  }
                />

                <div className="flex justify-end gap-3 border-t border-[#E8EEF2] pt-4">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-xl border border-[#DCE7EF] px-5 py-2.5 text-sm font-semibold text-[#345A70]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-xl bg-[#345A70] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#29485A]"
                  >
                    <Save size={16} />
                    Save Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Preview Modal */}
        {modal === "preview" && selectedTemplate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071739]/50 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E8EEF2] p-5">
                <div className="flex items-center gap-2">
                  <Eye size={19} className="text-[#638BA1]" />
                  <h2 className="font-bold text-[#345A70]">
                    Template Preview
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <p className="text-xs text-[#71808B]">Template Name</p>
                  <p className="mt-1 font-bold text-[#345A70]">
                    {selectedTemplate.name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#71808B]">Subject</p>
                  <p className="mt-1 text-sm font-semibold">
                    {selectedTemplate.subject || "No subject"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F3F8FC] p-5">
                  <p className="mb-3 text-xs font-bold text-[#345A70]">
                    MESSAGE
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-[#526777]">
                    {selectedTemplate.message}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#71808B]">
                  <span>Channel: {selectedTemplate.channel}</span>
                  <span>Schedule: {selectedTemplate.schedule}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="w-full rounded-xl bg-[#345A70] py-3 text-sm font-semibold text-white"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Test Modal */}
        {modal === "test" && selectedTemplate && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071739]/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-bold text-[#345A70]">
                  Test Notification
                </h2>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg p-2 hover:bg-gray-100"
                >
                  <X size={19} />
                </button>
              </div>

              <p className="mb-4 text-sm text-[#71808B]">
                Test the template:{" "}
                <strong className="text-[#345A70]">
                  {selectedTemplate.name}
                </strong>
              </p>

              <label className="mb-2 block text-xs font-semibold">
                Recipient
              </label>

              <input
                value={testRecipient}
                onChange={(event) => setTestRecipient(event.target.value)}
                placeholder="Enter recipient name or address"
                className="w-full rounded-xl border border-[#DCE7EF] p-3 text-sm outline-none focus:border-[#638BA1]"
              />

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-xl border border-[#DCE7EF] px-4 py-2.5 text-sm font-semibold text-[#345A70]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sendTest(selectedTemplate);
                    setModal(null);
                  }}
                  className="flex items-center gap-2 rounded-xl bg-[#345A70] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Send size={16} />
                  Run Test
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
