import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Sun, ArrowRight } from "lucide-react";
import {
  DEFAULT_MENUS,
  DEFAULT_PAGES,
  DEFAULT_SITE_SETTINGS,
  MENUS_KEY,
  PAGES_KEY,
  SITE_SETTINGS_KEY,
  readWebsiteData,
} from "../admin/website/websiteStorage";

export default function Navbar() {
  const [activeTab, setActiveTab] = useState("home");

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true",
  );

  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const checkLogin = () => {
      const loggedIn = localStorage.getItem("isLoggedIn") === "true";

      setIsLoggedIn(loggedIn);

      try {
        const session = JSON.parse(
          localStorage.getItem("smartEducationSession") || "{}",
        );

        setUserRole(session.role || "");
      } catch {
        setUserRole("");
      }
    };

    checkLogin();

    window.addEventListener("storage", checkLogin);
    window.addEventListener("authChange", checkLogin);

    return () => {
      window.removeEventListener("storage", checkLogin);
      window.removeEventListener("authChange", checkLogin);
    };
  }, []);

  const dashboardPath =
    userRole === "admin" ? "/pages/admin/dashboard" : "/pages/dashboard";

  return (
    <nav className="relative top-7 z-50 mx-auto flex w-full max-w-[1500px] items-center justify-between gap-5 px-8 py-2">
      <div className="flex h-[76px] items-center gap-10 rounded-full border border-white/40 bg-white/15 px-5 py-1 shadow-lg shadow-blue-950/10 backdrop-blur-xl">
        <a
          href="#home"
          className="logo flex shrink-0 items-center gap-3 text-[#263F52]"
        >
          <img
            src="/logo-images/logo.png"
            alt="Student-Management-System Logo"
            className="h-20 w-20 object-contain"
          />

          <div className="leading-tight">
            <h2 className="text-l font-extrabold tracking-tight">
              {siteInfo.siteTitle || "StudentHub"}
            </h2>
            <p className="mt-1 text-[10px] font-semibold text-[#082050]/75">
              {siteInfo.tagline || "Smart Education Platform"}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Change theme"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/15 text-[#263F52] shadow-sm transition hover:bg-white/50"
        >
          <Sun size={19} />
        </button>

        {isLoggedIn ? (
          <Link
            to={dashboardPath}
            className="rounded-full bg-[#5f839b] px-5 py-2 text-sm font-bold text-white shadow-md transition hover:bg-[#263F52]"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link
              to={dashboardPath}
              className="rounded-full bg-[#5f839b] px-5 py-2 text-sm font-bold text-white shadow-md transition hover:bg-[#263F52]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/pages/login"
                className="login-btn rounded-full border border-white/60 bg-[#5f839b] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#263F52]"
              >
                Login
              </Link>

              <Link
                to="/pages/signup"
                className="signup-btn flex items-center gap-2 whitespace-nowrap rounded-full bg-[#5f839b] px-4 py-2 text-sm font-bold text-white shadow-md transition hover:bg-[#263F52]"
              >
                Sign Up <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
