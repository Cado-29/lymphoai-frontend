import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { updatePassword, updateProfile } from "../services/api";

function Settings() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    return localStorage.getItem("sidebarOpen") === "true";
  });

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const [theme, setTheme] = useState("light");
  const [precisionDecimals, setPrecisionDecimals] = useState("2");

  const [saveMsg, setSaveMsg] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  useEffect(() => {
    setUsername(localStorage.getItem("username") || "");
    setEmail(localStorage.getItem("email") || "");
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
    setPrecisionDecimals(localStorage.getItem("precisionDecimals") || "2");
  }, []);

  useEffect(() => {
    localStorage.setItem("sidebarOpen", String(sidebarOpen));
  }, [sidebarOpen]);

  const applyTheme = (t) => {
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem("theme", t);
  };

  const flash = (msg) => {
    setSaveMsg(msg);
    setTimeout(() => setSaveMsg(""), 3000);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const safeUsername = (username || "").trim();
    const safeEmail = (email || "").trim().toLowerCase();

    if (!safeUsername) {
      flash("Username is required.");
      return;
    }

    if (!safeEmail) {
      flash("Email is required.");
      return;
    }

    try {
      setProfileLoading(true);
      const updated = await updateProfile(safeUsername, safeEmail);
      const nextUsername = updated.username || safeUsername;
      const nextEmail = updated.email || safeEmail;

      setUsername(nextUsername);
      setEmail(nextEmail);
      localStorage.setItem("username", nextUsername);
      localStorage.setItem("email", nextEmail);
      flash("Profile saved successfully.");
    } catch (err) {
      flash(err.message || "Failed to save profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");
    if (!currentPw) return setPwError("Please enter your current password.");
    if (newPw.length < 8) return setPwError("New password must be at least 8 characters.");
    if (newPw !== confirmPw) return setPwError("Passwords do not match.");

    try {
      setPwLoading(true);
      await updatePassword(currentPw, newPw);
      setPwSuccess("Password updated successfully.");
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    } catch (err) {
      setPwError(err.message || "Failed to update password.");
    } finally {
      setPwLoading(false);
    }
  };

  const savePreferences = (e) => {
    e.preventDefault();
    localStorage.setItem("precisionDecimals", precisionDecimals);
    flash("Preferences saved.");
  };

  return (
    <div className="layout">
      <Sidebar sidebarOpen={sidebarOpen} />

      <main className="main-content">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          title="Settings"
        />

        <div className="settings-page">

          {saveMsg && (
            <div className="settings-toast-banner">{saveMsg}</div>
          )}

          <div className="settings-grid">

            {/* ── Profile ── */}
            <div className="scard">
              <div className="scard-header">
                <span className="scard-icon">👤</span>
                <span>Profile</span>
              </div>
              <form className="scard-body" onSubmit={saveProfile}>
                <div className="sfield">
                  <label>Display Name</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Your display name"
                  />
                </div>
                <div className="sfield">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <button type="submit" className="scard-btn" disabled={profileLoading}>
                  {profileLoading ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>

            {/* ── Change Password ── */}
            <div className="scard">
              <div className="scard-header">
                <span className="scard-icon">🔒</span>
                <span>Change Password</span>
              </div>
              <form className="scard-body" onSubmit={savePassword}>
                <div className="sfield">
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <div className="sfield">
                  <label>New Password</label>
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="Minimum 8 characters"
                  />
                </div>
                <div className="sfield">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    placeholder="Repeat new password"
                  />
                </div>
                {pwError && <p className="scard-error">{pwError}</p>}
                {pwSuccess && <p className="scard-success">{pwSuccess}</p>}
                <button type="submit" className="scard-btn" disabled={pwLoading}>
                  {pwLoading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>

            {/* ── Appearance ── */}
            <div className="scard">
              <div className="scard-header">
                <span className="scard-icon">🎨</span>
                <span>Appearance</span>
              </div>
              <div className="scard-body">
                <p className="scard-desc">Choose how HistoGuard looks to you.</p>
                <div className="theme-options">
                  <button
                    type="button"
                    className={`theme-option ${theme === "light" ? "selected" : ""}`}
                    onClick={() => applyTheme("light")}
                  >
                    <span className="theme-swatch light-swatch"></span>
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    className={`theme-option ${theme === "dark" ? "selected" : ""}`}
                    onClick={() => applyTheme("dark")}
                  >
                    <span className="theme-swatch dark-swatch"></span>
                    <span>Dark</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ── Analysis Preferences ── */}
            <div className="scard">
              <div className="scard-header">
                <span className="scard-icon">⚙️</span>
                <span>Analysis Preferences</span>
              </div>
              <form className="scard-body" onSubmit={savePreferences}>
                <div className="sfield">
                  <label>Confidence Decimal Places</label>
                  <select
                    value={precisionDecimals}
                    onChange={(e) => setPrecisionDecimals(e.target.value)}
                  >
                    <option value="0">0 — e.g. 85%</option>
                    <option value="1">1 — e.g. 85.4%</option>
                    <option value="2">2 — e.g. 85.42%</option>
                  </select>
                </div>
                <button type="submit" className="scard-btn">
                  Save Preferences
                </button>
              </form>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default Settings;
