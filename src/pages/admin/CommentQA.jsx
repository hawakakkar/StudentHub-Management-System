import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  HelpCircle,
  CheckCircle2,
  Clock,
  Search,
  Eye,
  Send,
  Trash2,
  X,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  Zap,
  Headphones,
  MessageCircle,
  Mail,
  Filter,
  EyeOff,
  RefreshCw,
  User,
  Calendar,
  BookOpen,
  Reply,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";

import {
  loadMessages,
  updateMessage,
  deleteMessage,
  addReply,
  MESSAGE_TYPES,
  MESSAGE_STATUSES,
} from "../../utils/communicationStorage";

const COLORS = {
  blue: "#5f839b",
  darkBlue: "#2d526f",
  lightBlue: "#c4d8e7",
  navy: "#263F52",
  brown: "#A68868",
};

const TYPE_LABELS = {
  video_feedback: "Video Comment",
  video_question: "Video Question",
  course_feedback: "Course Feedback",
  general_feedback: "General Feedback",
  contact_message: "Contact Us",
};

const STATUS_LABELS = {
  pending: "Pending",
  published: "Published",
  hidden: "Hidden",
  resolved: "Answered",
  rejected: "Rejected",
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getCategory = (message) => {
  if (message.type === MESSAGE_TYPES.VIDEO_QUESTION) {
    return "Questions";
  }

  if (
    message.type === MESSAGE_TYPES.VIDEO_FEEDBACK ||
    message.type === MESSAGE_TYPES.COURSE_FEEDBACK
  ) {
    return "Course Related";
  }

  if (message.type === MESSAGE_TYPES.CONTACT) {
    return "Contact Us";
  }

  return "General Inquiry";
};

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-orange-50 text-orange-600",
    published: "bg-emerald-50 text-emerald-600",
    resolved: "bg-emerald-50 text-emerald-600",
    hidden: "bg-gray-100 text-gray-600",
    rejected: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.pending
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status] || status}
    </span>
  );
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
  iconBg,
  trend,
  trendDown,
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <div className="mt-2 flex items-center gap-2">
            <h3 className="text-3xl font-bold text-[#263F52]">
              {value.toLocaleString()}
            </h3>

            {trend && (
              <span
                className={`flex items-center text-xs font-semibold ${
                  trendDown ? "text-red-500" : "text-emerald-500"
                }`}
              >
                {trendDown ? (
                  <ArrowDownRight size={15} />
                ) : (
                  <ArrowUpRight size={15} />
                )}
                {trend}
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}
        >
          <Icon size={26} className={iconColor} />
        </div>
      </div>
    </div>
  );
}

function ActivityChart({ messages }) {
  const months = useMemo(() => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);

      return {
        label: date.toLocaleDateString("en-US", {
          month: "short",
        }),
        year: date.getFullYear(),
        month: date.getMonth(),
        comments: 0,
        questions: 0,
      };
    });
  }, [messages.length]);

  messages.forEach((message) => {
    const date = new Date(message.createdAt);

    const item = months.find(
      (month) =>
        month.month === date.getMonth() && month.year === date.getFullYear(),
    );

    if (!item) return;

    if (message.type === MESSAGE_TYPES.VIDEO_QUESTION) {
      item.questions++;
    } else {
      item.comments++;
    }
  });

  const maxValue = Math.max(
    5,
    ...months.map((m) => Math.max(m.comments, m.questions)),
  );

  const getPoints = (key) =>
    months
      .map((month, index) => {
        const x = 25 + index * 125;
        const y = 150 - (month[key] / maxValue) * 115;

        return `${x},${y}`;
      })
      .join(" ");

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="text-[#5f839b]" size={23} />
          <h3 className="font-bold text-[#263F52]">Activity Overview</h3>
        </div>

        <span className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-500">
          Last 6 Months
          <ChevronDown className="ml-2 inline" size={14} />
        </span>
      </div>

      <div className="mb-3 flex justify-center gap-6 text-xs">
        <span className="flex items-center gap-2 text-slate-500">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
          Comments
        </span>

        <span className="flex items-center gap-2 text-slate-500">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-300" />
          Questions
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 700 200"
          className="h-auto w-full"
          preserveAspectRatio="none"
        >
          {[0, 1, 2, 3, 4].map((line) => (
            <g key={line}>
              <line
                x1="25"
                y1={35 + line * 29}
                x2="660"
                y2={35 + line * 29}
                stroke="#edf1f5"
                strokeWidth="1"
              />

              <text x="5" y={39 + line * 29} fill="#94a3b8" fontSize="11">
                {Math.round((maxValue * (4 - line)) / 4)}
              </text>
            </g>
          ))}

          <polyline
            points={getPoints("comments")}
            fill="none"
            stroke="#62b5ec"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <polyline
            points={getPoints("questions")}
            fill="none"
            stroke="#f4bb70"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {months.map((month, index) => {
            const x = 25 + index * 125;

            const y1 = 150 - (month.comments / maxValue) * 115;

            const y2 = 150 - (month.questions / maxValue) * 115;

            return (
              <g key={month.label + month.year}>
                <circle
                  cx={x}
                  cy={y1}
                  r="4"
                  fill="white"
                  stroke="#62b5ec"
                  strokeWidth="3"
                />

                <circle
                  cx={x}
                  cy={y2}
                  r="4"
                  fill="white"
                  stroke="#f4bb70"
                  strokeWidth="3"
                />

                <text
                  x={x}
                  y="184"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="12"
                >
                  {month.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function CategoryChart({ messages }) {
  const categories = [
    {
      label: "Course Related",
      color: "#72bce9",
      value: messages.filter(
        (m) =>
          m.type === MESSAGE_TYPES.VIDEO_FEEDBACK ||
          m.type === MESSAGE_TYPES.VIDEO_QUESTION ||
          m.type === MESSAGE_TYPES.COURSE_FEEDBACK,
      ).length,
    },
    {
      label: "Technical Support",
      color: "#78ddc4",
      value: messages.filter(
        (m) =>
          m.type === MESSAGE_TYPES.CONTACT &&
          /technical/i.test(m.subject || ""),
      ).length,
    },
    {
      label: "General Inquiry",
      color: "#f4c58d",
      value: messages.filter(
        (m) =>
          m.type === MESSAGE_TYPES.GENERAL_FEEDBACK ||
          (m.type === MESSAGE_TYPES.CONTACT &&
            !/technical/i.test(m.subject || "")),
      ).length,
    },
    {
      label: "Other",
      color: "#b89ce9",
      value: messages.filter(
        (m) => !Object.values(MESSAGE_TYPES).includes(m.type),
      ).length,
    },
  ];

  const total = categories.reduce((sum, item) => sum + item.value, 0);

  let accumulated = 0;

  const gradient = categories
    .map((item) => {
      const start = total ? (accumulated / total) * 100 : 0;

      accumulated += item.value;

      const end = total ? (accumulated / total) * 100 : 0;

      return `${item.color} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <PieChart className="text-[#5f839b]" size={23} />
        <h3 className="font-bold text-[#263F52]">Discussion Categories</h3>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-7">
        <div
          className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full"
          style={{
            background: total ? `conic-gradient(${gradient})` : "#edf2f7",
          }}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
            <strong className="text-2xl text-[#263F52]">
              {total.toLocaleString()}
            </strong>
            <span className="text-xs text-slate-500">Total</span>
          </div>
        </div>

        <div className="min-w-[170px] flex-1 space-y-4">
          {categories.map((category) => {
            const percent = total
              ? ((category.value / total) * 100).toFixed(1)
              : "0.0";

            return (
              <div
                key={category.label}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: category.color,
                    }}
                  />
                  {category.label}
                </span>

                <strong className="text-[#263F52]">{percent}%</strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function CommentQA() {
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [notification, setNotification] = useState("");

  const refreshMessages = () => {
    setMessages(loadMessages());
  };

  useEffect(() => {
    refreshMessages();

    const handleUpdate = () => refreshMessages();

    window.addEventListener("communicationUpdated", handleUpdate);

    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("communicationUpdated", handleUpdate);

      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const stats = useMemo(() => {
    const totalComments = messages.filter(
      (m) => m.type !== MESSAGE_TYPES.VIDEO_QUESTION,
    ).length;

    const totalQuestions = messages.filter(
      (m) => m.type === MESSAGE_TYPES.VIDEO_QUESTION,
    ).length;

    const answered = messages.filter(
      (m) =>
        (m.replies || []).length > 0 || m.status === MESSAGE_STATUSES.RESOLVED,
    ).length;

    const pending = messages.filter(
      (m) => m.status === MESSAGE_STATUSES.PENDING,
    ).length;

    return {
      totalComments,
      totalQuestions,
      answered,
      pending,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter((message) => {
      const text = [
        message.name,
        message.email,
        message.subject,
        message.message,
        message.courseName,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());

      const matchesType = filterType === "all" || message.type === filterType;

      const matchesStatus =
        filterStatus === "all" || message.status === filterStatus;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [messages, search, filterType, filterStatus]);

  const visibleMessages = showAll
    ? filteredMessages
    : filteredMessages.slice(0, 5);

  const showNotification = (text) => {
    setNotification(text);

    setTimeout(() => {
      setNotification("");
    }, 2500);
  };

  const handleStatus = (id, status) => {
    const success = updateMessage(id, { status });

    if (success) {
      refreshMessages();
      setSelectedMessage(null);
      showNotification("Message status updated successfully.");
    }
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this message?",
    );

    if (!confirmed) return;

    if (deleteMessage(id)) {
      refreshMessages();
      setSelectedMessage(null);
      showNotification("Message deleted successfully.");
    }
  };

  const handleReply = () => {
    if (!selectedMessage || !replyText.trim()) return;

    const success = addReply(selectedMessage.id, replyText.trim(), "Admin");

    if (success) {
      setReplyText("");
      refreshMessages();

      const updated = loadMessages().find((m) => m.id === selectedMessage.id);

      setSelectedMessage(updated || null);

      showNotification("Reply saved. Email delivery is not enabled yet.");
    }
  };

  const openMessage = (message) => {
    setSelectedMessage(message);
    setReplyText("");
  };

  const quickFilter = (status) => {
    setFilterStatus(status);
    setShowAll(true);
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#f4f8fc] px-3 py-5 sm:px-5 lg:px-7">
        {/* Notification */}
        {notification && (
          <div className="fixed right-5 top-5 z-[100] flex items-center gap-2 rounded-xl bg-[#263F52] px-5 py-3 text-sm text-white shadow-xl">
            <CheckCircle2 size={18} />
            {notification}
          </div>
        )}

        {/* Page Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#5fafd9] to-[#5f839b] text-white shadow-md">
              <MessageSquare size={34} />
            </div>

            <div>
              <p className="text-sm font-medium text-[#5f839b]">
                Communication Center
              </p>

              <h1 className="mt-1 text-2xl font-bold text-[#263F52] sm:text-3xl">
                Comment & Q&A
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage comments, answer questions and support students
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setFilterType("all");
              setFilterStatus("all");
              setSearch("");
              setShowAll(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#4ba5e8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2d526f]"
          >
            View All Messages
            <ArrowUpRight size={17} />
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Comments"
            value={stats.totalComments}
            subtitle="All comments received"
            icon={MessageSquare}
            iconColor="text-[#5f9fcb]"
            iconBg="bg-sky-50"
          />

          <StatCard
            title="Total Questions"
            value={stats.totalQuestions}
            subtitle="Student questions"
            icon={HelpCircle}
            iconColor="text-orange-400"
            iconBg="bg-orange-50"
          />

          <StatCard
            title="Answered"
            value={stats.answered}
            subtitle="Messages with replies"
            icon={CheckCircle2}
            iconColor="text-emerald-500"
            iconBg="bg-emerald-50"
          />

          <StatCard
            title="Pending"
            value={stats.pending}
            subtitle="Waiting for response"
            icon={Clock}
            iconColor="text-sky-500"
            iconBg="bg-sky-50"
          />
        </div>

        {/* Charts */}
        <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <ActivityChart messages={messages} />
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <CategoryChart messages={messages} />
          </div>
        </div>

        {/* Recent Messages + Right Sidebar */}
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1.9fr_0.9fr]">
          {/* Messages Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div className="flex items-center gap-2">
                <MessageSquare className="text-[#5f9fcb]" size={22} />

                <h3 className="font-bold text-[#263F52]">
                  Recent Comments & Questions
                </h3>
              </div>

              <button
                onClick={() => setShowAll(!showAll)}
                className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-[#438fc6] hover:bg-sky-100"
              >
                {showAll ? "Show Recent" : "View All"}
                <ArrowUpRight className="ml-1 inline" size={14} />
              </button>
            </div>

            {/* Search and Filters */}
            <div className="grid grid-cols-1 gap-3 border-b border-slate-100 p-4 md:grid-cols-3">
              <div className="relative md:col-span-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search messages..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#5f839b]"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#5f839b]"
              >
                <option value="all">All Types</option>

                {Object.entries(TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#5f839b]"
              >
                <option value="all">All Statuses</option>

                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Table */}
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#f1f7fc] text-xs font-semibold text-[#2d526f]">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Content</th>
                    <th className="px-4 py-3">Course</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {visibleMessages.map((message) => (
                    <tr
                      key={message.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e6f0f7] text-xs font-bold text-[#2d526f]">
                            {(message.name || "U").slice(0, 2).toUpperCase()}
                          </div>

                          <div>
                            <p className="max-w-[120px] truncate text-xs font-semibold text-[#263F52]">
                              {message.name || "Anonymous"}
                            </p>

                            <p className="max-w-[120px] truncate text-[10px] text-slate-400">
                              {message.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            message.type === MESSAGE_TYPES.VIDEO_QUESTION
                              ? "bg-orange-50 text-orange-600"
                              : "bg-sky-50 text-sky-600"
                          }`}
                        >
                          {TYPE_LABELS[message.type] || "Message"}
                        </span>
                      </td>

                      <td className="max-w-[180px] px-4 py-4">
                        <p className="truncate text-xs text-slate-600">
                          {message.message || message.subject || "-"}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-xs text-slate-600">
                        {message.courseName || "-"}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                        {formatDate(message.createdAt)}
                      </td>

                      <td className="px-4 py-4">
                        <StatusBadge status={message.status} />
                      </td>

                      <td className="px-4 py-4">
                        <button
                          onClick={() => openMessage(message)}
                          title="View message"
                          className="rounded-lg border border-slate-200 p-2 text-[#5f839b] transition hover:bg-sky-50"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {visibleMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#edf4f9]">
                    <MessageSquare size={28} className="text-[#5f839b]" />
                  </div>

                  <h3 className="font-bold text-[#263F52]">
                    No messages found
                  </h3>

                  <p className="mt-2 max-w-sm text-sm text-slate-400">
                    Messages submitted by students and visitors will appear
                    here.
                  </p>

                  {(search ||
                    filterType !== "all" ||
                    filterStatus !== "all") && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setFilterType("all");
                        setFilterStatus("all");
                      }}
                      className="mt-4 text-sm font-semibold text-[#5f839b] hover:underline"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>

            {filteredMessages.length > 5 && (
              <div className="border-t border-slate-100 p-4 text-center">
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="text-sm font-semibold text-[#5f839b] hover:underline"
                >
                  {showAll
                    ? "Show Less"
                    : `Show All ${filteredMessages.length} Messages`}
                </button>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            {/* Quick Actions */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Zap className="text-sky-500" size={23} />

                <h3 className="font-bold text-[#263F52]">Quick Actions</h3>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => {
                    setFilterType(MESSAGE_TYPES.VIDEO_QUESTION);
                    setFilterStatus("all");
                    setShowAll(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf6fc] px-4 py-3 text-left text-sm font-medium text-[#2d526f] transition hover:bg-[#dceefa]"
                >
                  <MessageCircle size={18} />
                  Answer Questions
                </button>

                <button
                  onClick={() => {
                    setFilterType(MESSAGE_TYPES.VIDEO_FEEDBACK);
                    setFilterStatus("all");
                    setShowAll(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf6fc] px-4 py-3 text-left text-sm font-medium text-[#2d526f] transition hover:bg-[#dceefa]"
                >
                  <Reply size={18} />
                  Manage Comments
                </button>

                <button
                  onClick={() => {
                    setFilterType(MESSAGE_TYPES.CONTACT);
                    setFilterStatus("all");
                    setShowAll(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf6fc] px-4 py-3 text-left text-sm font-medium text-[#2d526f] transition hover:bg-[#dceefa]"
                >
                  <Mail size={18} />
                  View Contact Messages
                </button>

                <button
                  onClick={() => {
                    setFilterStatus("pending");
                    setFilterType("all");
                    setShowAll(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl bg-[#edf6fc] px-4 py-3 text-left text-sm font-medium text-[#2d526f] transition hover:bg-[#dceefa]"
                >
                  <Clock size={18} />
                  View Pending Messages
                </button>
              </div>
            </div>

            {/* Student Support */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center gap-3 p-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50">
                  <Headphones className="text-[#5f839b]" size={26} />
                </div>

                <div>
                  <h3 className="font-bold text-[#263F52]">Student Support</h3>

                  <p className="text-xs text-slate-400">
                    Help students with their questions and concerns.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 bg-[#f3f8fc] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-slate-500">
                      Messages waiting for reply
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[#263F52]">
                      {stats.pending}
                    </p>
                  </div>

                  <button
                    onClick={() => quickFilter("pending")}
                    className="rounded-lg bg-[#5f9fcb] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#2d526f]"
                  >
                    Open Support
                  </button>
                </div>
              </div>
            </div>

            {/* Email information */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                  <Mail className="text-[#A68868]" size={21} />
                </div>

                <div>
                  <h3 className="font-bold text-[#263F52]">Email Responses</h3>

                  <p className="text-xs text-slate-400">Future integration</p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-6 text-slate-500">
                Admin replies are currently saved locally. Email delivery can be
                enabled later by connecting a backend and email service.
              </p>

              <span className="mt-3 inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                Not Connected
              </span>
            </div>
          </div>
        </div>

        {/* Message Details Modal */}
        {selectedMessage && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#152c40]/50 p-3 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedMessage(null);
              }
            }}
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
                <div>
                  <h2 className="text-lg font-bold text-[#263F52]">
                    Message Details
                  </h2>

                  <p className="text-xs text-slate-400">
                    View and manage this message
                  </p>
                </div>

                <button
                  onClick={() => setSelectedMessage(null)}
                  className="rounded-lg bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-5 p-5">
                {/* User Info */}
                <div className="rounded-xl bg-[#f4f8fc] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#dceaf4] text-[#2d526f]">
                        <User size={23} />
                      </div>

                      <div>
                        <h3 className="font-bold text-[#263F52]">
                          {selectedMessage.name || "Anonymous"}
                        </h3>

                        <p className="text-xs text-slate-500">
                          {selectedMessage.email || "No email"}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={selectedMessage.status} />
                  </div>
                </div>

                {/* Message Info */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 p-3">
                    <p className="mb-1 text-xs text-slate-400">Message Type</p>

                    <p className="text-sm font-semibold text-[#263F52]">
                      {TYPE_LABELS[selectedMessage.type] || "Message"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 p-3">
                    <p className="mb-1 text-xs text-slate-400">Date Received</p>

                    <p className="text-sm font-semibold text-[#263F52]">
                      {formatDate(selectedMessage.createdAt)}
                    </p>
                  </div>

                  {selectedMessage.subject && (
                    <div className="rounded-xl border border-slate-100 p-3 sm:col-span-2">
                      <p className="mb-1 text-xs text-slate-400">Subject</p>

                      <p className="text-sm font-semibold text-[#263F52]">
                        {selectedMessage.subject}
                      </p>
                    </div>
                  )}

                  {selectedMessage.courseName && (
                    <div className="rounded-xl border border-slate-100 p-3 sm:col-span-2">
                      <p className="mb-1 text-xs text-slate-400">
                        Related Course
                      </p>

                      <p className="text-sm font-semibold text-[#263F52]">
                        {selectedMessage.courseName}
                      </p>
                    </div>
                  )}
                </div>

                {/* Message Content */}
                <div>
                  <h3 className="mb-2 text-sm font-bold text-[#263F52]">
                    Message Content
                  </h3>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-600">
                    {selectedMessage.message || "No message content."}
                  </div>
                </div>

                {/* Previous Replies */}
                {(selectedMessage.replies || []).length > 0 && (
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-[#263F52]">
                      Previous Replies
                    </h3>

                    <div className="space-y-3">
                      {selectedMessage.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="rounded-xl border border-[#dceaf4] bg-[#f4f8fc] p-4"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[#2d526f]">
                              {reply.adminName || "Admin"}
                            </p>

                            <span className="text-[10px] text-slate-400">
                              {formatDate(reply.createdAt)}
                            </span>
                          </div>

                          <p className="text-sm leading-6 text-slate-600">
                            {reply.text}
                          </p>

                          <p className="mt-2 text-[10px] text-orange-500">
                            Email: {reply.emailDelivery?.status || "not_sent"}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reply Form */}
                <div>
                  <h3 className="mb-2 text-sm font-bold text-[#263F52]">
                    Write a Reply
                  </h3>

                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    rows={4}
                    placeholder="Write your response here..."
                    className="w-full resize-y rounded-xl border border-slate-200 p-4 text-sm outline-none transition focus:border-[#5f839b]"
                  />

                  {selectedMessage.type === MESSAGE_TYPES.CONTACT && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-orange-600">
                      <Mail size={14} />
                      Reply will be saved locally. It will not be emailed yet.
                    </p>
                  )}

                  <button
                    onClick={handleReply}
                    disabled={!replyText.trim()}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263F52] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send size={16} />
                    Save Reply
                  </button>
                </div>

                {/* Management Actions */}
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="mb-3 text-sm font-bold text-[#263F52]">
                    Manage Message
                  </h3>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <button
                      onClick={() =>
                        handleStatus(
                          selectedMessage.id,
                          MESSAGE_STATUSES.PUBLISHED,
                        )
                      }
                      className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-100"
                    >
                      <CheckCircle2 size={15} className="mx-auto mb-1" />
                      Publish
                    </button>

                    <button
                      onClick={() =>
                        handleStatus(
                          selectedMessage.id,
                          MESSAGE_STATUSES.HIDDEN,
                        )
                      }
                      className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                    >
                      <EyeOff size={15} className="mx-auto mb-1" />
                      Hide
                    </button>

                    <button
                      onClick={() =>
                        handleStatus(
                          selectedMessage.id,
                          MESSAGE_STATUSES.RESOLVED,
                        )
                      }
                      className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-600 hover:bg-sky-100"
                    >
                      <CheckCircle2 size={15} className="mx-auto mb-1" />
                      Resolve
                    </button>

                    <button
                      onClick={() => handleDelete(selectedMessage.id)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={15} className="mx-auto mb-1" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
