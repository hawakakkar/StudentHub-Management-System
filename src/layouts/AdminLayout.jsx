import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DEFAULT_SECURITY_SETTINGS,
  SECURITY_SETTINGS_KEY,
  logSecurityEvent,
  readSecurityData,
} from "../components/admin/security/securityStorage";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return localStorage.getItem("adminSidebarOpen") === "true";
  });

  useEffect(() => {
    localStorage.setItem("adminSidebarOpen", String(isSidebarOpen));
  }, [isSidebarOpen]);

  const navigate = useNavigate();

  useEffect(() => {
    let timer;

    const resetInactivityTimer = () => {
      clearTimeout(timer);
      const settings = readSecurityData(
        SECURITY_SETTINGS_KEY,
        DEFAULT_SECURITY_SETTINGS,
      );
      if (!settings.autoLogoutInactivity) return;

      timer = setTimeout(
        () => {
          logSecurityEvent(
            "Auto Logout",
            "Admin inactive for 30 minutes",
            "Warning",
          );
          localStorage.removeItem("smartEducationSession");
          localStorage.setItem("isLoggedIn", "false");
          window.dispatchEvent(new Event("authChange"));
          navigate("/pages/login");
        },
        30 * 60 * 1000,
      );
    };

    const eventsList = ["mousemove", "keydown", "click", "scroll"];
    eventsList.forEach((ev) =>
      window.addEventListener(ev, resetInactivityTimer),
    );
    resetInactivityTimer();

    return () => {
      clearTimeout(timer);
      eventsList.forEach((ev) =>
        window.removeEventListener(ev, resetInactivityTimer),
      );
    };
  }, [navigate]);

  return (
    <div className="admin-theme relative min-h-screen overflow-hidden bg-[#F3F8FC] transition-colors duration-300 dark:bg-[#111e29]">
      {/* General Dashboard Background */}
      <div className="admin-theme-waves pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <svg
          className="admin-waves-svg h-full w-full"
          viewBox="0 0 1440 1000"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="topWave" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D5E6F3" />
              <stop offset="100%" stopColor="#B8D1E4" />
            </linearGradient>

            <linearGradient id="bottomWave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D6E8F4" />
              <stop offset="100%" stopColor="#B8D3E7" />
            </linearGradient>

            <linearGradient id="sideWave" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DCEAF5" />
              <stop offset="100%" stopColor="#EDF5FA" />
            </linearGradient>
          </defs>

          {/* Base */}
          <rect
            className="admin-wave-base"
            width="1440"
            height="1000"
            fill="#F3F8FC"
          />

          {/* Top Right Waves */}
          <path
            className="admin-wave-fill"
            d="M760 0 H1440 V280 C1260 235 1130 180 1030 95 C970 45 930 15 900 0 Z"
            fill="url(#topWave)"
            opacity="0.8"
          />

          <path
            className="admin-wave-fill"
            d="M950 0 C1070 150 1200 190 1440 215 V390 C1260 300 1150 235 1070 150 C1015 95 980 45 950 0Z"
            fill="#C5DCEC"
            opacity="0.45"
          />

          <path
            className="admin-wave-line"
            d="M625 -10 C790 90 850 205 1040 245 C1180 275 1320 220 1440 300"
            fill="none"
            stroke="#AFCBDD"
            strokeWidth="2"
          />

          <path
            className="admin-wave-gold"
            d="M1160 -20 C1220 100 1320 150 1460 165"
            fill="none"
            stroke="#E9D6BD"
            strokeWidth="2"
          />

          {/* Left Soft Shape */}
          <path
            className="admin-wave-fill"
            d="M-100 120 C80 100 180 210 200 350 C225 490 110 600 -30 620 Z"
            fill="url(#sideWave)"
            opacity="0.8"
          />

          {/* Bottom Waves */}
          <path
            className="admin-wave-fill"
            d="M-50 800 C200 690 340 800 520 870 C760 965 950 950 1120 790 C1250 670 1340 600 1490 620 V1050 H-50 Z"
            fill="url(#bottomWave)"
            opacity="0.65"
          />

          <path
            className="admin-wave-line"
            d="M-50 850 C160 730 320 835 500 915 C740 1020 980 1010 1170 860 C1300 760 1380 700 1490 720"
            fill="none"
            stroke="#A9C8DD"
            strokeWidth="3"
          />

          <path
            className="admin-wave-gold"
            d="M-50 750 C180 760 300 900 500 960 C760 1050 1010 1000 1230 900 C1330 855 1400 825 1490 820"
            fill="none"
            stroke="#E3D0B8"
            strokeWidth="2.5"
          />

          <path
            className="admin-wave-line"
            d="M-50 900 C150 810 290 880 470 950 C700 1040 950 1040 1150 920 C1300 830 1390 790 1490 780"
            fill="none"
            stroke="#C5DCEB"
            strokeWidth="18"
            opacity="0.25"
          />
        </svg>
      </div>

      <div className="relative z-10">
        <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        <main
          className={`min-h-screen border-l border-[#CFDDE5] dark:border-[#344b5d] transition-all duration-500 ${
            isSidebarOpen ? "ml-[260px]" : "ml-[90px]"
          }`}
        >
          <AdminHeader />

          {/* Horizontal Line */}
          <div className="h-[1px] w-full bg-[#CFDDE5] dark:bg-[#344b5d] mt-2" />

          {/* Welcome Section */}
          <div className="p-5">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
