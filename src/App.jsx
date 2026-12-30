import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";

import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import SystemAnalytics from "./pages/admin/SystemAnalytics";
import ActivityOverview from "./pages/admin/ActivityOverview";
import AcademicYearsSemesters from "./pages/admin/AcademicYearsSemesters";
import ClassesSubjects from "./pages/admin/ClassesSubjects";
import MyCourses from "./pages/MyCourses";
import CourseManagement from "./pages/admin/CourseManagement";
import CreateUpdateCourse from "./pages/admin/CreateUpdateCourse";
import Grades from "./pages/Grades";
import AllUsers from "./pages/admin/AllUsers";
import CourseUsers from "./pages/admin/CourseUsers";
import CourseEnrollmentRequests from "./pages/admin/CourseEnrollmentRequests";
import CreateUpdateUser from "./pages/admin/CreateUpdateUser";
import RolePermissions from "./pages/admin/RolePermissions";
import AccessLogs from "./pages/admin/AccessLogs";
import ModulesLessons from "./pages/admin/ModulesLessons";
import Assignments from "./pages/admin/Assignments";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import ExamCategoriesQuestions from "./pages/admin/ExamCategoriesQuestions";
import ExamManagement from "./pages/admin/ExamManagement";
import GradeResults from "./pages/admin/GradeResults";
import CourseProgress from "./pages/admin/CourseProgress";
import ProgressReports from "./pages/admin/ProgressReports";
import Attendance from "./pages/admin/Attendance";
import TransactionsPayments from "./pages/admin/TransactionsPayments";
import FeesInvoices from "./pages/admin/FeesInvoices";
import DiscountsRefunds from "./pages/admin/DiscountsRefunds";
import CommentQA from "./pages/admin/CommentQA";
import SupportTickets from "./pages/admin/SupportTickets";
import Announcements from "./pages/admin/AnnouncementsMessages";
import MenusPages from "./pages/admin/MenusPages";
import SlidersAdvertising from "./pages/admin/SlidersAdvertising";
import BankPortal from "./pages/admin/BankPortal";
import BlacklistSecurity from "./pages/admin/BlacklistSecurity";
import AICommandCenter from "./pages/admin/AiCommandCenter";
import StudentPerformanceInsights from "./pages/admin/StudentPerformanceInsights";
import AtRiskStudentDetection from "./pages/admin/AtRiskStudentDetection";
import AiCourseAssistant from "./pages/admin/AiCourseAssistant";
import ExamQuestionsGenerator from "./pages/admin/ExamQuestionsGenerator";
import AIReportsRecommendations from "./pages/admin/AIReportsRecommendations";
import ApiConnectedServices from "./pages/admin/ApiConnectedServices";
import GeneralSettings from "./pages/admin/GeneralSettings";
import NotificationTemplates from "./pages/admin/NotificationTemplates";
import ActivityLogs from "./pages/admin/ActivityLogs";
import LoginHistory from "./pages/admin/LoginHistory";

import "./App.css";

function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");

    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/pages/login" element={<Login />} />

      <Route path="/pages/signup" element={<SignUp />} />

      {/* Student Dashboard */}
      <Route
        path="/pages/dashboard"
        element={
          <ProtectedRoute allowedRole="student">
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin Dashboard */}
      <Route
        path="/pages/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/pages/admin/analytics" element={<SystemAnalytics />} />
      <Route path="/pages/admin/activity" element={<ActivityOverview />} />

      <Route
        path="/pages/admin/academic-years"
        element={
          <ProtectedRoute allowedRole="admin">
            <AcademicYearsSemesters />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/classes-subjects"
        element={
          <ProtectedRoute allowedRole="admin">
            <ClassesSubjects />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/courses"
        element={
          <ProtectedRoute allowedRole="admin">
            <CourseManagement />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/manage-courses"
        element={
          <ProtectedRoute allowedRole="admin">
            <CreateUpdateCourse />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/course-users"
        element={
          <ProtectedRoute allowedRole="admin">
            <CourseUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/course-enrollment"
        element={
          <ProtectedRoute allowedRole="admin">
            <CourseEnrollmentRequests />
          </ProtectedRoute>
        }
      />
      <Route path="/pages/admin/users" element={<AllUsers />} />
      <Route path="/pages/admin/create" element={<CreateUpdateUser />} />
      <Route
        path="/pages/admin/role-permissions"
        element={<RolePermissions />}
      />
      <Route path="/pages/admin/access-logs" element={<AccessLogs />} />
      <Route path="/pages/admin/modules" element={<ModulesLessons />} />

      <Route path="/pages/admin/assignments" element={<Assignments />} />
      <Route
        path="/pages/admin/exam-questions"
        element={<ExamCategoriesQuestions />}
      />
      <Route path="/pages/admin/exam-management" element={<ExamManagement />} />
      <Route path="/pages/admin/grade-results" element={<GradeResults />} />
      <Route path="/pages/admin/course-progress" element={<CourseProgress />} />
      <Route
        path="/pages/admin/progress-reports"
        element={<ProgressReports />}
      />
      <Route path="/pages/admin/attendance" element={<Attendance />} />
      <Route
        path="/pages/admin/transactions-payments"
        element={<TransactionsPayments />}
      />
      <Route path="/pages/admin/fees-invoices" element={<FeesInvoices />} />
      <Route
        path="/pages/admin/discounts-refunds"
        element={<DiscountsRefunds />}
      />
      <Route path="/pages/admin/comment-qa" element={<CommentQA />} />
      <Route path="/pages/admin/support-tickets" element={<SupportTickets />} />
      <Route path="/pages/admin/announcements" element={<Announcements />} />
      <Route
        path="/pages/admin/website-pages"
        element={
          <ProtectedRoute allowedRole="admin">
            <MenusPages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/sliders-advertising"
        element={
          <ProtectedRoute allowedRole="admin">
            <SlidersAdvertising />
          </ProtectedRoute>
        }
      />
      <Route path="/pages/admin/bank-portal" element={<BankPortal />} />
      <Route
        path="/pages/admin/blacklist-security"
        element={
          <ProtectedRoute allowedRole="admin">
            <BlacklistSecurity />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/ai-command-center"
        element={<AICommandCenter />}
      />
      <Route
        path="/pages/admin/student-performance-insights"
        element={<StudentPerformanceInsights />}
      />

      <Route path="/pages/admin/exam-management" element={<ExamManagement />} />

      <Route path="/pages/admin/grade-results" element={<GradeResults />} />

      <Route path="/pages/admin/course-progress" element={<CourseProgress />} />
      <Route
        path="/pages/admin/at-risk-student-detection"
        element={<AtRiskStudentDetection />}
      />
      <Route
        path="/pages/admin/ai-course-assistant"
        element={<AiCourseAssistant />}
      />

      <Route
        path="/pages/admin/exam-questions-generator"
        element={<ExamQuestionsGenerator />}
      />
      <Route
        path="/pages/admin/ai-reports-recommendations"
        element={<AIReportsRecommendations />}
      />
      <Route
        path="/pages/admin/integrations"
        element={
          <ProtectedRoute allowedRole="admin">
            <ApiConnectedServices />
          </ProtectedRoute>
        }
      />
      {/* Bahara Pages */}
      <Route
        path="/pages/admin/classes-subjects"
        element={
          <ProtectedRoute allowedRole="admin">
            <ClassesSubjects />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/activity-logs"
        element={
          <ProtectedRoute allowedRole="admin">
            <ActivityLogs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/login-history"
        element={
          <ProtectedRoute allowedRole="admin">
            <LoginHistory />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pages/admin/general-settings"
        element={
          <ProtectedRoute allowedRole="admin">
            <GeneralSettings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pages/admin/notification-settings"
        element={
          <ProtectedRoute allowedRole="admin">
            <NotificationTemplates />
          </ProtectedRoute>
        }
      />

      {/* Student Pages */}
      <Route
        path="/pages/MyCourses"
        element={
          <ProtectedRoute allowedRole="student">
            <MyCourses />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pages/Grades"
        element={
          <ProtectedRoute allowedRole="student">
            <Grades />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<h1 className="non-found">404 - Page Not Found</h1>}
      />
    </Routes>
  );
}

export default App;
