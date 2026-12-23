import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { getRole } from "../auth.js";
import "./Layout.css";

// Third value: true = only the owner sees this page
const links = [
  ["/dashboard", "Dashboard", false],
  ["/approvals", "Approvals", true],
  ["/messages", "Messages", true],
  ["/orders", "Orders", false],
  ["/plan", "Baking plan", false],
  ["/menu", "Menu and stock", false],
  ["/staff", "Staff", true],
  ["/assistant", "Assistant", true],
];

export default function Layout() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");

  }
  
  const role = getRole();

  return (
    <div className="app">
      <aside className="side">
        <div className="side-logo">BakeDesk</div>
        <nav>
          {links
            .filter(([, , ownerOnly]) => !ownerOnly || role === "owner")
            .map(([to, label]) => (
              <NavLink key={to} to={to}>{label}</NavLink>
            ))}
        </nav>
        <div className="side-footer">
          <div className="side-user">
            Signed in as {role.charAt(0).toUpperCase() + role.slice(1)}
          </div>
          <button className="side-logout" onClick={logout}>Log out</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
