import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./Layout.css";

const links = [
  ["/dashboard", "Dashboard"],
  ["/menu", "Menu"],
  ["/approvals", "Approvals"],
  ["/messages", "Messages"],
  ["/orders", "Orders"],
  ["/plan", "Baking plan"],
  ["/menu", "Menu and stock"],
  ["/assistant", "Assistant"],
];


function getUserRole() {
  try {
    const token = localStorage.getItem("token");

    if (!token) return "Guest";

    const payload = JSON.parse(
      atob(
        token.split(".")[1]
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      )
    );

    return payload.role || "User";
  } catch {
    return "User";
  }
}


export default function Layout() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");

  }
  
  const role = getUserRole();

  return (
    <div className="app">
      <aside className="side">
        <div className="side-logo">BakeDesk</div>
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to}>{label}</NavLink>
          ))}
        </nav>
        <button className="side-user" onClick={logout} title="Click to log out">
          Signed in as {role.charAt(0).toUpperCase() + role.slice(1)}
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
