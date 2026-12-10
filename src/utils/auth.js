import { ADMIN_ACCOUNT } from "../config/adminConfig";

const STUDENTS_KEY = "smartEducationStudents";
const SESSION_KEY = "smartEducationSession";

// Get registered students
export const getStudents = () => {
  try {
    return JSON.parse(localStorage.getItem(STUDENTS_KEY)) || [];
  } catch {
    return [];
  }
};

// Register student
export const registerStudent = (studentData) => {
  const students = getStudents();

  const emailExists = students.some(
    (student) =>
      student.email.toLowerCase() === studentData.email.toLowerCase(),
  );

  if (emailExists) {
    return {
      success: false,
      message: "This email is already registered.",
    };
  }

  const newStudent = {
    ...studentData,
    role: "student",
    createdAt: new Date().toISOString(),
  };

  students.push(newStudent);

  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));

  return {
    success: true,
    message: "Account created successfully.",
  };
};

// Login user
export const loginUser = (email, password, role) => {
  if (role === "teacher") {
    return {
      success: false,
      message: "Teacher Dashboard is currently unavailable.",
    };
  }

  let user;

  if (role === "admin") {
    if (
      email.trim().toLowerCase() !== ADMIN_ACCOUNT.email.toLowerCase() ||
      password !== ADMIN_ACCOUNT.password
    ) {
      return {
        success: false,
        message: "Invalid admin email or password.",
      };
    }

    user = ADMIN_ACCOUNT;
  } else if (role === "student") {
    const students = getStudents();

    user = students.find(
      (student) =>
        student.email.toLowerCase() === email.trim().toLowerCase() &&
        student.password === password,
    );

    if (!user) {
      return {
        success: false,
        message: "Invalid student email or password.",
      };
    }
  } else {
    return {
      success: false,
      message: "Invalid account role.",
    };
  }

  const session = {
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    isAuthenticated: true,
    loginTime: new Date().toISOString(),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  // Keep compatibility with the current Navbar
  localStorage.setItem("isLoggedIn", "true");

  return {
    success: true,
    user: session,
    message: "Login successful.",
  };
};

// Get current session
export const getSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));

    if (!session || !session.isAuthenticated) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
};

// Logout
export const logoutUser = () => {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("isLoggedIn");
};
