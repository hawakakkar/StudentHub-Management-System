import React, { useState, useEffect } from "react";
import AdminLayout from "../../layouts/AdminLayout";

import {
  Bot,
  MessageCircle,
  GraduationCap,
  CheckCircle2,
  Star,
  Zap,
  FileText,
  CircleHelp,
  List,
  Play,
  BarChart3,
  Wrench,
  Flame,
  Clock3,
  Send,
  Paperclip,
  ArrowRight,
  Lightbulb,
  TrendingUp,
  X,
  Sparkles,
  BookOpen,
  RefreshCw,
  Copy,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

// ============================================
// EDUSPHERE BRAND COLORS
// ============================================

const C = {
  primary: "#5f839b",
  secondary: "#2d526f",
  light: "#c4d8e7",
  dark: "#263F52",
  accent: "#A68868",
  white: "#ffffff",
};

// ============================================
// INITIAL DATA
// ============================================

const initialMessages = [
  {
    id: 1,
    role: "user",
    text: "Create a summary of Machine Learning course",
    time: "10:30 AM",
  },
  {
    id: 2,
    role: "assistant",
    content: true,
    time: "10:30 AM",
  },
];

const popularQueries = [
  { title: "Summarize this course", count: "12.5k" },
  { title: "Create practice questions", count: "10.8k" },
  { title: "Explain this concept simply", count: "9.2k" },
  { title: "Suggest related courses", count: "7.6k" },
  { title: "Analyze course difficulty", count: "6.9k" },
];

const activities = [
  {
    name: "Sara Mohammadi",
    initials: "SM",
    action: "asked about Python course",
    time: "2 min ago",
  },
  {
    name: "Ali Rezaei",
    initials: "AR",
    action: "requested a course summary",
    time: "4 min ago",
  },
  {
    name: "Mehdi Karimi",
    initials: "MK",
    action: "created 10 practice questions",
    time: "6 min ago",
  },
  {
    name: "Fatemeh Ahmadi",
    initials: "FA",
    action: "asked for study resources",
    time: "8 min ago",
  },
];

const suggestions = [
  {
    id: 1,
    icon: Lightbulb,
    title:
      'Students are struggling with "Machine Learning Algorithms". Consider creating more interactive examples and quizzes.',
    button: "Apply",
  },
  {
    id: 2,
    icon: TrendingUp,
    title: "Add more practice exercises for the Python course.",
    button: "Apply",
  },
];

// ============================================
// STATISTICS
// ============================================

const statistics = [
  {
    title: "Total Queries",
    value: "8,420",
    change: "18%",
    icon: MessageCircle,
    color: C.secondary,
    background: "rgba(196,216,231,.65)",
    points: "0,29 15,25 28,27 42,17 56,23 70,12 84,18 98,8 112,15 125,3 140,8",
  },
  {
    title: "Course Help Requests",
    value: "3,125",
    change: "22%",
    icon: GraduationCap,
    color: C.accent,
    background: "rgba(166,136,104,.15)",
    points: "0,29 15,27 28,19 42,22 56,13 70,18 84,10 98,14 112,4 125,9 140,2",
  },
  {
    title: "Avg Response Time",
    value: "1.2s",
    change: "35%",
    icon: CheckCircle2,
    color: C.primary,
    background: "rgba(95,131,155,.18)",
    points: "0,28 15,24 28,26 42,15 56,19 70,10 84,15 98,5 112,11 125,4 140,1",
  },
  {
    title: "User Satisfaction",
    value: "94.6%",
    change: "2.1%",
    icon: Star,
    color: C.accent,
    background: "rgba(166,136,104,.15)",
    points: "0,29 15,26 28,19 42,22 56,13 70,16 84,9 98,12 112,4 125,8 140,1",
  },
  {
    title: "Active Courses",
    value: "248",
    change: "5%",
    icon: Zap,
    color: C.secondary,
    background: "rgba(196,216,231,.65)",
    points: "0,29 15,23 28,26 42,15 56,18 70,11 84,14 98,7 112,12 125,3 140,1",
  },
];

// ============================================
// SECTION TITLE
// ============================================

function SectionTitle({ icon: Icon, children, action }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="flex items-center gap-3 min-w-0">
        <Icon size={23} className="text-[#2d526f] shrink-0" strokeWidth={2.5} />

        <h2 className="text-[17px] font-bold text-[#263F52] truncate">
          {children}
        </h2>
      </div>

      {action && (
        <button
          onClick={action.onClick}
          className="flex items-center gap-1 text-xs font-semibold text-[#2d526f] hover:text-[#A68868] whitespace-nowrap transition"
        >
          {action.label}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

// ============================================
// SPARKLINE
// ============================================

function Sparkline({ points, color }) {
  return (
    <svg
      viewBox="0 0 140 38"
      className="w-full h-[35px]"
      preserveAspectRatio="none"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ============================================
// STAT CARD
// ============================================

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7]/80 shadow-sm px-4 py-3 min-w-0 hover:shadow-md transition">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-[62px] h-[62px] rounded-full flex items-center justify-center shrink-0"
          style={{ background: item.background }}
        >
          <Icon size={29} style={{ color: item.color }} strokeWidth={2.5} />
        </div>

        <div className="min-w-0">
          <p className="text-[13px] text-[#263F52] font-medium leading-5">
            {item.title}
          </p>

          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-[25px] font-extrabold text-[#263F52] leading-none">
              {item.value}
            </span>

            <span className="text-xs font-bold text-[#5f839b] flex items-center gap-1">
              <TrendingUp size={13} />
              {item.change}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2">
        <Sparkline points={item.points} color={item.color} />
      </div>
    </div>
  );
}

// ============================================
// AI RESPONSE
// ============================================

function AIResponse() {
  return (
    <div className="bg-[#c4d8e7]/45 rounded-2xl rounded-tl-sm p-3.5 w-full">
      <p className="text-[13px] font-semibold text-[#263F52] mb-3">
        Here's a comprehensive summary of the Machine Learning course:
      </p>

      <div className="space-y-2.5">
        {/* COURSE OVERVIEW */}

        <div>
          <div className="flex items-center gap-2 mb-1">
            <BookOpen size={17} className="text-[#2d526f]" />

            <h3 className="text-sm font-bold text-[#263F52]">
              Course Overview
            </h3>
          </div>

          <p className="text-[13px] leading-[1.5] text-[#263F52]">
            Machine Learning is a branch of AI that enables systems to learn
            from data and make intelligent predictions or decisions.
          </p>
        </div>

        {/* KEY TOPICS */}

        <div>
          <div className="flex items-center gap-2 mb-1">
            <Star size={17} className="text-[#A68868]" />

            <h3 className="text-sm font-bold text-[#263F52]">Key Topics</h3>
          </div>

          <ul className="space-y-1 text-[13px] text-[#263F52]">
            {[
              "Supervised & Unsupervised Learning",
              "Neural Networks",
              "Model Evaluation",
              "Real-World Applications",
            ].map((item, index) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2
                  size={14}
                  className={index === 1 ? "text-[#A68868]" : "text-[#2d526f]"}
                />

                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* KEY TAKEAWAYS */}

        <div>
          <div className="flex items-center gap-2 mb-1">
            <Lightbulb size={17} className="text-[#A68868]" />

            <h3 className="text-sm font-bold text-[#263F52]">Key Takeaways</h3>
          </div>

          <p className="text-[13px] leading-[1.5] text-[#263F52]">
            Machine Learning helps create smarter systems in various fields like
            healthcare, finance, and education.
          </p>
        </div>

        <p className="text-[13px] font-bold text-[#263F52] pt-1">
          Would you like more details on any specific topic?
        </p>
      </div>

      {/* RESPONSE ACTIONS */}

      <div className="flex gap-3 mt-3 pt-2 border-t border-[#5f839b]/20">
        <button
          onClick={() =>
            navigator.clipboard?.writeText(
              "Machine Learning is a branch of AI that enables systems to learn from data and make intelligent predictions.",
            )
          }
          className="flex items-center gap-1 text-xs text-[#2d526f] hover:text-[#A68868]"
        >
          <Copy size={14} />
          Copy
        </button>

        <button className="flex items-center gap-1 text-xs text-[#2d526f] hover:text-[#A68868]">
          <RefreshCw size={14} />
          Regenerate
        </button>
      </div>
    </div>
  );
}

// ============================================
// CHAT PANEL
// ============================================

function ChatPanel() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = (text = input) => {
    const value = text.trim();

    if (!value || isTyping) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role: "user",
        text: value,
        time: "Just now",
      },
    ]);

    setInput("");
    setIsTyping(true);

    // FRONTEND DEMO ONLY
    // Connect your AI backend later.

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: "Your request has been received. The AI course assistant will be connected to your backend to generate a personalized response.",
          time: "Just now",
        },
      ]);

      setIsTyping(false);
    }, 1000);
  };

  // LISTEN TO POPULAR QUERY BUTTONS

  useEffect(() => {
    const handleQuery = (event) => {
      sendMessage(event.detail);
    };

    window.addEventListener("course-assistant-query", handleQuery);

    return () => {
      window.removeEventListener("course-assistant-query", handleQuery);
    };
  }, [isTyping, input]);

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7]/80 shadow-sm flex flex-col h-[547px] overflow-hidden">
      {/* CHAT HEADER */}

      <div className="h-[49px] px-5 border-b border-[#c4d8e7]/70 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <MessageCircle size={25} className="text-[#2d526f]" fill="#c4d8e7" />

          <h2 className="text-[17px] font-bold text-[#263F52]">
            Chat with AI Course Assistant
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#5f839b]" />

          <span className="text-sm text-[#2d526f] font-medium">Online</span>
        </div>
      </div>

      {/* CHAT MESSAGES */}

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="w-[50px] h-[50px] rounded-full bg-[#c4d8e7]/65 border border-[#c4d8e7] flex items-center justify-center shrink-0">
                <Bot size={32} className="text-[#2d526f]" />
              </div>
            )}

            <div
              className={`min-w-0 ${
                message.role === "user" ? "max-w-[88%]" : "max-w-[88%] flex-1"
              }`}
            >
              {message.content ? (
                <AIResponse />
              ) : (
                <div
                  className={`rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                    message.role === "user"
                      ? "bg-[#c4d8e7]/55 text-[#263F52] rounded-tr-sm"
                      : "bg-[#c4d8e7]/40 text-[#263F52] rounded-tl-sm"
                  }`}
                >
                  {message.text}
                </div>
              )}

              <span className="text-[10px] text-[#5f839b] mt-1 block">
                {message.time}
              </span>
            </div>

            {message.role === "user" && (
              <div className="w-[47px] h-[47px] rounded-full bg-[#2d526f] text-white flex items-center justify-center shrink-0 font-bold">
                A
              </div>
            )}
          </div>
        ))}

        {/* TYPING INDICATOR */}

        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#c4d8e7]/60 flex items-center justify-center">
              <Bot size={25} className="text-[#2d526f]" />
            </div>

            <div className="bg-[#c4d8e7]/40 rounded-xl px-4 py-3 flex gap-1">
              {[1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-full bg-[#5f839b] animate-bounce"
                  style={{
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CHAT INPUT */}

      <div className="px-4 pb-3 pt-2 border-t border-[#c4d8e7]/70 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2"
        >
          <button
            type="button"
            className="text-[#5f839b] hover:text-[#263F52] p-2"
            title="Attach file"
          >
            <Paperclip size={20} />
          </button>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your courses..."
            className="flex-1 min-w-0 h-[43px] rounded-xl border border-[#c4d8e7] px-4 text-[13px] text-[#263F52] outline-none focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50 placeholder:text-[#5f839b]"
          />

          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="w-[58px] h-[43px] rounded-xl bg-[#2d526f] hover:bg-[#263F52] disabled:opacity-40 text-white flex items-center justify-center transition shrink-0"
          >
            <Send size={21} />
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================
// COURSE ASSISTANCE TOOLS
// ============================================

const assistantTools = [
  {
    title: "Generate",
    subtitle: "Course Summary",
    icon: FileText,
  },
  {
    title: "Create Questions",
    subtitle: "",
    icon: CircleHelp,
  },
  {
    title: "Suggest Resources",
    subtitle: "",
    icon: List,
  },
  {
    title: "Create Quiz",
    subtitle: "",
    icon: Play,
  },
  {
    title: "Analyze Course",
    subtitle: "Performance",
    icon: BarChart3,
  },
  {
    title: "Improve Content",
    subtitle: "",
    icon: Star,
  },
];

function AssistanceTools() {
  const [selectedTool, setSelectedTool] = useState(null);

  return (
    <>
      <div className="bg-white rounded-2xl border border-[#c4d8e7]/80 shadow-sm p-4">
        <SectionTitle icon={Wrench}>Course Assistance Tools</SectionTitle>

        <div className="grid grid-cols-2 gap-2">
          {assistantTools.map((tool, index) => {
            const Icon = tool.icon;

            return (
              <button
                key={index}
                onClick={() => setSelectedTool(tool)}
                className="flex items-center justify-center gap-3 h-[60px] px-2 rounded-xl bg-[#c4d8e7]/45 hover:bg-[#c4d8e7]/75 border border-transparent hover:border-[#5f839b]/30 transition"
              >
                <Icon
                  size={27}
                  className={`shrink-0 ${
                    index === 5 ? "text-[#A68868]" : "text-[#2d526f]"
                  }`}
                  fill={index === 3 || index === 5 ? "currentColor" : "none"}
                />

                <span className="text-[13px] font-semibold text-[#263F52] text-center leading-snug">
                  {tool.title}

                  {tool.subtitle && (
                    <>
                      <br />
                      {tool.subtitle}
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedTool && (
        <ToolModal tool={selectedTool} onClose={() => setSelectedTool(null)} />
      )}
    </>
  );
}

// ============================================
// POPULAR QUERIES
// ============================================

function PopularQueries() {
  const [showAll, setShowAll] = useState(false);

  const queries = showAll
    ? [
        ...popularQueries,
        {
          title: "Generate course learning plan",
          count: "5.8k",
        },
        {
          title: "Explain difficult topics",
          count: "4.9k",
        },
      ]
    : popularQueries;

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7]/80 shadow-sm p-4">
      <SectionTitle
        icon={Flame}
        action={{
          label: showAll ? "Show Less" : "View All",
          onClick: () => setShowAll(!showAll),
        }}
      >
        Popular Queries
      </SectionTitle>

      <div className="space-y-0.5">
        {queries.map((query, index) => (
          <button
            key={index}
            className="w-full flex items-center gap-2 py-[5px] border-b border-[#c4d8e7]/40 last:border-0 hover:bg-[#c4d8e7]/30 rounded-lg px-1 transition text-left"
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("course-assistant-query", {
                  detail: query.title,
                }),
              );
            }}
          >
            <span className="w-[34px] h-[27px] rounded-lg bg-[#c4d8e7]/45 flex items-center justify-center text-xs font-bold text-[#2d526f] shrink-0">
              {index + 1}
            </span>

            <span className="flex-1 text-[13px] text-[#263F52] font-medium truncate">
              {query.title}
            </span>

            <span className="text-[13px] font-semibold text-[#263F52] whitespace-nowrap">
              {query.count}
            </span>

            <Flame size={15} className="text-[#A68868] shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================
// RECENT ACTIVITY
// ============================================

function RecentActivity() {
  const [showAll, setShowAll] = useState(false);

  const data = showAll
    ? [
        ...activities,
        {
          name: "Omid Rahimi",
          initials: "OR",
          action: "created a new quiz",
          time: "10 min ago",
        },
        {
          name: "Nadia Farhadi",
          initials: "NF",
          action: "requested learning resources",
          time: "12 min ago",
        },
      ]
    : activities;

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7]/80 shadow-sm p-4 h-full">
      <SectionTitle
        icon={Clock3}
        action={{
          label: showAll ? "Show Less" : "View All",
          onClick: () => setShowAll(!showAll),
        }}
      >
        Recent Activity
      </SectionTitle>

      <div className="space-y-[7px]">
        {data.map((activity, index) => (
          <div key={index} className="flex items-center gap-3 min-w-0">
            <div className="w-[27px] h-[27px] rounded-full bg-[#c4d8e7] flex items-center justify-center text-[10px] font-bold text-[#263F52] shrink-0">
              {activity.initials}
            </div>

            <p className="flex-1 min-w-0 text-[13px] text-[#263F52] truncate">
              <span className="font-semibold">{activity.name}</span>{" "}
              {activity.action}
            </p>

            <span className="text-[11px] text-[#5f839b] whitespace-nowrap">
              {activity.time}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// AI SUGGESTIONS
// ============================================

function AISuggestions() {
  const [applied, setApplied] = useState([]);

  const applyAll = () => {
    setApplied(suggestions.map((item) => item.id));
  };

  return (
    <div className="bg-white rounded-2xl border border-[#c4d8e7]/80 shadow-sm p-4 h-full">
      <SectionTitle
        icon={Sparkles}
        action={{
          label: "Apply All",
          onClick: applyAll,
        }}
      >
        AI Suggestions
      </SectionTitle>

      <div className="space-y-2">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;
          const isApplied = applied.includes(suggestion.id);

          return (
            <div
              key={suggestion.id}
              className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#c4d8e7]/45"
            >
              <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0">
                <Icon size={22} className="text-[#A68868]" />
              </div>

              <p className="flex-1 min-w-0 text-[12px] font-medium text-[#263F52] leading-relaxed">
                {suggestion.title}
              </p>

              <button
                onClick={() =>
                  setApplied((prev) =>
                    isApplied
                      ? prev.filter((id) => id !== suggestion.id)
                      : [...prev, suggestion.id],
                  )
                }
                className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                  isApplied
                    ? "bg-[#c4d8e7] text-[#263F52]"
                    : "bg-[#2d526f] text-white hover:bg-[#263F52]"
                }`}
              >
                {isApplied ? "Applied" : suggestion.button}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// TOOL MODAL
// ============================================

function ToolModal({ tool, onClose }) {
  const Icon = tool.icon;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#263F52]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="w-12 h-12 rounded-xl bg-[#c4d8e7]/60 flex items-center justify-center">
            <Icon size={26} className="text-[#2d526f]" />
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#c4d8e7]/40 text-[#2d526f]"
          >
            <X size={20} />
          </button>
        </div>

        <h3 className="text-xl font-bold text-[#263F52]">
          {tool.title} {tool.subtitle}
        </h3>

        <p className="text-sm text-[#5f839b] mt-2 leading-relaxed">
          Select a course and configure your request. This tool is currently a
          frontend preview and will be connected to the AI backend later.
        </p>

        <label className="block text-sm font-semibold text-[#263F52] mt-5 mb-2">
          Select Course
        </label>

        <select className="w-full border border-[#c4d8e7] rounded-xl p-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]">
          <option>Machine Learning</option>
          <option>Python Programming</option>
          <option>Data Science</option>
          <option>Mathematics</option>
        </select>

        <button
          onClick={onClose}
          className="w-full mt-5 py-3 rounded-xl bg-[#2d526f] text-white font-bold hover:bg-[#263F52] transition"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

// ============================================
// MAIN PAGE
// ============================================

export default function AiCourseAssistant() {
  const [period, setPeriod] = useState("Last 6 Months");

  return (
    <AdminLayout>
      <div className="min-h-screen p-3 sm:p-4 lg:p-5">
        <div className="max-w-[1650px] mx-auto space-y-3.5">
          {/* =================================
              PAGE HEADER
          ================================= */}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="hidden sm:flex w-[125px] h-[125px] rounded-full bg-[#c4d8e7]/65 border-[7px] border-white shadow-sm items-center justify-center shrink-0">
                <Bot size={72} className="text-[#2d526f]" strokeWidth={1.7} />
              </div>

              <div className="min-w-0">
                <p className="text-[17px] font-semibold text-[#5f839b] mb-0.5">
                  AI Intelligence Center
                </p>

                <h1 className="text-[30px] sm:text-[35px] font-extrabold text-[#263F52] leading-tight">
                  AI Course Assistant
                </h1>

                <p className="text-[15px] text-[#2d526f] mt-1">
                  Your intelligent assistant for managing and improving course
                  content
                </p>
              </div>
            </div>

            {/* DATE FILTER */}

            <div className="relative shrink-0 self-start sm:self-center">
              <CalendarDays
                size={20}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
              />

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="appearance-none bg-white border border-[#c4d8e7] rounded-xl pl-10 pr-10 py-3 text-[13px] font-semibold text-[#263F52] outline-none focus:ring-2 focus:ring-[#c4d8e7] cursor-pointer shadow-sm"
              >
                <option>Last 6 Months</option>
                <option>Last Year</option>
                <option>All Time</option>
              </select>

              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#2d526f] pointer-events-none"
              />
            </div>
          </div>

          {/* =================================
              STATISTICS
          ================================= */}

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {statistics.map((item) => (
              <StatCard key={item.title} item={item} />
            ))}
          </div>

          {/* =================================
              CHAT + RIGHT PANEL
          ================================= */}

          <div className="grid grid-cols-1 xl:grid-cols-[1.65fr_1fr] gap-3">
            {/* CHAT */}

            <div className="min-w-0">
              <ChatPanel />
            </div>

            {/* RIGHT PANEL */}

            <div className="space-y-3 min-w-0">
              <AssistanceTools />

              <PopularQueries />
            </div>
          </div>

          {/* =================================
              BOTTOM SECTIONS
          ================================= */}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            <div className="min-w-0">
              <RecentActivity />
            </div>

            <div className="min-w-0">
              <AISuggestions />
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
