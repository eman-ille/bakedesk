import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./Layout.css";

const links = [
  ["/dashboard", "Dashboard"],
  ["/approvals", "Approvals"],
  ["/messages", "Messages"],
  ["/orders", "Orders"],
  ["/plan", "Baking plan"],
  ["/menu", "Menu and stock"],
  ["/assistant", "Assistant"],
];

export default function Layout() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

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
          Signed in as Owner
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
