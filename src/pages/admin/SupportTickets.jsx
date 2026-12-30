import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Headphones,
  Search,
  Plus,
  Clock,
  CheckCircle,
  Timer,
  BarChart3,
  PieChart,
  List,
  Eye,
  Pencil,
  X,
  Send,
  Ticket,
  User,
  Calendar,
  Mail,
  Zap,
  MessageSquare,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "admin_support_tickets_v1";

const initialTickets = [
  {
    id: "ST-1047",
    student: "Sara Mohammadi",
    email: "sara@example.com",
    subject: "Login Issue",
    category: "Technical Issue",
    priority: "High",
    status: "Open",
    created: new Date().toISOString(),
    description: "I cannot access my student account.",
    createdBy: "Student",
    isSample: true,
    replies: [],
  },
  {
    id: "ST-1046",
    student: "Ali Rahimi",
    email: "ali@example.com",
    subject: "Payment Problem",
    category: "Billing Question",
    priority: "Medium",
    status: "In Progress",
    created: new Date(Date.now() - 86400000).toISOString(),
    description: "My course payment has not been confirmed.",
    createdBy: "Student",
    isSample: true,
    replies: [],
  },
];

const emptyTicket = {
  student: "",
  email: "",
  subject: "",
  category: "Technical Issue",
  priority: "Medium",
  description: "",
};

const COLORS = {
  primary: "#5f839b",
  darkBlue: "#2d526f",
  lightBlue: "#c4d8e7",
  navy: "#263F52",
  accent: "#A68868",
  white: "#FFFFFF",
  background: "#F3F6F8",
  border: "#DCE5EB",
};

function loadTickets() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : initialTickets;
    }

    return initialTickets;
  } catch (error) {
    console.error("Could not load support tickets:", error);
    return initialTickets;
  }
}

function StatCard({ icon: Icon, title, value, description }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#DCE5EB] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#c4d8e7]/50">
        <Icon className="h-6 w-6 text-[#2d526f]" />
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[#5f839b]">{title}</p>

        <p className="mt-1 text-2xl font-bold text-[#263F52]">{value}</p>

        <p className="mt-1 text-xs text-[#5f839b]">{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Open: "bg-[#c4d8e7]/60 text-[#2d526f]",
    "In Progress": "bg-[#A68868]/15 text-[#8b6d4e]",
    Resolved: "bg-[#5f839b]/15 text-[#2d526f]",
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

function PriorityBadge({ priority }) {
  const styles = {
    High: "bg-[#A68868]/20 text-[#795b3c]",
    Medium: "bg-[#c4d8e7]/60 text-[#2d526f]",
    Low: "bg-[#5f839b]/15 text-[#5f839b]",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[priority] || "bg-gray-100 text-gray-600"
      }`}
    >
      {priority}
    </span>
  );
}

function SourceBadge({ source, isSample }) {
  const isAdmin = source === "Admin";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
        isAdmin
          ? "bg-[#A68868]/15 text-[#795b3c]"
          : "bg-[#c4d8e7]/50 text-[#2d526f]"
      }`}
    >
      {isAdmin ? <User size={12} /> : <Ticket size={12} />}
      {isSample ? "Sample" : source || "Student"}
    </span>
  );
}

function LineChart({ tickets }) {
  const days = useMemo(() => {
    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayTickets = tickets.filter((ticket) => {
        const createdDate = new Date(ticket.created);
        return createdDate >= date && createdDate < nextDate;
      });

      result.push({
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        created: dayTickets.length,
        resolved: dayTickets.filter((ticket) => ticket.status === "Resolved")
          .length,
        progress: dayTickets.filter((ticket) => ticket.status === "In Progress")
          .length,
      });
    }

    return result;
  }, [tickets]);

  if (tickets.length === 0) {
    return (
      <div className="flex h-[210px] items-center justify-center text-sm text-[#5f839b]">
        No ticket data available yet.
      </div>
    );
  }

  const width = 680;
  const height = 190;
  const left = 42;
  const right = 12;
  const top = 18;
  const bottom = 30;

  const maxValue = Math.max(1, ...days.map((item) => item.created));

  const scale = Math.max(1, Math.ceil(maxValue / 4)) * 4;

  const points = (key) =>
    days
      .map((item, index) => {
        const x = left + (index * (width - left - right)) / (days.length - 1);

        const y =
          height - bottom - (item[key] / scale) * (height - top - bottom);

        return `${x},${y}`;
      })
      .join(" ");

  const series = [
    { key: "created", color: "#2d526f" },
    { key: "progress", color: "#A68868" },
    { key: "resolved", color: "#5f839b" },
  ];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[210px] w-full overflow-visible"
      preserveAspectRatio="none"
    >
      {[0, 1, 2, 3, 4].map((value) => {
        const number = Math.round((scale / 4) * value);
        const y = height - bottom - (number / scale) * (height - top - bottom);

        return (
          <g key={value}>
            <line
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="#DCE5EB"
              strokeDasharray="3 3"
            />

            <text
              x="30"
              y={y + 4}
              textAnchor="end"
              fill="#5f839b"
              fontSize="12"
            >
              {number}
            </text>
          </g>
        );
      })}

      {series.map((item) => (
        <g key={item.key}>
          <polyline
            points={points(item.key)}
            fill="none"
            stroke={item.color}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {days.map((day, index) => {
            const x =
              left + (index * (width - left - right)) / (days.length - 1);

            const y =
              height -
              bottom -
              (day[item.key] / scale) * (height - top - bottom);

            return (
              <circle
                key={`${item.key}-${index}`}
                cx={x}
                cy={y}
                r="3.5"
                fill="white"
                stroke={item.color}
                strokeWidth="2"
              />
            );
          })}
        </g>
      ))}

      {days.map((item, index) => {
        const x = left + (index * (width - left - right)) / (days.length - 1);

        return (
          <text
            key={item.day}
            x={x}
            y={height - 5}
            textAnchor="middle"
            fontSize="12"
            fill="#5f839b"
          >
            {item.day}
          </text>
        );
      })}
    </svg>
  );
}

function DonutChart({ stats }) {
  const total = stats.total;

  const segments = [
    { value: stats.open, color: "#2d526f" },
    { value: stats.pending, color: "#A68868" },
    { value: stats.resolved, color: "#5f839b" },
  ];

  let current = 0;

  if (total === 0) {
    return (
      <div className="relative mx-auto flex h-44 w-44 items-center justify-center rounded-full border-[18px] border-[#c4d8e7]/50">
        <div className="text-center">
          <p className="text-3xl font-bold text-[#263F52]">0</p>
          <p className="text-xs text-[#5f839b]">Total Tickets</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto h-44 w-44">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
        {segments.map((segment, index) => {
          const percentage = segment.value / total;
          const offset = current;
          current += percentage;

          return (
            <circle
              key={index}
              cx="100"
              cy="100"
              r="75"
              fill="none"
              stroke={segment.color}
              strokeWidth="25"
              strokeDasharray={`${percentage * 471} 471`}
              strokeDashoffset={-offset * 471}
            />
          );
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-[#263F52]">{total}</span>
        <span className="text-sm text-[#5f839b]">Total Tickets</span>
      </div>
    </div>
  );
}

export default function SupportTickets() {
  const [tickets, setTickets] = useState(loadTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [period, setPeriod] = useState("Last 7 Days");

  const [newTicket, setNewTicket] = useState(emptyTicket);

  // Save tickets in localStorage as JSON.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
    } catch (error) {
      console.error("Could not save support tickets:", error);
    }
  }, [tickets]);

  // Calculate statistics from actual ticket data.
  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter((t) => t.status === "Open").length,
      pending: tickets.filter((t) => t.status === "In Progress").length,
      resolved: tickets.filter((t) => t.status === "Resolved").length,
    }),
    [tickets],
  );

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (ticket.id || "").toLowerCase().includes(searchText) ||
        (ticket.student || "").toLowerCase().includes(searchText) ||
        (ticket.subject || "").toLowerCase().includes(searchText) ||
        (ticket.email || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      const matchesSource =
        sourceFilter === "All" ||
        (ticket.createdBy || "Student") === sourceFilter;

      return matchesSearch && matchesStatus && matchesSource;
    });
  }, [tickets, search, statusFilter, sourceFilter]);

  const displayedTickets = showAll
    ? filteredTickets
    : filteredTickets.slice(0, 5);

  const handleCreateTicket = (e) => {
    e.preventDefault();

    const ticket = {
      ...newTicket,
      id: `ST-${Date.now().toString().slice(-6)}`,
      status: "Open",
      created: new Date().toISOString(),
      createdBy: "Admin",
      isSample: false,
      replies: [],
    };

    setTickets((prev) => [ticket, ...prev]);
    setNewTicket(emptyTicket);
    setShowCreateModal(false);
  };

  const updateStatus = (ticketId, status) => {
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, status } : ticket,
      ),
    );

    setSelectedTicket((prev) =>
      prev?.id === ticketId ? { ...prev, status } : prev,
    );
  };

  const handleReply = (e) => {
    e.preventDefault();

    if (!selectedTicket || !replyText.trim()) return;

    const reply = {
      id: Date.now(),
      message: replyText.trim(),
      sender: "Admin",
      created: new Date().toISOString(),
    };

    const updatedTicket = {
      ...selectedTicket,
      replies: [...(selectedTicket.replies || []), reply],
      status:
        selectedTicket.status === "Open"
          ? "In Progress"
          : selectedTicket.status,
    };

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === selectedTicket.id ? updatedTicket : ticket,
      ),
    );

    setSelectedTicket(updatedTicket);
    setReplyText("");
  };

  const openAnswerTickets = () => {
    setShowAll(true);
    setStatusFilter("All");
    setSourceFilter("All");
    setSearch("");

    document
      .getElementById("tickets-table")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const answerPendingTickets = () => {
    setShowAll(true);
    setStatusFilter("In Progress");
    setSourceFilter("All");
    setSearch("");

    document
      .getElementById("tickets-table")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const responseCount = tickets.reduce(
    (total, ticket) => total + (ticket.replies?.length || 0),
    0,
  );

  const averageResponse = (() => {
    const responseTimes = tickets.flatMap((ticket) => {
      if (!ticket.replies?.length) return [];

      const firstReply = ticket.replies[0];
      const difference =
        new Date(firstReply.created).getTime() -
        new Date(ticket.created).getTime();

      return difference >= 0 ? [difference] : [];
    });

    if (responseTimes.length === 0) return "—";

    const average =
      responseTimes.reduce((sum, value) => sum + value, 0) /
      responseTimes.length;

    const hours = average / 3600000;

    return hours < 1
      ? `${Math.round(average / 60000)}m`
      : `${hours.toFixed(1)}h`;
  })();

  return (
    <AdminLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#F3F6F8] p-4 sm:p-6 lg:p-8">
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-96 rounded-full bg-[#c4d8e7]/40 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-[1600px]">
          {/* Page Header */}
          <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5f839b] to-[#263F52] shadow-lg">
                <Headphones className="h-10 w-10 text-white" />
              </div>

              <div>
                <p className="text-sm font-medium text-[#A68868]">
                  Communication Center
                </p>

                <h1 className="mt-1 text-2xl font-bold text-[#263F52] sm:text-3xl">
                  Support Tickets
                </h1>

                <p className="mt-1 text-sm text-[#5f839b]">
                  Manage, answer and track support requests.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#263F52]"
              >
                <Plus className="h-5 w-5" />
                New Ticket
              </button>

              <button
                type="button"
                onClick={openAnswerTickets}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#5f839b] bg-white px-5 py-3 text-sm font-semibold text-[#2d526f] shadow-sm transition hover:bg-[#c4d8e7]/30"
              >
                <MessageSquare className="h-5 w-5" />
                Answer Tickets
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Ticket}
              title="Total Tickets"
              value={stats.total}
              description="All recorded tickets"
            />

            <StatCard
              icon={Clock}
              title="Open Tickets"
              value={stats.open}
              description="Waiting for action"
            />

            <StatCard
              icon={Timer}
              title="Pending Tickets"
              value={stats.pending}
              description="Currently in progress"
            />

            <StatCard
              icon={CheckCircle}
              title="Resolved Tickets"
              value={stats.resolved}
              description="Successfully resolved"
            />
          </div>

          {/* Charts */}
          <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="rounded-2xl border border-[#DCE5EB] bg-white p-5 shadow-sm xl:col-span-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#263F52]">
                  <BarChart3 className="h-6 w-6 text-[#5f839b]" />
                  Tickets Overview
                </h2>

                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="rounded-lg border border-[#DCE5EB] bg-white px-3 py-2 text-xs font-medium text-[#2d526f] outline-none focus:border-[#5f839b]"
                >
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                  <option>Last 6 Months</option>
                  <option>This Year</option>
                </select>
              </div>

              <div className="mb-3 flex flex-wrap justify-center gap-5 text-xs font-medium text-[#5f839b]">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2d526f]" />
                  Created
                </span>

                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#A68868]" />
                  In Progress
                </span>

                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#5f839b]" />
                  Resolved
                </span>
              </div>

              <LineChart tickets={tickets} />
            </div>

            <div className="rounded-2xl border border-[#DCE5EB] bg-white p-5 shadow-sm xl:col-span-5">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#263F52]">
                <PieChart className="h-6 w-6 text-[#5f839b]" />
                Ticket Status
              </h2>

              <div className="flex flex-col items-center justify-around gap-5 sm:flex-row">
                <DonutChart stats={stats} />

                <div className="w-full max-w-[220px] space-y-5">
                  {[
                    {
                      name: "Open",
                      value: stats.open,
                      color: "bg-[#2d526f]",
                    },
                    {
                      name: "In Progress",
                      value: stats.pending,
                      color: "bg-[#A68868]",
                    },
                    {
                      name: "Resolved",
                      value: stats.resolved,
                      color: "bg-[#5f839b]",
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between gap-3"
                    >
                      <span className="flex items-center gap-3 text-sm text-[#5f839b]">
                        <span
                          className={`h-3.5 w-3.5 rounded-full ${item.color}`}
                        />
                        {item.name}
                      </span>

                      <span className="text-sm font-semibold text-[#263F52]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Tickets Table and Quick Actions */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div
              id="tickets-table"
              className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE5EB] bg-white p-4 shadow-sm xl:col-span-9"
            >
              <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#263F52]">
                    <List className="h-6 w-6 text-[#5f839b]" />
                    Recent Support Tickets
                  </h2>

                  <p className="mt-1 text-xs text-[#5f839b]">
                    {filteredTickets.length} ticket(s) found
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-0 flex-1 sm:w-44">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5f839b]" />

                    <input
                      type="text"
                      placeholder="Search tickets..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-full rounded-lg border border-[#DCE5EB] py-2 pl-9 pr-3 text-xs text-[#263F52] outline-none focus:border-[#5f839b]"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-[#DCE5EB] bg-white px-3 py-2 text-xs text-[#2d526f] outline-none focus:border-[#5f839b]"
                  >
                    <option value="All">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>

                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="rounded-lg border border-[#DCE5EB] bg-white px-3 py-2 text-xs text-[#2d526f] outline-none focus:border-[#5f839b]"
                  >
                    <option value="All">All Sources</option>
                    <option value="Student">Student</option>
                    <option value="Admin">Admin</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="whitespace-nowrap rounded-lg bg-[#c4d8e7]/50 px-3 py-2 text-xs font-semibold text-[#2d526f] transition hover:bg-[#c4d8e7]"
                  >
                    {showAll ? "Show Less" : "View All →"}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#c4d8e7]/40 text-xs font-bold text-[#263F52]">
                      <th className="rounded-l-lg px-3 py-3">Ticket #</th>
                      <th className="px-3 py-3">Student</th>
                      <th className="px-3 py-3">Subject</th>
                      <th className="px-3 py-3">Created By</th>
                      <th className="px-3 py-3">Priority</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Created</th>
                      <th className="rounded-r-lg px-3 py-3 text-center">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#EDF1F4]">
                    {displayedTickets.map((ticket) => (
                      <tr
                        key={ticket.id}
                        className="text-xs transition hover:bg-[#F3F6F8]"
                      >
                        <td className="whitespace-nowrap px-3 py-4 font-semibold text-[#263F52]">
                          #{ticket.id}
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 font-medium text-[#2d526f]">
                          {ticket.student}
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 text-[#5f839b]">
                          {ticket.subject}
                        </td>

                        <td className="px-3 py-4">
                          <SourceBadge
                            source={ticket.createdBy}
                            isSample={ticket.isSample}
                          />
                        </td>

                        <td className="px-3 py-4">
                          <PriorityBadge priority={ticket.priority} />
                        </td>

                        <td className="px-3 py-4">
                          <StatusBadge status={ticket.status} />
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 text-[#5f839b]">
                          {formatDate(ticket.created)}
                        </td>

                        <td className="px-3 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTicket(ticket);
                              setReplyText("");
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#c4d8e7] px-3 py-1.5 text-xs font-semibold text-[#2d526f] transition hover:bg-[#c4d8e7]/40"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View / Answer
                          </button>
                        </td>
                      </tr>
                    ))}

                    {displayedTickets.length === 0 && (
                      <tr>
                        <td
                          colSpan="8"
                          className="py-12 text-center text-sm text-[#5f839b]"
                        >
                          No support tickets found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border border-[#DCE5EB] bg-white p-4 shadow-sm xl:col-span-3">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#263F52]">
                <Zap className="h-6 w-6 text-[#5f839b]" />
                Quick Actions
              </h2>

              <div className="space-y-2">
                {[
                  {
                    icon: Headphones,
                    label: "View All Tickets",
                    action: () => {
                      setShowAll(true);
                      setStatusFilter("All");
                      setSourceFilter("All");
                      setSearch("");
                    },
                  },
                  {
                    icon: MessageSquare,
                    label: "Answer Pending Tickets",
                    action: answerPendingTickets,
                  },
                  {
                    icon: BarChart3,
                    label: "View Reports",
                    action: () =>
                      document
                        .getElementById("ticket-reports")
                        ?.scrollIntoView({ behavior: "smooth" }),
                  },
                  {
                    icon: Pencil,
                    label: "New Ticket",
                    action: () => setShowCreateModal(true),
                  },
                ].map((item) => (
                  <button
                    type="button"
                    key={item.label}
                    onClick={item.action}
                    className="flex w-full items-center gap-3 rounded-xl bg-[#c4d8e7]/30 px-4 py-3 text-sm font-medium text-[#2d526f] transition hover:bg-[#c4d8e7]/60"
                  >
                    <item.icon className="h-5 w-5 text-[#5f839b]" />
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-xl bg-gradient-to-br from-[#c4d8e7]/60 to-[#5f839b]/20 p-4">
                <div className="flex items-center gap-2">
                  <Headphones className="h-7 w-7 text-[#2d526f]" />
                  <h3 className="font-bold text-[#263F52]">Support Center</h3>
                </div>

                <p className="mt-2 text-xs leading-6 text-[#2d526f]">
                  Manage student requests, respond to questions and keep track
                  of ticket status.
                </p>

                <p className="mt-3 text-xs font-semibold text-[#2d526f]">
                  Total replies: {responseCount}
                </p>

                <p className="mt-1 text-xs font-semibold text-[#2d526f]">
                  Average response: {averageResponse}
                </p>
              </div>
            </div>
          </div>

          {/* Reports */}
          <div
            id="ticket-reports"
            className="mt-6 rounded-2xl border border-[#DCE5EB] bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#263F52]">
              <BarChart3 className="h-6 w-6 text-[#5f839b]" />
              Ticket Reports
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#c4d8e7]/30 p-4">
                <p className="text-xs text-[#5f839b]">Open Tickets</p>
                <p className="mt-2 text-2xl font-bold text-[#2d526f]">
                  {stats.open}
                </p>
              </div>

              <div className="rounded-xl bg-[#A68868]/10 p-4">
                <p className="text-xs text-[#8b6d4e]">Pending Tickets</p>
                <p className="mt-2 text-2xl font-bold text-[#8b6d4e]">
                  {stats.pending}
                </p>
              </div>

              <div className="rounded-xl bg-[#5f839b]/10 p-4">
                <p className="text-xs text-[#5f839b]">Resolved Tickets</p>
                <p className="mt-2 text-2xl font-bold text-[#2d526f]">
                  {stats.resolved}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#DCE5EB] p-4">
              <p className="text-sm font-semibold text-[#263F52]">
                Ticket Sources
              </p>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg bg-[#c4d8e7]/30 p-3">
                  <span className="text-sm text-[#2d526f]">
                    Student Created
                  </span>
                  <span className="font-bold text-[#263F52]">
                    {tickets.filter((t) => t.createdBy === "Student").length}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-[#A68868]/10 p-3">
                  <span className="text-sm text-[#795b3c]">Admin Created</span>
                  <span className="font-bold text-[#263F52]">
                    {tickets.filter((t) => t.createdBy === "Admin").length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Create Ticket Modal */}
        {showCreateModal && (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#263F52]/60 p-4 backdrop-blur-sm"
            onClick={() => setShowCreateModal(false)}
          >
            <div
              className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#A68868]">
                    COMMUNICATION CENTER
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#263F52]">
                    Create New Ticket
                  </h2>

                  <p className="mt-1 text-xs text-[#5f839b]">
                    This ticket will be recorded as Admin created.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg p-2 text-[#5f839b] hover:bg-[#c4d8e7]/40"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Student Name *
                  </label>

                  <input
                    required
                    value={newTicket.student}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        student: e.target.value,
                      })
                    }
                    placeholder="Enter student name"
                    className="w-full rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Email Address *
                  </label>

                  <input
                    type="email"
                    required
                    value={newTicket.email}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        email: e.target.value,
                      })
                    }
                    placeholder="Enter email address"
                    className="w-full rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Subject *
                  </label>

                  <input
                    required
                    value={newTicket.subject}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Enter ticket subject"
                    className="w-full rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                      Category
                    </label>

                    <select
                      value={newTicket.category}
                      onChange={(e) =>
                        setNewTicket({
                          ...newTicket,
                          category: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                    >
                      <option>Technical Issue</option>
                      <option>Account Issue</option>
                      <option>Billing Question</option>
                      <option>Course Access</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                      Priority
                    </label>

                    <select
                      value={newTicket.priority}
                      onChange={(e) =>
                        setNewTicket({
                          ...newTicket,
                          priority: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#2d526f]">
                    Description *
                  </label>

                  <textarea
                    required
                    rows={4}
                    value={newTicket.description}
                    onChange={(e) =>
                      setNewTicket({
                        ...newTicket,
                        description: e.target.value,
                      })
                    }
                    placeholder="Describe the issue..."
                    className="w-full resize-none rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2d526f] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#263F52]"
                  >
                    <Plus className="h-4 w-4" />
                    Create Ticket
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="rounded-xl border border-[#DCE5EB] px-5 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#F3F6F8]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Ticket Details and Answer Modal */}
        {selectedTicket && (
          <div
            className="fixed inset-0 z-[210] flex items-center justify-center overflow-y-auto bg-[#263F52]/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedTicket(null)}
          >
            <div
              className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#A68868]">
                    TICKET DETAILS
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#263F52]">
                    #{selectedTicket.id}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="rounded-lg p-2 text-[#5f839b] hover:bg-[#c4d8e7]/40"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl bg-[#c4d8e7]/30 p-4">
                  <p className="text-xs text-[#5f839b]">Subject</p>

                  <p className="mt-1 font-bold text-[#263F52]">
                    {selectedTicket.subject}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#DCE5EB] p-3">
                    <p className="text-xs text-[#5f839b]">Student</p>

                    <p className="mt-1 text-sm font-semibold text-[#2d526f]">
                      {selectedTicket.student}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#DCE5EB] p-3">
                    <p className="text-xs text-[#5f839b]">Email</p>

                    <p className="mt-1 break-all text-sm font-semibold text-[#2d526f]">
                      {selectedTicket.email}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#DCE5EB] p-3">
                    <p className="text-xs text-[#5f839b]">Category</p>

                    <p className="mt-1 text-sm font-semibold text-[#2d526f]">
                      {selectedTicket.category}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#DCE5EB] p-3">
                    <p className="text-xs text-[#5f839b]">Created</p>

                    <p className="mt-1 text-sm font-semibold text-[#2d526f]">
                      {formatDate(selectedTicket.created)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <p className="mb-2 text-xs text-[#5f839b]">Created By</p>

                    <SourceBadge
                      source={selectedTicket.createdBy}
                      isSample={selectedTicket.isSample}
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-xs text-[#5f839b]">Priority</p>
                    <PriorityBadge priority={selectedTicket.priority} />
                  </div>

                  <div>
                    <p className="mb-2 text-xs text-[#5f839b]">Status</p>
                    <StatusBadge status={selectedTicket.status} />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-[#2d526f]">
                    Description
                  </p>

                  <p className="rounded-xl bg-[#F3F6F8] p-4 text-sm leading-7 text-[#5f839b]">
                    {selectedTicket.description}
                  </p>
                </div>

                {/* Existing Replies */}
                <div>
                  <p className="mb-3 flex items-center gap-2 text-sm font-bold text-[#263F52]">
                    <MessageSquare className="h-4 w-4 text-[#5f839b]" />
                    Conversation
                  </p>

                  <div className="max-h-48 space-y-3 overflow-y-auto">
                    {selectedTicket.replies?.length > 0 ? (
                      selectedTicket.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className={`rounded-xl p-3 ${
                            reply.sender === "Admin"
                              ? "ml-5 bg-[#c4d8e7]/40"
                              : "mr-5 bg-[#F3F6F8]"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#2d526f]">
                              {reply.sender}
                            </span>

                            <span className="text-[10px] text-[#5f839b]">
                              {formatDate(reply.created)}
                            </span>
                          </div>

                          <p className="whitespace-pre-wrap text-sm leading-6 text-[#263F52]">
                            {reply.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="rounded-xl bg-[#F3F6F8] p-4 text-center text-xs text-[#5f839b]">
                        No replies yet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Answer Ticket */}
                <form onSubmit={handleReply} className="space-y-3">
                  <label className="block text-xs font-semibold text-[#2d526f]">
                    Write a Reply
                  </label>

                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your response to this ticket..."
                    className="w-full resize-none rounded-xl border border-[#DCE5EB] bg-[#F8FAFB] px-4 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                  />

                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2d526f] py-3 text-sm font-semibold text-white transition hover:bg-[#263F52] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    Send Reply
                  </button>
                </form>

                {/* Update Status */}
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#2d526f]">
                    Update Ticket Status
                  </label>

                  <select
                    value={selectedTicket.status}
                    onChange={(e) =>
                      updateStatus(selectedTicket.id, e.target.value)
                    }
                    className="w-full rounded-lg border border-[#DCE5EB] bg-white px-3 py-3 text-sm text-[#2d526f] outline-none focus:border-[#5f839b]"
                  >
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="w-full rounded-xl border border-[#DCE5EB] py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#F3F6F8]"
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
