import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

function Login() {
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const navigate = useNavigate();

	const handleLogin = async (e) => {
		e.preventDefault();
		setError("");

		try {
			const user = await loginUser(username, password);
      if (user.roleId === 1) {
        navigate("/register");
      } else {
        navigate("/dashboard");
      }
		} catch (err) {
			setError(err.message);
		}
	};

	return (
		<div className="auth-container">
			<div className="auth-box">
				<h2>🧬HistoGuard</h2>
				<form onSubmit={handleLogin}>
					<input
						type="text"
						placeholder="Username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
					/>
					<input
						type="password"
						placeholder="Password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
					/>
					<button type="submit">Login</button>
				</form>
				{error && <p style={{ color: "red" }}>{error}</p>}
			</div>
		</div>
	);
}

export default Login;