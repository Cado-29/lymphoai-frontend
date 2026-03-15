import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUsers, createUser, deleteUser, updateUser } from "../services/api";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

function Register() {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(() => {
        return localStorage.getItem("sidebarOpen") === "true";
    });

    // --- New user form state ---
    const [username, setUsername] = useState("");
    const [email, setEmail]       = useState("");
    const [password, setPassword] = useState("");
    const [roleId, setRoleId]     = useState(2); // default: non-admin
    const [formError, setFormError]     = useState("");
    const [formSuccess, setFormSuccess] = useState("");

    // --- User list state ---
    const [users, setUsers]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // --- Edit modal state ---
    const [editingUser, setEditingUser] = useState(null);
    const [editUsername, setEditUsername] = useState("");
    const [editEmail, setEditEmail]       = useState("");
    const [editRoleId, setEditRoleId]     = useState(2);

    // Fetch all users on mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        const roleId = Number(localStorage.getItem("userRoleId"));

        if (!token) {
            localStorage.clear();
            navigate("/");
            return;
        }

        if (roleId !== 1) {
            navigate("/dashboard");
            return;
        }

        fetchUsers();
    }, [navigate]);

    useEffect(() => {
        localStorage.setItem("sidebarOpen", String(sidebarOpen));
    }, [sidebarOpen]);

    const fetchUsers = async () => {
        setLoading(true);
        setListError("");
        try {
            const data = await getUsers();
            setUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            setListError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Create new user
    const handleCreate = async (e) => {
        e.preventDefault();
        setFormError("");
        setFormSuccess("");

        if (!username.trim() || !email.trim() || !password.trim()) {
            setFormError("Username, email and password are required.");
            return;
        }

        setActionLoading(true);
        try {
            await createUser({
                username: username.trim(),
                email: email.trim(),
                password,
                roleId,
            });
            setFormSuccess("User created successfully.");
            setUsername(""); setEmail(""); setPassword(""); setRoleId(2);
            setShowCreateModal(false);
            await fetchUsers();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    // Delete user
    const handleDelete = async (userId) => {
        if (!window.confirm("Delete this user?")) return;
        setActionLoading(true);
        try {
            await deleteUser(userId);
            await fetchUsers();
        } catch (err) {
            setListError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    // Open edit modal
    const openEdit = (user) => {
        setEditingUser(user);
        setEditUsername(user.username);
        setEditEmail(user.email);
        setEditRoleId(user.roleId);
    };

    // Save edit
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!editingUser) {
            return;
        }

        setActionLoading(true);
        try {
            await updateUser(editingUser.id, {
                username: editUsername.trim(),
                email: editEmail.trim(),
                roleId: editRoleId,
            });
            setEditingUser(null);
            await fetchUsers();
        } catch (err) {
            setListError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <>
            <div className="layout">
                <Sidebar sidebarOpen={sidebarOpen} />

                <main className="main-content">
                    <Header
                        sidebarOpen={sidebarOpen}
                        setSidebarOpen={setSidebarOpen}
                        title="User Management"
                    />

                    <div className="page-content">
                        <div className="user-admin-header user-admin-header-inline">
                            <div>
                                <h2>User Management</h2>
                                <p className="user-admin-subtitle">Manage admin and standard user accounts.</p>
                            </div>
                            <div className="user-admin-header-actions">
                                <button
                                    className="user-admin-create"
                                    type="button"
                                    onClick={() => {
                                        setFormError("");
                                        setFormSuccess("");
                                        setShowCreateModal(true);
                                    }}
                                >
                                    Create User
                                </button>
                            </div>
                        </div>

                        <section className="user-admin-table-card">
                            <h3>All Users</h3>
                            {formSuccess && <p className="user-admin-success">{formSuccess}</p>}

                            {loading && <p>Loading users...</p>}
                            {listError && <p className="user-admin-error">{listError}</p>}

                            {!loading && !listError && (
                                <div className="user-admin-table-wrap">
                                    <table className="user-admin-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Username</th>
                                                <th>Email</th>
                                                <th>Role</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((u) => (
                                                <tr key={u.id}>
                                                    <td>{u.id}</td>
                                                    <td>{u.username}</td>
                                                    <td>{u.email}</td>
                                                    <td>{u.roleId === 1 ? "Admin" : "User"}</td>
                                                    <td>
                                                        <div className="user-admin-actions">
                                                            <button onClick={() => openEdit(u)} style={btnEdit} disabled={actionLoading}>Edit</button>
                                                            <button onClick={() => handleDelete(u.id)} style={btnDel} disabled={actionLoading}>Delete</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>
                </main>
            </div>

            {showCreateModal && (
                <div style={overlay}>
                    <div className="auth-box user-admin-modal">
                        <h3>Create New User</h3>
                        <form onSubmit={handleCreate}>
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                            <input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <select className="user-admin-select" value={roleId} onChange={(e) => setRoleId(Number(e.target.value))}>
                                <option value={1}>Admin</option>
                                <option value={2}>User</option>
                            </select>
                            <button type="submit" disabled={actionLoading}>
                                {actionLoading ? "Saving..." : "Create User"}
                            </button>
                            <button
                                type="button"
                                className="user-admin-cancel"
                                onClick={() => setShowCreateModal(false)}
                                disabled={actionLoading}
                            >
                                Cancel
                            </button>
                        </form>
                        {formError && <p className="user-admin-error">{formError}</p>}
                    </div>
                </div>
            )}

            {editingUser && (
                <div style={overlay}>
                    <div className="auth-box user-admin-modal">
                        <h3>Edit User #{editingUser.id}</h3>
                        <form onSubmit={handleUpdate}>
                            <input
                                type="text" value={editUsername}
                                onChange={(e) => setEditUsername(e.target.value)} required
                            />
                            <input
                                type="email" value={editEmail}
                                onChange={(e) => setEditEmail(e.target.value)} required
                            />
                            <select className="user-admin-select" value={editRoleId} onChange={(e) => setEditRoleId(Number(e.target.value))}>
                                <option value={1}>Admin</option>
                                <option value={2}>User</option>
                            </select>
                            <button type="submit" disabled={actionLoading}>
                                {actionLoading ? "Saving..." : "Save Changes"}
                            </button>
                            <button type="button" onClick={() => setEditingUser(null)}
                                className="user-admin-cancel" disabled={actionLoading}>
                                Cancel
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

// Inline style helpers
const btnEdit = { marginRight: 8, padding: "4px 10px", cursor: "pointer" };
const btnDel  = { padding: "4px 10px", cursor: "pointer", background: "#e55", color: "#fff", border: "none", borderRadius: 4 };
const overlay = {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000,
};

export default Register;