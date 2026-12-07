import { Routes, Route } from "react-router";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import MyCourses from "./pages/MyCourses";
import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/pages/login" element={<Login />} />
      <Route path="/pages/signup" element={<SignUp />} />

      <Route path="/pages/dashboard" element={<Dashboard />} />

      <Route path="/pages/mycourses" element={<MyCourses />} />

      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}

export default App;
