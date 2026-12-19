export const COURSES_KEY = "smartEducationCourses";

export const CATEGORIES = [
  "Mathematics",
  "Programming",
  "Science",
  "Languages",
  "Data Science",
  "Humanities",
  "Arts",
];

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const INSTRUCTORS = [
  "Ahmad Karimi",
  "Sara Ahmadi",
  "Omid Rahimi",
  "Nadia Hashimi",
];

export const DEFAULT_COURSES = [
  {
    id: 1,
    title: "React Development",
    description: "Build dynamic user interfaces with React",
    category: "Programming",
    level: "Intermediate",
    instructor: "Ahmad Karimi",
    studentsCount: 2450,
    duration: "8 hours",
    price: 45,
    status: "Active",
    featured: true,
    allowEnrollment: true,
    startDate: "2026-01-10",
    endDate: "2026-03-10",
    rating: 4.8,
    thumbnail: "/course-images/React.jpg",
  },
  {
    id: 2,
    title: "Python Programming",
    description: "Learn Python from scratch",
    category: "Programming",
    level: "Beginner",
    instructor: "Sara Ahmadi",
    studentsCount: 1820,
    duration: "12 hours",
    price: 49,
    status: "Active",
    featured: true,
    allowEnrollment: true,
    startDate: "2026-01-15",
    endDate: "2026-04-01",
    rating: 4.9,
    thumbnail: "/course-images/Python Programming.jpg",
  },
  {
    id: 3,
    title: "Chemistry Basics",
    description: "Essential chemistry concepts",
    category: "Science",
    level: "Intermediate",
    instructor: "Omid Rahimi",
    studentsCount: 1230,
    duration: "10 hours",
    price: 35,
    status: "Active",
    featured: false,
    allowEnrollment: true,
    startDate: "2026-02-01",
    endDate: "2026-04-15",
    rating: 4.7,
    thumbnail: "/course-images/Chemistry Basics.jpg",
  },
  {
    id: 4,
    title: "English Language",
    description: "Improve your English skills",
    category: "Languages",
    level: "Beginner",
    instructor: "Nadia Hashimi",
    studentsCount: 950,
    duration: "10 hours",
    price: 25,
    status: "Pending",
    featured: false,
    allowEnrollment: true,
    startDate: "2026-02-10",
    endDate: "2026-05-01",
    rating: 4.6,
    thumbnail: "/course-images/English.jpg",
  },
  {
    id: 5,
    title: "Web Development",
    description: "Build modern websites",
    category: "Programming",
    level: "Intermediate",
    instructor: "Sara Ahmadi",
    studentsCount: 1780,
    duration: "14 hours",
    price: 59,
    status: "Active",
    featured: true,
    allowEnrollment: true,
    startDate: "2026-01-20",
    endDate: "2026-04-20",
    rating: 4.8,
    thumbnail: "/course-images/Web Development.jpg",
  },
  {
    id: 6,
    title: "Data Science",
    description: "Data analysis and visualization",
    category: "Data Science",
    level: "Advanced",
    instructor: "Ahmad Karimi",
    studentsCount: 620,
    duration: "10 hours",
    price: 69,
    status: "Inactive",
    featured: false,
    allowEnrollment: false,
    startDate: "2026-03-01",
    endDate: "2026-06-01",
    rating: 4.7,
    thumbnail: "/course-images/Data Science.jpg",
  },
  {
    id: 7,
    title: "World History",
    description: "Explore world history",
    category: "Humanities",
    level: "Beginner",
    instructor: "Nadia Hashimi",
    studentsCount: 1120,
    duration: "12 hours",
    price: 20,
    status: "Active",
    featured: false,
    allowEnrollment: true,
    startDate: "2026-01-25",
    endDate: "2026-04-10",
    rating: 4.5,
    thumbnail: "/course-images/World History.jpg",
  },
  {
    id: 8,
    title: "Digital Art",
    description: "Create amazing art digitally",
    category: "Arts",
    level: "Beginner",
    instructor: "Omid Rahimi",
    studentsCount: 880,
    duration: "10 hours",
    price: 40,
    status: "Active",
    featured: false,
    allowEnrollment: true,
    startDate: "2026-02-05",
    endDate: "2026-04-25",
    rating: 4.8,
    thumbnail: "/course-images/Digital Art.jpg",
  },
];

export const normalizeCourse = (course, index = 0) => ({
  id: course.id ?? Date.now() + index,
  title:
    course.title || course.name || course.courseName || `Course ${index + 1}`,
  description: course.description || "Course overview and lesson materials",
  category: course.category || "Programming",
  level: course.level || "Beginner",
  instructor: course.instructor || "Instructor Name",
  studentsCount: Number(
    course.studentsCount ??
      course.enrolledStudents ??
      course.enrollmentCount ??
      0,
  ),
  duration: course.duration || "8 weeks",
  price: Number(course.price ?? 0),
  status: course.status || "Active",
  featured: Boolean(course.featured),
  allowEnrollment: course.allowEnrollment ?? true,
  startDate: course.startDate || "",
  endDate: course.endDate || "",
  rating: Number(course.rating ?? 4.8),
  thumbnail: course.thumbnail || course.image || "",
});

export const loadCourses = () => {
  try {
    const raw = localStorage.getItem(COURSES_KEY);
    if (!raw) {
      localStorage.setItem(COURSES_KEY, JSON.stringify(DEFAULT_COURSES));
      return DEFAULT_COURSES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(normalizeCourse);
    }
    return [];
  } catch {
    return DEFAULT_COURSES;
  }
};

export const saveCourses = (list) => {
  localStorage.setItem(COURSES_KEY, JSON.stringify(list));
};
