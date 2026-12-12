import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  CircleHelp,
  LogOut,
  Globe,
} from "lucide-react";

const AdminHeader = () => {
  const navigate = useNavigate();

  const [darkMode, setDarkMode] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const getAdminData = () => {
    try {
      return JSON.parse(localStorage.getItem("smartEducationSession")) || {};
    } catch {
      return {};
    }
  };

  const adminData = getAdminData();

  const adminName = adminData.fullname || adminData.name || "Admin Name";

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);

    document.documentElement.classList.toggle("dark", newMode);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("smartEducationSession");
    localStorage.setItem("isLoggedIn", "false");

    window.dispatchEvent(new Event("authChange"));

    setShowProfile(false);
    setShowNotifications(false);

    navigate("/pages/login");
  };

  return (
    <header className="sticky top-0 rounded-b-[30px] border-b border-white/50  z-40 flex h-[74px] w-full items-center justify-between gap-4 border-b border-white/50 bg-white/55 backdrop-blur-xl px-5 shadow-[0_2px_8px_rgba(30,45,55,0.035)] sm:px-7 lg:px-10">
      {/* Search Box */}
      <div className="flex h-[46px] w-full max-w-[600px] items-center gap-3 rounded-full bg-[#DCE8F0]/80 px-4 transition-all duration-200 focus-within:ring-2 focus-within:ring-[#D5D0C7]">
        <Search
          size={21}
          strokeWidth={1.9}
          className="shrink-0 text-[#344B5C]"
        />

        <input
          type="text"
          placeholder="Search anything... (Ctrl + K)"
          className="h-full w-full bg-transparent text-[14px] font-medium text-[#344653] outline-none placeholder:text-[#899198]"
        />
      </div>

      {/* Right Side Actions */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            aria-label="Notifications"
            className="relative flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F2F1ED] text-[#344B5C] transition-all duration-200 hover:bg-[#E8E5DE]"
          >
            <Bell size={23} strokeWidth={1.8} />

            <span className="absolute right-[-2px] top-[-3px] flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-[#B99470] px-1 text-[10px] font-bold text-white">
              3
            </span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-[55px] z-50 w-[270px] rounded-[16px] border border-[#E5E3DE] bg-white p-4 text-[#263F52] shadow-[0_8px_25px_rgba(30,45,55,0.12)]">
              <h3 className="mb-3 text-[14px] font-bold">Notifications</h3>

              <div className="border-b border-[#EEECE7] py-2 text-[12px]">
                <p className="font-semibold">New student registration</p>
                <p className="mt-1 text-[#899198]">
                  A new student has registered.
                </p>
              </div>

              <div className="border-b border-[#EEECE7] py-2 text-[12px]">
                <p className="font-semibold">New enrollment</p>
                <p className="mt-1 text-[#899198]">
                  A new course enrollment is waiting.
                </p>
              </div>

              <div className="py-2 text-[12px]">
                <p className="font-semibold">Payment notification</p>
                <p className="mt-1 text-[#899198]">
                  A payment needs your attention.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Dark / Light Mode */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F2F1ED] text-[#344B5C] transition-all duration-200 hover:bg-[#E8E5DE]"
        >
          {darkMode ? (
            <Moon size={23} strokeWidth={1.8} />
          ) : (
            <Sun size={23} strokeWidth={1.8} />
          )}
        </button>

        {/* Language */}
        <button
          type="button"
          aria-label="Language"
          title="Language"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F2F1ED] text-[#344B5C] transition-all duration-200 hover:bg-[#E8E5DE]"
        >
          <Globe size={23} strokeWidth={1.8} />
        </button>

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            aria-label="Admin profile"
            className="flex h-[46px] items-center gap-2 rounded-full px-1.5 transition-all duration-200 hover:bg-[#EEECE7]"
          >
            {/* Admin Avatar */}
            <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#DCE2E4] text-[#405568] shadow-sm">
              <UserRound size={25} strokeWidth={1.8} />
            </div>

            <ChevronDown
              size={17}
              className={`text-[#344B5C] transition-transform duration-200 ${
                showProfile ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {showProfile && (
            <div className="absolute right-0 top-[55px] z-50 w-[220px] overflow-hidden rounded-[16px] border border-[#E5E3DE] bg-white p-2 text-[#344B5C] shadow-[0_8px_25px_rgba(30,45,55,0.12)]">
              {/* Profile Info */}
              <div className="flex items-center gap-3 border-b border-[#EEECE7] px-3 py-3">
                <div className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-[#E8EDEF]">
                  <UserRound size={21} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold">{adminName}</p>

                  <p className="text-[10px] text-[#899198]">Administrator</p>
                </div>
              </div>

              {/* Dropdown Links */}
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition-colors hover:bg-[#F2F1ED]"
              >
                <UserRound size={17} />
                My Profile
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition-colors hover:bg-[#F2F1ED]"
              >
                <Settings size={17} />
                Settings
              </button>

              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-semibold transition-colors hover:bg-[#F2F1ED]"
              >
                <CircleHelp size={17} />
                Help & Support
              </button>

              <div className="my-1 border-t border-[#EEECE7]" />

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[12px] font-bold text-[#B94D4D] transition-colors hover:bg-[#FFF1EF]"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
