export const STORAGE_KEYS = {
  departments: "smartEducationDepartments",
  programs: "smartEducationPrograms",
  activities: "smartEducationDeptActivities",
  academicYears: "smartEducationAcademicYears",
  upcomingSemesters: "smartEducationUpcomingSemesters",
};

export const INITIAL_DEPARTMENTS = [
  {
    id: 1,
    name: "Computer Science",
    programs: 5,
    students: 4250,
    status: "Active",
  },
  { id: 2, name: "Mathematics", programs: 3, students: 3120, status: "Active" },
  {
    id: 3,
    name: "Business Administration",
    programs: 4,
    students: 2850,
    status: "Active",
  },
  {
    id: 4,
    name: "English Language",
    programs: 3,
    students: 2420,
    status: "Active",
  },
  { id: 5, name: "Psychology", programs: 2, students: 1980, status: "Active" },
  { id: 6, name: "Physics", programs: 3, students: 1750, status: "Active" },
  { id: 7, name: "Economics", programs: 2, students: 1610, status: "Active" },
  {
    id: 8,
    name: "Civil Engineering",
    programs: 2,
    students: 1200,
    status: "Inactive",
  },
];

export const INITIAL_PROGRAMS = [
  {
    id: 1,
    name: "BSc Computer Science",
    department: "Computer Science",
    students: 1250,
    status: "Active",
  },
  {
    id: 2,
    name: "MSc Software Engineering",
    department: "Computer Science",
    students: 680,
    status: "Active",
  },
  {
    id: 3,
    name: "BSc Mathematics",
    department: "Mathematics",
    students: 920,
    status: "Active",
  },
  {
    id: 4,
    name: "BSc Business Admin",
    department: "Business Administration",
    students: 1120,
    status: "Active",
  },
  {
    id: 5,
    name: "MBA",
    department: "Business Administration",
    students: 420,
    status: "Active",
  },
];

export const INITIAL_ACTIVITIES = [
  { id: 1, text: "New program added: Data Science", time: "2 hours ago" },
  { id: 2, text: "Department updated: Mathematics", time: "3 hours ago" },
  { id: 3, text: "New department created: Psychology", time: "5 hours ago" },
  { id: 5, text: "Program archived: Network Security", time: "1 day ago" },
];

export const INITIAL_ACADEMIC_YEARS = [
  {
    id: 1,
    year: "2025 - 2026",
    semestersCount: 2,
    startDate: "Sep 1, 2025",
    endDate: "Jun 30, 2026",
    status: "Active",
  },
  {
    id: 2,
    year: "2024 - 2025",
    semestersCount: 2,
    startDate: "Sep 1, 2024",
    endDate: "Jun 30, 2025",
    status: "Completed",
  },
  {
    id: 3,
    year: "2023 - 2024",
    semestersCount: 3,
    startDate: "Sep 1, 2023",
    endDate: "Jun 30, 2024",
    status: "Completed",
  },
  {
    id: 4,
    year: "2022 - 2023",
    semestersCount: 2,
    startDate: "Sep 1, 2022",
    endDate: "Jun 30, 2023",
    status: "Completed",
  },
  {
    id: 5,
    year: "2021 - 2022",
    semestersCount: 3,
    startDate: "Sep 1, 2021",
    endDate: "Jun 30, 2022",
    status: "Completed",
  },
];

export const INITIAL_SEMESTERS = [
  {
    id: 1,
    semester: "Spring 2026",
    academicYear: "2025 - 2026",
    startDate: "Jan 15, 2026",
    endDate: "May 30, 2026",
    status: "Upcoming",
  },
  {
    id: 2,
    semester: "Fall 2026",
    academicYear: "2026 - 2027",
    startDate: "Sep 1, 2026",
    endDate: "Dec 20, 2026",
    status: "Planned",
  },
];

export const STORAGE_KEYS_CLASSES = {
  classes: "smartEducationClasses",
  subjects: "smartEducationSubjects",
  activities: "smartEducationClassActivities",
};

export const INITIAL_CLASSES = [
  {
    id: 1,
    name: "CS-101",
    department: "Computer Science",
    level: "Beginner",
    students: 320,
    status: "Active",
  },
  {
    id: 2,
    name: "Math-101",
    department: "Mathematics",
    level: "Beginner",
    students: 280,
    status: "Active",
  },
  {
    id: 3,
    name: "ENG-101",
    department: "English Language",
    level: "Beginner",
    students: 250,
    status: "Active",
  },
  {
    id: 4,
    name: "BUS-201",
    department: "Business Administration",
    level: "Intermediate",
    students: 220,
    status: "Active",
  },
  {
    id: 5,
    name: "PSY-201",
    department: "Psychology",
    level: "Intermediate",
    students: 190,
    status: "Inactive",
  },
];

export const INITIAL_SUBJECTS = [
  {
    id: 1,
    name: "Programming",
    department: "Computer Science",
    credits: 3,
    status: "Active",
  },
  {
    id: 2,
    name: "Data Structures",
    department: "Computer Science",
    credits: 3,
    status: "Active",
  },
  {
    id: 3,
    name: "Calculus I",
    department: "Mathematics",
    credits: 3,
    status: "Active",
  },
  {
    id: 4,
    name: "Business Management",
    department: "Business Administration",
    credits: 3,
    status: "Active",
  },
  {
    id: 5,
    name: "General Psychology",
    department: "Psychology",
    credits: 3,
    status: "Active",
  },
];

export const INITIAL_CLASS_ACTIVITIES = [
  {
    id: 1,
    text: "New class CS-301 added",
    time: "2 hours ago",
  },
  {
    id: 2,
    text: "Subject Machine Learning updated",
    time: "3 hours ago",
  },
  {
    id: 3,
    text: "Class Math-201 archived",
    time: "5 hours ago",
  },
  {
    id: 4,
    text: "New subject Web Development added",
    time: "1 day ago",
  },
];
