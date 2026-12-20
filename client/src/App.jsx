import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Layout from "./pages/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Approvals from "./pages/Approvals.jsx";
import Orders from "./pages/Orders.jsx";
import Plan from "./pages/Plan.jsx";
import Assistant from "./pages/Assistant.jsx";
import Menu from "./pages/Menu.jsx";
import Messages from "./pages/Messages.jsx";
import Staff from "./pages/Staff.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Pages with the sidebar */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/approvals" element={<ProtectedRoute ownerOnly><Approvals /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute ownerOnly><Messages /></ProtectedRoute>} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/staff" element={<ProtectedRoute ownerOnly><Staff /></ProtectedRoute>} />
          <Route path="/assistant" element={<ProtectedRoute ownerOnly><Assistant /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}
