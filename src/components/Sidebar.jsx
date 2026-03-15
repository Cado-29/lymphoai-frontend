import { NavLink, useNavigate } from "react-router-dom";

function Sidebar({ sidebarOpen }) {
  const navigate = useNavigate();
  const roleId = Number(localStorage.getItem("userRoleId"));
  const isAdmin = roleId === 1;

  const navClass = ({ isActive }) =>
    `nav-item${isActive ? " active" : ""}`;

  return (
    <nav className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
      <div className="brand">
        <div className="logo-icon">🧬</div>
        <span className="brand-text">HistoGuard</span>
      </div>

      <div className="nav-menu">
         {!isAdmin && (
            <>
              <NavLink to="/dashboard" className={navClass}>Analysis</NavLink>
              <NavLink to="/history" className={navClass}>History</NavLink>
              <NavLink to="/settings" className={navClass}>Settings</NavLink>
            </>
          )}
        {isAdmin && <NavLink to="/register" className={navClass}>Users</NavLink>}
      </div>

      <div className="nav-footer">
        <div className="nav-item" onClick={() => { localStorage.clear(); navigate("/"); }}>
          Log Out
        </div>
      </div>
    </nav>
  );
}

export default Sidebar;