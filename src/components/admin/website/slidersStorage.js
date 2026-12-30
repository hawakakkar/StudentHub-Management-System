import campus from "../../../assets/Hero-images/campus.jpg";
import library from "../../../assets/Hero-images/library.jpg";
import smartLearning from "../../../assets/Hero-images/smartLearning.jpg";
import studentLife from "../../../assets/Hero-images/studentLife.jpg";
import teachers from "../../../assets/Hero-images/teachers.jpg";

export const SLIDERS_KEY = "smartEducationSliders";
export const ADS_KEY = "smartEducationAds";
export const TRASH_KEY = "smartEducationWebsiteTrash";

export const DEFAULT_SLIDERS = [
  {
    id: 1,
    title: "Our Campus",
    subtitle: "Build Your Future",
    footer: "Modern Campus",
    buttonText: "Get Started",
    buttonLink: "/pages/signup",
    status: "Active",
    displayOrder: 1,
    createdAt: "Jun 12, 2025",
    image: campus,
  },
  {
    id: 2,
    title: "Library",
    subtitle: "Knowledge Hub",
    footer: "Discover Knowledge",
    buttonText: "Explore Courses",
    buttonLink: "/pages/admin/courses",
    status: "Active",
    displayOrder: 2,
    createdAt: "Jun 10, 2025",
    image: library,
  },
  {
    id: 3,
    title: "Student Life",
    subtitle: "Be Part of Us",
    footer: "Create Your Memories",
    buttonText: "Join Now",
    buttonLink: "/pages/signup",
    status: "Active",
    displayOrder: 3,
    createdAt: "Jun 08, 2025",
    image: studentLife,
  },
  {
    id: 4,
    title: "Smart Learning",
    subtitle: "Online & Offline",
    footer: "Learn Without Limits",
    buttonText: "Learn More",
    buttonLink: "/#feature",
    status: "Active",
    displayOrder: 4,
    createdAt: "Jun 06, 2025",
    image: smartLearning,
  },
  {
    id: 5,
    title: "Our Teachers",
    subtitle: "Expert Guidance",
    footer: "Learn From The Best",
    buttonText: "Meet Team",
    buttonLink: "/#about",
    status: "Active",
    displayOrder: 5,
    createdAt: "Jun 04, 2025",
    image: teachers,
  },
];

export const DEFAULT_ADS = [
  {
    id: 1,
    title: "EduSphere everywhere anytime",
    type: "Banner Ads",
    clicks: 45,
    views: 1200,
    status: "Active",
  },
  {
    id: 2,
    title: "EduSphere is with you",
    type: "Sidebar Ads",
    clicks: 46,
    views: 1201,
    status: "Active",
  },
  {
    id: 3,
    title: "New Semester is coming",
    type: "Popup Ads",
    clicks: 46,
    views: 1201,
    status: "Active",
  },
];

export const loadItems = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const saveItems = (key, list) => {
  localStorage.setItem(key, JSON.stringify(list));
  window.dispatchEvent(new Event("websiteSlidersChange"));
};
