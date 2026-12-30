export const PAGES_KEY = "smartEducationWebsitePages";
export const MENUS_KEY = "smartEducationWebsiteMenus";
export const SITE_SETTINGS_KEY = "smartEducationWebsiteSettings";
export const PAGES_TRASH_KEY = "smartEducationWebsitePagesTrash";

export const DEFAULT_SITE_SETTINGS = {
  siteTitle: "EduSphere",
  tagline: "Smart Education Platform",
  contactEmail: "info@edusphere.edu",
  maintenanceMode: false,
};

export const DEFAULT_MENUS = [
  { id: 1, name: "Main Menu", location: "Header", status: "Active" },
  { id: 2, name: "Footer Menu", location: "Footer", status: "Active" },
  { id: 3, name: "Student Portal", location: "Header", status: "Active" },
  { id: 4, name: "Resources Menu", location: "Footer", status: "Inactive" },
];

export const DEFAULT_PAGES = [
  {
    id: 1,
    title: "Home",
    url: "#home",
    menu: "Main Menu",
    status: "Published",
    lastUpdated: "Jun 12, 2025",
    content: "Welcome to EduSphere Smart Education Platform.",
  },
  {
    id: 2,
    title: "Features",
    url: "#feature",
    menu: "Main Menu",
    status: "Published",
    lastUpdated: "Jun 10, 2025",
    content: "Explore interactive courses, smart analytics, and live classes.",
  },
  {
    id: 3,
    title: "About",
    url: "#about",
    menu: "Main Menu",
    status: "Published",
    lastUpdated: "Jun 08, 2025",
    content: "Learn more about our academic mission and instructors.",
  },
  {
    id: 4,
    title: "Feedback",
    url: "#feedbacks",
    menu: "Main Menu",
    status: "Published",
    lastUpdated: "Jun 07, 2025",
    content: "Read stories and reviews from our students.",
  },
  {
    id: 5,
    title: "Contact",
    url: "#contact",
    menu: "Main Menu",
    status: "Published",
    lastUpdated: "Jun 06, 2025",
    content: "Get in touch with our admissions and support team.",
  },
  {
    id: 6,
    title: "Documentation",
    url: "/documentation",
    menu: "Footer Menu",
    status: "Published",
    lastUpdated: "Jun 05, 2025",
    content: "Complete platform documentation and user guides.",
  },
  {
    id: 7,
    title: "Help Center",
    url: "/help",
    menu: "Footer Menu",
    status: "Published",
    lastUpdated: "Jun 04, 2025",
    content: "Find answers to common questions and get technical support.",
  },
  {
    id: 8,
    title: "FAQ",
    url: "/faq",
    menu: "Footer Menu",
    status: "Published",
    lastUpdated: "Jun 03, 2025",
    content: "Frequently asked questions about courses and enrollment.",
  },
  {
    id: 9,
    title: "Blog",
    url: "/blog",
    menu: "Footer Menu",
    status: "Draft",
    lastUpdated: "Jun 02, 2025",
    content: "Latest academic news, study tips, and platform updates.",
  },
];

export const readWebsiteData = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) ? parsed : fallback;
    }
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const writeWebsiteData = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("websiteContentChange"));
};
