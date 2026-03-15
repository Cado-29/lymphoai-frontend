const SPRING_API_URL = process.env.REACT_APP_SPRING_API_URL || "http://localhost:8080";

async function parseError(response) {
	const raw = await response.text();
	if (!raw) {
		return "Request failed.";
	}

	try {
		const data = JSON.parse(raw);
		return data.error || data.message || raw;
	} catch {
		return raw;
	}
}

function getAuthHeaders() {
	const token = localStorage.getItem("token");
	if (!token) {
		throw new Error("Missing auth token. Please login first.");
	}

	return {
		Authorization: `Bearer ${token}`,
	};
}

export async function predictImage(file) {
	const formData = new FormData();
	formData.append("file", file);

	const response = await fetch(`${SPRING_API_URL}/api/predict`, {
		method: "POST",
		headers: {
			...getAuthHeaders(),
		},
		body: formData,
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function loginUser(username, password) {
	const response = await fetch(`${SPRING_API_URL}/auth/login`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ username, password }),
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	const data = await response.json();
	localStorage.setItem("token", data.token);
	localStorage.setItem("username", data.username);
	localStorage.setItem("userRoleId", data.roleId);
	localStorage.setItem("userId", data.userId);
	localStorage.setItem("email", data.email || "");

	return data;
}

export async function getUsers() {
	const response = await fetch(`${SPRING_API_URL}/auth/users`, {
		method: "GET",
		headers: {
			...getAuthHeaders(),
		},
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function createUser(payload) {
	const response = await fetch(`${SPRING_API_URL}/auth/register`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...getAuthHeaders(),
		},
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.text();
}

export async function updateUser(id, payload) {
	const response = await fetch(`${SPRING_API_URL}/auth/users/${id}`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			...getAuthHeaders(),
		},
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function deleteUser(id) {
	const response = await fetch(`${SPRING_API_URL}/auth/users/${id}`, {
		method: "DELETE",
		headers: {
			...getAuthHeaders(),
		},
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.text();
}

export async function updateProfile(username, email) {
	const response = await fetch(`${SPRING_API_URL}/auth/profile`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			...getAuthHeaders(),
		},
		body: JSON.stringify({ username, email }),
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function updatePassword(currentPassword, newPassword) {
	const response = await fetch(`${SPRING_API_URL}/auth/password`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			...getAuthHeaders(),
		},
		body: JSON.stringify({ currentPassword, newPassword }),
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function saveAnalysis(payload) {
	const response = await fetch(`${SPRING_API_URL}/api/analysis`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...getAuthHeaders(),
		},
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function getAnalysisHistory() {
	const response = await fetch(`${SPRING_API_URL}/api/analysis`, {
		method: "GET",
		headers: {
			...getAuthHeaders(),
		},
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function clearAnalysisHistory() {
	const response = await fetch(`${SPRING_API_URL}/api/analysis`, {
		method: "DELETE",
		headers: {
			...getAuthHeaders(),
		},
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export async function deleteAnalysisHistoryItem(id) {
	const response = await fetch(`${SPRING_API_URL}/api/analysis/${id}`, {
		method: "DELETE",
		headers: {
			...getAuthHeaders(),
		},
	});

	if (!response.ok) {
		throw new Error(await parseError(response));
	}

	return response.json();
}

export { SPRING_API_URL };
