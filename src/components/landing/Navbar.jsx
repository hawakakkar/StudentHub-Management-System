import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Sun, Moon, ArrowRight } from "lucide-react";

export default function Navbar() {
  const [activeTab, setActiveTab] = useState("Home");
  const [navLinks, setNavLinks] = useState([]);
  const [siteInfo, setSiteInfo] = useState(DEFAULT_SITE_SETTINGS);

  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem("theme") === "dark",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem("isLoggedIn") === "true",
  );
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const syncContent = () => {
      const menus = readWebsiteData(MENUS_KEY, DEFAULT_MENUS);
      const pages = readWebsiteData(PAGES_KEY, DEFAULT_PAGES);
      const info = readWebsiteData(SITE_SETTINGS_KEY, DEFAULT_SITE_SETTINGS);

      const headerMenuNames = menus
        .filter((m) => m.status === "Active" && m.location === "Header")
        .map((m) => m.name);

      const activePages = pages.filter(
        (p) => p.status === "Published" && headerMenuNames.includes(p.menu),
      );

      setNavLinks(activePages);
      setSiteInfo(info);
    };

    const checkLogin = () => {
      setIsLoggedIn(localStorage.getItem("isLoggedIn") === "true");
      try {
        const session = JSON.parse(
          localStorage.getItem("smartEducationSession") || "{}",
        );
        setUserRole(session.role || "");
      } catch {
        setUserRole("");
      }
    };

    syncContent();
    checkLogin();

    window.addEventListener("storage", syncContent);
    window.addEventListener("websiteContentChange", syncContent);
    window.addEventListener("storage", checkLogin);
    window.addEventListener("authChange", checkLogin);

    return () => {
      window.removeEventListener("storage", syncContent);
      window.removeEventListener("websiteContentChange", syncContent);
      window.removeEventListener("storage", checkLogin);
      window.removeEventListener("authChange", checkLogin);
    };
  }, []);

  const dashboardPath =
    userRole === "admin" ? "/pages/admin/dashboard" : "/pages/dashboard";

  return (
    <>
      <nav className="relative top-7 z-50 mx-auto flex w-full max-w-[1500px] items-center justify-between gap-5 px-8 py-2">
        {/*logo part*/}
        <div className="flex h-[76px] items-center gap-10 rounded-full border border-white/40 bg-white/15 px-5 py-1 shadow-lg shadow-blue-950/10 backdrop-blur-xl">
          <a
            href="#home"
            className="logo flex shrink-0 items-center gap-3 text-[#263F52] dark:text-white"
          >
            <img
              src="/logo-images/logo.png"
              alt="Student-Management-Sytem Logo"
              className="h-20 w-20 object-contain"
            />

            <div className="leading-tight">
              <h2 className="text-l font-extrabold tracking-tight">
                StudentHub
              </h2>
              <p className="mt-1 text-[10px] font-semibold text-[#082050]/75 dark:text-slate-300">
                Smart Education Platform
              </p>
            </div>
          </a>

          {/* Navagition Urls */}
          <div className="nav-link flex items-center gap-2">
            <a
              href="#home"
              onClick={() => setActiveTab("home")}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                activeTab === "home"
                  ? "bg-[#5f839b] text-white shadow-md"
                  : "text-[#263F52] hover:bg-white/20 dark:text-slate-200"
              }`}
            >
              Home
            </a>

            <a
              href="#feature"
              onClick={() => setActiveTab("features")}
              className={`flex items-center gap-1 rounded-full px-5 py-2 text-sm font-bold transition ${
                activeTab === "features"
                  ? "bg-[#5f839b] text-white shadow-md"
                  : "text-[#263F52] hover:bg-white/20 dark:text-slate-200"
              }`}
            >
              Features
            </a>

            <a
              href="#about"
              onClick={() => setActiveTab("about")}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                activeTab === "about"
                  ? "bg-[#5f839b] text-white shadow-md"
                  : "text-[#263F52] hover:bg-white/20 dark:text-slate-200"
              }`}
            >
              About
            </a>

            <a
              href="#feedbacks"
              onClick={() => setActiveTab("feedbacks")}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                activeTab === "contact"
                  ? "bg-[#5f839b] text-white shadow-md"
                  : "text-[#263F52] hover:bg-white/20 dark:text-slate-200"
              }`}
            >
              Feedback
            </a>

            <a
              href="#contact"
              onClick={() => setActiveTab("contact")}
              className={`rounded-full px-5 py-2 text-sm font-bold transition ${
                activeTab === "contact"
                  ? "bg-[#5f839b] text-white shadow-md"
                  : "text-[#263F52] hover:bg-white/20 dark:text-slate-200"
              }`}
            >
              Contact
            </a>
          </div>
        </a>

        <div className="nav-link flex items-center gap-2">
          {navLinks.map((item) => {
            const isSection = item.url.startsWith("#");
            const btnClass = `rounded-full px-5 py-2 text-sm font-bold transition ${
              activeTab === item.title
                ? "bg-[#5f839b] text-white shadow-md"
                : "text-[#263F52] hover:bg-white/20"
            }`;

            return isSection ? (
              <a
                key={item.id}
                href={item.url}
                onClick={() => setActiveTab(item.title)}
                className={btnClass}
              >
                {item.title}
              </a>
            ) : (
              <Link
                key={item.id}
                to={item.url}
                onClick={() => setActiveTab(item.title)}
                className={btnClass}
              >
                {item.title}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="nav-actions flex h-[76px] shrink-0 items-center gap-3 rounded-full border border-white/40 bg-white/20 px-7 shadow-lg shadow-blue-950/10 backdrop-blur-xl">
        <div className="search-box flex w-52 items-center gap-1 rounded-full border border-white/40 bg-white/15 px-6 py-2 text-[#263F52]">
          <Search
            size={15}
            className="relative top-1.5 mb-2.5 shrink-0 -translate-x-2"
          />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-full min-w-0 bg-transparent text-sm font-medium outline-none placeholder:text-[#263F52]/65"
          />
        </div>

        {/*Search and Authentication Part*/}
        <div className="nav-actions flex h-[76px] shrink-0 items-center gap-3 rounded-full border border-white/40 bg-white/20 px-7 shadow-lg shadow-blue-950/10 backdrop-blur-xl">
          <div className="search-box flex w-52 items-center gap-1 rounded-full border border-white/40 bg-white/15 px-6 py-2 text-[#263F52] dark:text-white">
            <Search
              size={15}
              className="relative top-1.5 shrink-0 -translate-x-2 mb-2.5"
            />
            <input
              type="text"
              placeholder="Search anything..."
              className="w-full min-w-0 bg-transparent text-sm font-medium outline-none placeholder:text-[#263F52]/65 dark:placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            aria-label="Change theme"
            onClick={() => setIsDarkMode((previous) => !previous)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/15 text-[#263F52] shadow-sm transition hover:bg-white/50 dark:text-white dark:hover:bg-white/20"
          >
            {isDarkMode ? <Moon size={19} /> : <Sun size={19} />}
          </button>

          {isLoggedIn ? (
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
  );
}
