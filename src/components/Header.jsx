function Header({ sidebarOpen, setSidebarOpen, title = "New Analysis" }) {
  const username = localStorage.getItem("username") || "Admin User";

  return (
    <header className="top-bar">

      <div className="top-bar-left">
        <button
          className="toggle-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          ☰
        </button>

        <h1>{title}</h1>
      </div>

      <div className="user-profile">{username}</div>

    </header>
  );
}

export default Header;