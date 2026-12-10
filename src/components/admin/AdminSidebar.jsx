import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  UserRoundCog,
  ClipboardList,
  CreditCard,
  ChartNoAxesCombined,
  Bell,
  Settings,
  ScrollText,
  Headset,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

import image1 from "../../assets/Sidebar-image/image1.png";

const logo = "/logo-images/logo1.png";

const menuItems = [
  { name: "Home", icon: LayoutDashboard, path: "/pages/admin/dashboard" },
  { name: "Courses", icon: BookOpen, path: "/pages/admin/courses" },
  { name: "Students", icon: Users, path: "/pages/admin/students" },
  { name: "Instructors", icon: UserRoundCog, path: "/pages/admin/instructors" },
  {
    name: "Enrollments",
    icon: ClipboardList,
    path: "/pages/admin/enrollments",
  },
  { name: "Payments", icon: CreditCard, path: "/pages/admin/payments" },
  { name: "Reports", icon: ChartNoAxesCombined, path: "/pages/admin/reports" },
  { name: "Notifications", icon: Bell, path: "/pages/admin/notifications" },
  { name: "Settings", icon: Settings, path: "/pages/admin/settings" },
  { name: "System Logs", icon: ScrollText, path: "/pages/admin/system-logs" },
  { name: "Support", icon: Headset, path: "/pages/admin/support" },
];

const AdminSidebar = ({ isOpen, setIsOpen }) => {
  return (
    <aside
      className={`fixed left-[15px] top-[10px] z-50 flex h-[calc(100vh-20px)] flex-col overflow-visible border border-white/20 bg-gradient-to-b from-[#082050] via-[#09275c] to-[#071d49] text-white shadow-[0_8px_25px_rgba(7,29,73,0.30)] transition-all duration-500 ${
        isOpen
          ? "w-[202px] rounded-[27px] px-[7px] pt-[10px] pb-[9px]"
          : "w-[76px] rounded-[28px_55px_55px_28px] px-[8px] py-[18px]"
      }`}
    >
      {/* Logo */}
      {isOpen && (
        <div className="flex shrink-0 flex-col items-center pb-[10px]">
          <img
            src={logo}
            alt="EduSphere Logo"
            className="h-[92px] w-[135px] object-contain"
          />

          <h1 className="mt-[-2px] text-[23px] font-extrabold leading-tight tracking-tight">
            EduSphere
          </h1>

          <p className="mt-[2px] whitespace-nowrap text-[10px] font-medium">
            Smart Education Platform
          </p>
        </div>
      )}

      {/* Admin Menu */}
      <nav
        className={`flex shrink-0 flex-col ${
          isOpen ? "gap-[2px]" : "gap-[13px]"
        }`}
      >
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              title={!isOpen ? item.name : ""}
              className={({ isActive }) =>
                `relative flex h-[39px] min-h-[39px] shrink-0 items-center rounded-full transition-all duration-300 ${
                  isOpen
                    ? "w-full gap-[15px] px-[11px]"
                    : "w-[48px] justify-center"
                } ${
                  isActive
                    ? "bg-[#0953CB] text-white shadow-[0_4px_12px_rgba(0,0,0,0.20)]"
                    : "bg-transparent text-white hover:bg-white/10"
                }`
              }
            >
              <Icon size={21} strokeWidth={2.6} className="shrink-0" />

              {isOpen && (
                <span className="whitespace-nowrap text-[13px] font-medium">
                  {item.name}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Image */}
      {isOpen && (
        <div className="relative mt-auto flex min-h-0 flex-1 flex-col items-center justify-end overflow-hidden">
          <div className="absolute inset-x-[-10px] bottom-0 h-[125px] rounded-t-[48%] bg-[#082050]" />

          <img
            src={image1}
            alt="Graduation Cap and Diploma"
            className="relative z-10 mb-[2px] h-[105px] max-h-[75%] w-full object-contain object-center"
          />

          <p className="relative z-10 mb-[5px] whitespace-nowrap text-[10px] font-bold tracking-tight">
            Learn • Manage • Success
          </p>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute right-[-15px] top-1/2 z-[60] flex h-[30px] w-[30px] -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0953CB] text-white shadow-md transition-transform duration-300 hover:scale-110"
        aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
      >
        {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
    </aside>
  );
};

export default AdminSidebar;
