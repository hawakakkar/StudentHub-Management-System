import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";

import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";

import MyCourses from "./pages/MyCourses";
import Grades from "./pages/Grades";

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
