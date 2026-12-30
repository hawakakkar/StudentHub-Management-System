import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Megaphone,
  Search,
  Plus,
  Mail,
  Users,
  CheckCircle,
  Eye,
  Pencil,
  Trash2,
  X,
  Send,
  Filter,
  ChevronDown,
  Bell,
  Calendar,
  FileText,
  MessageSquare,
  Zap,
  Info,
  AlertCircle,
  BookOpen,
  Star,
  Clock,
  LayoutTemplate,
  MoreHorizontal,
} from "lucide-react";

// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================

const ANNOUNCEMENTS_KEY = "edusphere_announcements";
const MESSAGES_KEY = "edusphere_messages";
const TEMPLATES_KEY = "edusphere_message_templates";

const readStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return [];
  }
};

const saveStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
  }
};

const getToday = () => new Date().toISOString();

const createId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// ==========================================
// COLORS
// ==========================================

const COLORS = {
  primary: "#2d526f",
  secondary: "#5f839b",
  light: "#c4d8e7",
  dark: "#263F52",
  accent: "#A68868",
  background: "#f3f7fa",
  white: "#ffffff",
};

// ==========================================
// CHART COMPONENTS
// ==========================================

function AnnouncementsChart({ announcements, messages }) {
  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();

      date.setDate(date.getDate() - (6 - index));

      return {
        date,
        label: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      };
    });
  }, []);

  const chartData = days.map(({ date, label }) => {
    const dateKey = date.toDateString();

    return {
      day: label,
      announcements: announcements.filter(
        (item) => new Date(item.createdAt).toDateString() === dateKey,
      ).length,
      messages: messages.filter(
        (item) => new Date(item.createdAt).toDateString() === dateKey,
      ).length,
    };
  });

  const maxValue = Math.max(
    1,
    ...chartData.map((item) => Math.max(item.announcements, item.messages)),
  );

  const width = 680;
  const height = 210;
  const left = 42;
  const right = 12;
  const top = 18;
  const bottom = 35;

  const getX = (index) =>
    left + (index * (width - left - right)) / (chartData.length - 1);

  const getY = (value) =>
    height - bottom - (value / maxValue) * (height - top - bottom);

  const getPoints = (key) =>
    chartData
      .map((item, index) => `${getX(index)},${getY(item[key])}`)
      .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[220px] w-full overflow-visible"
      preserveAspectRatio="none"
    >
      {[0, 1, 2, 3, 4].map((step) => {
        const value = Math.ceil((maxValue / 4) * step);
        const y = getY(value);

        return (
          <g key={step}>
            <line
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="#c4d8e7"
              strokeDasharray="4 4"
              opacity="0.7"
            />

            <text
              x="30"
              y={y + 4}
              textAnchor="end"
              fill="#5f839b"
              fontSize="12"
            >
              {value}
            </text>
          </g>
        );
      })}

      <polyline
        points={getPoints("announcements")}
        fill="none"
        stroke="#5f839b"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <polyline
        points={getPoints("messages")}
        fill="none"
        stroke="#A68868"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {["announcements", "messages"].map((key) =>
        chartData.map((item, index) => {
          const color = key === "announcements" ? "#5f839b" : "#A68868";

          return (
            <circle
              key={`${key}-${index}`}
              cx={getX(index)}
              cy={getY(item[key])}
              r="4"
              fill="white"
              stroke={color}
              strokeWidth="2.5"
            />
          );
        }),
      )}

      {chartData.map((item, index) => (
        <text
          key={item.day}
          x={getX(index)}
          y={height - 7}
          textAnchor="middle"
          fill="#5f839b"
          fontSize="11"
        >
          {item.day}
        </text>
      ))}
    </svg>
  );
}

function MessageDonut({ messages }) {
  const types = [
    {
      name: "System Notifications",
      color: "#5f839b",
      value: messages.filter((m) => m.type === "System Notification").length,
    },
    {
      name: "Course Updates",
      color: "#8dbfaf",
      value: messages.filter((m) => m.type === "Course Update").length,
    },
    {
      name: "General Messages",
      color: "#A68868",
      value: messages.filter((m) => m.type === "General Message").length,
    },
    {
      name: "Other",
      color: "#c4d8e7",
      value: messages.filter((m) => m.type === "Other").length,
    },
  ];

  const total = messages.length;
  const circumference = 471;

  let currentOffset = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
          <circle
            cx="100"
            cy="100"
            r="75"
            fill="none"
            stroke="#edf3f7"
            strokeWidth="25"
          />

          {types.map((item) => {
            const percentage = total ? (item.value / total) * 100 : 0;

            const dash = (percentage / 100) * circumference;
            const offset = currentOffset;

            currentOffset += dash;

            if (!item.value) return null;

            return (
              <circle
                key={item.name}
                cx="100"
                cy="100"
                r="75"
                fill="none"
                stroke={item.color}
                strokeWidth="25"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={-offset}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-[#263F52]">{total}</span>
          <span className="text-xs text-[#5f839b]">Total Messages</span>
        </div>
      </div>

      <div className="w-full max-w-[230px] space-y-4">
        {types.map((item) => {
          const percentage = total
            ? ((item.value / total) * 100).toFixed(1)
            : "0.0";

          return (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 text-xs text-[#2d526f]">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.name}
              </span>

              <span className="text-xs font-bold text-[#263F52]">
                {percentage}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// SMALL COMPONENTS
// ==========================================

function StatCard({ icon: Icon, title, value, color, description }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#c4d8e7]/60 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: `${color}20` }}
      >
        <Icon className="h-7 w-7" style={{ color }} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#5f839b]">{title}</p>

        <div className="mt-1 text-2xl font-bold text-[#263F52]">{value}</div>

        <p className="mt-0.5 text-[10px] text-[#5f839b]">{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Published: "bg-[#e7f4ef] text-[#438a70]",
    Draft: "bg-[#edf3f7] text-[#5f839b]",
    Scheduled: "bg-[#f5eee5] text-[#A68868]",
    Sent: "bg-[#e7f4ef] text-[#438a70]",
    Read: "bg-[#e7f4ef] text-[#438a70]",
    Unread: "bg-[#f5eee5] text-[#A68868]",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function TypeBadge({ type }) {
  const styles = {
    Important: "bg-[#f5eee5] text-[#A68868]",
    Info: "bg-[#edf3f7] text-[#2d526f]",
    Notice: "bg-[#e7f4ef] text-[#438a70]",
    General: "bg-[#edf3f7] text-[#5f839b]",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[type] || "bg-[#edf3f7] text-[#5f839b]"
      }`}
    >
      {type}
    </span>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#edf3f7]">
        <Icon className="h-7 w-7 text-[#5f839b]" />
      </div>

      <h3 className="font-semibold text-[#263F52]">{title}</h3>

      <p className="mt-1 max-w-xs text-xs leading-6 text-[#5f839b]">
        {description}
      </p>
    </div>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function AnnouncementsMessages() {
  const [announcements, setAnnouncements] = useState(() =>
    readStorage(ANNOUNCEMENTS_KEY),
  );

  const [messages, setMessages] = useState(() => readStorage(MESSAGES_KEY));

  const [templates, setTemplates] = useState(() => readStorage(TEMPLATES_KEY));

  const [activeTab, setActiveTab] = useState("Announcements");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [period, setPeriod] = useState("Last 7 Days");

  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);

  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  const [selectedItem, setSelectedItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedType, setSelectedType] = useState("Announcements");

  const emptyAnnouncement = {
    title: "",
    type: "Info",
    content: "",
    audience: "All Students",
    status: "Draft",
    publishDate: "",
  };

  const emptyMessage = {
    recipient: "",
    subject: "",
    type: "General Message",
    content: "",
    status: "Sent",
  };

  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncement);

  const [messageForm, setMessageForm] = useState(emptyMessage);

  const [templateForm, setTemplateForm] = useState({
    name: "",
    subject: "",
    content: "",
  });

  // ==========================================
  // SAVE DATA TO LOCAL STORAGE
  // ==========================================

  useEffect(() => {
    saveStorage(ANNOUNCEMENTS_KEY, announcements);
  }, [announcements]);

  useEffect(() => {
    saveStorage(MESSAGES_KEY, messages);
  }, [messages]);

  useEffect(() => {
    saveStorage(TEMPLATES_KEY, templates);
  }, [templates]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const stats = useMemo(() => {
    const totalAnnouncements = announcements.length;
    const totalMessages = messages.length;

    const published = announcements.filter(
      (item) => item.status === "Published",
    ).length;

    const activeRecipients = announcements
      .filter((item) => item.status === "Published")
      .reduce((total, item) => total + (Number(item.recipients) || 0), 0);

    const readMessages = messages.filter((item) => item.isRead === true).length;

    const readRate = totalMessages
      ? ((readMessages / totalMessages) * 100).toFixed(1)
      : "0.0";

    return {
      totalAnnouncements,
      totalMessages,
      published,
      activeRecipients,
      readRate,
    };
  }, [announcements, messages]);

  // ==========================================
  // FILTERING
  // ==========================================

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title?.toLowerCase().includes(query) ||
        item.type?.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [announcements, search, statusFilter]);

  const filteredMessages = useMemo(() => {
    return messages.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.subject?.toLowerCase().includes(query) ||
        item.recipient?.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [messages, search, statusFilter]);

  const recentAnnouncements = [...filteredAnnouncements]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  const recentMessages = [...filteredMessages]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  // ==========================================
  // ANNOUNCEMENT ACTIONS
  // ==========================================

  const openCreateAnnouncement = () => {
    setEditingItem(null);
    setAnnouncementForm(emptyAnnouncement);
    setShowAnnouncementModal(true);
  };

  const openEditAnnouncement = (item) => {
    setEditingItem(item);

    setAnnouncementForm({
      title: item.title || "",
      type: item.type || "Info",
      content: item.content || "",
      audience: item.audience || "All Students",
      status: item.status || "Draft",
      publishDate: item.publishDate || "",
    });

    setShowAnnouncementModal(true);
    setSelectedItem(null);
  };

  const handleSaveAnnouncement = (e) => {
    e.preventDefault();

    if (editingItem) {
      setAnnouncements((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                ...announcementForm,
                updatedAt: getToday(),
              }
            : item,
        ),
      );
    } else {
      const announcement = {
        ...announcementForm,
        id: createId("ANN"),
        recipients: 0,
        createdAt: getToday(),
        updatedAt: getToday(),
      };

      setAnnouncements((prev) => [announcement, ...prev]);
    }

    setAnnouncementForm(emptyAnnouncement);
    setEditingItem(null);
    setShowAnnouncementModal(false);
  };

  const deleteAnnouncement = (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) {
      return;
    }

    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
    setSelectedItem(null);
  };

  const publishAnnouncement = (id) => {
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "Published",
              publishedAt: getToday(),
              updatedAt: getToday(),
            }
          : item,
      ),
    );

    setSelectedItem(null);
  };

  // ==========================================
  // MESSAGE ACTIONS
  // ==========================================

  const openCreateMessage = () => {
    setMessageForm(emptyMessage);
    setShowMessageModal(true);
  };

  const handleSaveMessage = (e) => {
    e.preventDefault();

    const message = {
      ...messageForm,
      id: createId("MSG"),
      createdAt: getToday(),
      isRead: false,
    };

    setMessages((prev) => [message, ...prev]);

    setMessageForm(emptyMessage);
    setShowMessageModal(false);
  };

  const deleteMessage = (id) => {
    if (!window.confirm("Are you sure you want to delete this message?")) {
      return;
    }

    setMessages((prev) => prev.filter((item) => item.id !== id));
    setSelectedItem(null);
  };

  const markMessageRead = (id) => {
    setMessages((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              isRead: true,
              status: "Read",
              readAt: getToday(),
            }
          : item,
      ),
    );

    setSelectedItem((prev) =>
      prev?.id === id ? { ...prev, isRead: true, status: "Read" } : prev,
    );
  };

  // ==========================================
  // TEMPLATE ACTIONS
  // ==========================================

  const handleSaveTemplate = (e) => {
    e.preventDefault();

    const template = {
      ...templateForm,
      id: createId("TPL"),
      createdAt: getToday(),
    };

    setTemplates((prev) => [template, ...prev]);

    setTemplateForm({
      name: "",
      subject: "",
      content: "",
    });
  };

  const deleteTemplate = (id) => {
    setTemplates((prev) => prev.filter((item) => item.id !== id));
  };

  const useTemplate = (template) => {
    setMessageForm((prev) => ({
      ...prev,
      subject: template.subject,
      content: template.content,
    }));

    setShowTemplateModal(false);
    setShowMessageModal(true);
  };

  // ==========================================
  // QUICK ACTIONS
  // ==========================================

  const showAllAnnouncements = () => {
    setActiveTab("Announcements");
    setSearch("");
    setStatusFilter("All");
  };

  const showAllMessages = () => {
    setActiveTab("Messages");
    setSearch("");
    setStatusFilter("All");
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <AdminLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#f3f7fa] p-4 sm:p-6 lg:p-8">
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-96 rounded-full bg-[#c4d8e7] opacity-30 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-[1600px]">
          {/* PAGE HEADER */}

          <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] shadow-lg shadow-[#c4d8e7]">
                <Megaphone className="h-12 w-12 text-white" />
              </div>

              <div>
                <p className="text-sm font-medium text-[#5f839b]">
                  Communication Center
                </p>

                <h1 className="mt-1 text-2xl font-bold text-[#263F52] sm:text-3xl">
                  Announcements & Messages
                </h1>

                <p className="mt-1 text-sm text-[#5f839b]">
                  Manage announcements and messages
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openCreateAnnouncement}
              className="flex items-center justify-center gap-2 self-start rounded-xl bg-[#2d526f] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#263F52] xl:self-center"
            >
              <Plus className="h-5 w-5" />
              New Announcement
            </button>
          </div>

          {/* STATISTICS */}

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Megaphone}
              title="Total Announcements"
              value={stats.totalAnnouncements}
              color="#5f839b"
              description="All saved announcements"
            />

            <StatCard
              icon={Mail}
              title="Total Messages"
              value={stats.totalMessages}
              color="#2d526f"
              description="All saved messages"
            />

            <StatCard
              icon={Users}
              title="Active Recipients"
              value={stats.activeRecipients.toLocaleString()}
              color="#A68868"
              description="Recorded published recipients"
            />

            <StatCard
              icon={CheckCircle}
              title="Read Rate"
              value={`${stats.readRate}%`}
              color="#5f839b"
              description="Based on recorded read messages"
            />
          </div>

          {/* CHARTS */}

          <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* ANNOUNCEMENTS OVERVIEW */}

            <div className="rounded-2xl border border-[#c4d8e7]/70 bg-white p-5 shadow-sm xl:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#263F52]">
                  <Megaphone className="h-6 w-6 text-[#5f839b]" />
                  Announcements Overview
                </h2>

                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="rounded-lg border border-[#c4d8e7] bg-white px-3 py-2 text-xs font-medium text-[#2d526f] outline-none focus:border-[#5f839b]"
                >
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                  <option>Last 6 Months</option>
                  <option>This Year</option>
                </select>
              </div>

              <div className="mb-3 flex flex-wrap justify-center gap-5 text-xs font-medium text-[#5f839b]">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5f839b]" />
                  Announcements
                </span>

                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#A68868]" />
                  Messages
                </span>
              </div>

              <AnnouncementsChart
                announcements={announcements}
                messages={messages}
              />

              <p className="mt-2 text-center text-[10px] text-[#5f839b]">
                Daily records from the last 7 days
              </p>
            </div>

            {/* MESSAGE TYPES */}

            <div className="rounded-2xl border border-[#c4d8e7]/70 bg-white p-5 shadow-sm xl:col-span-5">
              <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-[#263F52]">
                <MessageSquare className="h-6 w-6 text-[#5f839b]" />
                Message Types
              </h2>

              <MessageDonut messages={messages} />
            </div>
          </div>

          {/* MAIN CONTENT */}

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* TABLE */}

            <div className="min-w-0 overflow-hidden rounded-2xl border border-[#c4d8e7]/70 bg-white p-4 shadow-sm xl:col-span-9">
              <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#263F52]">
                    <FileText className="h-6 w-6 text-[#5f839b]" />
                    Recent {activeTab}
                  </h2>

                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("Announcements");
                        setStatusFilter("All");
                      }}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                        activeTab === "Announcements"
                          ? "bg-[#2d526f] text-white"
                          : "bg-[#edf3f7] text-[#5f839b] hover:bg-[#c4d8e7]"
                      }`}
                    >
                      Announcements ({announcements.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("Messages");
                        setStatusFilter("All");
                      }}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                        activeTab === "Messages"
                          ? "bg-[#2d526f] text-white"
                          : "bg-[#edf3f7] text-[#5f839b] hover:bg-[#c4d8e7]"
                      }`}
                    >
                      Messages ({messages.length})
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-0 flex-1 sm:w-52">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5f839b]" />

                    <input
                      type="text"
                      placeholder="Search..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-lg border border-[#c4d8e7] py-2 pl-9 pr-3 text-xs text-[#263F52] outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-[#c4d8e7] bg-white px-3 py-2 text-xs text-[#2d526f] outline-none focus:border-[#5f839b]"
                  >
                    <option value="All">All Status</option>

                    {activeTab === "Announcements" ? (
                      <>
                        <option value="Published">Published</option>
                        <option value="Draft">Draft</option>
                        <option value="Scheduled">Scheduled</option>
                      </>
                    ) : (
                      <>
                        <option value="Sent">Sent</option>
                        <option value="Read">Read</option>
                        <option value="Unread">Unread</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* ANNOUNCEMENTS TABLE */}

              {activeTab === "Announcements" && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="bg-[#edf3f7] text-xs font-bold text-[#263F52]">
                        <th className="rounded-l-lg px-3 py-3">Title</th>
                        <th className="px-3 py-3">Type</th>
                        <th className="px-3 py-3">Published On</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="rounded-r-lg px-3 py-3 text-center">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#edf3f7]">
                      {recentAnnouncements.map((item) => (
                        <tr
                          key={item.id}
                          className="text-xs transition hover:bg-[#f3f7fa]"
                        >
                          <td className="max-w-[250px] px-3 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3f7]">
                                <Megaphone className="h-4 w-4 text-[#5f839b]" />
                              </div>

                              <span className="truncate font-semibold text-[#2d526f]">
                                {item.title}
                              </span>
                            </div>
                          </td>

                          <td className="px-3 py-4">
                            <TypeBadge type={item.type} />
                          </td>

                          <td className="whitespace-nowrap px-3 py-4 text-[#5f839b]">
                            {formatDate(item.publishedAt || item.createdAt)}
                          </td>

                          <td className="px-3 py-4">
                            <StatusBadge status={item.status} />
                          </td>

                          <td className="px-3 py-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedItem({
                                  ...item,
                                  recordType: "announcement",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#c4d8e7] px-3 py-1.5 text-xs font-semibold text-[#2d526f] transition hover:bg-[#edf3f7]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}

                      {recentAnnouncements.length === 0 && (
                        <tr>
                          <td colSpan="5">
                            <EmptyState
                              icon={Megaphone}
                              title="No announcements found"
                              description="Create your first announcement to share important information with students."
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* MESSAGES TABLE */}

              {activeTab === "Messages" && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="bg-[#edf3f7] text-xs font-bold text-[#263F52]">
                        <th className="rounded-l-lg px-3 py-3">Subject</th>
                        <th className="px-3 py-3">Recipient</th>
                        <th className="px-3 py-3">Type</th>
                        <th className="px-3 py-3">Date</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="rounded-r-lg px-3 py-3 text-center">
                          Actions
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#edf3f7]">
                      {recentMessages.map((item) => (
                        <tr
                          key={item.id}
                          className="text-xs transition hover:bg-[#f3f7fa]"
                        >
                          <td className="max-w-[200px] px-3 py-4">
                            <span className="truncate font-semibold text-[#2d526f]">
                              {item.subject}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-3 py-4 text-[#5f839b]">
                            {item.recipient}
                          </td>

                          <td className="px-3 py-4 text-[#5f839b]">
                            {item.type}
                          </td>

                          <td className="whitespace-nowrap px-3 py-4 text-[#5f839b]">
                            {formatDate(item.createdAt)}
                          </td>

                          <td className="px-3 py-4">
                            <StatusBadge
                              status={item.isRead ? "Read" : "Unread"}
                            />
                          </td>

                          <td className="px-3 py-4 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedItem({
                                  ...item,
                                  recordType: "message",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#c4d8e7] px-3 py-1.5 text-xs font-semibold text-[#2d526f] transition hover:bg-[#edf3f7]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}

                      {recentMessages.length === 0 && (
                        <tr>
                          <td colSpan="6">
                            <EmptyState
                              icon={Mail}
                              title="No messages found"
                              description="Send your first message to communicate with students."
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf3f7] pt-4">
                <p className="text-xs text-[#5f839b]">
                  Showing{" "}
                  {activeTab === "Announcements"
                    ? recentAnnouncements.length
                    : recentMessages.length}{" "}
                  of{" "}
                  {activeTab === "Announcements"
                    ? filteredAnnouncements.length
                    : filteredMessages.length}{" "}
                  records
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                  }}
                  className="text-xs font-semibold text-[#2d526f] hover:underline"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* QUICK ACTIONS */}

            <div className="rounded-2xl border border-[#c4d8e7]/70 bg-white p-4 shadow-sm xl:col-span-3">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#263F52]">
                <Zap className="h-6 w-6 text-[#A68868]" />
                Quick Actions
              </h2>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={openCreateAnnouncement}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-medium text-[#2d526f] transition hover:bg-[#c4d8e7]"
                >
                  <Megaphone className="h-5 w-5 text-[#5f839b]" />
                  Create Announcement
                </button>
                <button
                  type="button"
                  onClick={openCreateMessage}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-medium text-[#2d526f] transition hover:bg-[#c4d8e7]"
                >
                  <Mail className="h-5 w-5 text-[#5f839b]" />
                  Send Message
                </button>

                <button
                  type="button"
                  onClick={() => setShowTemplateModal(true)}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-medium text-[#2d526f] transition hover:bg-[#c4d8e7]"
                >
                  <LayoutTemplate className="h-5 w-5 text-[#5f839b]" />
                  Manage Templates
                </button>

                <button
                  type="button"
                  onClick={showAllMessages}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-medium text-[#2d526f] transition hover:bg-[#c4d8e7]"
                >
                  <MessageSquare className="h-5 w-5 text-[#5f839b]" />
                  View All Messages
                </button>

                <button
                  type="button"
                  onClick={showAllAnnouncements}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-medium text-[#2d526f] transition hover:bg-[#c4d8e7]"
                >
                  <FileText className="h-5 w-5 text-[#5f839b]" />
                  View All Announcements
                </button>
              </div>

              <div className="mt-5 rounded-xl bg-gradient-to-br from-[#c4d8e7] to-[#edf3f7] p-4">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-7 w-7 text-[#2d526f]" />

                  <h3 className="font-bold text-[#263F52]">
                    Communication Center
                  </h3>
                </div>

                <p className="mt-2 text-xs leading-6 text-[#2d526f]">
                  Manage announcements and communicate with your students from
                  one place.
                </p>

                <p className="mt-3 text-[10px] text-[#5f839b]">
                  {announcements.length} announcements · {messages.length}{" "}
                  messages
                </p>
              </div>
            </div>
          </div>

          {/* REPORTS */}

          <div
            id="announcement-reports"
            className="mt-6 rounded-2xl border border-[#c4d8e7]/70 bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#263F52]">
              <FileText className="h-6 w-6 text-[#5f839b]" />
              Communication Reports
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#edf3f7] p-4">
                <p className="text-xs text-[#5f839b]">
                  Published Announcements
                </p>

                <p className="mt-2 text-2xl font-bold text-[#2d526f]">
                  {stats.published}
                </p>
              </div>

              <div className="rounded-xl bg-[#f5eee5] p-4">
                <p className="text-xs text-[#A68868]">Draft Announcements</p>

                <p className="mt-2 text-2xl font-bold text-[#A68868]">
                  {announcements.filter((a) => a.status === "Draft").length}
                </p>
              </div>

              <div className="rounded-xl bg-[#edf3f7] p-4">
                <p className="text-xs text-[#5f839b]">Unread Messages</p>

                <p className="mt-2 text-2xl font-bold text-[#2d526f]">
                  {messages.filter((m) => !m.isRead).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================
            CREATE / EDIT ANNOUNCEMENT MODAL
        ====================================== */}

        {showAnnouncementModal && (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#263F52]/60 p-4 backdrop-blur-sm"
            onClick={() => setShowAnnouncementModal(false)}
          >
            <div
              className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#5f839b]">
                    COMMUNICATION CENTER
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#263F52]">
                    {editingItem ? "Edit Announcement" : "New Announcement"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAnnouncementModal(false)}
                  className="rounded-lg p-2 text-[#5f839b] hover:bg-[#edf3f7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Announcement Title *
                  </label>

                  <input
                    required
                    value={announcementForm.title}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        title: e.target.value,
                      })
                    }
                    placeholder="Enter announcement title"
                    className="w-full rounded-xl border border-[#c4d8e7] bg-[#f8fafc] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                      Announcement Type
                    </label>

                    <select
                      value={announcementForm.type}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          type: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                    >
                      <option>Info</option>
                      <option>Important</option>
                      <option>Notice</option>
                      <option>General</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                      Target Audience
                    </label>

                    <select
                      value={announcementForm.audience}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          audience: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                    >
                      <option>All Students</option>
                      <option>Active Students</option>
                      <option>New Students</option>
                      <option>Instructors</option>
                      <option>All Users</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Announcement Content *
                  </label>

                  <textarea
                    required
                    rows={5}
                    value={announcementForm.content}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="Write your announcement..."
                    className="w-full resize-none rounded-xl border border-[#c4d8e7] bg-[#f8fafc] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                      Status
                    </label>

                    <select
                      value={announcementForm.status}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          status: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                    >
                      <option>Draft</option>
                      <option>Published</option>
                      <option>Scheduled</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                      Schedule Date
                    </label>

                    <input
                      type="datetime-local"
                      value={announcementForm.publishDate}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          publishDate: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#263F52]"
                  >
                    <Plus className="h-4 w-4" />
                    {editingItem ? "Save Changes" : "Save Announcement"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAnnouncementModal(false)}
                    className="rounded-xl border border-[#c4d8e7] px-5 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#edf3f7]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================
            SEND MESSAGE MODAL
        ====================================== */}

        {showMessageModal && (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#263F52]/60 p-4 backdrop-blur-sm"
            onClick={() => setShowMessageModal(false)}
          >
            <div
              className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#5f839b]">
                    COMMUNICATION CENTER
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#263F52]">
                    Send New Message
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMessageModal(false)}
                  className="rounded-lg p-2 text-[#5f839b] hover:bg-[#edf3f7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveMessage} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Recipient *
                  </label>

                  <input
                    required
                    value={messageForm.recipient}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        recipient: e.target.value,
                      })
                    }
                    placeholder="Enter recipient name or email"
                    className="w-full rounded-xl border border-[#c4d8e7] bg-[#f8fafc] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Subject *
                  </label>

                  <input
                    required
                    value={messageForm.subject}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Enter message subject"
                    className="w-full rounded-xl border border-[#c4d8e7] bg-[#f8fafc] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Message Type
                  </label>

                  <select
                    value={messageForm.type}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        type: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                  >
                    <option>General Message</option>
                    <option>System Notification</option>
                    <option>Course Update</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Message Content *
                  </label>

                  <textarea
                    required
                    rows={5}
                    value={messageForm.content}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="Write your message..."
                    className="w-full resize-none rounded-xl border border-[#c4d8e7] bg-[#f8fafc] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#263F52]"
                  >
                    <Send className="h-4 w-4" />
                    Save Message
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowMessageModal(false)}
                    className="rounded-xl border border-[#c4d8e7] px-5 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#edf3f7]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================
            MESSAGE TEMPLATES MODAL
        ====================================== */}

        {showTemplateModal && (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#263F52]/60 p-4 backdrop-blur-sm"
            onClick={() => setShowTemplateModal(false)}
          >
            <div
              className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#5f839b]">
                    COMMUNICATION CENTER
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#263F52]">
                    Message Templates
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTemplateModal(false)}
                  className="rounded-lg p-2 text-[#5f839b] hover:bg-[#edf3f7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveTemplate}
                className="mb-5 space-y-3 rounded-xl bg-[#edf3f7] p-4"
              >
                <h3 className="text-sm font-bold text-[#263F52]">
                  Create New Template
                </h3>

                <input
                  required
                  value={templateForm.name}
                  onChange={(e) =>
                    setTemplateForm({
                      ...templateForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Template name"
                  className="w-full rounded-lg border border-[#c4d8e7] bg-white px-3 py-2.5 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                />

                <input
                  required
                  value={templateForm.subject}
                  onChange={(e) =>
                    setTemplateForm({
                      ...templateForm,
                      subject: e.target.value,
                    })
                  }
                  placeholder="Message subject"
                  className="w-full rounded-lg border border-[#c4d8e7] bg-white px-3 py-2.5 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                />

                <textarea
                  required
                  rows={3}
                  value={templateForm.content}
                  onChange={(e) =>
                    setTemplateForm({
                      ...templateForm,
                      content: e.target.value,
                    })
                  }
                  placeholder="Template content"
                  className="w-full resize-none rounded-lg border border-[#c4d8e7] bg-white px-3 py-2.5 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                />

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-[#2d526f] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#263F52]"
                >
                  <Plus className="h-4 w-4" />
                  Save Template
                </button>
              </form>

              <div className="max-h-64 space-y-3 overflow-y-auto">
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className="rounded-xl border border-[#c4d8e7] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-[#263F52]">
                          {template.name}
                        </h3>

                        <p className="mt-1 text-xs font-semibold text-[#5f839b]">
                          {template.subject}
                        </p>

                        <p className="mt-2 text-xs leading-6 text-[#5f839b]">
                          {template.content}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteTemplate(template.id)}
                        className="rounded-lg p-2 text-[#A68868] hover:bg-[#f5eee5]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => useTemplate(template)}
                      className="mt-3 rounded-lg bg-[#edf3f7] px-3 py-2 text-xs font-semibold text-[#2d526f] hover:bg-[#c4d8e7]"
                    >
                      Use This Template
                    </button>
                  </div>
                ))}

                {templates.length === 0 && (
                  <EmptyState
                    icon={LayoutTemplate}
                    title="No templates yet"
                    description="Create a template above to reuse your messages."
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================================
            DETAILS MODAL
        ====================================== */}

        {selectedItem && (
          <div
            className="fixed inset-0 z-[210] flex items-center justify-center overflow-y-auto bg-[#263F52]/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <div
              className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#5f839b]">
                    {selectedItem.recordType === "announcement"
                      ? "ANNOUNCEMENT DETAILS"
                      : "MESSAGE DETAILS"}
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#263F52]">
                    {selectedItem.recordType === "announcement"
                      ? selectedItem.title
                      : selectedItem.subject}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="rounded-lg p-2 text-[#5f839b] hover:bg-[#edf3f7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#c4d8e7] p-3">
                  <p className="text-xs text-[#5f839b]">Type</p>

                  <p className="mt-1 text-sm font-semibold text-[#2d526f]">
                    {selectedItem.type}
                  </p>
                </div>

                <div className="rounded-xl border border-[#c4d8e7] p-3">
                  <p className="text-xs text-[#5f839b]">Created</p>

                  <p className="mt-1 text-sm font-semibold text-[#2d526f]">
                    {formatDate(selectedItem.createdAt)}
                  </p>
                </div>

                {selectedItem.recordType === "announcement" ? (
                  <>
                    <div className="rounded-xl border border-[#c4d8e7] p-3">
                      <p className="text-xs text-[#5f839b]">Audience</p>

                      <p className="mt-1 text-sm font-semibold text-[#2d526f]">
                        {selectedItem.audience}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#c4d8e7] p-3">
                      <p className="text-xs text-[#5f839b]">Status</p>

                      <div className="mt-1">
                        <StatusBadge status={selectedItem.status} />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl border border-[#c4d8e7] p-3">
                      <p className="text-xs text-[#5f839b]">Recipient</p>

                      <p className="mt-1 break-all text-sm font-semibold text-[#2d526f]">
                        {selectedItem.recipient}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#c4d8e7] p-3">
                      <p className="text-xs text-[#5f839b]">Status</p>

                      <div className="mt-1">
                        <StatusBadge
                          status={selectedItem.isRead ? "Read" : "Unread"}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold text-[#2d526f]">
                  Content
                </p>

                <p className="rounded-xl bg-[#edf3f7] p-4 text-sm leading-7 text-[#2d526f]">
                  {selectedItem.content}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {selectedItem.recordType === "announcement" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditAnnouncement(selectedItem)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-semibold text-[#2d526f] hover:bg-[#c4d8e7]"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>

                    {selectedItem.status !== "Published" && (
                      <button
                        type="button"
                        onClick={() => publishAnnouncement(selectedItem.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-4 py-3 text-sm font-semibold text-white hover:bg-[#263F52]"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Publish
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteAnnouncement(selectedItem.id)}
                      className="rounded-xl bg-[#f5eee5] px-4 py-3 text-sm font-semibold text-[#A68868] hover:bg-[#eadbc9]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    {!selectedItem.isRead && (
                      <button
                        type="button"
                        onClick={() => markMessageRead(selectedItem.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#edf3f7] px-4 py-3 text-sm font-semibold text-[#2d526f] hover:bg-[#c4d8e7]"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Mark as Read
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteMessage(selectedItem.id)}
                      className="rounded-xl bg-[#f5eee5] px-4 py-3 text-sm font-semibold text-[#A68868] hover:bg-[#eadbc9]"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="rounded-xl border border-[#c4d8e7] px-5 py-3 text-sm font-semibold text-[#2d526f] hover:bg-[#edf3f7]"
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
