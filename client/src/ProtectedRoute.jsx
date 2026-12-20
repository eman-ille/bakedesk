import { Navigate } from "react-router-dom";
import { getRole } from "./auth.js";

// Not logged in -> login page.
// ownerOnly pages: bakers are sent back to the dashboard.
export default function ProtectedRoute({ children, ownerOnly = false }) {
  if (!localStorage.getItem("token")) return <Navigate to="/login" />;
  if (ownerOnly && getRole() !== "owner") return <Navigate to="/dashboard" />;
  return children;
}
