import { useState, useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Activity,
  GraduationCap,
  Building2,
  School,
  Users,
  ShieldCheck,
  UserPlus,
  BookOpen,
  BookMarked,
  Library,
  ClipboardList,
  FileText,
  ClipboardCheck,
  ChartBar,
  CalendarDays,
  Wallet,
  Receipt,
  MessageSquare,
  Headset,
  Megaphone,
  Globe,
  PanelsTopLeft,
  Settings,
  Bell,
  ScrollText,
  LockKeyhole,
  BrainCircuit,
  Sparkles,
  Lightbulb,
  FileQuestion,
  Plug,
  Database,
  Download,
  LogOut,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Home,
} from "lucide-react";

const logo = "/logo-images/logo1.png";

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    children: [
      {
        name: "Main Dashboard",
        path: "/pages/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "System Analytics",
        path: "/pages/admin/analytics",
        icon: ChartNoAxesCombined,
      },
      {
        name: "Activity Overview",
        path: "/pages/admin/activity",
        icon: Activity,
      },
    ],
  },
  {
    name: "Academic Management",
    icon: GraduationCap,
    children: [
      {
        name: "Academic Years & Semesters",
        path: "/pages/admin/academic-years",
        icon: CalendarDays,
      },

      {
        name: "Classes & Subjects",
        path: "/pages/admin/classes-subjects",
        icon: School,
      },
    ],
  },
  {
    name: "User & Access Management",
    icon: Users,
    children: [
      {
        name: "All Users",
        path: "/pages/admin/users",
        icon: Users,
      },
      {
        name: "Create / Update User",
        path: "/pages/admin/create",
        icon: UserPlus,
      },
      {
        name: "Roles & Permissions",
        path: "/pages/admin/role-permissions",
        icon: ShieldCheck,
      },
      {
        name: "Login & Access History",
        path: "/pages/admin/access-logs",
        icon: LockKeyhole,
      },
    ],
  },
  {
    name: "Course Management",
    icon: BookOpen,
    children: [
      {
        name: "All Courses",
        path: "/pages/admin/courses",
        icon: BookOpen,
      },
      {
        name: "Create / Update Course",
        path: "/pages/admin/manage-courses",
        icon: BookMarked,
      },
      {
        name: "Course Enrollment Request",
        path: "/pages/admin/course-enrollment",
        icon: ClipboardList,
      },
      {
        name: "Course Users",
        path: "/pages/admin/course-users",
        icon: Users,
      },
    ],
  },
  {
    name: "Content Management",
    icon: Library,
    children: [
      {
        name: "Modules & Lessons",
        path: "/pages/admin/modules",
        icon: BookMarked,
      },
      {
        name: "Learning Resources",
        path: "/pages/admin/learning-resources",
        icon: Library,
      },
      {
        name: "Assignments",
        path: "/pages/admin/assignments",
        icon: ClipboardCheck,
      },
    ],
  },
  {
    name: "Exams & Grades",
    icon: ClipboardList,
    children: [
      {
        name: "Exam Categories & Questions",
        path: "/pages/admin/exam-questions",
        icon: FileQuestion,
      },
      {
        name: "Exam Management",
        path: "/pages/admin/exam-management",
        icon: ClipboardCheck,
      },
      {
        name: "Grades & Results",
        path: "/pages/admin/grade-results",
        icon: ChartBar,
      },
    ],
  },
  {
    name: "Student Progress",
    icon: ChartNoAxesCombined,
    children: [
      {
        name: "Course Progress",
        path: "/pages/admin/course-progress",
        icon: ChartNoAxesCombined,
      },
      {
        name: "Progress Reports",
        path: "/pages/admin/progress-reports",
        icon: FileText,
      },
      {
        name: "Attendance",
        path: "/pages/admin/attendance",
        icon: CalendarDays,
      },
    ],
  },
  {
    name: "Finance Management",
    icon: Wallet,
    children: [
      {
        name: "Transactions & Payments",
        path: "/pages/admin/transactions-payments",
        icon: Wallet,
      },
      {
        name: "Fees & Invoices",
        path: "/pages/admin/fees-invoices",
        icon: Receipt,
      },
      {
        name: "Discounts & Refunds",
        path: "/pages/admin/discounts-refunds",
        icon: FileText,
      },
    ],
  },
  {
    name: "Communication Center",
    icon: MessageSquare,
    children: [
      {
        name: "Comments & Q&A",
        path: "/pages/admin/comment-qa",
        icon: MessageSquare,
      },
      {
        name: "Support Tickets",
        path: "/pages/admin/support-tickets",
        icon: Headset,
      },
      {
        name: "Announcements & Messages",
        path: "/pages/admin/announcements",
        icon: Megaphone,
      },
    ],
  },
  {
    name: "Website Management",
    icon: Globe,
    children: [
      {
        name: "Menus & Pages",
        path: "/pages/admin/website-pages",
        icon: PanelsTopLeft,
      },
      {
        name: "Sliders & Advertising",
        path: "/pages/admin/sliders-advertising",
        icon: Globe,
      },
    ],
  },
  {
    name: "System Settings",
    icon: Settings,
    children: [
      {
        name: "General Settings",
        path: "/pages/admin/general-settings",
        icon: Settings,
      },
      {
        name: "Notifications & Templates",
        path: "/pages/admin/notification-settings",
        icon: Bell,
      },
      {
        name: "Bank Portal",
        path: "/pages/admin/bank-portal",
        icon: Wallet,
      },
    ],
  },
  {
    name: "Security & Logs",
    icon: ShieldCheck,
    children: [
      {
        name: "Activity Logs",
        path: "/pages/admin/activity-logs",
        icon: ScrollText,
      },
      {
        name: "Login History",
        path: "/pages/admin/login-history",
        icon: LockKeyhole,
      },
      {
        name: "Blacklist & Security",
        path: "/pages/admin/blacklist-security",
        icon: ShieldCheck,
      },
    ],
  },
  {
    name: "AI Intelligence Center",
    icon: BrainCircuit,
    children: [
      {
        name: "AI Command Center",
        path: "/pages/admin/ai-command-center",
        icon: Sparkles,
      },
      {
        name: "Student Performance Insights",
        path: "/pages/admin/student-performance-insights",
        icon: ChartNoAxesCombined,
      },
      {
        name: "At-Risk Student Detection",
        path: "/pages/admin/at-risk-student-detection",
        icon: Users,
      },
      {
        name: "AI Course Assistant",
        path: "/pages/admin/ai-course-assistant",
        icon: Lightbulb,
      },
      {
        name: "Exam Questions Generator",
        path: "/pages/admin/exam-questions-generator",
        icon: FileQuestion,
      },
      {
        name: "AI Reports & Recommendations",
        path: "/pages/admin/ai-reports-recommendations",
        icon: FileText,
      },
    ],
  },
  {
    name: "Integrations & Backup",
    icon: Database,
    children: [
      {
        name: "API & Connected Services",
        path: "/pages/admin/integrations",
        icon: Plug,
      },
      {
        name: "Backup & Restore",
        path: "/pages/admin/backup-restore",
        icon: Database,
      },
      {
        name: "Import & Export Data",
        path: "/pages/admin/import-export",
        icon: Download,
      },
    ],
  },
];

const AdminSidebar = ({
  isOpen,
  setIsOpen,
  onLogout,
  adminName = "Administrator",
  adminRole = "Super Admin",
  adminImage,
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState(() => {
    return (
      menuItems.find((item) =>
        item.children?.some((child) => child.path === window.location.pathname),
      )?.name || ""
    );
  });

  const [openMenus, setOpenMenus] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("adminSidebarOpenMenus")) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("adminSidebarOpenMenus", JSON.stringify(openMenus));
  }, [openMenus]);

  useEffect(() => {
    const currentMenu = menuItems.find((item) =>
      item.children?.some((child) => child.path === location.pathname),
    );

    setActiveMenu(currentMenu?.name || "");
  }, [location.pathname]);

  const toggleMenu = (menuName) => {
    if (!isOpen) {
      setIsOpen(true);
      setActiveMenu(menuName);
      setOpenMenus({ [menuName]: true });
      return;
    }

    setOpenMenus((previous) => ({
      [menuName]: !previous[menuName],
    }));

    setActiveMenu((previous) => (previous === menuName ? "" : menuName));
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }

    localStorage.removeItem("smartEducationSession");
    localStorage.setItem("isLoggedIn", "false");
    window.dispatchEvent(new Event("authChange"));
    navigate("/pages/login");
  };

  const isMenuActive = (item) =>
    item.children?.some((child) => location.pathname === child.path);

  return (
    <aside
      id="admin-sidebar"
      className={`fixed left-0 top-0 z-50 flex h-screen flex-col overflow-visible border-r border-[#C5D3DC] bg-[#c4d8e7] text-[#263F52] shadow-[4px_0_20px_rgba(55,79,96,0.10)] transition-all duration-300 ${
        isOpen
          ? "w-[245px] rounded-r-[40px] px-[8px]"
          : "w-[76px] rounded-r-[40px] px-[8px]"
      }`}
    >
      {/* Logo */}
      {isOpen && (
        <div className="flex shrink-0 flex-col items-center border-b border-[#C5D3DC] px-2 pb-1 pt-5">
          <img
            src={logo}
            alt="EduSphere Logo"
            className="h-[138px] w-[175px] object-contain"
          />
        </div>
      )}

      {/* Collapsed Logo */}
      {!isOpen && (
        <div className="flex shrink-0 justify-center border-b border-[#C5D3DC] py-3">
          <img
            src={logo}
            alt="EduSphere"
            className="h-[58px] w-[58px] scale-[1.40] object-contain"
          />
        </div>
      )}

      {/* Navigation */}
      <nav
        className={`sidebar-scroll mt-3 flex min-h-0 flex-1 flex-col ${
          isOpen
            ? "gap-1 overflow-x-hidden overflow-y-auto"
            : "items-center gap-2 overflow-hidden"
        }`}
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          const expanded = !!openMenus[item.name];
          const active = isMenuActive(item);

          return (
            <div key={item.name} className="w-full shrink-0">
              {/* Main Menu */}
              <button
                type="button"
                onClick={() => toggleMenu(item.name)}
                title={!isOpen ? item.name : ""}
                className={`flex h-[41px] w-full items-center rounded-[9px] transition-all duration-200 ${
                  isOpen ? "gap-3 px-3" : "w-[48px] justify-center"
                } ${
                  activeMenu === item.name
                    ? "bg-[#5f839b] text-white shadow-sm dark:bg-[#c4d8e7] dark:text-[#263f52]"
                    : "text-[#263F52] hover:bg-[#A9C2D2] hover:text-[#263F52] dark:hover:bg-[#c4d8e7] dark:hover:text-[#263f52]"
                }`}
              >
                <Icon size={20} strokeWidth={2.2} className="shrink-0" />

                {isOpen && (
                  <>
                    <span className="min-w-0 flex-1 whitespace-nowrap text-left text-[12px] font-semibold">
                      {item.name}
                    </span>

                    {expanded ? (
                      <ChevronDown size={15} className="shrink-0" />
                    ) : (
                      <ChevronRight size={15} className="shrink-0" />
                    )}
                  </>
                )}
              </button>

              {/* Submenu */}
              {isOpen && expanded && (
                <div className="relative ml-[19px] mt-[5px] flex flex-col gap-[3px] border-l border-[#AFC2CE] pl-[10px]">
                  {item.children.map((child) => {
                    const ChildIcon = child.icon;

                    return (
                      <NavLink
                        key={child.path}
                        to={child.path}
                        className={({ isActive }) =>
                          `flex min-h-[35px] items-center gap-[9px] rounded-[8px] px-[9px] py-[6px] transition-all duration-200 ${
                            isActive
                              ? "bg-white text-[#315F7C] shadow-sm font-bold"
                              : "text-[#263F52] hover:bg-white/55"
                          }`
                        }
                      >
                        <ChildIcon
                          size={15}
                          strokeWidth={2}
                          className="shrink-0"
                        />

                        <span className="text-[11px] leading-[15px]">
                          {child.name}
                        </span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Admin Profile & Logout */}
      <div
        className={`mt-3 mb-3 shrink-0 border-t border-[#C5D3DC] pt-3 ${
          isOpen ? "" : "flex justify-center"
        }`}
      >
        <div
          className={`relative flex items-center rounded-[23px] border border-white/80 bg-[#CFDDE5] ${
            isOpen
              ? "h-[50px] w-[220px] gap-2 px-2 py-1"
              : "h-[45px] w-[45px] justify-center"
          }`}
        >
          {/* Admin Avatar */}
          <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#638BA1] text-[15px] font-bold text-white shadow-sm">
            {adminImage ? (
              <img
                src={adminImage}
                alt={adminName}
                className="h-full w-full object-cover"
              />
            ) : (
              adminName.charAt(0).toUpperCase()
            )}
          </div>

          {/* Admin Information */}
          {isOpen && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold text-[#263F52]">
                {adminName}
              </p>

              <p className="mt-[2px] text-[10px] font-medium text-[#263F52]">
                {adminRole}
              </p>
            </div>
          )}

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className={`flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[8px] text-[#48677D] transition-all duration-200 hover:bg-white hover:text-red-600 ${
              isOpen ? "" : "absolute bottom-[-42px]"
            }`}
          >
            <LogOut size={19} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Back to Home */}
      <div className={`mb-3 shrink-0 ${isOpen ? "" : "flex justify-center"}`}>
        <NavLink
          to="/"
          title={!isOpen ? "Back to home" : ""}
          className={`flex h-[41px] items-center rounded-[9px] transition-all duration-200 ${
            isOpen ? "gap-3 px-3" : "w-[48px] justify-center"
          } text-[#263F52] hover:bg-[#A9C2D2] hover:text-[#263F52]`}
        >
          <Home size={20} strokeWidth={2.2} className="shrink-0" />

          {isOpen && (
            <span className="text-[12px] font-semibold">Back to home</span>
          )}
        </NavLink>
      </div>

      {/* Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="absolute right-[-13px] top-1/2 z-[60] flex h-[29px] w-[29px] -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#638BA1] text-white shadow-md transition-transform duration-300 hover:scale-110"
        aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
      >
        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
    </aside>
  );
};

export default AdminSidebar;
