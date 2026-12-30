
import { Navigate } from "react-router-dom";
import { getSession } from "../../utils/auth";

export default function ProtectedRoute({ children, allowedRole }) {
  const session = getSession();

  if (!session) {
    return <Navigate to="/pages/login" replace />;
  }

  if (session.role !== allowedRole) {
    if (session.role === "admin") {
      return <Navigate to="/pages/admin/dashboard" replace />;
    }

    if (session.role === "student") {
      return <Navigate to="/pages/dashboard" replace />;
    }

    return <Navigate to="/pages/login" replace />;
  }

  return children;
}
