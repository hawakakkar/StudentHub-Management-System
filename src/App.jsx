import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";

import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import SystemAnalytics from "./pages/admin/SystemAnalytics";
import ActivityOverview from "./pages/admin/ActivityOverview";
import DepartmentsPrograms from "./pages/admin/DepartmentsPrograms";
import AcademicYearsSemesters from "./pages/admin/AcademicYearsSemesters";

import MyCourses from "./pages/MyCourses";
import Grades from "./pages/Grades";
import AllUsers from "./pages/admin/AllUsers";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import "./App.css";

function App() {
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
        path="/pages/admin/departments-programs"
        element={
          <ProtectedRoute allowedRole="admin">
            <DepartmentsPrograms />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pages/admin/academic-years"
        element={
          <ProtectedRoute allowedRole="admin">
            <AcademicYearsSemesters />
          </ProtectedRoute>
        }
      />
      <Route path="/pages/admin/users" element={<AllUsers />} />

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
