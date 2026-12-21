export const COURSE_USERS_KEY = "smartEducationCourseUsers";
export const ENROLLMENT_REQUESTS_KEY = "smartEducationEnrollmentRequests";

export const DEFAULT_COURSE_USERS = [
  {
    id: 1,
    name: "Sarah Wilson",
    email: "sarah.wilson@example.com",
    course: "Python Programming",
    role: "Student",
    enrollmentDate: "May 16, 2025",
    status: "Active",
    progress: 85,
  },
  {
    id: 2,
    name: "John Doe",
    email: "john.doe@example.com",
    course: "React Development",
    role: "Student",
    enrollmentDate: "May 15, 2025",
    status: "Active",
    progress: 72,
  },
  {
    id: 3,
    name: "Emily Davis",
    email: "emily.davis@example.com",
    course: "Chemistry Basics",
    role: "Student",
    enrollmentDate: "May 14, 2025",
    status: "Active",
    progress: 60,
  },
  {
    id: 4,
    name: "David Brown",
    email: "david.brown@example.com",
    course: "Web Development",
    role: "Student",
    enrollmentDate: "May 13, 2025",
    status: "Pending",
    progress: 0,
  },
  {
    id: 5,
    name: "Lisa Garcia",
    email: "lisa.garcia@example.com",
    course: "English Language",
    role: "Student",
    enrollmentDate: "May 13, 2025",
    status: "Active",
    progress: 91,
  },
  {
    id: 6,
    name: "Michael Miller",
    email: "michael.miller@example.com",
    course: "Data Science",
    role: "Student",
    enrollmentDate: "May 11, 2025",
    status: "Active",
    progress: 77,
  },
  {
    id: 7,
    name: "Anna Martinez",
    email: "anna.martinez@example.com",
    course: "Digital Art",
    role: "Student",
    enrollmentDate: "May 10, 2025",
    status: "Rejected",
    progress: 68,
  },
  {
    id: 8,
    name: "James Wilson",
    email: "james.wilson@example.com",
    course: "World History",
    role: "Instructor",
    enrollmentDate: "May 9, 2025",
    status: "Active",
    progress: 74,
  },
];

export const DEFAULT_REQUESTS = [
  {
    id: 1,
    name: "Sarah Wilson",
    email: "sarah.wilson@example.com",
    role: "Student",
    course: "Python Programming",
    courseSubtitle: "Learn Python from scratch",
    requestDate: "May 16, 2025",
    requestTime: "09:24 AM",
    status: "Pending",
    reason: "I'm interested in learning Python for data analysis.",
  },
  {
    id: 2,
    name: "John Doe",
    email: "john.doe@example.com",
    role: "Student",
    course: "Data Science",
    courseSubtitle: "Data analysis and visualization",
    requestDate: "May 15, 2025",
    requestTime: "04:32 PM",
    status: "Pending",
    reason: "Need data science skills for my final year project.",
  },
  {
    id: 3,
    name: "Emily Davis",
    email: "emily.davis@example.com",
    role: "Student",
    course: "Web Development",
    courseSubtitle: "Build modern websites",
    requestDate: "May 15, 2025",
    requestTime: "11:20 AM",
    status: "Pending",
    reason: "Want to build full-stack web applications.",
  },
  {
    id: 4,
    name: "David Brown",
    email: "david.brown@example.com",
    role: "Student",
    course: "React Development",
    courseSubtitle: "Build dynamic user interfaces with React",
    requestDate: "May 14, 2025",
    requestTime: "03:15 PM",
    status: "Approved",
    reason: "Improving frontend development skills.",
  },
  {
    id: 5,
    name: "Lisa Garcia",
    email: "lisa.garcia@example.com",
    role: "Student",
    course: "English Language",
    courseSubtitle: "Improve your English skills",
    requestDate: "May 14, 2025",
    requestTime: "10:40 AM",
    status: "Approved",
    reason: "Preparing for academic writing and presentations.",
  },
  {
    id: 6,
    name: "Michael Miller",
    email: "michael.miller@example.com",
    role: "Student",
    course: "Chemistry Basics",
    courseSubtitle: "Essential chemistry concepts",
    requestDate: "May 13, 2025",
    requestTime: "05:12 PM",
    status: "Rejected",
    reason: "Prerequisite lab course was not completed.",
  },
];

export const getStoredList = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const setStoredList = (key, list) => {
  localStorage.setItem(key, JSON.stringify(list));
};
